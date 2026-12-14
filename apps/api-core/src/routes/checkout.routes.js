import express from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  cleanString,
  isNullOrWhitespace,
  parseSafeInt,
  parseSafePositiveFloat,
  equalsIgnoreCase,
  formatCurrency,
  withTimestamp
} from '../utils/helpers.js';

const router = express.Router();
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const createSessionSchema = z.object({
  bookingType: z.enum(['FLIGHT', 'HOTEL', 'GUIDE']),
  referenceId: z
    .string()
    .transform((v) => cleanString(v))
    .pipe(z.string().min(1, 'Reference ID cannot be blank').max(120)),
  itemName: z
    .string()
    .transform((v) => cleanString(v))
    .pipe(z.string().min(2, 'Item name must be at least 2 characters').max(140)),
  amountInr: z
    .number()
    .int('Amount must be a whole integer in INR')
    .min(100, 'Minimum payable amount is ₹100')
    .max(1000000, 'Maximum payable amount is ₹10,00,000')
});

let cachedGatewayConfig = null;
function getGatewayConfig() {
  if (cachedGatewayConfig) return cachedGatewayConfig;

  const initUrl = cleanString(process.env.MOCKGATEWAY_INIT_URL);
  const verifyUrl = cleanString(process.env.MOCKGATEWAY_VERIFY_URL);
  const apiKey = cleanString(process.env.MOCKGATEWAY_API_KEY);
  const currency = (cleanString(process.env.MOCKGATEWAY_CURRENCY) || 'INR').toUpperCase();
  const inrToUsdRate = parseSafePositiveFloat(process.env.INR_TO_USD_RATE, 84);

  if (isNullOrWhitespace(initUrl) || isNullOrWhitespace(verifyUrl)) {
    const err = new Error('MockGateway URLs (MOCKGATEWAY_INIT_URL / MOCKGATEWAY_VERIFY_URL) are missing in .env.');
    err.statusCode = 503;
    throw err;
  }

  cachedGatewayConfig = Object.freeze({
    initUrl: initUrl.replace(/\/+$/, ''),
    verifyUrl: verifyUrl.replace(/\/+$/, ''),
    apiKey,
    currency: currency === 'USD' ? 'USD' : 'INR',
    inrToUsdRate
  });
  return cachedGatewayConfig;
}

function resolveGatewayAmount(amountInr, config) {
  if (config.currency === 'USD') {
    const usdCents = Math.max(100, Math.round((amountInr / config.inrToUsdRate) * 100));
    return {
      integerAmount: usdCents,
      currency: 'USD',
      displayAmount: formatCurrency(usdCents / 100, 'USD')
    };
  }
  return {
    integerAmount: amountInr,
    currency: 'INR',
    displayAmount: formatCurrency(amountInr, 'INR')
  };
}

async function callMockGateway(url, options) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(10000)
    });
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      const timeoutErr = new Error('Payment gateway timed out after 10 seconds. Please retry.');
      timeoutErr.statusCode = 504;
      throw timeoutErr;
    }
    const networkErr = new Error(`Unable to reach payment gateway: ${err.message}`);
    networkErr.statusCode = 502;
    throw networkErr;
  }

  const rawText = await response.text();
  let parsedBody = {};
  if (!isNullOrWhitespace(rawText)) {
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      const parseErr = new Error('Payment gateway returned a malformed non-JSON response.');
      parseErr.statusCode = 502;
      throw parseErr;
    }
  }

  if (!response.ok) {
    const upstreamReason =
      cleanString(parsedBody?.error?.message || parsedBody?.message || parsedBody?.error) ||
      `HTTP ${response.status}`;
    const gatewayErr = new Error(`Payment gateway rejected request: ${upstreamReason}`);
    gatewayErr.statusCode = response.status === 429 ? 429 : 502;
    throw gatewayErr;
  }

  return parsedBody;
}

