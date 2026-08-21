import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import http from 'http';

dotenv.config();

const app = express();
const PORT = process.env.API_GATEWAY_PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_esanjivini_2026';

// Service URLs mapped to ports
const SERVICES = {
  auth: process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:5001',
  medical: process.env.MEDICAL_INTAKE_SERVICE_URL || 'http://127.0.0.1:5002',
  prediction: process.env.DISEASE_PREDICTION_SERVICE_URL || 'http://127.0.0.1:5003',
  doctors: process.env.LOCATION_DOCTOR_SERVICE_URL || 'http://127.0.0.1:5004',
  alerts: process.env.RISK_ALERT_SERVICE_URL || 'http://127.0.0.1:5005',
  document: process.env.MEDICAL_DOCUMENT_SERVICE_URL || 'http://127.0.0.1:5006',
};

app.use(cors());
app.use(express.json());

// Middleware: Generate Unique Request ID (MED-YEAR-RANDOM) for traceability
app.use((req: Request, res: Response, next: NextFunction) => {
  const currentYear = new Date().getFullYear();
  const randomHex = Math.floor(100000 + Math.random() * 900000).toString(10); // 6-digit random number
  const requestId = `MED-${currentYear}-${randomHex}`;
  
  req.headers['x-request-id'] = requestId;
  res.setHeader('x-request-id', requestId);
  next();
});

// Middleware: Authenticate JWT Token
const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const requestId = req.headers['x-request-id'] as string;

  if (authHeader) {
    const token = authHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded: any) => {
      if (err) {
        return res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN', message: 'Invalid or expired authentication token.' },
          requestId
        });
      }
      req.headers['x-user-id'] = decoded.userId;
      req.headers['x-user-role'] = decoded.role;
      if (decoded.hospitalId) {
        req.headers['x-user-hospital-id'] = decoded.hospitalId;
      }
      next();
    });
  } else {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Authentication token is required.' },
      requestId
    });
  }
};

// Generic proxy function using built-in fetch
async function proxyRequest(serviceUrl: string, path: string, req: Request, res: Response) {
  const requestId = req.headers['x-request-id'] as string;
  const url = `${serviceUrl}${path}`;
  
  // Forward custom headers
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-request-id': requestId,
  };
  if (req.headers['x-user-id']) headers['x-user-id'] = req.headers['x-user-id'] as string;
  if (req.headers['x-user-role']) headers['x-user-role'] = req.headers['x-user-role'] as string;
  if (req.headers['x-user-hospital-id']) headers['x-user-hospital-id'] = req.headers['x-user-hospital-id'] as string;

  try {
    const response = await fetch(url, {
      method: req.method,
      headers: headers,
      body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error: any) {
    console.error(`Gateway Proxy Error to ${url}:`, error.message);
    res.status(502).json({
      success: false,
      error: { code: 'BAD_GATEWAY', message: `Failed to reach service endpoint.` },
      requestId
    });
  }
}

// ─── GATEWAY ROUTES ───

// Public Auth routes
app.use('/api/auth', (req: Request, res: Response) => {
  proxyRequest(SERVICES.auth, req.path, req, res);
});

// Secured Medical Intake routes
app.use('/api/medical', authenticateJWT, (req: Request, res: Response) => {
  proxyRequest(SERVICES.medical, req.path, req, res);
});

// Secured Prediction routes
app.use('/api/prediction', authenticateJWT, (req: Request, res: Response) => {
  proxyRequest(SERVICES.prediction, req.path, req, res);
});

// Secured Location / Doctor routes
app.use('/api/doctors', authenticateJWT, (req: Request, res: Response) => {
  proxyRequest(SERVICES.doctors, req.path, req, res);
});

// Secured Alerts / Maps routes
app.use('/api/alerts', authenticateJWT, (req: Request, res: Response) => {
  proxyRequest(SERVICES.alerts, req.path, req, res);
});

// Secured Medical Documents (Prescriptions / EMR) routes
app.use('/api/prescription', authenticateJWT, (req: Request, res: Response) => {
  proxyRequest(SERVICES.document, `/prescription${req.path}`, req, res);
});
app.use('/api/emr', authenticateJWT, (req: Request, res: Response) => {
  proxyRequest(SERVICES.document, `/emr${req.path}`, req, res);
});

// Multipart file uploads proxy using native HTTP streams
app.post('/api/upload-image', (req: Request, res: Response) => {
  const targetUrl = new URL(`${SERVICES.document}/api/upload-image/`);
  const connector = http.request({
    hostname: targetUrl.hostname,
    port: targetUrl.port,
    path: targetUrl.pathname,
    method: 'POST',
    headers: req.headers
  }, (targetResponse) => {
    res.writeHead(targetResponse.statusCode || 200, targetResponse.headers);
    targetResponse.pipe(res);
  });
  
  req.pipe(connector);
  
  connector.on('error', (err) => {
    console.error("Gateway Upload Proxy Error: ", err.message);
    res.status(502).json({
      success: false,
      error: { code: 'BAD_GATEWAY', message: 'Failed to upload image through gateway.' }
    });
  });
});

// Root Gateway endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'E-Sanjivini API Gateway active.',
    requestId: req.headers['x-request-id']
  });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const requestId = req.headers['x-request-id'] as string;
  res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_SERVER_ERROR', message: 'Something went wrong inside the gateway.' },
    requestId
  });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
});
