import mongoose from 'mongoose';

const recommendationHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    preferences: { type: Object, required: true },
    totalCandidates: { type: Number, default: 0 },
    topResults: { type: Array, default: [] },
  },
  { timestamps: true }
);

export const RecommendationHistory = mongoose.model('RecommendationHistory', recommendationHistorySchema);
