import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';

import { prisma, connectMongo } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import checkoutRoutes from './routes/checkout.routes.js';
import webhookRoutes from './routes/webhooks.routes.js';
import pinRoutes from './routes/pins.routes.js';
import guideRoutes from './routes/guides.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { withTimestamp } from './utils/helpers.js';


const app = express();
app.set('trust proxy', 1);

// 1. Raw body parser strictly for MockGateway webhook signature verification
app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhookRoutes);

// 2. Security & CORS
app.use(helmet());
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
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
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json(
      withTimestamp({ error: 'Too many authentication attempts. Please try again in a minute.' })
    );
  }
});
app.get(['/', '/api'], (_req, res) => {
  res.json(
    withTimestamp({
      service: 'voyegra-api-core',
      status: 'running',
      frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
      endpoints: ['/api/health', '/api/auth/login', '/api/auth/register', '/api/catalog/flights', '/api/catalog/hotels', '/api/checkout/create-session', '/api/pins', '/api/guides']
    })
  );
});

app.use('/api/auth', authLimiter);

// 5. Health Check & Application Routes
app.get('/api/health', async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    await connectMongo();
    res.json(withTimestamp({ status: 'ok', service: 'voyegra-api-core' }));
  } catch {
    res.status(503).json(
      withTimestamp({ status: 'degraded', service: 'voyegra-api-core', error: 'Database unavailable.' })
    );
  }
});



app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/pins', pinRoutes);
app.use('/api/guides', guideRoutes);

// 6. Structured JSON 404 Catch-All & Global Error Handler
app.use((_req, res) => {
  res.status(404).json(withTimestamp({ error: 'Endpoint not found.' }));
});
app.use(errorHandler);

if (!process.env.VERCEL) {
  const PORT = Number(process.env.PORT) || 5000;
  const server = app.listen(PORT, () => {
    console.log(`Voyegra API Core running at http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use by another running instance. Exiting.`);
      process.exit(1);
    }
    throw err;
  });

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