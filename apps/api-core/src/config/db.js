import { PrismaClient } from '@prisma/client';
import mongoose from 'mongoose';
import { cleanString, isNullOrWhitespace } from '../utils/helpers.js';

const globalForDb = globalThis;

export const prisma =
  globalForDb.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.prisma = prisma;
}

export async function connectMongo() {
  if (mongoose.connection.readyState === 1) return;

  const mongoUri = cleanString(process.env.MONGODB_URI);
  if (isNullOrWhitespace(mongoUri)) {
    const err = new Error('MONGODB_URI is missing or blank in apps/api-core/.env.');
    err.statusCode = 503;
    throw err;
  }

  if (!globalForDb.mongoPromise) {
    globalForDb.mongoPromise = mongoose
      .connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
      .catch((err) => {
        globalForDb.mongoPromise = null;
        throw err;
      });
  }
  await globalForDb.mongoPromise;
}