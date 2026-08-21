import mongoose, { Schema, Document } from 'mongoose';

export interface ITravelRule extends Document {
  destinationZone: 'red' | 'yellow' | 'green';
  diseaseCategory: string;
  outbreakIntensity: 'low' | 'medium' | 'high';
  advisoryText: string;
  actionItem: 'allow' | 'precaution' | 'restrict' | 'avoid';
  createdAt: Date;
  updatedAt: Date;
}

const TravelRuleSchema: Schema = new Schema(
  {
    destinationZone: { type: String, enum: ['red', 'yellow', 'green'], required: true },
    diseaseCategory: { type: String, required: true, index: true },
    outbreakIntensity: { type: String, enum: ['low', 'medium', 'high'], required: true },
    advisoryText: { type: String, required: true },
    actionItem: { type: String, enum: ['allow', 'precaution', 'restrict', 'avoid'], required: true }
  },
  { timestamps: true }
);

// Unique rule composition
TravelRuleSchema.index({ destinationZone: 1, diseaseCategory: 1, outbreakIntensity: 1 }, { unique: true });

export default mongoose.models.TravelRule || mongoose.model<ITravelRule>('TravelRule', TravelRuleSchema);
