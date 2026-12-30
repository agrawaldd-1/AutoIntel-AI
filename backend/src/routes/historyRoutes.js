import { Router } from 'express';
import { getValuationHistory, getRecommendationHistory } from '../controllers/historyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/valuations', requireAuth, getValuationHistory);
router.get('/recommendations', requireAuth, getRecommendationHistory);

export default router;
