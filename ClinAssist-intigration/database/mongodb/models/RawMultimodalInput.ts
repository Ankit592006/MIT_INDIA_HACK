import mongoose, { Schema, Document } from 'mongoose';

export interface IRawMultimodalInput extends Document {
  userId?: mongoose.Types.ObjectId;
  requestId: string;
  type: 'voice' | 'photo';
  fileUrl: string;
  mimeType: string;
  timestamp: Date;
}

const RawMultimodalInputSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  requestId: { type: String, required: true, index: true },
  type: { type: String, enum: ['voice', 'photo'], required: true },
  fileUrl: { type: String, required: true },
  mimeType: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.models.RawMultimodalInput || mongoose.model<IRawMultimodalInput>('RawMultimodalInput', RawMultimodalInputSchema);
