import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../mongodb/db';
import User from '../mongodb/models/User';
import Doctor from '../mongodb/models/Doctor';
import Hospital from '../mongodb/models/Hospital';
import DoctorHospitalMapping from '../mongodb/models/DoctorHospitalMapping';
import DiseaseSpecialtyMapping from '../mongodb/models/DiseaseSpecialtyMapping';
import ZoneConfiguration from '../mongodb/models/ZoneConfiguration';
import TravelRule from '../mongodb/models/TravelRule';
import DiseaseRiskZone from '../mongodb/models/DiseaseRiskZone';

// Seeding Data
const seedData = async () => {
  try {
    await connectDB();
    console.log('🧹 Clearing existing collections...');
    
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Hospital.deleteMany({});
    await DoctorHospitalMapping.deleteMany({});
    await DiseaseSpecialtyMapping.deleteMany({});
    await ZoneConfiguration.deleteMany({});
    await TravelRule.deleteMany({});
    await DiseaseRiskZone.deleteMany({});

    console.log('✅ Collections cleared.');

    // 1. Seed Users (Admins, Doctors, Patients, Hospital Admins)
    console.log('👥 Seeding Users...');
    const passwordHash = '$2b$10$w8.sQZg8o3w.oN.9g/T7E.Q/pGkO37k6.N7mE3cWpC1WjFfD/aQ1u';
    const aiimsHospitalId = new mongoose.Types.ObjectId();

    const users = await User.insertMany([
      {
        name: 'Dr. Jane Smith',
        email: 'jane.smith@esanjivini.gov.in',
        passwordHash,
        role: 'doctor',
        status: 'approved',
        age: 42,
        mobileNumber: '+919876543210'
      },
      {
        name: 'Dr. Ramesh Kumar',
        email: 'ramesh.kumar@esanjivini.gov.in',
        passwordHash,
        role: 'doctor',
        status: 'approved',
        age: 50,
        mobileNumber: '+919876543211'
      },
      {
        name: 'Rahul Sharma',
        email: 'rahul.sharma@example.com',
        passwordHash,
        role: 'patient',
        status: 'approved',
        age: 28,
        mobileNumber: '+919876543212'
      },
      {
        name: 'AIIMS Hospital Admin',
        email: 'hospital@esanjivini.gov.in',
        passwordHash,
        role: 'hospital',
        status: 'approved',
        age: 45,
        mobileNumber: '+919999999999',
        hospitalId: aiimsHospitalId
      },
      {
        name: 'Admin User',
        email: 'admin@esanjivini.gov.in',
        passwordHash,
        role: 'admin',
        status: 'approved',
        age: 35,
        mobileNumber: '+919876543213'
      }
    ]);

    // 2. Seed Doctors
    console.log('🩺 Seeding Doctors...');
    const doctors = await Doctor.insertMany([
      {
        userId: users[0]._id,
        specialization: 'Infectious Diseases',
        licenseNumber: 'MCI-12345',
        experienceYears: 15,
        location: { type: 'Point', coordinates: [77.2090, 28.6139] } // New Delhi
      },
      {
        userId: users[1]._id,
        specialization: 'General Medicine',
        licenseNumber: 'MCI-67890',
        experienceYears: 22,
        location: { type: 'Point', coordinates: [77.2200, 28.6250] } // Connaught Place
      }
    ]);

    // 3. Seed Hospitals (ABDM Health Facility Specs)
    console.log('🏥 Seeding Hospitals...');
    const hospitals = await Hospital.insertMany([
      {
        _id: aiimsHospitalId,
        name: 'All India Institute of Medical Sciences (AIIMS)',
        location: { type: 'Point', coordinates: [77.2100, 28.5672] }, // South Delhi
        specialties: ['Infectious Diseases', 'Cardiology', 'Neurology', 'General Medicine'],
        contactInfo: {
          phone: '+911126588500',
          email: 'directory@aiims.edu',
          address: 'Ansari Nagar, New Delhi, Delhi 110029'
        },
        area: 'Ansari Nagar'
      },
      {
        name: 'Safdarjung Hospital',
        location: { type: 'Point', coordinates: [77.2075, 28.5700] }, // Next to AIIMS
        specialties: ['General Medicine', 'Pediatrics', 'Infectious Diseases', 'Gastroenterology'],
        contactInfo: {
          phone: '+911126730000',
          email: 'info@safdarjunghospital.nic.in',
          address: 'Ansari Nagar East, New Delhi, Delhi 110029'
        },
        area: 'Ansari Nagar East'
      },
      {
        name: 'Ram Manohar Lohia Hospital (RML)',
        location: { type: 'Point', coordinates: [77.2017, 28.6253] }, // Near Connaught Place
        specialties: ['General Medicine', 'Pulmonology', 'Dermatology'],
        contactInfo: {
          phone: '+911123365525',
          email: 'admin@rmlh.nic.in',
          address: 'Baba Kharak Singh Marg, Connaught Place, New Delhi, Delhi 110001'
        },
        area: 'Connaught Place'
      }
    ]);

    // 4. Seed Doctor-Hospital Mappings
    console.log('🔗 Mapping Doctors to Hospitals...');
    await DoctorHospitalMapping.insertMany([
      {
        doctorId: doctors[0]._id,
        hospitalId: hospitals[0]._id,
        availability: [
          { day: 'Monday', startTime: '09:00', endTime: '13:00' },
          { day: 'Wednesday', startTime: '09:00', endTime: '13:00' },
          { day: 'Friday', startTime: '09:00', endTime: '13:00' }
        ]
      },
      {
        doctorId: doctors[1]._id,
        hospitalId: hospitals[2]._id,
        availability: [
          { day: 'Tuesday', startTime: '10:00', endTime: '16:00' },
          { day: 'Thursday', startTime: '10:00', endTime: '16:00' }
        ]
      }
    ]);

    // 5. Seed Disease-Specialty Mappings
    console.log('🗺️  Mapping Diseases to Specialties...');
    await DiseaseSpecialtyMapping.insertMany([
      { disease: 'Malaria', requiredSpecialty: 'Infectious Diseases' },
      { disease: 'Dengue', requiredSpecialty: 'Infectious Diseases' },
      { disease: 'Cholera', requiredSpecialty: 'Gastroenterology' },
      { disease: 'COVID-19', requiredSpecialty: 'Pulmonology' },
      { disease: 'Typhoid', requiredSpecialty: 'General Medicine' },
      { disease: 'Influenza', requiredSpecialty: 'General Medicine' }
    ]);

    // 6. Seed Zone Configurations
    console.log('⚙️  Seeding Zone Configurations...');
    await ZoneConfiguration.insertMany([
      {
        disease: 'Malaria',
        red: { radiusKm: 3.0, thresholdCount: 20 },
        yellow: { radiusKm: 7.0, thresholdCount: 8 },
        green: { radiusKm: 15.0, thresholdCount: 1 }
      },
      {
        disease: 'COVID-19',
        red: { radiusKm: 5.0, thresholdCount: 50 },
        yellow: { radiusKm: 10.0, thresholdCount: 15 },
        green: { radiusKm: 25.0, thresholdCount: 2 }
      },
      {
        disease: 'Cholera',
        red: { radiusKm: 2.0, thresholdCount: 10 },
        yellow: { radiusKm: 5.0, thresholdCount: 4 },
        green: { radiusKm: 10.0, thresholdCount: 1 }
      }
    ]);

    // 7. Seed Travel Rules
    console.log('✈️  Seeding Travel Rules...');
    await TravelRule.insertMany([
      {
        destinationZone: 'red',
        diseaseCategory: 'Vector-Borne (Malaria/Dengue)',
        outbreakIntensity: 'high',
        advisoryText: 'High vector concentration. Sleep under mosquito nets, apply DEET repellents, and avoid standing water. Avoid non-essential travel.',
        actionItem: 'avoid'
      },
      {
        destinationZone: 'red',
        diseaseCategory: 'Respiratory (COVID-19/Influenza)',
        outbreakIntensity: 'high',
        advisoryText: 'High transmission rate. Mandatory N95 masks, avoid crowded indoor events, seek booster vaccination before travelling.',
        actionItem: 'restrict'
      },
      {
        destinationZone: 'yellow',
        diseaseCategory: 'Vector-Borne (Malaria/Dengue)',
        outbreakIntensity: 'medium',
        advisoryText: 'Moderate activity. Precautionary repellents and protective clothing recommended.',
        actionItem: 'precaution'
      },
      {
        destinationZone: 'yellow',
        diseaseCategory: 'Water-Borne (Cholera/Typhoid)',
        outbreakIntensity: 'medium',
        advisoryText: 'Boil drinking water, avoid raw street foods, wash hands frequently with soap.',
        actionItem: 'precaution'
      },
      {
        destinationZone: 'green',
        diseaseCategory: 'Any',
        outbreakIntensity: 'low',
        advisoryText: 'Normal operations. Practice general hygiene and routine vaccinations.',
        actionItem: 'allow'
      }
    ]);

    // 8. Seed Disease Risk Zones (Hotspots)
    console.log('🔴 Seeding Active Risk Zones (Hotspots)...');
    await DiseaseRiskZone.insertMany([
      {
        disease: 'Malaria',
        zoneType: 'red',
        center: { type: 'Point', coordinates: [77.2000, 28.6100] }, // Near Delhi center
        radiusKm: 3.0,
        precautions: [
          'Use insecticide-treated bed nets (ITNs)',
          'Apply insect repellents containing DEET or Picaridin',
          'Wear long-sleeved shirts and long pants',
          'Eliminate pools of stagnant water around living areas'
        ],
        travelAdvisory: 'Avoid unnecessary travel to this sector due to active local Malaria outbreaks.',
        active: true
      },
      {
        disease: 'Cholera',
        zoneType: 'yellow',
        center: { type: 'Point', coordinates: [77.2400, 28.5800] }, // East/South East Delhi
        radiusKm: 5.0,
        precautions: [
          'Drink only boiled or chemically treated water',
          'Avoid street vendor food and unpeeled fruits',
          'Wash hands thoroughly with soap before meals'
        ],
        travelAdvisory: 'Exercise caution and carry water purification tablets.',
        active: true
      }
    ]);

    console.log('🚀 Seeding Database Completed Successfully!');
  } catch (error) {
    console.error('❌ Seeding Database Failed:', error);
  } finally {
    await disconnectDB();
  }
};

seedData();
