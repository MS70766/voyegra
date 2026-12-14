import crypto from 'crypto';
import { spawn } from 'child_process';
import dotenv from 'dotenv';
import { prisma } from '../src/config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const BASE_URL = `http://localhost:${PORT}`;
const testEmail = `e2e_${Date.now()}@voyegra.test`;
let cookieHeader = '';
let createdUserId = null;
let reservedSlotId = null;
let spawnedServer = null;

function extractCookies(res) {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  if (raw.length > 0) {
    cookieHeader = raw.map((c) => c.split(';')[0]).join('; ');
  }
}

async function isServerUp() {
  try {
    const res = await fetch(`${BASE_URL}/api/health`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureServerRunning() {
  if (await isServerUp()) return;

  console.log(`Starting temporary api-core instance on port ${PORT}...`);
  spawnedServer = spawn(process.execPath, ['src/index.js'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: String(PORT) }
  });

  for (let i = 0; i < 20; i += 1) {
    await new Promise((r) => setTimeout(r, 400));
    if (await isServerUp()) return;
  }
  throw new Error(`Timed out waiting for api-core to listen on ${BASE_URL}`);
}

async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  extractCookies(res);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function run() {
  await ensureServerRunning();
  console.log(`\nRunning Voyegra E2E Verification against ${BASE_URL}...\n`);

  // 1. Health & Catalog Cities
  const health = await api('/api/health');
  if (!health.ok) throw new Error(`Health check failed: ${JSON.stringify(health.data)}`);
  console.log('[PASS] GET /api/health');

  const cities = await api('/api/catalog/cities');
  if (!cities.ok || !cities.data.flightSources?.length || !cities.data.hotelCities?.length) {
    throw new Error(`Cities check failed: ${JSON.stringify(cities.data)}`);
  }
  console.log(`[PASS] GET /api/catalog/cities (${cities.data.flightSources.length} flight origins, ${cities.data.hotelCities.length} hotel cities)`);

  // 2. Register & Cookie Session
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'E2E Test Traveler',
      email: testEmail,
      password: 'VoyegraTest@2026'
    })
  });
  if (!reg.ok || !cookieHeader) {
    throw new Error(`Auth register/cookie failed (${reg.status}): ${JSON.stringify(reg.data)}`);
  }
  const userRecord = await prisma.user.findUnique({ where: { email: testEmail } });
  createdUserId = userRecord?.id || null;
  console.log('[PASS] POST /api/auth/register (HttpOnly JWT cookie issued)');

  // 3. Flights & Hotels Search
  const flights = await api('/api/catalog/flights?from=Delhi&to=Mumbai&passengers=2&limit=5');
  if (!flights.ok || !flights.data.flights?.length) {
    throw new Error(`Flights search failed: ${JSON.stringify(flights.data)}`);
  }
  console.log(`[PASS] GET /api/catalog/flights (${flights.data.count} flights, sample total: ${flights.data.flights[0].formattedTotalInr})`);

  const hotels = await api('/api/catalog/hotels?city=Udaipur&nights=2&limit=5');
  if (!hotels.ok || !hotels.data.hotels?.length) {
    throw new Error(`Hotels search failed: ${JSON.stringify(hotels.data)}`);
  }
  console.log(`[PASS] GET /api/catalog/hotels (${hotels.data.count} hotels, sample total: ${hotels.data.hotels[0].formattedTotalInr})`);

  // 4. Saved Map Pins CRUD
  const createPin = await api('/api/pins', {
    method: 'POST',
    body: JSON.stringify({
      title: 'Laxmi Vilas Palace',
      city: 'Vadodara',
      category: 'ATTRACTION',
      latitude: 22.2939,
      longitude: 73.1917,
      notes: 'Morning heritage walk pin'
    })
  });
  if (createPin.status !== 201) throw new Error(`Create pin failed: ${JSON.stringify(createPin.data)}`);
  const pinId = createPin.data.pin.id;

  const listPins = await api('/api/pins?city=Vadodara');
  if (!listPins.ok || listPins.data.count < 1) throw new Error('List pins failed');

  const delPin = await api(`/api/pins/${pinId}`, { method: 'DELETE' });
  if (!delPin.ok) throw new Error('Delete pin failed');
  console.log('[PASS] /api/pins (POST -> GET -> DELETE)');

  // 5. Guides & Lock-Free Atomic Slot Booking
  const guides = await api('/api/guides?city=Vadodara');
  const slot = guides.data.guides?.[0]?.upcomingSlots?.[0];
  if (!guides.ok || !slot) throw new Error(`Guides lookup failed: ${JSON.stringify(guides.data)}`);

  const bookSlot = await api(`/api/guides/slots/${slot.id}/book`, { method: 'POST' });
  if (bookSlot.status !== 201) throw new Error(`Atomic slot book failed: ${JSON.stringify(bookSlot.data)}`);
  reservedSlotId = slot.id;
  const bookingId = bookSlot.data.bookingId;
  console.log(`[PASS] POST /api/guides/slots/:id/book (Reserved ${slot.slotDate} ${slot.timeWindow}, bookingId: ${bookingId})`);

  // 6. Live MockGateway Checkout Session + Webhook Confirmation
  const checkout = await api('/api/checkout/create-session', {
    method: 'POST',
    body: JSON.stringify({
      bookingType: 'GUIDE',
      referenceId: slot.id,
      itemName: 'Vadodara Heritage Walk with Rohan Desai',
      amountInr: bookSlot.data.amountInr
    })
  });
  if (checkout.status !== 201 || !checkout.data.checkoutUrl) {
    throw new Error(`MockGateway create-session failed (${checkout.status}): ${JSON.stringify(checkout.data)}`);
  }
  console.log(`[PASS] POST /api/checkout/create-session -> Live MockGateway URL: ${checkout.data.checkoutUrl}`);

  const webhookPayload = JSON.stringify({
    id: `evt_e2e_${Date.now()}`,
    type: 'payment_intent.succeeded',
    data: {
      object: {
        id: checkout.data.gatewayPaymentId,
        metadata: { bookingId }
      }
    }
  });
  const webhookHeaders = { 'Content-Type': 'application/json' };
  const secret = (process.env.MOCKGATEWAY_WEBHOOK_SECRET || '').trim();
  if (secret) {
    const sig = crypto.createHmac('sha256', secret).update(webhookPayload).digest('hex');
    webhookHeaders['x-mockgateway-signature'] = `sha256=${sig}`;
  }
  const whRes = await fetch(`${BASE_URL}/api/webhooks/mockgateway`, {
    method: 'POST',
    headers: webhookHeaders,
    body: webhookPayload
  });
  if (!whRes.ok) throw new Error(`Webhook delivery failed (${whRes.status})`);

  const myBookings = await api('/api/checkout/my-bookings?status=CONFIRMED');
  const confirmed = myBookings.data.bookings?.find((b) => b.id === bookingId);
  if (!confirmed) throw new Error('Booking did not transition to CONFIRMED after webhook');
  console.log('[PASS] POST /api/webhooks/mockgateway -> Booking transitioned PENDING -> CONFIRMED');

  console.log('\nALL API-CORE & MOCKGATEWAY CHECKS PASSED.\n');
}

run()
  .catch((err) => {
    console.error('\n[E2E FAILED]:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (reservedSlotId) {
      await prisma.guideSlot.updateMany({
        where: { id: reservedSlotId },
        data: { isBooked: false, bookedByUserId: null, bookingId: null, bookedAt: null }
      });
    }
    if (createdUserId) {
      await prisma.savedPin.deleteMany({ where: { userId: createdUserId } });
      await prisma.booking.deleteMany({ where: { userId: createdUserId } });
      await prisma.loginAudit.deleteMany({ where: { userId: createdUserId } });
      await prisma.user.deleteMany({ where: { id: createdUserId } });
    }
    await prisma.$disconnect();
    if (spawnedServer) spawnedServer.kill();
  });