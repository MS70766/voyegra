import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';
import { getJwtSecret } from '../routes/auth.routes.js';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const cookieToken = req.cookies?.voyegra_token || '';
    const token = bearerToken || cookieToken;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, fullName: true, isDeleted: true, createdAt: true }
    });

    if (!user || user.isDeleted) {
      return res.status(401).json({ error: 'Session invalid or account deactivated.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
  }
}