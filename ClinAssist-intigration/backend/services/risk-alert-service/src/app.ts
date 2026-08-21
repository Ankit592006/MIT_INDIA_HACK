import express, { Request, Response, NextFunction } from 'express';
import { connectDB } from '../../../../database/mongodb/db';
import DiseaseRiskZone from '../../../../database/mongodb/models/DiseaseRiskZone';
import TravelRule from '../../../../database/mongodb/models/TravelRule';
import Appointment from '../../../../database/mongodb/models/Appointment';
import FacilityAlert from '../../../../database/mongodb/models/FacilityAlert';
import MedicalIntake from '../../../../database/mongodb/models/MedicalIntake';
import User from '../../../../database/mongodb/models/User';
import Hospital from '../../../../database/mongodb/models/Hospital';
import Doctor from '../../../../database/mongodb/models/Doctor';

const app = express();
const PORT = process.env.RISK_ALERT_SERVICE_PORT || 5005;
const GEOSPATIAL_MODEL_URL = process.env.GEOSPATIAL_MODEL_URL || 'http://127.0.0.1:8002';

app.use(express.json());

// Database connection
connectDB();

// Helper: Calculate distance in KM between coordinates using Haversine formula
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of Earth in KM
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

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

// POST /calculate (Map / Zone Engine lookup)
app.post('/calculate', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const { disease, userLocation } = req.body;

  if (!disease || !userLocation || !userLocation.latitude || !userLocation.longitude) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Disease name and userLocation (latitude, longitude) are required.' },
      requestId
    });
  }

  try {
    const userLat = parseFloat(userLocation.latitude);
    const userLon = parseFloat(userLocation.longitude);

    console.log(`[Risk Service] Checking active zones for "${disease}" near user [${userLon}, ${userLat}]`);

    let matchedZone = 'green'; // Default
    let matchedPrecautions: string[] = [
      'Wash hands frequently with soap and clean water.',
      'Maintain general personal hygiene.',
      'Consult a doctor if symptoms persist.'
    ];
    let travelAdvisory = 'Normal travel conditions. Safe to visit.';
    let successfullyCalledGeospatialPy = false;

    // 1. Try calling the Python Geospatial Outbreak Risk Model (AI Model 2)
    try {
      const geoRes = await fetch(`${GEOSPATIAL_MODEL_URL}/api/map/zones/calculate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': requestId
        },
        body: JSON.stringify({
          disease,
          userLocation
        })
      });

      if (geoRes.ok) {
        const geoData = (await geoRes.json()) as any;
        matchedZone = geoData.userZone || 'green';
        matchedPrecautions = geoData.precautions || [];
        successfullyCalledGeospatialPy = true;
        console.log(`[Risk Service] Python Geospatial Model calculated zone: ${matchedZone}`);
      }
    } catch (e: any) {
      console.log(`[Risk Service] Python Geospatial Model offline (${e.message}). Using database fallback...`);
    }

    // 2. Database Fallback (Haversine Outbreak zone check)
    if (!successfullyCalledGeospatialPy) {
      const zones = await DiseaseRiskZone.find({
        disease: disease,
        active: true
      });

      let activeZoneRecord: any = null;

      for (const zone of zones) {
        const centerLon = zone.center.coordinates[0];
        const centerLat = zone.center.coordinates[1];
        const distance = calculateDistanceKm(userLat, userLon, centerLat, centerLon);

        console.log(`[Risk Service] User is ${distance.toFixed(2)} km from ${zone.zoneType.toUpperCase()} zone center [${centerLon}, ${centerLat}]`);

        if (distance <= zone.radiusKm) {
          if (zone.zoneType === 'red') {
            matchedZone = 'red';
            activeZoneRecord = zone;
            break;
          } else if (zone.zoneType === 'yellow') {
            matchedZone = 'yellow';
            activeZoneRecord = zone;
          }
        }
      }

      if (activeZoneRecord) {
        matchedPrecautions = activeZoneRecord.precautions;
      }
    }

    // 3. Determine Travel Advisory based on rules for the calculated zone
    const rule = await TravelRule.findOne({
      destinationZone: matchedZone,
      diseaseCategory: { $regex: new RegExp(disease, 'i') }
    });
    if (rule) {
      travelAdvisory = rule.advisoryText;
    } else {
      travelAdvisory = matchedZone === 'red'
        ? `High localized outbreak of ${disease}. Avoid unnecessary travel to this sector.`
        : matchedZone === 'yellow'
          ? `Moderate activity of ${disease} in this sector. Travel with normal precautions.`
          : 'Normal travel conditions. Safe to visit.';
    }

    return res.status(200).json({
      success: true,
      requestId,
      data: {
        zone: matchedZone,
        precautions: matchedPrecautions,
        travelAdvisory: travelAdvisory
      }
    });

  } catch (error: any) {
    console.error('[Risk Service] Zone Calculation Failed:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'CALCULATION_ERROR', message: error.message },
      requestId
    });
  }
});

// POST /confirm-booking (Selected Preferred Facility Booking & pre-arrival Alert forwarding)
app.post('/confirm-booking', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;
  let { hospitalId, doctorId, hospitalName, doctorEmail, appointmentDate, predictedDisease, riskLevel, expectedVisitTime } = req.body;

  try {
    // Dynamic Name / Email lookups to support ID-free client booking
    if (hospitalName && !hospitalId) {
      const escapedHospitalName = hospitalName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const hospitalObj = await Hospital.findOne({ name: { $regex: new RegExp(escapedHospitalName, 'i') } });
      if (!hospitalObj) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: `Hospital matching name "${hospitalName}" not found.` },
          requestId
        });
      }
      hospitalId = hospitalObj._id;
    }

    if (doctorEmail && !doctorId) {
      const escapedDoctorEmail = doctorEmail.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const doctorUser = await User.findOne({ email: { $regex: new RegExp(`^${escapedDoctorEmail}$`, 'i') } });
      if (!doctorUser) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: `Doctor user with email "${doctorEmail}" not found.` },
          requestId
        });
      }
      const doctorObj = await Doctor.findOne({ userId: doctorUser._id });
      if (!doctorObj) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: `Doctor profile not found for user "${doctorEmail}".` },
          requestId
        });
      }
      doctorId = doctorObj._id;
    }

    if (!hospitalId || !doctorId || !appointmentDate || !predictedDisease || !riskLevel) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'hospitalId (or hospitalName), doctorId (or doctorEmail), appointmentDate, predictedDisease, and riskLevel are required.' },
        requestId
      });
    }

    // Auto-map color zones to clinical risk levels (LOW/MEDIUM/HIGH) for database compatibility
    let normalizedRisk = String(riskLevel).toUpperCase();
    if (normalizedRisk === 'RED') normalizedRisk = 'HIGH';
    else if (normalizedRisk === 'YELLOW') normalizedRisk = 'MEDIUM';
    else if (normalizedRisk === 'GREEN') normalizedRisk = 'LOW';

    if (!['LOW', 'MEDIUM', 'HIGH'].includes(normalizedRisk)) {
      normalizedRisk = 'MEDIUM'; // fallback safe default
    }

    // 1. Fetch patient profile details
    const patientUser = await User.findById(userId);
    const patientDetails = {
      name: patientUser ? patientUser.name : 'Unknown Patient',
      age: patientUser ? patientUser.age : 30,
      mobileNumber: patientUser ? patientUser.mobileNumber : '0000000000',
      email: patientUser ? patientUser.email : 'patient@esanjivini.gov.in'
    };

    // 2. Fetch last medical intake symptoms, history, and location
    const lastIntake = await MedicalIntake.findOne({ userId }).sort({ timestamp: -1 });
    const symptoms = lastIntake ? lastIntake.symptoms : [];
    const medicalHistory = lastIntake ? lastIntake.medicalHistory : [];
    const patientLocation = lastIntake && lastIntake.location && lastIntake.location.coordinates
      ? lastIntake.location
      : undefined;

    // 3. Create Appointment
    const appointment = await Appointment.create({
      patientId: userId,
      doctorId,
      appointmentDate: new Date(appointmentDate),
      status: 'scheduled'
    });

    // 4. Create Facility Alert (Relational Database collection)
    const facilityAlert = await FacilityAlert.create({
      hospitalId,
      patientId: userId,
      patientDetails,
      patientLocation,
      requestId,
      predictedDisease,
      riskLevel: normalizedRisk,
      symptoms,
      medicalHistory,
      appointmentDate: new Date(appointmentDate),
      expectedVisitTime: expectedVisitTime ? new Date(expectedVisitTime) : new Date(appointmentDate),
      status: 'sent'
    });

    // 5. Push Alert directly into Hospital document's alerts array (De-normalized Hospital database alerts queue)
    await Hospital.findByIdAndUpdate(
      hospitalId,
      {
        $push: {
          alerts: {
            requestId,
            patientId: userId,
            patientDetails,
            patientLocation,
            predictedDisease,
            riskLevel: normalizedRisk,
            symptoms,
            medicalHistory,
            appointmentDate: new Date(appointmentDate),
            expectedVisitTime: expectedVisitTime ? new Date(expectedVisitTime) : new Date(appointmentDate),
            status: 'sent',
            createdAt: new Date(),
            updatedAt: new Date()
          }
        }
      }
    );

    console.log(`[Risk Service] Confirmed appointment and generated pre-arrival FacilityAlert: ${facilityAlert._id}`);

    return res.status(201).json({
      success: true,
      requestId,
      data: {
        appointmentId: appointment._id,
        alertId: facilityAlert._id,
        status: 'CONFIRMED',
        message: 'Healthcare facility has been alert-notified of your pre-arrival.'
      }
    });

  } catch (error: any) {
    console.error('[Risk Service] Confirm Booking Failed:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'BOOKING_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /hospital/my-alerts (Fetch pre-arrival alerts dynamically using the hospital admin's token)
app.get('/hospital/my-alerts', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const hospitalId = req.headers['x-user-hospital-id'] as string;

  if (!hospitalId) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'No hospital facility is linked to your account profile.' },
      requestId
    });
  }

  try {
    const hospital = await Hospital.findById(hospitalId)
      .populate({
        path: 'alerts.patientId',
        model: User,
        select: 'name age mobileNumber email'
      });

    const alerts = hospital ? hospital.alerts : [];

    return res.status(200).json({
      success: true,
      requestId,
      data: alerts
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /hospital/:hospitalId (Hospital Dashboard Alerts list)
app.get('/hospital/:hospitalId', requireAuth, async (req: Request, res: Response) => {
  const { hospitalId } = req.params;
  const requestId = req.headers['x-request-id'] as string;
  try {
    const hospital = await Hospital.findById(hospitalId)
      .populate({
        path: 'alerts.patientId',
        model: User,
        select: 'name age mobileNumber email'
      });

    const alerts = hospital ? hospital.alerts : [];

    return res.status(200).json({
      success: true,
      requestId,
      data: alerts
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /zones (Active Outbreak Disease Risk Zones)
app.get('/zones', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  try {
    const zones = await DiseaseRiskZone.find({ active: true });
    return res.status(200).json({
      success: true,
      requestId,
      data: zones
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /zones/:zoneId (Fetch details of a specific risk zone, including precautions and nearby facilities)
app.get('/zones/:zoneId', requireAuth, async (req: Request, res: Response) => {
  const { zoneId } = req.params;
  const requestId = req.headers['x-request-id'] as string;
  try {
    const zone = await DiseaseRiskZone.findById(zoneId);
    if (!zone) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Disease risk zone not found.' },
        requestId
      });
    }

    // Proximity search: Find hospitals within 15km of the zone center
    const centerCoordinates = zone.center.coordinates; // [longitude, latitude]
    const nearbyFacilities = await Hospital.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: centerCoordinates
          },
          $maxDistance: 15000 // 15km
        }
      }
    });

    return res.status(200).json({
      success: true,
      requestId,
      data: {
        zoneId: zone._id,
        disease: zone.disease,
        riskLevel: zone.zoneType.toUpperCase(),
        reason: `Localized outbreak cluster of ${zone.disease} registered in sector.`,
        relevantSymptoms: [zone.disease.toLowerCase() === 'malaria' ? 'fever, chills, headache' : 'fever, cough, diarrhea'],
        precautions: zone.precautions,
        nearbyFacilities: nearbyFacilities
      }
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// POST /hospital/alerts/:alertId/status (Update status of a pre-arrival facility alert, e.g. acknowledge or discharge)
app.post('/hospital/alerts/:alertId/status', requireAuth, async (req: Request, res: Response) => {
  const { alertId } = req.params;
  const { status } = req.body;
  const requestId = req.headers['x-request-id'] as string;

  if (!status || !['acknowledged', 'discharged'].includes(status)) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Status must be either "acknowledged" or "discharged".' },
      requestId
    });
  }

  try {
    // 1. Update standalone collection (for backwards compatibility)
    const alert = await FacilityAlert.findByIdAndUpdate(
      alertId,
      { status },
      { returnDocument: 'after' }
    );

    // 2. Update embedded subdocument in Hospital alerts array
    const hospital = await Hospital.findOneAndUpdate(
      { "alerts._id": alertId },
      {
        $set: {
          "alerts.$.status": status,
          "alerts.$.updatedAt": new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!alert && !hospital) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Facility alert record not found.' },
        requestId
      });
    }

    const updatedAlert = alert || (hospital ? hospital.alerts.id(alertId) : null);

    return res.status(200).json({
      success: true,
      requestId,
      data: updatedAlert
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /zones/disease/:diseaseName (Fetch details of active risk zones by disease name, e.g. /zones/disease/Malaria)
app.get('/zones/disease/:diseaseName', requireAuth, async (req: Request, res: Response) => {
  const { diseaseName } = req.params;
  const requestId = req.headers['x-request-id'] as string;
  try {
    const zone = await DiseaseRiskZone.findOne({
      disease: { $regex: new RegExp(`^${diseaseName}$`, 'i') },
      active: true
    });

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Active risk zone for disease "${diseaseName}" not found.` },
        requestId
      });
    }

    const centerCoordinates = zone.center.coordinates; // [longitude, latitude]
    const nearbyFacilities = await Hospital.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: centerCoordinates
          },
          $maxDistance: 15000 // 15km
        }
      }
    });

    return res.status(200).json({
      success: true,
      requestId,
      data: {
        zoneId: zone._id,
        disease: zone.disease,
        riskLevel: zone.zoneType.toUpperCase(),
        reason: `Localized outbreak cluster of ${zone.disease} registered in sector.`,
        relevantSymptoms: [zone.disease.toLowerCase() === 'malaria' ? 'fever, chills, headache' : 'fever, cough, diarrhea'],
        precautions: zone.precautions,
        nearbyFacilities: nearbyFacilities
      }
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// POST /hospital/alerts/request/:requestId/status (Update status of a pre-arrival alert using human-readable Request ID)
app.post('/hospital/alerts/request/:requestId/status', requireAuth, async (req: Request, res: Response) => {
  const { requestId } = req.params;
  const { status } = req.body;
  const traceId = req.headers['x-request-id'] as string;

  if (!status || !['acknowledged', 'discharged'].includes(status)) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Status must be either "acknowledged" or "discharged".' },
      requestId: traceId
    });
  }

  try {
    // 1. Update standalone collection (for backwards compatibility)
    const alert = await FacilityAlert.findOneAndUpdate(
      { requestId },
      { status },
      { returnDocument: 'after' }
    );

    // 2. Update embedded subdocument in Hospital alerts array
    const hospital = await Hospital.findOneAndUpdate(
      { "alerts.requestId": requestId },
      {
        $set: {
          "alerts.$.status": status,
          "alerts.$.updatedAt": new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!alert && !hospital) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Facility alert with request ID "${requestId}" not found.` },
        requestId: traceId
      });
    }

    const updatedAlert = alert || (hospital ? hospital.alerts.find((a: any) => a.requestId === requestId) : null);

    return res.status(200).json({
      success: true,
      requestId: traceId,
      data: updatedAlert
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: error.message },
      requestId: traceId
    });
  }
});

app.listen(PORT, () => {
  console.log(`🛡️  Risk & Alert Service running on port ${PORT}`);
});
