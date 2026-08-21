import mongoose, { Schema, Document } from 'mongoose';

export interface IMedicalIntake extends Document {
  userId?: mongoose.Types.ObjectId;
  requestId: string;
  symptoms: string[];
  symptomDescription: string;
  medicalHistory: string[];
  allergies: string[];
  symptomDurationDays: number;
  weightKg?: number;
  heightCm?: number;
  age: number;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  inputSources: string[]; // e.g. ['chat', 'voice', 'photo']
  language: string;       // e.g. 'en', 'hi'
  photoUrl?: string;
  timestamp: Date;
}

const MedicalIntakeSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  requestId: { type: String, required: true, unique: true, index: true },
  symptoms: [{ type: String }],
  symptomDescription: { type: String, default: '' },
  medicalHistory: [{ type: String }],
  allergies: [{ type: String }],
  symptomDurationDays: { type: Number, default: 0 },
  weightKg: { type: Number },
  heightCm: { type: Number },
  age: { type: Number, required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: false } // [longitude, latitude]
  },
  inputSources: [{ type: String }],
  language: { type: String, default: 'en' },
  photoUrl: { type: String },
  timestamp: { type: Date, default: Date.now }
});

// Create 2dsphere index for location-based intake grouping
MedicalIntakeSchema.index({ location: '2dsphere' });

export default mongoose.models.MedicalIntake || mongoose.model<IMedicalIntake>('MedicalIntake', MedicalIntakeSchema);
