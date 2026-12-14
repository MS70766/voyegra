import { Prisma } from '@prisma/client';
import mongoose from 'mongoose';
import { withTimestamp } from '../utils/helpers.js';

export function errorHandler(err, _req, res, _next) {
  console.error('[API Error]:', err);

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json(withTimestamp({ error: 'Malformed JSON request payload.' }));
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json(withTimestamp({ error: 'A record with this unique value already exists.' }));
    }
    if (err.code === 'P2025') {
      return res.status(404).json(withTimestamp({ error: 'Requested record was not found.' }));
    }
    if (err.code === 'P1001') {
      return res.status(503).json(withTimestamp({ error: 'Relational database temporarily unreachable.' }));
    }
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json(withTimestamp({ error: `Invalid identifier format for field '${err.path}'.` }));
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json(withTimestamp({ error: 'Document validation failed.', details: err.message }));
  }
  if (
    err.name === 'MongoServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoParseError'
  ) {
    return res.status(503).json(
      withTimestamp({
        error: 'MongoDB connection failed. Check MONGODB_URI and IP whitelist in MongoDB Atlas.',
        detail: err.message
      })
    );
  }

  const status = err.statusCode || 500;
  const isDev = process.env.NODE_ENV !== 'production';
  return res.status(status).json(
    withTimestamp({
      error: status === 500 ? 'Internal server error' : err.message,
      ...(isDev && status === 500 ? { detail: err.message } : {})
    })
  );
}