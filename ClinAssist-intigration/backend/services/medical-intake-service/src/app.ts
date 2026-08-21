import express, { Request, Response, NextFunction } from 'express';
import { connectDB } from '../../../../database/mongodb/db';
import MedicalIntake from '../../../../database/mongodb/models/MedicalIntake';

const app = express();
const PORT = process.env.MEDICAL_INTAKE_SERVICE_PORT || 5002;

app.use(express.json());

// Database connection
connectDB();

// Service URLs mapping
const DISEASE_PREDICTION_SERVICE = process.env.DISEASE_PREDICTION_SERVICE_URL || 'http://127.0.0.1:5003';
const LOCATION_DOCTOR_SERVICE = process.env.LOCATION_DOCTOR_SERVICE_URL || 'http://127.0.0.1:5004';
const RISK_ALERT_SERVICE = process.env.RISK_ALERT_SERVICE_URL || 'http://127.0.0.1:5005';

const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Direct microservice access is forbidden. Route through API Gateway.' }
    });
  }
  next();
};

// POST /intake
app.post('/intake', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;

  const {
    symptoms,
    symptomDescription,
    medicalHistory,
    allergies,
    symptomDurationDays,
    weightKg,
    heightCm,
    age,
    location, // { latitude, longitude }
    inputSources,
    language,
    photoUrl
  } = req.body;

  // Validation
  if (!age || isNaN(age)) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Age is a required number.' },
      requestId
    });
  }

  try {
    // 1. Normalize and persist Medical Intake
    const coordinates: [number, number] = location && location.longitude && location.latitude
      ? [parseFloat(location.longitude), parseFloat(location.latitude)]
      : [77.2150, 28.6100]; // Default New Delhi coordinates if missing

    const canonicalIntake = await MedicalIntake.create({
      userId,
      requestId,
      symptoms: symptoms || [],
      symptomDescription: symptomDescription || '',
      medicalHistory: medicalHistory || [],
      allergies: allergies || [],
      symptomDurationDays: symptomDurationDays || 0,
      weightKg,
      heightCm,
      age,
      location: {
        type: 'Point',
        coordinates: coordinates
      },
      inputSources: inputSources || ['chat'],
      language: language || 'en',
      photoUrl: photoUrl || ''
    });

    console.log(`[Intake Service] Saved intake record with requestId ${requestId}`);

    // 2. Call Disease Prediction Service
    console.log(`[Intake Service] Calling Prediction Service: ${DISEASE_PREDICTION_SERVICE}/prediction/predict`);
    let predictionResult: any = { predictedDisease: { name: 'Unknown Disease', confidence: 0.0 }, riskLevel: 'LOW' };
    try {
      const predRes = await fetch(`${DISEASE_PREDICTION_SERVICE}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': requestId,
          'x-user-id': userId
        },
        body: JSON.stringify({
          requestId,
          userId,
          symptoms: canonicalIntake.symptoms,
          previousSymptoms: [],
          medicalHistory: canonicalIntake.medicalHistory,
          allergies: canonicalIntake.allergies,
          age: canonicalIntake.age,
          durationDays: canonicalIntake.symptomDurationDays,
          photoUrl: canonicalIntake.photoUrl
        })
      });
      if (predRes.ok) {
        const predData = (await predRes.json()) as any;
        if (predData.success) predictionResult = predData.data;
      }
    } catch (e: any) {
      console.error(`[Intake Service] Disease prediction service failed:`, e.message);
    }

    const predictedDiseaseName = predictionResult.predictedDisease.name;
    const riskLevel = predictionResult.riskLevel;

    // 3. Call Location/Doctor service to find nearby facilities
    console.log(`[Intake Service] Calling Doctor Service: ${LOCATION_DOCTOR_SERVICE}/doctors/search`);
    let nearbyFacilities: any[] = [];
    try {
      const facilityRes = await fetch(`${LOCATION_DOCTOR_SERVICE}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': requestId,
          'x-user-id': userId
        },
        body: JSON.stringify({
          latitude: coordinates[1],
          longitude: coordinates[0],
          predictedDisease: predictedDiseaseName,
          riskLevel: riskLevel
        })
      });
      if (facilityRes.ok) {
        const facilityData = (await facilityRes.json()) as any;
        if (facilityData.success) nearbyFacilities = facilityData.data;
      }
    } catch (e: any) {
      console.error(`[Intake Service] Doctor service failed:`, e.message);
    }

    // 4. Call Risk & Alert Service to fetch computed zones & travel advisory
    console.log(`[Intake Service] Calling Risk & Alert Service: ${RISK_ALERT_SERVICE}/alerts/calculate`);
    let alertDetails: any = { zone: 'green', precautions: [], travelAdvisory: 'Safe to travel.' };
    try {
      const alertRes = await fetch(`${RISK_ALERT_SERVICE}/calculate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': requestId,
          'x-user-id': userId
        },
        body: JSON.stringify({
          disease: predictedDiseaseName,
          userLocation: {
            latitude: coordinates[1],
            longitude: coordinates[0]
          },
          riskLevel: riskLevel
        })
      });
      if (alertRes.ok) {
        const alertData = (await alertRes.json()) as any;
        if (alertData.success) alertDetails = alertData.data;
      }
    } catch (e: any) {
      console.error(`[Intake Service] Risk & Alert service failed:`, e.message);
    }

    // 5. Aggregate final frontend response
    return res.status(200).json({
      success: true,
      requestId,
      data: {
        intakeId: canonicalIntake._id,
        prediction: {
          disease: predictedDiseaseName,
          confidence: predictionResult.predictedDisease.confidence,
          riskLevel: riskLevel
        },
        alert: {
          currentZone: alertDetails.zone,
          precautions: alertDetails.precautions,
          travelAdvisory: alertDetails.travelAdvisory
        },
        recommendedFacilities: nearbyFacilities
      }
    });

  } catch (error: any) {
    console.error('[Intake Service] Pipeline Failure:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'PIPELINE_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /history (Fetch intake history for the logged-in user)
app.get('/history', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;
  try {
    const history = await MedicalIntake.find({ userId }).sort({ timestamp: -1 });
    return res.status(200).json({
      success: true,
      requestId,
      data: history
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /intake/:id (Fetch a specific intake screening profile)
app.get('/intake/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const requestId = req.headers['x-request-id'] as string;
  try {
    const intake = await MedicalIntake.findById(id);
    if (!intake) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Medical intake profile not found.' },
        requestId
      });
    }
    return res.status(200).json({
      success: true,
      requestId,
      data: intake
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /intake/request/:requestId (Fetch details of a specific medical intake profile using human-readable Request ID)
app.get('/intake/request/:requestId', requireAuth, async (req: Request, res: Response) => {
  const { requestId } = req.params;
  const traceId = req.headers['x-request-id'] as string;
  try {
    const intake = await MedicalIntake.findOne({ requestId });
    if (!intake) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Medical intake profile not found.' },
        requestId: traceId
      });
    }
    return res.status(200).json({
      success: true,
      requestId: traceId,
      data: intake
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId: traceId
    });
  }
});

app.listen(PORT, () => {
  console.log(`📋 Medical Intake Service running on port ${PORT}`);
});
