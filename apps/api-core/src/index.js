import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { prisma, connectMongo } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import checkoutRoutes from './routes/checkout.routes.js';
import webhookRoutes from './routes/webhooks.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { withTimestamp } from './utils/helpers.js';

dotenv.config();

const app = express();

// 1. Raw body parser strictly for MockGateway webhook signature verification (must come BEFORE express.json)
app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhookRoutes);

// 2. Security & CORS (credentials: true is mandatory for HttpOnly cookies)
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
  })
);

// 3. Body & Cookie Parsers
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// 4. Rate Limiter on Auth Routes
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  message: withTimestamp({ error: 'Too many authentication attempts. Please try again in a minute.' })
});
app.use('/api/auth', authLimiter);

// 5. Health Check & Application Routes
app.get('/api/health', async (_req, res, next) => {
  try {
    await connectMongo();
    res.set('Cache-Control', 'no-store');
    res.json(withTimestamp({ status: 'ok', service: 'voyegra-api-core' }));
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/checkout', checkoutRoutes);

// 6. Structured JSON 404 Catch-All & Global Error Handler (Must be last)
app.use((_req, res) => {
  res.status(404).json(withTimestamp({ error: 'Endpoint not found.' }));
});
app.use(errorHandler);

if (!process.env.VERCEL) {
  const PORT = Number(process.env.PORT) || 5000;
  const server = app.listen(PORT, () => {
    console.log(`Voyegra API Core running at http://localhost:${PORT}`);
  });

  // Prevent silent duplicate-instance collisions on the same port
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use by another running instance. Exiting.`);
      process.exit(1);
    }
    throw err;
  });

  // Graceful database cleanup on shutdown
  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

export default app;