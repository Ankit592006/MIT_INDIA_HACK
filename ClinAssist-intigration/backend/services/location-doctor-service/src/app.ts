import express, { Request, Response, NextFunction } from 'express';
import { connectDB } from '../../../../database/mongodb/db';
import Hospital from '../../../../database/mongodb/models/Hospital';
import Doctor from '../../../../database/mongodb/models/Doctor';
import User from '../../../../database/mongodb/models/User';
import DoctorHospitalMapping from '../../../../database/mongodb/models/DoctorHospitalMapping';
import DiseaseSpecialtyMapping from '../../../../database/mongodb/models/DiseaseSpecialtyMapping';

const app = express();
const PORT = process.env.LOCATION_DOCTOR_SERVICE_PORT || 5004;

app.use(express.json());

// Database connection
connectDB();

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

// POST /search
app.post('/search', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  const { latitude, longitude, predictedDisease, riskLevel } = req.body;

  if (!latitude || !longitude) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Latitude and longitude are required.' },
      requestId
    });
  }

  try {
    // 1. Resolve required specialty from mapping
    let requiredSpecialty = 'General Medicine'; // Default fallback
    if (predictedDisease) {
      const mapping = await DiseaseSpecialtyMapping.findOne({ disease: predictedDisease });
      if (mapping) {
        requiredSpecialty = mapping.requiredSpecialty;
      }
    }

    console.log(`[Location Service] Disease: "${predictedDisease}" -> Specialty: "${requiredSpecialty}"`);

    // 2. Geospatial Search: Find hospitals near coordinates
    const userPoint = {
      type: 'Point',
      coordinates: [parseFloat(longitude), parseFloat(latitude)] // [longitude, latitude]
    };

    // Find hospitals within 20km (20000 meters)
    let hospitals = await Hospital.find({
      location: {
        $near: {
          $geometry: userPoint,
          $maxDistance: 20000
        }
      }
    });

    // Fallback if no hospitals found nearby: return all hospitals to avoid empty mock list
    if (hospitals.length === 0) {
      console.log('[Location Service] No hospitals found within 20km. Returning all hospitals as fallback.');
      hospitals = await Hospital.find({}).limit(5);
    }

    // 3. For each hospital, fetch mapped doctors with matching specialty
    const results = [];
    for (const hospital of hospitals) {
      const mappings = await DoctorHospitalMapping.find({ hospitalId: hospital._id })
        .populate({
          path: 'doctorId',
          model: Doctor,
          populate: {
            path: 'userId',
            model: User,
            select: 'name email mobileNumber'
          }
        });

      const matchedDoctors = mappings
        .map((m: any) => m.doctorId)
        .filter((d: any) => d && d.specialization.toLowerCase() === requiredSpecialty.toLowerCase());

      // If no doctor matches specialty, fallback to any doctor mapped to this hospital
      const doctorList = matchedDoctors.length > 0 
        ? matchedDoctors 
        : mappings.map((m: any) => m.doctorId).filter((d: any) => d !== null);

      results.push({
        hospital: {
          id: hospital._id,
          name: hospital.name,
          address: hospital.contactInfo.address,
          phone: hospital.contactInfo.phone,
          coordinates: hospital.location.coordinates,
          specialties: hospital.specialties
        },
        specialtyMatch: matchedDoctors.length > 0,
        availableDoctors: doctorList.map((d: any) => ({
          doctorId: d._id,
          name: d.userId.name,
          email: d.userId.email,
          specialization: d.specialization,
          experienceYears: d.experienceYears
        }))
      });
    }

    return res.status(200).json({
      success: true,
      requestId,
      data: results
    });

  } catch (error: any) {
    console.error('[Location Service] Search Failure:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'SEARCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /doctors (List all seeded doctors)
app.get('/doctors', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  try {
    const mappings = await DoctorHospitalMapping.find({})
      .populate({
        path: 'doctorId',
        model: Doctor,
        populate: {
          path: 'userId',
          model: User,
          select: 'name email mobileNumber'
        }
      })
      .populate({
        path: 'hospitalId',
        model: Hospital
      });

    return res.status(200).json({
      success: true,
      requestId,
      data: mappings
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /hospitals (List all hospitals)
app.get('/hospitals', requireAuth, async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string;
  try {
    const hospitals = await Hospital.find({});
    return res.status(200).json({
      success: true,
      requestId,
      data: hospitals
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /hospitals/:id (Single hospital details)
app.get('/hospitals/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const requestId = req.headers['x-request-id'] as string;
  try {
    const hospital = await Hospital.findById(id);
    if (!hospital) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Hospital not found.' },
        requestId
      });
    }
    return res.status(200).json({
      success: true,
      requestId,
      data: hospital
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /hospitals/name/:name (Fetch hospital details by name regex search)
app.get('/hospitals/name/:name', requireAuth, async (req: Request, res: Response) => {
  const { name } = req.params;
  const requestId = req.headers['x-request-id'] as string;
  try {
    const nameStr = String(name);
    const escapedName = nameStr.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const hospital = await Hospital.findOne({ name: { $regex: new RegExp(escapedName, 'i') } });
    if (!hospital) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Hospital matching "${name}" not found.` },
        requestId
      });
    }
    return res.status(200).json({
      success: true,
      requestId,
      data: hospital
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: error.message },
      requestId
    });
  }
});

// GET /doctors/email/:email (Fetch doctor details by email)
app.get('/doctors/email/:email', requireAuth, async (req: Request, res: Response) => {
  const { email } = req.params;
  const requestId = req.headers['x-request-id'] as string;
  try {
    const user = await User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `User with email "${email}" not found.` },
        requestId
      });
    }

    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Doctor profile not found for user "${email}".` },
        requestId
      });
    }

    // Find the mapped hospital mapping
    const mapping = await DoctorHospitalMapping.findOne({ doctorId: doctor._id }).populate({
      path: 'hospitalId',
      model: Hospital
    });

    return res.status(200).json({
      success: true,
      requestId,
      data: {
        doctorId: doctor._id,
        name: user.name,
        email: user.email,
        mobileNumber: user.mobileNumber,
        specialization: doctor.specialization,
        experienceYears: doctor.experienceYears,
        hospital: mapping ? mapping.hospitalId : null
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

app.listen(PORT, () => {
  console.log(`📍 Location & Doctor Service running on port ${PORT}`);
});
