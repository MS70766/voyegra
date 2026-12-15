import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const getJwtSecret = () => process.env.JWT_SECRET || 'voyegra_prod_jwt_secret_2026_key';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters')
});

function setAuthCookie(res, userId) {
  const token = jwt.sign({ userId }, getJwtSecret(), { expiresIn: '7d' });
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  res.cookie('voyegra_token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  return token;
}

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { fullName, email, password } = req.validatedBody;
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { fullName: fullName.trim(), email: normalizedEmail, passwordHash }
    });

    await prisma.loginAudit.create({
      data: {
        userId: user.id,
        ipAddress: String(req.ip || 'unknown').slice(0, 64),
        userAgent: String(req.headers['user-agent'] || 'unknown').slice(0, 250)
      }
    }).catch(() => {});

    const token = setAuthCookie(res, user.id);
    return res.status(201).json({
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });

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
        ipAddress: String(req.ip || 'unknown').slice(0, 64),
        userAgent: String(req.headers['user-agent'] || 'unknown').slice(0, 250)
      }
    }).catch(() => {});

    const token = setAuthCookie(res, user.id);
    return res.json({
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', validate(forgotPasswordSchema), async (req, res, next) => {
  try {
    const { email, newPassword } = req.validatedBody;
    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user || user.isDeleted) {
      return res.status(404).json({ error: 'No active account found with that email address.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash }
    });

    return res.json({
      message: 'Password updated successfully. You can now sign in with your new password.'
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const savedCount = await prisma.savedDestination.count({
      where: { userId: req.user.id }
    });
    return res.json({ user: req.user, savedCount });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  res.clearCookie('voyegra_token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax'
  });
  return res.json({ message: 'Signed out successfully' });
});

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
    return res.json({ message: 'Account deactivated and audit log recorded.' });
  } catch (err) {
    next(err);
  }
});

export default router;