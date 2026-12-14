import express from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  cleanString,
  isNullOrWhitespace,
  parseSafeInt,
  equalsIgnoreCase,
  createTtlCache,
  withTimestamp
} from '../utils/helpers.js';

const router = express.Router();
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_CATEGORIES = ['ATTRACTION', 'HOTEL', 'FOOD', 'TRANSIT', 'CUSTOM'];

// Per-user lock-free TTL cache (invalidated immediately on POST/PATCH/DELETE)
const userPinsCache = createTtlCache(2 * 60 * 1000, 500);

const coordinateSchema = z
  .number({ invalid_type_error: 'Coordinate must be a valid number' })
  .refine((val) => Number.isFinite(val), 'Coordinate cannot be NaN or Infinity');

const createPinSchema = z.object({
  title: z
    .string()
    .transform((v) => cleanString(v))
    .pipe(z.string().min(1, 'Pin title cannot be empty or whitespace').max(120)),
  city: z
    .string()
    .optional()
    .nullable()
    .transform((v) => cleanString(v) || null),
  country: z
    .string()
    .optional()
    .nullable()
    .transform((v) => cleanString(v) || 'India'),
  category: z
    .string()
    .optional()
    .transform((v) => {
      const upper = cleanString(v).toUpperCase();
      return ALLOWED_CATEGORIES.includes(upper) ? upper : 'ATTRACTION';
    }),
  latitude: coordinateSchema.refine((lat) => lat >= -90 && lat <= 90, 'Latitude must be between -90 and 90'),
  longitude: coordinateSchema.refine((lng) => lng >= -180 && lng <= 180, 'Longitude must be between -180 and 180'),
  notes: z
    .string()
    .optional()
    .nullable()
    .transform((v) => {
      const cleaned = cleanString(v);
      return cleaned.length > 0 ? cleaned.slice(0, 500) : null;
    })
});

const updatePinSchema = z
  .object({
    title: z
      .string()
      .transform((v) => cleanString(v))
      .pipe(z.string().min(1, 'Pin title cannot be blank').max(120))
      .optional(),
    city: z
      .string()
      .nullable()
      .transform((v) => cleanString(v) || null)
      .optional(),
    category: z
      .string()
      .transform((v) => cleanString(v).toUpperCase())
      .refine((v) => ALLOWED_CATEGORIES.includes(v), `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`)
      .optional(),
    latitude: coordinateSchema.refine((lat) => lat >= -90 && lat <= 90, 'Latitude must be between -90 and 90').optional(),
    longitude: coordinateSchema.refine((lng) => lng >= -180 && lng <= 180, 'Longitude must be between -180 and 180').optional(),
    notes: z
      .string()
      .nullable()
      .transform((v) => {
        const cleaned = cleanString(v);
        return cleaned.length > 0 ? cleaned.slice(0, 500) : null;
      })
      .optional()
  })
  .refine((obj) => Object.keys(obj).length > 0, 'At least one updatable field must be provided.');

function roundCoord(value) {
  return Number(value.toFixed(6)); // ~0.11m precision
}

function formatPin(pin) {
  return {
    id: pin.id,
    title: pin.title,
    city: pin.city,
    country: pin.country,
    category: pin.category,
    latitude: roundCoord(pin.latitude),
    longitude: roundCoord(pin.longitude),
    coordinatesLabel: `${Math.abs(pin.latitude).toFixed(4)}° ${pin.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(pin.longitude).toFixed(4)}° ${pin.longitude >= 0 ? 'E' : 'W'}`,
    notes: pin.notes,
    createdAt: pin.createdAt.toISOString(),
    updatedAt: pin.updatedAt.toISOString()
  };
}

