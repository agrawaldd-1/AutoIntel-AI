import { Router } from 'express';
import { getMetadata, getSegments, predictPrice, recommendCars, similarCars } from '../controllers/mlController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/metadata', getMetadata);
router.get('/segments', getSegments);
router.post('/predict', optionalAuth, predictPrice);
router.post('/recommend', optionalAuth, recommendCars);
router.post('/similar', similarCars);

export default router;
