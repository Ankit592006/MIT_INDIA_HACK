import mongoose, { Schema, Document } from 'mongoose';

export interface IModelLog extends Document {
  requestId: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error';
  message: string;
  details?: Record<string, any>;
}

const ModelLogSchema: Schema = new Schema({
  requestId: { type: String, required: true, index: true },
  timestamp: { type: Date, default: Date.now, required: true, index: true },
  level: { type: String, enum: ['info', 'warn', 'error'], required: true },
  message: { type: String, required: true },
  details: { type: Schema.Types.Mixed }
});

export default mongoose.models.ModelLog || mongoose.model<IModelLog>('ModelLog', ModelLogSchema);