// POST /api/checkout/create-session
router.post('/create-session', requireAuth, validate(createSessionSchema), async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const config = getGatewayConfig();
    const { bookingType, referenceId, itemName, amountInr } = req.validatedBody;
    const frontendUrl = cleanString(process.env.FRONTEND_URL) || 'http://localhost:5173';
    const gatewayAmount = resolveGatewayAmount(amountInr, config);

    // Reuse existing PENDING guide booking if created during slot reservation
    let booking = null;
    if (bookingType === 'GUIDE' && UUID_REGEX.test(referenceId)) {
      booking = await prisma.booking.findFirst({
        where: {
          userId: req.user.id,
          bookingType: 'GUIDE',
          referenceId,
          status: 'PENDING'
        },
        orderBy: { createdAt: 'desc' }
      });
    }

    if (!booking) {
      booking = await prisma.booking.create({
        data: {
          userId: req.user.id,
          bookingType,
          referenceId,
          amountPaid: amountInr,
          stripeSessionId: `pending_${crypto.randomUUID()}`,
          status: 'PENDING'
        }
      });
    }

    const headers = {
      'Content-Type': 'application/json',
      'Idempotency-Key': booking.id
    };
    if (!isNullOrWhitespace(config.apiKey)) {
      headers.Authorization = `Bearer ${config.apiKey}`;
    }

    const gatewayData = await callMockGateway(config.initUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        amount: gatewayAmount.integerAmount,
        currency: gatewayAmount.currency,
        return_url: `${frontendUrl}/booking-status?bookingId=${booking.id}`,
        cancel_url: `${frontendUrl}/booking-status?bookingId=${booking.id}`,
        receipt_email: req.user.email,
        description: `${itemName} (${bookingType})`,
        metadata: {
          bookingId: booking.id,
          userId: req.user.id,
          bookingType,
          itemName,
          amountInr: String(amountInr)
        }
      })
    });

    const gatewayPaymentId = cleanString(
      gatewayData.id ||
        gatewayData.payment_id ||
        gatewayData.session_id ||
        gatewayData.data?.id ||
        gatewayData.data?.payment_id
    );
    const checkoutUrl = cleanString(
      gatewayData.checkout_url ||
        gatewayData.payment_url ||
        gatewayData.redirect_url ||
        gatewayData.session_url ||
        gatewayData.url ||
        gatewayData.data?.checkout_url ||
        gatewayData.data?.url ||
        gatewayData.next_action?.redirect_to_url?.url
    );

    if (isNullOrWhitespace(gatewayPaymentId) || isNullOrWhitespace(checkoutUrl)) {
      const shapeErr = new Error('MockGateway response missing payment ID or hosted checkout URL.');
      shapeErr.statusCode = 502;
      throw shapeErr;
    }

    await prisma.booking.update({
      where: { id: booking.id },
      data: { stripeSessionId: gatewayPaymentId }
    });

    return res.status(201).json(
      withTimestamp({
        bookingId: booking.id,
        gatewayPaymentId,
        checkoutUrl,
        amountInr,
        formattedInr: formatCurrency(amountInr, 'INR'),
        chargedGatewayAmount: gatewayAmount.displayAmount,
        gatewayCurrency: gatewayAmount.currency
      })
    );
  } catch (err) {
    next(err);
  }
});

async function handleVerifyBooking(req, res, next) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const bookingId = cleanString(req.params.bookingId);
    if (!UUID_REGEX.test(bookingId)) {
      return res.status(400).json(withTimestamp({ error: 'Invalid booking UUID format.' }));
    }

    const booking = await prisma.booking.findFirst({
      where: { id: bookingId, userId: req.user.id }
    });

    if (!booking) {
      return res.status(404).json(withTimestamp({ error: 'Booking record not found.' }));
    }

    if (booking.status === 'CONFIRMED' || booking.status === 'FAILED' || booking.status === 'CANCELED') {
      return res.json(
        withTimestamp({
          status: booking.status,
          alreadyProcessed: true,
          booking
        })
      );
    }

    const config = getGatewayConfig();
    const headers = { Accept: 'application/json' };
    if (!isNullOrWhitespace(config.apiKey)) {
      headers.Authorization = `Bearer ${config.apiKey}`;
    }

    const verifyData = await callMockGateway(
      `${config.verifyUrl}/${encodeURIComponent(booking.stripeSessionId)}`,
      { method: 'GET', headers }
    );

    const rawStatus = cleanString(verifyData.status || verifyData.state || verifyData.data?.status);
    const successStates = ['succeeded', 'paid', 'captured', 'completed'];
    const failedStates = ['failed', 'declined', 'canceled', 'cancelled', 'expired'];

    const isSucceeded = successStates.some((s) => equalsIgnoreCase(s, rawStatus));
    const isFailed = failedStates.some((s) => equalsIgnoreCase(s, rawStatus));

    if (isSucceeded || isFailed) {
      const targetStatus = isSucceeded ? 'CONFIRMED' : 'FAILED';
      await prisma.booking.updateMany({
        where: { id: booking.id, userId: req.user.id, status: 'PENDING' },
        data: { status: targetStatus }
      });
    }

    const latestBooking = await prisma.booking.findUnique({ where: { id: booking.id } });
    return res.json(
      withTimestamp({
        status: latestBooking.status,
        gatewayStatus: rawStatus || 'processing',
        booking: latestBooking
      })
    );
  } catch (err) {
    next(err);
  }
}

