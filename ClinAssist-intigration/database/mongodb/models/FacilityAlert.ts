import mongoose, { Schema, Document } from 'mongoose';

export interface IFacilityAlert extends Document {
  hospitalId: mongoose.Types.ObjectId;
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
  requestId: string;
  predictedDisease: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  symptoms: string[];
  medicalHistory: string[];
  appointmentDate: Date;
  expectedVisitTime?: Date;
  status: 'sent' | 'acknowledged' | 'discharged';
  createdAt: Date;
  updatedAt: Date;
}

const FacilityAlertSchema: Schema = new Schema(
  {
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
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
    requestId: { type: String, required: true, index: true },
    predictedDisease: { type: String, required: true },
    riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    symptoms: [{ type: String }],
    medicalHistory: [{ type: String }],
    appointmentDate: { type: Date, required: true },
    expectedVisitTime: { type: Date },
    status: { type: String, enum: ['sent', 'acknowledged', 'discharged'], default: 'sent', required: true }
  },
  { timestamps: true }
);

export default mongoose.models.FacilityAlert || mongoose.model<IFacilityAlert>('FacilityAlert', FacilityAlertSchema);
