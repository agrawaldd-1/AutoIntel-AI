import mongoose from 'mongoose';
import { mlClient } from '../services/mlClient.js';
import { ValuationHistory } from '../models/ValuationHistory.js';
import { RecommendationHistory } from '../models/RecommendationHistory.js';
import { predictSchema, recommendSchema, similarSchema } from '../validators/schemas.js';

export async function getMetadata(req, res, next) {
  try {
    const data = await mlClient.metadata();
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

export async function getSegments(req, res, next) {
  try {
    const data = await mlClient.segments();
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

export async function predictPrice(req, res, next) {
  try {
    const parsed = predictSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid vehicle specifications', details: parsed.error.flatten() });
    }
    const prediction = await mlClient.predict(parsed.data);

    if (req.user?.id && mongoose.connection.readyState === 1) {
      await ValuationHistory.create({
        userId: req.user.id,
        inputSpecs: parsed.data,
        predictionResult: prediction,
      }).catch(() => {});
    }

    return res.json(prediction);
  } catch (err) {
    return next(err);
  }
}

export async function recommendCars(req, res, next) {
  try {
    const parsed = recommendSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid recommendation preferences', details: parsed.error.flatten() });
    }
    const result = await mlClient.recommend(parsed.data);

    if (req.user?.id && mongoose.connection.readyState === 1) {
      await RecommendationHistory.create({
        userId: req.user.id,
        preferences: parsed.data,
        totalCandidates: result.total_candidates,
        topResults: (result.recommendations || []).slice(0, 5),
      }).catch(() => {});
    }

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

export async function similarCars(req, res, next) {
  try {
    const parsed = similarSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid similarity request', details: parsed.error.flatten() });
    }
    const data = await mlClient.similar(parsed.data);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}
