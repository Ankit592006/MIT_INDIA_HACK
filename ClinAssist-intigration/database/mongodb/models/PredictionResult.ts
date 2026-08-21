import mongoose, { Schema, Document } from 'mongoose';

export interface IPredictionResult extends Document {
  requestId: string;
  userId?: mongoose.Types.ObjectId;
  predictedDisease: {
    name: string;
    confidence: number;
  };
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  modelVersion: string;
  inputReference?: mongoose.Types.ObjectId;
  timestamp: Date;
}

const PredictionResultSchema: Schema = new Schema({
  requestId: { type: String, required: true, unique: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  predictedDisease: {
    name: { type: String, required: true },
    confidence: { type: Number, required: true }
  },
  riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
  modelVersion: { type: String, required: true, default: 'v1' },
  inputReference: { type: Schema.Types.ObjectId, ref: 'MedicalIntake', index: true },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.models.PredictionResult || mongoose.model<IPredictionResult>('PredictionResult', PredictionResultSchema);
