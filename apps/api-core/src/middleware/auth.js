import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.voyegra_token;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, fullName: true, isDeleted: true }
    });

    if (!user || user.isDeleted) {
      res.clearCookie('voyegra_token');
      return res.status(401).json({ error: 'Account inactive or not found.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
}