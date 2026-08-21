import mongoose, { Schema, Document } from 'mongoose';

export interface IAggregatedCase extends Document {
  disease: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude] of aggregated center
  };
  caseCount: number;
  timeWindowStart: Date;
  timeWindowEnd: Date;
}

const AggregatedCaseSchema: Schema = new Schema({
  disease: { type: String, required: true, index: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point', required: true },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  caseCount: { type: Number, required: true, default: 1 },
  timeWindowStart: { type: Date, required: true, index: true },
  timeWindowEnd: { type: Date, required: true }
});

// Enable geospatial queries on the aggregated location
AggregatedCaseSchema.index({ location: '2dsphere' });
// Compounded index for spatial-temporal querying
AggregatedCaseSchema.index({ disease: 1, timeWindowStart: 1 });

export default mongoose.models.AggregatedCase || mongoose.model<IAggregatedCase>('AggregatedCase', AggregatedCaseSchema);
