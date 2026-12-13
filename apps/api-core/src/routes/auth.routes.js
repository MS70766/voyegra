import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function setAuthCookie(res, userId) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('voyegra_token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { fullName, email, password } = req.validatedBody;
    const normalizedEmail = email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { fullName, email: normalizedEmail, passwordHash }
    });

    await prisma.loginAudit.create({
      data: {
        userId: user.id,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || 'unknown'
      }
    });

    setAuthCookie(res, user.id);
    res.status(201).json({
      user: { id: user.id, fullName: user.fullName, email: user.email }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

    if (!user || user.isDeleted) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    await prisma.loginAudit.create({
      data: {
        userId: user.id,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || 'unknown'
      }
    });

    setAuthCookie(res, user.id);
    res.json({
      user: { id: user.id, fullName: user.fullName, email: user.email }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me (Used by React on page refresh to check active session)
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const savedCount = await prisma.savedDestination.count({
      where: { userId: req.user.id }
    });
    res.json({ user: req.user, savedCount });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.clearCookie('voyegra_token');
  res.json({ message: 'Signed out successfully' });
});

// DELETE /api/auth/account (Soft-deletes user + records permanent audit log)
router.delete('/account', requireAuth, async (req, res, next) => {
  try {
    const reason = req.body?.reason || 'User requested account deletion';

    await prisma.$transaction([
      prisma.user.update({
        where: { id: req.user.id },
        data: { isDeleted: true, deletedAt: new Date() }
      }),
      prisma.deletedAccountLog.create({
        data: {
          userId: req.user.id,
          email: req.user.email,
          reason
        }
      })
    ]);

    res.clearCookie('voyegra_token');
    res.json({ message: 'Account deactivated and audit log recorded.' });
  } catch (err) {
    next(err);
  }
});

export default router;