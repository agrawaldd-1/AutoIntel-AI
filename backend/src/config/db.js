import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  if (!env.mongodbUri) {
    console.warn('MONGODB_URI not set; running without database connection.');
    return false;
  }
  try {
    await mongoose.connect(env.mongodbUri);
    console.log('Connected to MongoDB Atlas successfully.');
    return true;
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    return false;
  }
}
