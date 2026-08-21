import mongoose, { Schema, Document } from 'mongoose';

export interface IZoneDetails {
  radiusKm: number;
  thresholdCount: number; // e.g. case count triggers
}

export interface IZoneConfiguration extends Document {
  disease: string;
  red: IZoneDetails;
  yellow: IZoneDetails;
  green: IZoneDetails;
  createdAt: Date;
  updatedAt: Date;
}

const ZoneDetailsSchema = new Schema({
  radiusKm: { type: Number, required: true },
  thresholdCount: { type: Number, required: true }
}, { _id: false });

const ZoneConfigurationSchema: Schema = new Schema(
  {
    disease: { type: String, required: true, unique: true, index: true },
    red: { type: ZoneDetailsSchema, required: true },
    yellow: { type: ZoneDetailsSchema, required: true },
    green: { type: ZoneDetailsSchema, required: true }
  },
  { timestamps: true }
);

export default mongoose.models.ZoneConfiguration || mongoose.model<IZoneConfiguration>('ZoneConfiguration', ZoneConfigurationSchema);
