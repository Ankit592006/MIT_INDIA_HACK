import mongoose, { Schema, Document } from 'mongoose';

export interface IHospitalAlert {
  requestId: string;
  patientId: mongoose.Types.ObjectId;
  patientDetails: {
    name: string;
    age: number;
    mobileNumber: string;
    email: string;
  };
  patientLocation?: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  predictedDisease: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  symptoms: string[];
  medicalHistory: string[];
  appointmentDate: Date;
  expectedVisitTime?: Date;
  status: 'sent' | 'acknowledged' | 'discharged';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IHospital extends Document {
  name: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  specialties: string[];
  contactInfo: {
    phone: string;
    email?: string;
    address: string;
  };
  area?: string;
  alerts: IHospitalAlert[];
  createdAt: Date;
  updatedAt: Date;
}

const HospitalSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point', required: true },
      coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    specialties: [{ type: String }],
    contactInfo: {
      phone: { type: String, required: true },
      email: { type: String },
      address: { type: String, required: true }
    },
    area: { type: String },
    alerts: [
      {
        requestId: { type: String, required: true },
        patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        patientDetails: {
          name: { type: String, required: true },
          age: { type: Number, required: true },
          mobileNumber: { type: String, required: true },
          email: { type: String, required: true }
        },
        patientLocation: {
          type: { type: String, enum: ['Point'], default: 'Point' },
          coordinates: { type: [Number], required: false }
        },
        predictedDisease: { type: String, required: true },
        riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
        symptoms: [{ type: String }],
        medicalHistory: [{ type: String }],
        appointmentDate: { type: Date, required: true },
        expectedVisitTime: { type: Date },
        status: { type: String, enum: ['sent', 'acknowledged', 'discharged'], default: 'sent', required: true },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

// Enable geospatial queries on the location field
HospitalSchema.index({ location: '2dsphere' });

export default mongoose.models.Hospital || mongoose.model<IHospital>('Hospital', HospitalSchema);
