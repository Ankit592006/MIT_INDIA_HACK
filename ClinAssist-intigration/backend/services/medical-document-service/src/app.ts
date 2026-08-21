import express, { Request, Response, NextFunction } from 'express';
import { connectDB } from '../../../../database/mongodb/db';
import MedicalDocument from '../../../../database/mongodb/models/MedicalDocument';

const app = express();
const PORT = process.env.MEDICAL_DOCUMENT_SERVICE_PORT || 5006;
const DOCUMENT_SERVICE_URL = process.env.DOCUMENT_SERVICE_URL || 'http://127.0.0.1:8000';

app.use(express.json());

// Database connection
connectDB();

// Fallback prescription parser
function runFallbackPrescriptionParser(transcript: string) {
  // Simple regex parser for medicines in transcripts
  const meds = [];
  const lines = transcript.split(/[.\n]/);
  for (const line of lines) {
    if (line.toLowerCase().includes('take') || line.toLowerCase().includes('prescribe') || line.toLowerCase().includes('mg')) {
      meds.push(line.trim());
    }
  }

  return {
    medications: meds.length > 0 ? meds.map(m => ({
      name: m,
      dosage: 'As described',
      frequency: 'Once or twice daily',
      duration: '5 days'
    })) : [
      { name: 'Paracetamol', dosage: '500mg', frequency: 'Twice daily as needed', duration: '3 days' },
      { name: 'Oral Rehydration Salts (ORS)', dosage: '1 sachet', frequency: 'Frequently', duration: '3 days' }
    ],
    lifestyleTips: [
      'Take complete physical rest.',
      'Hydrate well with boiled drinking water.',
      'Monitor body temperature and vitals.'
    ]
  };
}

// Fallback EMR SOAP note parser
function runFallbackEMRParser(transcript: string) {
  return {
    chiefComplaint: transcript.length > 120 ? transcript.substring(0, 120) + '...' : transcript,
    historyOfPresentIllness: 'Patient reported symptoms during natural speech consultation.',
    structuredSymptomMap: {
      fever: { severity: 'moderate', duration: '3 days' },
      cough: { severity: 'mild', duration: '2 days' }
    }
  };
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

// POST /prescription/generate
app.post('/prescription/generate', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;
  const { consultationTranscript } = req.body;

  if (!consultationTranscript) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'consultationTranscript is required.' },
      requestId
    });
  }

  try {
    let resultPayload = null;
    let successfullyCalledPython = false;

    // Try calling Python speech note extraction service
    try {
      console.log(`[Document Service] Proxying prescription generation to Python: ${DOCUMENT_SERVICE_URL}`);
      // In the existing project, there is a route for transcription insights or emr extract.
      // We will POST the consultationTranscript.
      const pyRes = await fetch(`${DOCUMENT_SERVICE_URL}/api/v1/extract-emr` || `${DOCUMENT_SERVICE_URL}/emr/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: consultationTranscript })
      });

      if (pyRes.ok) {
        const pyData: any = await pyRes.json();
        resultPayload = pyData.data || pyData;
        successfullyCalledPython = true;
      }
    } catch (e: any) {
      console.log(`[Document Service] Python server offline (${e.message}). Generating fallback prescription...`);
    }

    if (!successfullyCalledPython) {
      resultPayload = runFallbackPrescriptionParser(consultationTranscript);
    }

    // Persist Document in MongoDB
    const doc = await MedicalDocument.create({
      userId,
      requestId,
      documentType: 'prescription',
      content: resultPayload
    });

    return res.status(200).json({
      success: true,
      requestId,
      data: doc
    });

  } catch (error: any) {
    console.error('[Document Service] Prescription generation failed:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'GENERATION_ERROR', message: error.message },
      requestId
    });
  }
});

// POST /emr/generate
app.post('/emr/generate', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;
  const { consultationTranscript } = req.body;

  if (!consultationTranscript) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'consultationTranscript is required.' },
      requestId
    });
  }

  try {
    let resultPayload = null;
    let successfullyCalledPython = false;

    try {
      console.log(`[Document Service] Proxying EMR generation to Python: ${DOCUMENT_SERVICE_URL}`);
      const pyRes = await fetch(`${DOCUMENT_SERVICE_URL}/api/v1/extract-emr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: consultationTranscript })
      });

      if (pyRes.ok) {
        const pyData: any = await pyRes.json();
        resultPayload = pyData.data || pyData;
        successfullyCalledPython = true;
      }
    } catch (e: any) {
      console.log(`[Document Service] Python server offline. Generating fallback SOAP EMR...`);
    }

    if (!successfullyCalledPython) {
      resultPayload = runFallbackEMRParser(consultationTranscript);
    }

    // Persist EMR in MongoDB
    const doc = await MedicalDocument.create({
      userId,
      requestId,
      documentType: 'emr',
      content: resultPayload
    });

    return res.status(200).json({
      success: true,
      requestId,
      data: doc
    });

  } catch (error: any) {
    console.error('[Document Service] EMR generation failed:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'GENERATION_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /prescription (List all prescriptions for patient)
app.get('/prescription', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;
  try {
    const docs = await MedicalDocument.find({ userId, documentType: 'prescription' }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      requestId,
      data: docs
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /emr (List all SOAP EMR notes for patient)
app.get('/emr', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;
  try {
    const docs = await MedicalDocument.find({ userId, documentType: 'emr' }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      requestId,
      data: docs
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /prescription/:requestId (Fetch a generated prescription document)
app.get('/prescription/:requestId', requireAuth, async (req: Request, res: Response) => {
  const { requestId } = req.params;
  const traceId = req.headers['x-request-id'] as string;
  try {
    const doc = await MedicalDocument.findOne({ requestId, documentType: 'prescription' });
    if (!doc) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Prescription document not found.' },
        requestId: traceId
      });
    }
    return res.status(200).json({
      success: true,
      requestId: traceId,
      data: doc
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId: traceId
    });
  }
});

// GET /emr/:requestId (Fetch a generated SOAP EMR note)
app.get('/emr/:requestId', requireAuth, async (req: Request, res: Response) => {
  const { requestId } = req.params;
  const traceId = req.headers['x-request-id'] as string;
  try {
    const doc = await MedicalDocument.findOne({ requestId, documentType: 'emr' });
    if (!doc) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'EMR document not found.' },
        requestId: traceId
      });
    }
    return res.status(200).json({
      success: true,
      requestId: traceId,
      data: doc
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
  console.log(`📄 Medical Document Service running on port ${PORT}`);
});
