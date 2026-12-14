import express from 'express';
import crypto from 'crypto';
import { prisma } from '../config/db.js';
import {
  cleanString,
  isNullOrWhitespace,
  timingSafeCompare,
  equalsIgnoreCase,
  createTtlCache,
  withTimestamp
} from '../utils/helpers.js';

const router = express.Router();
const processedEventsCache = createTtlCache(60 * 60 * 1000, 1000);

function extractWebhookSignature(req) {
  const stripeHeader = cleanString(req.headers['stripe-signature']);
  if (!isNullOrWhitespace(stripeHeader)) {
    const parts = stripeHeader.split(',').map((p) => cleanString(p));
    const timestampPart = parts.find((p) => p.startsWith('t='));
    const v1Part = parts.find((p) => p.startsWith('v1='));
    if (v1Part) {
      return {
        signature: v1Part.slice(3),
        signedPayload: timestampPart
          ? `${timestampPart.slice(2)}.${req.body.toString('utf8')}`
          : req.body.toString('utf8')
      };
    }
  }

  const mockHeader = cleanString(req.headers['x-mockgateway-signature']);
  if (!isNullOrWhitespace(mockHeader)) {
    return {
      signature: mockHeader.replace(/^sha256=/i, ''),
      signedPayload: req.body
    };
  }

  return { signature: '', signedPayload: req.body };
}

// POST /api/webhooks/mockgateway (Mounted with express.raw({ type: 'application/json' }) in src/index.js)
router.post('/mockgateway', async (req, res, next) => {
  res.set('Cache-Control', 'no-store');

  try {
    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).json(withTimestamp({ error: 'Webhook requires raw byte payload.' }));
    }

    // Enforce constant-time HMAC verification only when MOCKGATEWAY_WEBHOOK_SECRET is configured
    const webhookSecret = cleanString(process.env.MOCKGATEWAY_WEBHOOK_SECRET);
    if (!isNullOrWhitespace(webhookSecret)) {
      const { signature, signedPayload } = extractWebhookSignature(req);
      if (isNullOrWhitespace(signature)) {
        return res.status(400).json(withTimestamp({ error: 'Missing webhook signature header.' }));
      }

      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(signedPayload)
        .digest('hex');

      if (!timingSafeCompare(expectedSignature, signature)) {
        return res.status(401).json(withTimestamp({ error: 'Invalid webhook signature.' }));
      }
    }

    let payload;
    try {
      payload = JSON.parse(req.body.toString('utf8'));
    } catch {
      return res.status(400).json(withTimestamp({ error: 'Malformed webhook JSON body.' }));
    }

    const eventId = cleanString(req.headers['x-mockgateway-event-id'] || payload.id);
    const eventType = cleanString(payload.type || payload.event);
    const paymentObj = payload.data?.object || payload.payment || payload;
    const gatewayPaymentId = cleanString(paymentObj?.id || paymentObj?.payment_id || payload.payment_id);
    const bookingId = cleanString(paymentObj?.metadata?.bookingId || payload.metadata?.bookingId);

    const successEvents = [
      'payment_intent.succeeded',
      'checkout.session.completed',
      'payment.succeeded',
      'payment.success',
      'payment.captured'
    ];
    const failureEvents = [
      'payment_intent.payment_failed',
      'payment.failed',
      'payment.declined',
      'payment.canceled'
    ];

    const isSuccess = successEvents.some((e) => equalsIgnoreCase(e, eventType));
    const isFailure = failureEvents.some((e) => equalsIgnoreCase(e, eventType));

    if ((isSuccess || isFailure) && (!isNullOrWhitespace(gatewayPaymentId) || !isNullOrWhitespace(bookingId))) {
      const targetStatus = isSuccess ? 'CONFIRMED' : 'FAILED';
      const dedupeKey = eventId || `${targetStatus}:${gatewayPaymentId || bookingId}`;

      await processedEventsCache.getOrSet(dedupeKey, async () => {
        const whereClause = !isNullOrWhitespace(bookingId)
          ? { id: bookingId, status: 'PENDING' }
          : { stripeSessionId: gatewayPaymentId, status: 'PENDING' };

        await prisma.booking.updateMany({
          where: whereClause,
          data: { status: targetStatus }
        });
        return true;
      });
    }

    return res.json(withTimestamp({ received: true }));
  } catch (err) {
    next(err);
  }
});

export default router;