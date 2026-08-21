import mongoose, { Schema, Document } from 'mongoose';

export interface IMedicalDocument extends Document {
  userId: mongoose.Types.ObjectId;
  requestId: string;
  documentType: 'prescription' | 'emr';
  content: Record<string, any>;
  fileUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MedicalDocumentSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    requestId: { type: String, required: true, index: true },
    documentType: { type: String, enum: ['prescription', 'emr'], required: true },
    content: { type: Schema.Types.Mixed, required: true },
    fileUrl: { type: String }
  },
  { timestamps: true }
);

export default mongoose.models.MedicalDocument || mongoose.model<IMedicalDocument>('MedicalDocument', MedicalDocumentSchema);
