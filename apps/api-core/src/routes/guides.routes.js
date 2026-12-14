import express from 'express';
import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import {
  cleanString,
  isNullOrWhitespace,
  parseSafeInt,
  equalsIgnoreCase,
  formatCurrency,
  createTtlCache,
  withTimestamp
} from '../utils/helpers.js';

const router = express.Router();
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Short TTL cache for guide directory (invalidated on any slot booking/cancellation)
const guidesDirectoryCache = createTtlCache(60 * 1000, 100);

function getTodayUtcDateStr() {
  return new Date().toISOString().split('T')[0];
}

function isValidFutureOrTodayDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(dateStr)) return false;
  return dateStr >= getTodayUtcDateStr();
}

function formatSlot(slot) {
  return {
    id: slot.id,
    guideId: slot.guideId,
    slotDate: slot.slotDate,
    startTime: slot.startTime,
    endTime: slot.endTime,
    timeWindow: `${slot.startTime} – ${slot.endTime}`,
    durationHours: slot.durationHours,
    priceInr: slot.priceInr,
    formattedPriceInr: formatCurrency(slot.priceInr, 'INR'),
    isBooked: slot.isBooked
  };
}

// GET /api/guides?city=Vadodara&language=Hindi&date=2026-12-20&page=1&limit=20
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cityFilter = cleanString(req.query.city);
    const languageFilter = cleanString(req.query.language);
    const dateFilter = cleanString(req.query.date);
    const page = parseSafeInt(req.query.page, 1, 1, 50);
    const limit = parseSafeInt(req.query.limit, 20, 1, 50);

    if (!isNullOrWhitespace(dateFilter) && !isValidFutureOrTodayDate(dateFilter)) {
      return res.status(400).json(withTimestamp({ error: 'Date must be YYYY-MM-DD and cannot be in the past.' }));
    }

    const todayStr = getTodayUtcDateStr();
    const { data: rawGuides, cacheStatus } = await guidesDirectoryCache.getOrSet('guides:all', async () => {
      return prisma.guide.findMany({
        include: {
          slots: {
            where: { slotDate: { gte: todayStr }, isBooked: false },
            orderBy: [{ slotDate: 'asc' }, { startTime: 'asc' }]
          }
        },
        orderBy: [{ rating: 'desc' }, { fullName: 'asc' }]
      });
    });

    // Functional LINQ-style pipeline
    const processed = rawGuides
      .filter((g) => isNullOrWhitespace(cityFilter) || equalsIgnoreCase(g.city, cityFilter))
      .filter(
        (g) =>
          isNullOrWhitespace(languageFilter) ||
          (Array.isArray(g.languages) && g.languages.some((lang) => equalsIgnoreCase(lang, languageFilter)))
      )
      .map((g) => {
        const matchingSlots = (g.slots || [])
          .filter((s) => !s.isBooked && s.slotDate >= todayStr)
          .filter((s) => isNullOrWhitespace(dateFilter) || s.slotDate === dateFilter)
          .map(formatSlot);

        return {
          id: g.id,
          fullName: g.fullName,
          city: g.city,
          languages: g.languages,
          specialties: g.specialties,
          bio: g.bio,
          hourlyRateInr: g.hourlyRateInr,
          formattedHourlyRate: `${formatCurrency(g.hourlyRateInr, 'INR')}/hr`,
          rating: g.rating,
          isVerified: g.isVerified,
          availableSlotCount: matchingSlots.length,
          upcomingSlots: matchingSlots.slice(0, 6)
        };
      })
      .filter((g) => isNullOrWhitespace(dateFilter) || g.availableSlotCount > 0);

    const start = (page - 1) * limit;
    const paginated = processed.slice(start, start + limit);

    res.set('Cache-Control', 'private, max-age=30');
    res.set('X-Cache', cacheStatus);
    return res.json(
      withTimestamp({
        meta: { page, limit, totalCount: processed.length, hasMore: start + paginated.length < processed.length },
        count: paginated.length,
        guides: paginated
      })
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/guides/:guideId/slots?date=2026-12-20
router.get('/:guideId/slots', requireAuth, async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const guideId = cleanString(req.params.guideId);
    if (!UUID_REGEX.test(guideId)) {
      return res.status(400).json(withTimestamp({ error: 'Invalid guide UUID format.' }));
    }

    const dateFilter = cleanString(req.query.date);
    if (!isNullOrWhitespace(dateFilter) && !isValidFutureOrTodayDate(dateFilter)) {
      return res.status(400).json(withTimestamp({ error: 'Date must be YYYY-MM-DD and cannot be in the past.' }));
    }

    const guide = await prisma.guide.findUnique({ where: { id: guideId } });
    if (!guide) {
      return res.status(404).json(withTimestamp({ error: 'Local guide not found.' }));
    }

    const todayStr = getTodayUtcDateStr();
    const slots = await prisma.guideSlot.findMany({
      where: {
        guideId,
        slotDate: !isNullOrWhitespace(dateFilter) ? dateFilter : { gte: todayStr }
      },
      orderBy: [{ slotDate: 'asc' }, { startTime: 'asc' }]
    });

    const formattedSlots = slots.map((s) => ({
      ...formatSlot(s),
      bookedByCurrentUser: s.isBooked && s.bookedByUserId === req.user.id
    }));

    return res.json(
      withTimestamp({
        guide: {
          id: guide.id,
          fullName: guide.fullName,
          city: guide.city,
          languages: guide.languages,
          specialties: guide.specialties,
          hourlyRateInr: guide.hourlyRateInr,
          rating: guide.rating
        },
        count: formattedSlots.length,
        slots: formattedSlots
      })
    );
  } catch (err) {
    next(err);
  }
});

