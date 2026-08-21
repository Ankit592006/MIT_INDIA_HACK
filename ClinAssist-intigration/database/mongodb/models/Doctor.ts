import mongoose, { Schema, Document } from 'mongoose';

export interface IDoctor extends Document {
  userId: mongoose.Types.ObjectId;
  specialization: string;
  licenseNumber: string;
  experienceYears: number;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    specialization: { type: String, required: true, index: true },
    licenseNumber: { type: String, required: true, unique: true },
    experienceYears: { type: Number, required: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: false }
    }
  },
  { timestamps: true }
);

// Enable geospatial queries for finding doctors directly
DoctorSchema.index({ location: '2dsphere' });

export default mongoose.models.Doctor || mongoose.model<IDoctor>('Doctor', DoctorSchema);
