import mongoose, { Schema, Document } from 'mongoose';

export interface IDiseaseRiskZone extends Document {
  disease: string;
  zoneType: 'red' | 'yellow' | 'green';
  center: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  radiusKm: number;
  precautions: string[];
  travelAdvisory?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DiseaseRiskZoneSchema: Schema = new Schema(
  {
    disease: { type: String, required: true, index: true },
    zoneType: { type: String, enum: ['red', 'yellow', 'green'], required: true },
    center: {
      type: { type: String, enum: ['Point'], default: 'Point', required: true },
      coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    radiusKm: { type: Number, required: true },
    precautions: [{ type: String }],
    travelAdvisory: { type: String },
    active: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

// Geospatial index on the center point
DiseaseRiskZoneSchema.index({ center: '2dsphere' });
// Compound index for matching disease zones
DiseaseRiskZoneSchema.index({ disease: 1, active: 1 });

export default mongoose.models.DiseaseRiskZone || mongoose.model<IDiseaseRiskZone>('DiseaseRiskZone', DiseaseRiskZoneSchema);