// POST /api/guides/slots/:slotId/book (Thread-safe lock-free Compare-And-Swap + compensating rollback)
router.post('/slots/:slotId/book', requireAuth, async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const slotId = cleanString(req.params.slotId);
    if (!UUID_REGEX.test(slotId)) {
      return res.status(400).json(withTimestamp({ error: 'Invalid guide slot UUID format.' }));
    }

    const slot = await prisma.guideSlot.findUnique({
      where: { id: slotId },
      include: { guide: true }
    });

    if (!slot) {
      return res.status(404).json(withTimestamp({ error: 'Guide time slot not found.' }));
    }

    if (slot.slotDate < getTodayUtcDateStr()) {
      return res.status(400).json(withTimestamp({ error: 'Cannot book a guide slot in the past.' }));
    }

    if (slot.isBooked) {
      return res.status(409).json(
        withTimestamp({
          error:
            slot.bookedByUserId === req.user.id
              ? 'You have already reserved this guide slot.'
              : 'This guide slot is already booked. Please select another time window.'
        })
      );
    }

    const bookingId = crypto.randomUUID();
    const bookedAt = new Date();

    // Lock-free atomic Compare-And-Swap: succeeds for at most ONE concurrent caller
    const claimed = await prisma.guideSlot.updateMany({
      where: {
        id: slot.id,
        isBooked: false
      },
      data: {
        isBooked: true,
        bookedByUserId: req.user.id,
        bookingId,
        bookedAt
      }
    });

    if (claimed.count === 0) {
      return res.status(409).json(
        withTimestamp({
          error: 'Another traveler just claimed this slot. Please pick a different time window.'
        })
      );
    }

    // Create linked PENDING booking record; release the slot atomically if booking creation fails
    let booking;
    try {
      booking = await prisma.booking.create({
        data: {
          id: bookingId,
          userId: req.user.id,
          bookingType: 'GUIDE',
          referenceId: slot.id,
          amountPaid: slot.priceInr,
          stripeSessionId: `pending_guide_${crypto.randomUUID()}`,
          status: 'PENDING'
        }
      });
    } catch (bookingErr) {
      await prisma.guideSlot.updateMany({
        where: { id: slot.id, bookingId },
        data: { isBooked: false, bookedByUserId: null, bookingId: null, bookedAt: null }
      });
      throw bookingErr;
    }

    guidesDirectoryCache.invalidate('guides:all');

    return res.status(201).json(
      withTimestamp({
        message: 'Guide slot reserved. Complete payment via /api/checkout/create-session to confirm.',
        bookingId: booking.id,
        amountInr: slot.priceInr,
        formattedAmountInr: formatCurrency(slot.priceInr, 'INR'),
        guide: {
          id: slot.guide.id,
          fullName: slot.guide.fullName,
          city: slot.guide.city
        },
        slot: {
          ...formatSlot({ ...slot, isBooked: true }),
          bookedAt: bookedAt.toISOString()
        }
      })
    );
  } catch (err) {
    next(err);
  }
});

// POST /api/guides/slots/:slotId/cancel (Lock-free atomic slot release by booking owner)
router.post('/slots/:slotId/cancel', requireAuth, async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const slotId = cleanString(req.params.slotId);
    if (!UUID_REGEX.test(slotId)) {
      return res.status(400).json(withTimestamp({ error: 'Invalid guide slot UUID format.' }));
    }

    const slot = await prisma.guideSlot.findUnique({ where: { id: slotId } });
    if (!slot || !slot.isBooked || slot.bookedByUserId !== req.user.id) {
      return res.status(404).json(withTimestamp({ error: 'Active guide reservation not found for your account.' }));
    }

    if (slot.slotDate < getTodayUtcDateStr()) {
      return res.status(400).json(withTimestamp({ error: 'Past guide reservations cannot be canceled.' }));
    }

    const previousBookingId = slot.bookingId;

    const released = await prisma.guideSlot.updateMany({
      where: {
        id: slot.id,
        isBooked: true,
        bookedByUserId: req.user.id
      },
      data: {
        isBooked: false,
        bookedByUserId: null,
        bookingId: null,
        bookedAt: null
      }
    });

    if (released.count > 0 && !isNullOrWhitespace(previousBookingId)) {
      await prisma.booking.updateMany({
        where: { id: previousBookingId, userId: req.user.id, status: 'PENDING' },
        data: { status: 'FAILED' }
      });
    }

    guidesDirectoryCache.invalidate('guides:all');

    return res.json(
      withTimestamp({
        canceled: released.count > 0,
        slotId: slot.id
      })
    );
  } catch (err) {
    next(err);
  }
});

export default router;