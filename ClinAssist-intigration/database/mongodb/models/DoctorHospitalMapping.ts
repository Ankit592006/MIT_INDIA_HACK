import mongoose, { Schema, Document } from 'mongoose';

export interface IAvailability {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string; // e.g. "09:00"
  endTime: string;   // e.g. "17:00"
}

export interface IDoctorHospitalMapping extends Document {
  doctorId: mongoose.Types.ObjectId;
  hospitalId: mongoose.Types.ObjectId;
  availability: IAvailability[];
  createdAt: Date;
  updatedAt: Date;
}

const AvailabilitySchema = new Schema({
  day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true }
}, { _id: false });

const DoctorHospitalMappingSchema: Schema = new Schema(
  {
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', required: true, index: true },
    availability: [AvailabilitySchema]
  },
  { timestamps: true }
);

// Ensure a doctor is mapped to a hospital only once
DoctorHospitalMappingSchema.index({ doctorId: 1, hospitalId: 1 }, { unique: true });

export default mongoose.models.DoctorHospitalMapping || mongoose.model<IDoctorHospitalMapping>('DoctorHospitalMapping', DoctorHospitalMappingSchema);
