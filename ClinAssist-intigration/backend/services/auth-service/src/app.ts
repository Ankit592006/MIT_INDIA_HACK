import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB } from '../../../../database/mongodb/db';
import User from '../../../../database/mongodb/models/User';
import Hospital from '../../../../database/mongodb/models/Hospital';
import Doctor from '../../../../database/mongodb/models/Doctor';
import DoctorHospitalMapping from '../../../../database/mongodb/models/DoctorHospitalMapping';

const app = express();
const PORT = process.env.AUTH_SERVICE_PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_esanjivini_2026';

app.use(express.json());

// Database connection
connectDB();

// Helper: Standard Response
function sendResponse(res: Response, status: number, success: boolean, dataOrError: any, requestId: string) {
  if (success) {
    return res.status(status).json({ success: true, data: dataOrError, requestId });
  } else {
    return res.status(status).json({ success: false, error: dataOrError, requestId });
  }
}

// ─── ROUTES ───

// POST /register
app.post('/register', async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const { name, email, password, confirmPassword, age, mobileNumber, role, hospitalId, hospitalName } = req.body;

  if (!name || !email || !password || !confirmPassword) {
    return sendResponse(res, 400, false, { code: 'VALIDATION_ERROR', message: 'Name, email, password, and confirmPassword are required.' }, requestId);
  }

  if (password !== confirmPassword) {
    return sendResponse(res, 400, false, { code: 'VALIDATION_ERROR', message: 'Passwords do not match.' }, requestId);
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendResponse(res, 400, false, { code: 'ALREADY_EXISTS', message: 'User with this email already exists.' }, requestId);
    }

    let resolvedHospitalId = hospitalId;
    if (role === 'hospital' && hospitalName && !resolvedHospitalId) {
      const escapedHospitalName = hospitalName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const hospitalObj = await Hospital.findOne({ name: { $regex: new RegExp(escapedHospitalName, 'i') } });
      if (hospitalObj) {
        resolvedHospitalId = hospitalObj._id;
      } else {
        return sendResponse(res, 404, false, { code: 'NOT_FOUND', message: `Hospital matching name "${hospitalName}" not found.` }, requestId);
      }
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      passwordHash,
      role: role || 'patient',
      status: role === 'doctor' ? 'pending' : 'approved', // Doctors need admin approval
      age,
      mobileNumber,
      hospitalId: role === 'hospital' ? resolvedHospitalId : undefined
    });

    return sendResponse(res, 201, true, {
      userId: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      status: newUser.status,
      hospitalId: newUser.hospitalId
    }, requestId);
  } catch (error: any) {
    return sendResponse(res, 500, false, { code: 'INTERNAL_ERROR', message: error.message }, requestId);
  }
});

// POST /login
app.post('/login', async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const { email, password } = req.body;

  if (!email || !password) {
    return sendResponse(res, 400, false, { code: 'VALIDATION_ERROR', message: 'Email and password are required.' }, requestId);
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return sendResponse(res, 401, false, { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' }, requestId);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendResponse(res, 401, false, { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' }, requestId);
    }

    if (user.status !== 'approved') {
      return sendResponse(res, 403, false, { code: 'PENDING_APPROVAL', message: 'Your account is pending administrator approval.' }, requestId);
    }

    let resolvedHospitalId = user.hospitalId;
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id });
      if (doctor) {
        const mapping = await DoctorHospitalMapping.findOne({ doctorId: doctor._id });
        if (mapping) {
          resolvedHospitalId = mapping.hospitalId;
        }
      }
    } else if (user.role === 'hospital' && !resolvedHospitalId) {
      const hospitals = await Hospital.find({});
      for (const h of hospitals) {
        const cleanHospitalName = h.name.toLowerCase();
        const words = cleanHospitalName.match(/[a-z]{3,}/g) || [];
        const skipWords = ['hospital', 'medical', 'institute', 'sciences', 'all', 'india', 'and', 'the', 'of', 'for'];
        const uniqueWords = words.filter((w: string) => !skipWords.includes(w));
        const searchWords = uniqueWords.length > 0 ? uniqueWords : words;
        
        const matchesName = searchWords.some((w: string) => user.name.toLowerCase().includes(w));
        const matchesEmail = searchWords.some((w: string) => user.email.toLowerCase().includes(w));
        
        if (matchesName || matchesEmail) {
          resolvedHospitalId = h._id;
          await User.findByIdAndUpdate(user._id, { hospitalId: h._id });
          break;
        }
      }
    }

    const token = jwt.sign({ userId: user._id, role: user.role, hospitalId: resolvedHospitalId }, JWT_SECRET, { expiresIn: '1d' });

    return sendResponse(res, 200, true, {
      token,
      user: {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hospitalId: resolvedHospitalId
      }
    }, requestId);
  } catch (error: any) {
    return sendResponse(res, 500, false, { code: 'INTERNAL_ERROR', message: error.message }, requestId);
  }
});

// POST /google (OAuth mock/abstraction)
app.post('/google', async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const { googleId, email, name } = req.body;

  if (!googleId || !email || !name) {
    return sendResponse(res, 400, false, { code: 'VALIDATION_ERROR', message: 'googleId, email, and name are required.' }, requestId);
  }

  try {
    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (!user) {
      // Auto-register google user
      const fakePassword = await bcrypt.hash(Math.random().toString(36), 10);
      user = await User.create({
        name,
        email,
        passwordHash: fakePassword,
        googleId,
        role: 'patient',
        status: 'approved'
      });
    } else if (!user.googleId) {
      // Link google account to existing email user
      user.googleId = googleId;
      await user.save();
    }

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

    return sendResponse(res, 200, true, {
      token,
      user: {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }, requestId);
  } catch (error: any) {
    return sendResponse(res, 500, false, { code: 'INTERNAL_ERROR', message: error.message }, requestId);
  }
});

// GET /me
app.get('/me', async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const userId = req.headers['x-user-id'] as string;

  try {
    const user = await User.findById(userId).select('-passwordHash');
    if (!user) {
      return sendResponse(res, 404, false, { code: 'NOT_FOUND', message: 'User not found.' }, requestId);
    }
    return sendResponse(res, 200, true, user, requestId);
  } catch (error: any) {
    return sendResponse(res, 500, false, { code: 'INTERNAL_ERROR', message: error.message }, requestId);
  }
});

// POST /logout
app.post('/logout', (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  return sendResponse(res, 200, true, { message: 'Logged out successfully.' }, requestId);
});

app.listen(PORT, () => {
  console.log(`🔒 Auth Service running on port ${PORT}`);
});
