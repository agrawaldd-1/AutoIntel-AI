import mongoose from 'mongoose';
import { ValuationHistory } from '../models/ValuationHistory.js';
import { RecommendationHistory } from '../models/RecommendationHistory.js';

export async function getValuationHistory(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ items: [] });
    }
    const items = await ValuationHistory.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(30);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

export async function getRecommendationHistory(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ items: [] });
    }
    const items = await RecommendationHistory.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(30);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}