// POST & GET /api/checkout/verify/:bookingId
router.post('/verify/:bookingId', requireAuth, handleVerifyBooking);
router.get('/verify/:bookingId', requireAuth, handleVerifyBooking);

// POST /api/checkout/cancel/:bookingId (Immutable audit update -> CANCELED; releases GuideSlot if applicable)
router.post('/cancel/:bookingId', requireAuth, async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const bookingId = cleanString(req.params.bookingId);
    if (!UUID_REGEX.test(bookingId)) {
      return res.status(400).json(withTimestamp({ error: 'Invalid booking UUID format.' }));
    }

    const booking = await prisma.booking.findFirst({
      where: { id: bookingId, userId: req.user.id }
    });

    if (!booking) {
      return res.status(404).json(withTimestamp({ error: 'Booking record not found.' }));
    }

    if (booking.status === 'CANCELED') {
      return res.json(
        withTimestamp({
          status: 'CANCELED',
          alreadyCanceled: true,
          booking
        })
      );
    }

    if (booking.status === 'FAILED') {
      return res.status(400).json(withTimestamp({ error: 'Failed payment attempts cannot be canceled.' }));
    }

    await prisma.booking.updateMany({
      where: { id: booking.id, userId: req.user.id },
      data: { status: 'CANCELED' }
    });

    if (booking.bookingType === 'GUIDE') {
      const slotWhere = UUID_REGEX.test(booking.referenceId)
        ? {
            OR: [{ bookingId: booking.id }, { id: booking.referenceId }],
            bookedByUserId: req.user.id
          }
        : {
            bookingId: booking.id,
            bookedByUserId: req.user.id
          };

      await prisma.guideSlot.updateMany({
        where: slotWhere,
        data: {
          isBooked: false,
          bookedByUserId: null,
          bookingId: null,
          bookedAt: null
        }
      });
    }

    const updated = await prisma.booking.findUnique({ where: { id: booking.id } });
    return res.json(
      withTimestamp({
        status: updated.status,
        booking: updated
      })
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/checkout/my-bookings
router.get('/my-bookings', requireAuth, async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  try {
    const statusFilter = cleanString(req.query.status);
    const typeFilter = cleanString(req.query.type);
    const page = parseSafeInt(req.query.page, 1, 1, 50);
    const limit = parseSafeInt(req.query.limit, 50, 1, 100);

    const rawBookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });

    const guideSlotIds = rawBookings
      .filter((b) => b.bookingType === 'GUIDE' && UUID_REGEX.test(b.referenceId))
      .map((b) => b.referenceId);

    const slots = guideSlotIds.length
      ? await prisma.guideSlot.findMany({
          where: { id: { in: guideSlotIds } },
          include: { guide: true }
        })
      : [];
    const slotById = new Map(slots.map((s) => [s.id, s]));

    const processed = rawBookings
      .filter((b) => isNullOrWhitespace(statusFilter) || equalsIgnoreCase(b.status, statusFilter))
      .filter((b) => isNullOrWhitespace(typeFilter) || equalsIgnoreCase(b.bookingType, typeFilter))
      .map((b) => {
        const slot = b.bookingType === 'GUIDE' ? slotById.get(b.referenceId) : null;
        const title = slot
          ? `Local Guide: ${slot.guide.fullName} (${slot.guide.city})`
          : `${b.bookingType} Booking — ${b.referenceId}`;
        const subtitle = slot
          ? `${slot.slotDate} · ${slot.startTime} – ${slot.endTime} (${slot.durationHours}h)`
          : `Reference: ${b.referenceId}`;

        return {
          id: b.id,
          bookingType: b.bookingType,
          referenceId: b.referenceId,
          title,
          subtitle,
          gatewayPaymentId: b.stripeSessionId,
          amountPaidInr: b.amountPaid,
          formattedAmount: formatCurrency(b.amountPaid, 'INR'),
          status: b.status,
          canCancel: b.status === 'CONFIRMED' || b.status === 'PENDING',
          createdAt: b.createdAt.toISOString()
        };
      });

    const startIndex = (page - 1) * limit;
    const paginated = processed.slice(startIndex, startIndex + limit);

    return res.json(
      withTimestamp({
        meta: {
          page,
          limit,
          totalCount: processed.length,
          hasMore: startIndex + paginated.length < processed.length
        },
        count: paginated.length,
        bookings: paginated
      })
    );
  } catch (err) {
    next(err);
  }
});

export default router;