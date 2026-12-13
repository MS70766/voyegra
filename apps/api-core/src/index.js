import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import { connectMongo } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();

// 1. Security & CORS (credentials: true is mandatory for HttpOnly cookies)
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
  })
);

// 2. Body & Cookie Parsers
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// 3. Rate Limiter on Auth Routes
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  message: { error: 'Too many authentication attempts. Please try again in a minute.' }
});
app.use('/api/auth', authLimiter);

// 4. Health Check & Routes
app.get('/api/health', async (_req, res) => {
  await connectMongo();
  res.json({ status: 'ok', service: 'voyegra-api-core' });
});

app.use('/api/auth', authRoutes);

// 5. Global Error Handler (Must be last)
app.use(errorHandler);

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Voyegra API Core running at http://localhost:${PORT}`);
  });
}

export default app;