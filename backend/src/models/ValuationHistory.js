import mongoose from 'mongoose';

const valuationHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    inputSpecs: { type: Object, required: true },
    predictionResult: { type: Object, required: true },
  },
  { timestamps: true }
);

export const ValuationHistory = mongoose.model('ValuationHistory', valuationHistorySchema);
