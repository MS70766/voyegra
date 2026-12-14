import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { connectMongo } from '../src/config/db.js';
import Flight from '../src/models/Flight.js';
import Hotel from '../src/models/Hotel.js';
import { cleanString, isNullOrWhitespace, equalsIgnoreCase } from '../src/utils/helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const SEEDS_DIR = path.resolve(__dirname, '../../../seeds');

/**
 * Streaming RFC-4180 CSV parser supporting multi-line quoted values, escaped quotes (""), and UTF-8 BOM.
 */
async function parseCsvFile(filePath, onRow) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Seed file not found: ${filePath}`);
  }

  return new Promise((resolve, reject) => {
    const stream = fs.createReadStream(filePath, { encoding: 'utf8', highWaterMark: 64 * 1024 });
    let headers = null;
    let row = [];
    let field = '';
    let inQuotes = false;
    let prevChar = '';
    let isFirstChunk = true;
    let rowCount = 0;

    const finalizeRow = () => {
      if (row.length === 1 && isNullOrWhitespace(row[0])) {
        row = [];
        return;
      }
      if (!headers) {
        headers = row.map((h, idx) => cleanString(h) || `col_${idx}`);
      } else {
        const record = {};
        for (let i = 0; i < headers.length; i += 1) {
          record[headers[i]] = row[i] ?? '';
        }
        onRow(record, rowCount);
        rowCount += 1;
      }
      row = [];
    };

    stream.on('data', (chunk) => {
      let data = chunk;
      if (isFirstChunk) {
        data = data.replace(/^\uFEFF/, '');
        isFirstChunk = false;
      }

      for (let i = 0; i < data.length; i += 1) {
        const ch = data[i];

        if (inQuotes) {
          if (ch === '"' && prevChar === '"') {
            field += '"';
            prevChar = '';
            continue;
          }
          if (ch === '"') {
            inQuotes = false;
            prevChar = '"';
            continue;
          }
          field += ch;
          prevChar = ch;
        } else {
          if (ch === '"') {
            inQuotes = true;
            prevChar = '';
            continue;
          }
          if (ch === ',') {
            row.push(field);
            field = '';
            prevChar = ',';
            continue;
          }
          if (ch === '\n') {
            row.push(field);
            field = '';
            finalizeRow();
            prevChar = '\n';
            continue;
          }
          if (ch === '\r') {
            prevChar = '\r';
            continue;
          }
          field += ch;
          prevChar = ch;
        }
      }
    });

    stream.on('end', () => {
      if (field.length > 0 || row.length > 0) {
        row.push(field);
        finalizeRow();
      }
      resolve(rowCount);
    });

    stream.on('error', reject);
  });
}

function parseNumericPrice(raw) {
  const digits = cleanString(raw).replace(/[^0-9.]/g, '');
  const val = Number.parseFloat(digits);
  return Number.isFinite(val) && val > 0 ? Math.round(val) : null;
}

function parseStops(raw) {
  const val = cleanString(raw).toLowerCase();
  if (val === 'zero' || val === '0' || val.startsWith('non-stop')) return 0;
  if (val === 'one' || val === '1' || val.startsWith('1-stop')) return 1;
  const parsed = Number.parseInt(val, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 2;
}

function deterministicHash(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

async function buildFlightTimeLookup() {
  const timeMap = new Map();
  const sources = [
    { file: path.join(SEEDS_DIR, 'flight', 'economy.csv'), cabin: 'Economy' },
    { file: path.join(SEEDS_DIR, 'flight', 'business.csv'), cabin: 'Business' }
  ];

  for (const src of sources) {
    if (!fs.existsSync(src.file)) continue;
    await parseCsvFile(src.file, (row) => {
      const airline = cleanString(row.airline);
      const flightCode = `${cleanString(row.ch_code)}-${cleanString(row.num_code)}`;
      const from = cleanString(row.from);
      const to = cleanString(row.to);
      if (isNullOrWhitespace(airline) || isNullOrWhitespace(from) || isNullOrWhitespace(to)) return;

      const key = `${airline}|${flightCode}|${from}|${to}|${src.cabin}`.toLowerCase();
      if (!timeMap.has(key)) {
        timeMap.set(key, {
          depClock: cleanString(row.dep_time),
          arrClock: cleanString(row.arr_time),
          timeTaken: cleanString(row.time_taken)
        });
      }
    });
  }
  return timeMap;
}

async function seedFlights() {
  const timeLookup = await buildFlightTimeLookup();
  const scheduleMap = new Map();
  const cleanFile = path.join(SEEDS_DIR, 'flight', 'Clean_Dataset.csv');

  const scannedRows = await parseCsvFile(cleanFile, (row) => {
    const airline = cleanString(row.airline);
    const flightNumber = cleanString(row.flight);
    const sourceCity = cleanString(row.source_city);
    const destinationCity = cleanString(row.destination_city);
    const departureSlot = cleanString(row.departure_time);
    const arrivalSlot = cleanString(row.arrival_time);
    const travelClass = equalsIgnoreCase(row.class, 'business') ? 'Business' : 'Economy';
    const price = parseNumericPrice(row.price);
    const duration = Number.parseFloat(cleanString(row.duration));

    if (
      isNullOrWhitespace(airline) ||
      isNullOrWhitespace(flightNumber) ||
      isNullOrWhitespace(sourceCity) ||
      isNullOrWhitespace(destinationCity) ||
      !price
    ) {
      return;
    }

    const key = `${airline}|${flightNumber}|${sourceCity}|${destinationCity}|${departureSlot}|${arrivalSlot}|${travelClass}`.toLowerCase();
    let entry = scheduleMap.get(key);
    if (!entry) {
      const clock = timeLookup.get(`${airline}|${flightNumber}|${sourceCity}|${destinationCity}|${travelClass}`.toLowerCase());
      entry = {
        airline,
        flightNumber,
        sourceCity,
        destinationCity,
        departureTime: clock?.depClock || departureSlot,
        arrivalTime: clock?.arrClock || arrivalSlot,
        departureSlot,
        arrivalSlot,
        durationHours: Number.isFinite(duration) && duration > 0 ? Number(duration.toFixed(2)) : 2.0,
        stops: parseStops(row.stops),
        travelClass,
        prices: []
      };
      scheduleMap.set(key, entry);
    }
    entry.prices.push(price);
  });

  const ops = Array.from(scheduleMap.values()).map((item) => {
    const sortedPrices = item.prices.sort((a, b) => a - b);
    const representativePrice = sortedPrices[Math.floor(sortedPrices.length * 0.35)] || sortedPrices[0];

    const doc = {
      airline: item.airline,
      flightNumber: item.flightNumber,
      sourceCity: item.sourceCity,
      destinationCity: item.destinationCity,
      departureTime: item.departureTime,
      arrivalTime: item.arrivalTime,
      departureSlot: item.departureSlot,
      arrivalSlot: item.arrivalSlot,
      durationHours: item.durationHours,
      stops: item.stops,
      travelClass: item.travelClass,
      basePriceInr: representativePrice
    };

    return {
      updateOne: {
        filter: {
          flightNumber: doc.flightNumber,
          sourceCity: doc.sourceCity,
          destinationCity: doc.destinationCity,
          travelClass: doc.travelClass,
          departureSlot: doc.departureSlot
        },
        update: { $set: doc },
        upsert: true
      }
    };
  });

  for (let i = 0; i < ops.length; i += 1000) {
    await Flight.bulkWrite(ops.slice(i, i + 1000), { ordered: false });
  }

  return { scannedRows, upsertedSchedules: ops.length };
}

async function buildCityCostMap() {
  const costMap = new Map();
  const costFile = path.join(SEEDS_DIR, 'hotelprice', 'travel cost.csv');
  if (!fs.existsSync(costFile)) return costMap;

  await parseCsvFile(costFile, (row) => {
    const city = cleanString(row.City);
    const type = cleanString(row.Accomadation_Type || row.Accommodation_Type);
    const rawRange = cleanString(row.Accomdation_Cost || row.Accommodation_Cost);
    if (isNullOrWhitespace(city) || isNullOrWhitespace(rawRange)) return;

    const nums = rawRange
      .split('-')
      .map((part) => parseNumericPrice(part))
      .filter((n) => n !== null);

    if (nums.length === 0) return;
    const min = Math.min(...nums);
    const max = nums.length > 1 ? Math.max(...nums) : min * 4;
    const key = city.toLowerCase();

    if (!costMap.has(key) || equalsIgnoreCase(type, 'hotel')) {
      costMap.set(key, { min: Math.max(800, min), max: Math.max(2500, max) });
    }
  });

  return costMap;
}

async function seedHotels() {
  const cityCosts = await buildCityCostMap();
  const hotelFile = path.join(SEEDS_DIR, 'hotel', 'makemytrip_com-travel_sample.csv');
  const seenKeys = new Set();
  const ops = [];

  const scannedRows = await parseCsvFile(hotelFile, (row) => {
    const name = cleanString(row.property_name);
    const city = cleanString(row.city);
    const country = cleanString(row.country);
    if (isNullOrWhitespace(name) || isNullOrWhitespace(city)) return;
    if (!isNullOrWhitespace(country) && !equalsIgnoreCase(country, 'India')) return;

    const externalId = cleanString(row.uniq_id || row.property_id) || `${city.toLowerCase()}:${name.toLowerCase()}`;
    if (seenKeys.has(externalId)) return;
    seenKeys.add(externalId);

    const starMatch = cleanString(row.hotel_star_rating).match(/([1-5])/);
    const starRating = starMatch ? Number.parseInt(starMatch[1], 10) : 3;

    const rawReview = Number.parseFloat(cleanString(row.site_review_rating || row.mmt_review_score));
    const reviewRating =
      Number.isFinite(rawReview) && rawReview > 0 && rawReview <= 5 ? Number(rawReview.toFixed(1)) : 4.0;

    const lat = Number.parseFloat(cleanString(row.latitude));
    const lng = Number.parseFloat(cleanString(row.longitude));
    const latitude = Number.isFinite(lat) && lat >= -90 && lat <= 90 ? lat : null;
    const longitude = Number.isFinite(lng) && lng >= -180 && lng <= 180 ? lng : null;

    const range = cityCosts.get(city.toLowerCase()) || { min: 1500, max: 14000 };
    const starFactor = [0.22, 0.38, 0.55, 0.78, 1.0][starRating - 1] ?? 0.55;
    const hashVariance = ((deterministicHash(externalId) % 25) - 12) / 100; // -12% to +12%
    const rawPrice = (range.min + (range.max - range.min) * starFactor) * (1 + hashVariance);
    const pricePerNightInr = Math.max(950, Math.round(rawPrice / 50) * 50);

    const amenities = `${cleanString(row.in_your_room)}|${cleanString(row.highlight_value)}`
      .split(/[|,]/)
      .map((a) => cleanString(a))
      .filter((a) => !isNullOrWhitespace(a) && !a.includes('{{') && a.length <= 45)
      .slice(0, 8);

    const doc = {
      externalId,
      name,
      city,
      state: cleanString(row.state),
      area: cleanString(row.area),
      address: cleanString(row.property_address) || `${cleanString(row.area)}, ${city}`,
      propertyType: cleanString(row.property_type) || 'Hotel',
      starRating,
      reviewRating,
      pricePerNightInr,
      latitude,
      longitude,
      amenities: amenities.length > 0 ? amenities : ['Free Wi-Fi', 'Room Service', 'Air Conditioning']
    };

    ops.push({
      updateOne: {
        filter: { externalId: doc.externalId },
        update: { $set: doc },
        upsert: true
      }
    });
  });

  for (let i = 0; i < ops.length; i += 1000) {
    await Hotel.bulkWrite(ops.slice(i, i + 1000), { ordered: false });
  }

  return { scannedRows, upsertedHotels: ops.length };
}

async function main() {
  const startedAt = Date.now();
  try {
    await connectMongo();
    const flightStats = await seedFlights();
    const hotelStats = await seedHotels();

    console.log(
      JSON.stringify(
        {
          status: 'seeded',
          flights: flightStats,
          hotels: hotelStats,
          elapsedMs: Date.now() - startedAt,
          timestamp: new Date().toISOString()
        },
        null,
        2
      )
    );
  } catch (err) {
    console.error('[Seed Error]:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();