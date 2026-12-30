import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { mlClient } from './services/mlClient.js';
import authRoutes from './routes/authRoutes.js';
import mlRoutes from './routes/mlRoutes.js';
import historyRoutes from './routes/historyRoutes.js';

const app = express();

app.use(helmet());
const allowedOrigins = env.frontendUrl.split(',').map((o) => o.trim()).filter(Boolean);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      if (env.nodeEnv !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'autointel-backend', environment: env.nodeEnv });
});

app.get('/api/health/live', (req, res) => {
  res.json({ status: 'live', service: 'autointel-backend' });
});

app.get('/api/health/ready', async (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  if (!dbReady) {
    return res.status(503).json({
      status: 'not_ready',
      mongodb: 'disconnected',
      error: 'MongoDB Atlas is not connected',
    });
  }
  try {
    const ml = await mlClient.ready();
    return res.json({ status: 'ready', service: 'autointel-backend', mongodb: 'connected', ml });
  } catch (err) {
    return res.status(err.status || 503).json({
      status: 'not_ready',
      mongodb: 'connected',
      error: err.message,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/history', historyRoutes);

app.use(errorHandler);

export default app;
