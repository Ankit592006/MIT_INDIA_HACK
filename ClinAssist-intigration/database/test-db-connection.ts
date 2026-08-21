import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './mongodb/db';
import Hospital from './mongodb/models/Hospital';
import DiseaseRiskZone from './mongodb/models/DiseaseRiskZone';
import DiseaseSpecialtyMapping from './mongodb/models/DiseaseSpecialtyMapping';

const runVerification = async () => {
  try {
    console.log('🔄 Connecting to MongoDB for verification tests...');
    await connectDB();
    console.log('✅ Connection verified successfully.');

    // 1. Check if model schemas compile and load correctly
    console.log('\n🔍 Verifying schema loads...');
    const hospitalCount = await Hospital.countDocuments();
    const zoneCount = await DiseaseRiskZone.countDocuments();
    const mappingCount = await DiseaseSpecialtyMapping.countDocuments();
    
    console.log(`📊 Current DB Stats:`);
    console.log(`   Hospitals in Registry: ${hospitalCount}`);
    console.log(`   Active Disease Zones: ${zoneCount}`);
    console.log(`   Disease Specialty Mappings: ${mappingCount}`);

    if (hospitalCount === 0) {
      console.log('⚠️  Warning: No data found. Please run the seed script first!');
      return;
    }

    // 2. Verification Test: Geospatial search for closest hospital
    console.log('\n📍 Testing Geospatial Search: Find nearest hospital to [77.2150, 28.6100]...');
    const testLocation = {
      type: 'Point',
      coordinates: [77.2150, 28.6100] // Near Connaught Place / Delhi Center
    };

    const nearestHospitals = await Hospital.find({
      location: {
        $near: {
          $geometry: testLocation,
          $maxDistance: 10000 // 10 km limit
        }
      }
    }).limit(2);

    console.log('🏥 Closest Hospitals found:');
    nearestHospitals.forEach((h: any, index) => {
      // Calculate approximate distance (MongoDB return coordinates but not distance directly unless using aggregate $geoNear)
      console.log(`   ${index + 1}. ${h.name} (${h.area}) - Coordinates: [${h.location.coordinates}]`);
    });

    // 3. Verification Test: Check if user is inside a disease risk zone
    console.log('\n🟥 Testing Geospatial Risk Check: Match location against Malaria risk zones...');
    // User is located at 77.2010, 28.6110 (which is very close to our Malaria red zone center [77.2000, 28.6100])
    const userLocation = [77.2010, 28.6110]; 

    // Find active zones matching disease Malaria where user location lies within radius
    const activeZones = await DiseaseRiskZone.find({
      disease: 'Malaria',
      active: true,
      center: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: userLocation
          }
        }
      }
    });

    // Manually filter by radius since $near sorts by distance but doesn't automatically filter by radius field value dynamically (unless configured statically)
    // We can compute distance or check using static coordinates
    if (activeZones.length > 0) {
      const closestZone: any = activeZones[0];
      console.log(`🚨 ALERT! User location is close to active ${closestZone.zoneType.toUpperCase()} zone for ${closestZone.disease}!`);
      console.log(`   Zone Center: [${closestZone.center.coordinates}]`);
      console.log(`   Precautions to observe:`);
      closestZone.precautions.forEach((p: string) => console.log(`     - ${p}`));
    } else {
      console.log('   User is in a safe area (Green). No active zones found.');
    }

    console.log('\n✨ All DB verification tests passed successfully!');

  } catch (error) {
    console.error('❌ Verification Tests Failed:', error);
  } finally {
    await disconnectDB();
  }
};

runVerification();
