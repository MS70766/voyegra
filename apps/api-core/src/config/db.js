import { PrismaClient } from '@prisma/client';
import mongoose from 'mongoose';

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
  if (mongoose.connection.readyState >= 1) return;
  if (!globalForDb.mongoPromise) {
    globalForDb.mongoPromise = mongoose.connect(process.env.MONGODB_URI);
  }
  await globalForDb.mongoPromise;
}