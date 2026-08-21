import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'patient' | 'doctor' | 'admin' | 'hospital';
  status: 'approved' | 'pending';
  googleId?: string;
  age?: number;
  mobileNumber?: string;
  hospitalId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['patient', 'doctor', 'admin', 'hospital'], default: 'patient', required: true },
    status: { type: String, enum: ['approved', 'pending'], default: 'pending', required: true },
    googleId: { type: String, index: true },
    age: { type: Number },
    mobileNumber: { type: String, trim: true },
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', index: true }
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
