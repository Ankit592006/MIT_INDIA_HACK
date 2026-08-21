import mongoose, { Schema, Document } from 'mongoose';

export interface IDiseaseSpecialtyMapping extends Document {
  disease: string;
  requiredSpecialty: string;
  createdAt: Date;
  updatedAt: Date;
}

const DiseaseSpecialtyMappingSchema: Schema = new Schema(
  {
    disease: { type: String, required: true, unique: true, index: true },
    requiredSpecialty: { type: String, required: true, index: true }
  },
  { timestamps: true }
);

export default mongoose.models.DiseaseSpecialtyMapping || mongoose.model<IDiseaseSpecialtyMapping>('DiseaseSpecialtyMapping', DiseaseSpecialtyMappingSchema);
