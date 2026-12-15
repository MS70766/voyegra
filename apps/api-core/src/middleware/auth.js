import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';
import { withTimestamp } from '../utils/helpers.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'voyegra_prod_jwt_secret_2026_key';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers?.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const token = req.cookies?.voyegra_token || bearerToken;

    if (!token) {
      return res.status(401).json(withTimestamp({ error: 'Authentication required. Please sign in.' }));
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, fullName: true, email: true, isDeleted: true }
    });

    if (!user || user.isDeleted) {
      return res.status(401).json(withTimestamp({ error: 'Invalid or expired session.' }));
    }

    req.user = { id: user.id, fullName: user.fullName, email: user.email };
    next();
  } catch {
    return res.status(401).json(withTimestamp({ error: 'Invalid or expired authentication token.' }));
  }
}