// GET /api/pins?city=Vadodara&category=ATTRACTION&search=palace&page=1&limit=50
router.get('/', requireAuth, async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const cityFilter = cleanString(req.query.city);
    const categoryFilter = cleanString(req.query.category);
    const searchFilter = cleanString(req.query.search).toLowerCase();
    const page = parseSafeInt(req.query.page, 1, 1, 50);
    const limit = parseSafeInt(req.query.limit, 50, 1, 100);
    const cacheKey = `pins:${req.user.id}`;

    const { data: allUserPins, cacheStatus } = await userPinsCache.getOrSet(cacheKey, async () => {
      return prisma.savedPin.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' }
      });
    });

    // Functional LINQ-style filtering & projection pipeline
    const filtered = allUserPins
      .filter((p) => isNullOrWhitespace(cityFilter) || equalsIgnoreCase(p.city, cityFilter))
      .filter((p) => isNullOrWhitespace(categoryFilter) || equalsIgnoreCase(p.category, categoryFilter))
      .filter(
        (p) =>
          isNullOrWhitespace(searchFilter) ||
          cleanString(p.title).toLowerCase().includes(searchFilter) ||
          cleanString(p.notes).toLowerCase().includes(searchFilter)
      )
      .map(formatPin);

    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    res.set('X-Cache', cacheStatus);
    return res.json(
      withTimestamp({
        meta: { page, limit, totalCount: filtered.length, hasMore: start + paginated.length < filtered.length },
        count: paginated.length,
        pins: paginated
      })
    );
  } catch (err) {
    next(err);
  }
});

// POST /api/pins (Idempotent deduplication if user double-clicks the same coordinates)
router.post('/', requireAuth, validate(createPinSchema), async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const { title, city, country, category, latitude, longitude, notes } = req.validatedBody;
    const lat = roundCoord(latitude);
    const lng = roundCoord(longitude);

    // Check if an identical pin already exists within ~11 meters (0.0001 deg) for this user
    const existing = await prisma.savedPin.findFirst({
      where: {
        userId: req.user.id,
        latitude: { gte: lat - 0.0001, lte: lat + 0.0001 },
        longitude: { gte: lng - 0.0001, lte: lng + 0.0001 }
      }
    });

    if (existing && equalsIgnoreCase(existing.title, title)) {
      return res.json(
        withTimestamp({
          alreadySaved: true,
          pin: formatPin(existing)
        })
      );
    }

    const created = await prisma.savedPin.create({
      data: {
        userId: req.user.id,
        title,
        city,
        country,
        category,
        latitude: lat,
        longitude: lng,
        notes
      }
    });

    userPinsCache.invalidate(`pins:${req.user.id}`);

    return res.status(201).json(
      withTimestamp({
        alreadySaved: false,
        pin: formatPin(created)
      })
    );
  } catch (err) {
    next(err);
  }
});

// PATCH /api/pins/:pinId
router.patch('/:pinId', requireAuth, validate(updatePinSchema), async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const pinId = cleanString(req.params.pinId);
    if (!UUID_REGEX.test(pinId)) {
      return res.status(400).json(withTimestamp({ error: 'Invalid pin UUID format.' }));
    }

    const existing = await prisma.savedPin.findFirst({
      where: { id: pinId, userId: req.user.id }
    });
    if (!existing) {
      return res.status(404).json(withTimestamp({ error: 'Saved pin not found.' }));
    }

    const updates = { ...req.validatedBody };
    if (typeof updates.latitude === 'number') updates.latitude = roundCoord(updates.latitude);
    if (typeof updates.longitude === 'number') updates.longitude = roundCoord(updates.longitude);

    const updated = await prisma.savedPin.update({
      where: { id: pinId },
      data: updates
    });

    userPinsCache.invalidate(`pins:${req.user.id}`);

    return res.json(withTimestamp({ pin: formatPin(updated) }));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/pins/:pinId
router.delete('/:pinId', requireAuth, async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const pinId = cleanString(req.params.pinId);
    if (!UUID_REGEX.test(pinId)) {
      return res.status(400).json(withTimestamp({ error: 'Invalid pin UUID format.' }));
    }

    const deleted = await prisma.savedPin.deleteMany({
      where: { id: pinId, userId: req.user.id }
    });

    if (deleted.count === 0) {
      return res.status(404).json(withTimestamp({ error: 'Saved pin not found.' }));
    }

    userPinsCache.invalidate(`pins:${req.user.id}`);

    return res.json(withTimestamp({ deleted: true, pinId }));
  } catch (err) {
    next(err);
  }
});

export default router;