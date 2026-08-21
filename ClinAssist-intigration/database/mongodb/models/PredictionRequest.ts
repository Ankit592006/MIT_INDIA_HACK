import mongoose, { Schema, Document } from 'mongoose';

export interface IPredictionRequest extends Document {
  requestId: string;
  userId?: mongoose.Types.ObjectId;
  symptoms: string[];
  previousSymptoms: string[];
  medicalHistory: string[];
  allergies: string[];
  age: number;
  durationDays: number;
  photoUrl?: string;
  voiceTranscript?: string;
  timestamp: Date;
}

const PredictionRequestSchema: Schema = new Schema({
  requestId: { type: String, required: true, unique: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  symptoms: [{ type: String }],
  previousSymptoms: [{ type: String }],
  medicalHistory: [{ type: String }],
  allergies: [{ type: String }],
  age: { type: Number, required: true },
  durationDays: { type: Number, default: 0 },
  photoUrl: { type: String },
  voiceTranscript: { type: String },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.models.PredictionRequest || mongoose.model<IPredictionRequest>('PredictionRequest', PredictionRequestSchema);
