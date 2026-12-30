import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const devFallback = 'dev_fallback_secret_change_in_production';
const jwtSecret = process.env.JWT_SECRET || (nodeEnv === 'production' ? '' : devFallback);

if (nodeEnv === 'production') {
  if (!jwtSecret || jwtSecret.length < 32 || jwtSecret === devFallback) {
    throw new Error('FATAL: JWT_SECRET must be set to a strong secret (>= 32 chars) in production.');
  }
}

export const env = {
  port: parseInt(process.env.PORT || '5000', 10),
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  mlServiceUrl: process.env.ML_SERVICE_URL || 'http://localhost:8000',
  mlTimeoutMs: parseInt(process.env.ML_TIMEOUT_MS || '15000', 10),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  nodeEnv,
};
