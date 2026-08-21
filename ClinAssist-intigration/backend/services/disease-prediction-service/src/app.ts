import express, { Request, Response } from 'express';
import { connectDB } from '../../../../database/mongodb/db';
import PredictionRequest from '../../../../database/mongodb/models/PredictionRequest';
import PredictionResult from '../../../../database/mongodb/models/PredictionResult';

const app = express();
const PORT = process.env.DISEASE_PREDICTION_SERVICE_PORT || 5003;
const DISEASE_MODEL_URL = process.env.DISEASE_MODEL_URL || 'http://127.0.0.1:8001';

app.use(express.json());

// Database connection
connectDB();

// Fallback Rule-based Mock Classifier if FastAPI is offline
function runFallbackClassifier(symptoms: string[]): { disease: string; confidence: number; riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' } {
  const normalized = symptoms.map(s => s.toLowerCase());

  if (normalized.includes('chest pain') || normalized.includes('difficulty breathing') || normalized.includes('shortness of breath')) {
    return { disease: 'Pneumonia / Cardiovascular emergency', confidence: 0.82, riskLevel: 'HIGH' };
  }
  if (normalized.includes('chills') && normalized.includes('fever') && normalized.includes('sweating')) {
    return { disease: 'Malaria', confidence: 0.88, riskLevel: 'MEDIUM' };
  }
  if (normalized.includes('watery diarrhea') || normalized.includes('vomiting') && normalized.includes('dehydration')) {
    return { disease: 'Cholera', confidence: 0.85, riskLevel: 'HIGH' };
  }
  if (normalized.includes('fever') && normalized.includes('joint pain') && normalized.includes('rash')) {
    return { disease: 'Dengue', confidence: 0.80, riskLevel: 'MEDIUM' };
  }
  if (normalized.includes('cough') && normalized.includes('fever') && normalized.includes('loss of taste')) {
    return { disease: 'COVID-19', confidence: 0.91, riskLevel: 'MEDIUM' };
  }
  if (normalized.includes('cough') || normalized.includes('sore throat') || normalized.includes('runny nose')) {
    return { disease: 'Influenza (Common Flu)', confidence: 0.87, riskLevel: 'LOW' };
  }
  return { disease: 'Gastroenteritis / Viral Fever', confidence: 0.70, riskLevel: 'LOW' };
}

// POST /predict
app.post('/predict', async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;

  const {
    symptoms,
    previousSymptoms,
    medicalHistory,
    allergies,
    age,
    durationDays,
    photoUrl,
    voiceTranscript
  } = req.body;

  try {
    // 1. Log the Prediction Request
    const loggedRequest = await PredictionRequest.create({
      requestId,
      userId,
      symptoms: symptoms || [],
      previousSymptoms: previousSymptoms || [],
      medicalHistory: medicalHistory || [],
      allergies: allergies || [],
      age: age || 0,
      durationDays: durationDays || 0,
      photoUrl: photoUrl || '',
      voiceTranscript: voiceTranscript || ''
    });

    console.log(`[Prediction Service] Logged prediction request ${requestId}`);

    let predictionResult = {
      predictedDisease: { name: '', confidence: 0.0 },
      riskLevel: 'LOW' as 'LOW' | 'MEDIUM' | 'HIGH',
      modelVersion: 'v1.0.0-fallback'
    };

    let successfullyCalledPython = false;

    // 2. Try calling FastAPI model
    try {
      const pyRes = await fetch(`${DISEASE_MODEL_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': requestId
        },
        body: JSON.stringify({
          requestId,
          userId,
          symptoms,
          previousSymptoms,
          medicalHistory,
          allergies,
          age,
          durationDays,
          photoUrl,
          voiceTranscript
        })
      });

      if (pyRes.ok) {
        const pyData: any = await pyRes.json();
        predictionResult = {
          predictedDisease: {
            name: pyData.predictedDisease.name,
            confidence: pyData.predictedDisease.confidence
          },
          riskLevel: pyData.riskLevel,
          modelVersion: pyData.modelVersion || 'v1.0.0-fastapi'
        };
        successfullyCalledPython = true;
        console.log(`[Prediction Service] Python model predicted: ${predictionResult.predictedDisease.name}`);
      }
    } catch (e: any) {
      console.log(`[Prediction Service] FastAPI server offline (${e.message}). Invoking local fallback classifier...`);
    }

    // 3. Run Fallback if Python was offline
    if (!successfullyCalledPython) {
      const fallback = runFallbackClassifier(symptoms || []);
      predictionResult = {
        predictedDisease: {
          name: fallback.disease,
          confidence: fallback.confidence
        },
        riskLevel: fallback.riskLevel,
        modelVersion: 'v1.0.0-fallback'
      };
      console.log(`[Prediction Service] Fallback predicted: ${predictionResult.predictedDisease.name}`);
    }

    // 4. Persist the Prediction Result
    const savedResult = await PredictionResult.create({
      requestId,
      userId,
      predictedDisease: {
        name: predictionResult.predictedDisease.name,
        confidence: predictionResult.predictedDisease.confidence
      },
      riskLevel: predictionResult.riskLevel,
      modelVersion: predictionResult.modelVersion
    });

    return res.status(200).json({
      success: true,
      requestId,
      data: savedResult
    });

  } catch (error: any) {
    console.error('[Prediction Service] Inference Process Failed:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'PREDICTION_ERROR', message: error.message },
      requestId
    });
  }
});

app.listen(PORT, () => {
  console.log(`🧠 Disease Prediction Service running on port ${PORT}`);
});
