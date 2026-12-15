import express from 'express';
import { connectMongo } from '../config/db.js';
import Flight from '../models/Flight.js';
import Hotel from '../models/Hotel.js';
import { requireAuth } from '../middleware/auth.js';
import {
  cleanString,
  isNullOrWhitespace,
  parseSafeInt,
  escapeRegex,
  equalsIgnoreCase,
  formatCurrency,
  createTtlCache,
  withTimestamp
} from '../utils/helpers.js';

const router = express.Router();
const citiesCache = createTtlCache(10 * 60 * 1000, 10);

function parseAndValidateDate(rawDate) {
  const cleaned = cleanString(rawDate);
  if (isNullOrWhitespace(cleaned)) {
    return { valid: true, dateStr: new Date().toISOString().split('T')[0], diffDays: 14 };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    return { valid: false, error: 'Date must be formatted as YYYY-MM-DD.' };
  }
  const target = new Date(`${cleaned}T00:00:00Z`);
  if (Number.isNaN(target.getTime()) || !target.toISOString().startsWith(cleaned)) {
    return { valid: false, error: 'Invalid calendar date provided.' };
  }
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
  const diffDays = Math.ceil((target - todayUtc) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { valid: false, error: 'Departure date cannot be in the past.' };
  }
  return { valid: true, dateStr: cleaned, diffDays };
}

function getDynamicMultiplier(diffDays) {
  if (diffDays <= 3) return 1.28;
  if (diffDays <= 10) return 1.12;
  return 0.95;
}

// GET /api/catalog/cities (Multi-level cache: Lock-free singleflight TTL cache + HTTP Cache-Control)
router.get('/cities', async (_req, res, next) => {
  try {
    const { data, cacheStatus } = await citiesCache.getOrSet('distinct_cities', async () => {
      await connectMongo();
      const [flightSources, flightDestinations, hotelCities] = await Promise.all([
        Flight.distinct('sourceCity'),
        Flight.distinct('destinationCity'),
        Hotel.distinct('city')
      ]);

      const normalizeList = (arr) =>
        arr
          .map((item) => cleanString(item))
          .filter((item) => !isNullOrWhitespace(item))
          .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

      return {
        flightSources: normalizeList(flightSources),
        flightDestinations: normalizeList(flightDestinations),
        hotelCities: normalizeList(hotelCities)
      };
    });

    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=60');
    res.set('X-Cache', cacheStatus);
    return res.json(withTimestamp(data));
  } catch (err) {
    next(err);
  }
});

// GET /api/catalog/flights?from=Delhi&to=Mumbai&date=2026-12-20&travelClass=Economy&passengers=1
router.get('/flights', async (req, res, next) => {
  try {
    await connectMongo();
    const from = cleanString(req.query.from);
    const to = cleanString(req.query.to);
    const travelClass = cleanString(req.query.travelClass);
    const sortBy = cleanString(req.query.sortBy) || 'price';
    const order = equalsIgnoreCase(req.query.order, 'desc') ? -1 : 1;
    const paxCount = parseSafeInt(req.query.passengers, 1, 1, 9);
    const page = parseSafeInt(req.query.page, 1, 1, 50);
    const limit = parseSafeInt(req.query.limit, 20, 1, 50);

    const dateCheck = parseAndValidateDate(req.query.date);
    if (!dateCheck.valid) {
      return res.status(400).json(withTimestamp({ error: dateCheck.error }));
    }

    const query = {};
    if (!isNullOrWhitespace(from)) query.sourceCity = new RegExp(`^${escapeRegex(from)}$`, 'i');
    if (!isNullOrWhitespace(to)) query.destinationCity = new RegExp(`^${escapeRegex(to)}$`, 'i');
    if (!isNullOrWhitespace(travelClass)) query.travelClass = new RegExp(`^${escapeRegex(travelClass)}$`, 'i');

    const sortField = equalsIgnoreCase(sortBy, 'duration') ? { durationHours: order } : { basePriceInr: order };
    const skip = (page - 1) * limit;

    const [totalCount, rawFlights] = await Promise.all([
      Flight.countDocuments(query),
      Flight.find(query).sort(sortField).skip(skip).limit(limit).lean()
    ]);

    const multiplier = getDynamicMultiplier(dateCheck.diffDays);

    const flights = rawFlights
      .filter((f) => Number.isFinite(f.basePriceInr) && f.basePriceInr > 0)
      .map((flight) => {
        const pricePerPassengerInr = Math.round(flight.basePriceInr * multiplier);
        const totalPriceInr = pricePerPassengerInr * paxCount;
        return {
          ...flight,
          departureDate: dateCheck.dateStr,
          passengers: paxCount,
          pricePerPassengerInr,
          totalPriceInr,
          formattedTotalInr: formatCurrency(totalPriceInr, 'INR')
        };
      });

    res.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.json(
      withTimestamp({
        meta: { page, limit, totalCount, hasMore: skip + flights.length < totalCount },
        count: flights.length,
        flights
      })
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/catalog/hotels?city=Udaipur&minStars=3&nights=2
router.get('/hotels', async (req, res, next) => {
  try {
    await connectMongo();
    const city = cleanString(req.query.city);
    const nights = parseSafeInt(req.query.nights, 1, 1, 30);
    const minStars = parseSafeInt(req.query.minStars, 0, 0, 5);
    const maxPrice = parseSafeInt(req.query.maxPrice, 0, 0, 500000);
    const sortBy = cleanString(req.query.sortBy).toLowerCase() || 'rating';
    const page = parseSafeInt(req.query.page, 1, 1, 50);
    const limit = parseSafeInt(req.query.limit, 20, 1, 50);

    const query = {};
    if (!isNullOrWhitespace(city)) query.city = new RegExp(escapeRegex(city), 'i');
    if (minStars > 0) query.starRating = { $gte: minStars };
    if (maxPrice > 0) query.pricePerNightInr = { $lte: maxPrice };

    const sortMap = {
      price_asc: { pricePerNightInr: 1 },
      price_desc: { pricePerNightInr: -1 },
      stars: { starRating: -1, reviewRating: -1 },
      rating: { reviewRating: -1, starRating: -1 }
    };
    const sortSpec = sortMap[sortBy] || sortMap.rating;
    const skip = (page - 1) * limit;

    const [totalCount, rawHotels] = await Promise.all([
      Hotel.countDocuments(query),
      Hotel.find(query).sort(sortSpec).skip(skip).limit(limit).lean()
    ]);

    const hotels = rawHotels
      .filter((h) => Number.isFinite(h.pricePerNightInr) && h.pricePerNightInr > 0)
      .map((hotel) => {
        const totalPriceInr = hotel.pricePerNightInr * nights;
        return {
          ...hotel,
          nights,
          totalPriceInr,
          formattedTotalInr: formatCurrency(totalPriceInr, 'INR')
        };
      });

    res.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.json(
      withTimestamp({
        meta: { page, limit, totalCount, hasMore: skip + hotels.length < totalCount },
        count: hotels.length,
        hotels
      })
    );
  } catch (err) {
    next(err);
  }
});

export default router;