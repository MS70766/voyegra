import crypto from 'crypto';

/**
 * Null-safe, array-safe (blocks HTTP Parameter Pollution), Unicode-NFC string sanitizer.
 * Converts null, undefined, non-strings, or whitespace-only inputs into ''.
 */
export function cleanString(value) {
  if (value === null || value === undefined) return '';
  const scalar = Array.isArray(value) ? value[0] : value;
  if (typeof scalar !== 'string') return '';
  return scalar.normalize('NFC').replace(/\s+/g, ' ').trim();
}

export function isNullOrWhitespace(value) {
  return cleanString(value).length === 0;
}

/**
 * Null-safe bounded integer parser that never returns NaN.
 */
export function parseSafeInt(value, fallback, min = 1, max = 100) {
  const cleaned = cleanString(value);
  if (!cleaned) return fallback;
  const parsed = Number.parseInt(cleaned, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

/**
 * Null-safe positive float parser for exchange rates and durations.
 */
export function parseSafePositiveFloat(value, fallback) {
  const cleaned = cleanString(value);
  if (!cleaned) return fallback;
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return parsed;
}

/**
 * Escapes regex metacharacters to prevent ReDoS injection.
 */
export function escapeRegex(text) {
  return cleanString(text).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

/**
 * Explicit constant-time string comparison for cryptographic signatures.
 */
export function timingSafeCompare(expected, actual) {
  if (typeof expected !== 'string' || typeof actual !== 'string') return false;
  const bufExpected = Buffer.from(expected, 'utf8');
  const bufActual = Buffer.from(actual, 'utf8');
  if (bufExpected.length !== bufActual.length) return false;
  return crypto.timingSafeEqual(bufExpected, bufActual);
}

/**
 * Explicit Unicode-normalized, case-insensitive string equality check.
 */
export function equalsIgnoreCase(a, b) {
  const left = cleanString(a);
  const right = cleanString(b);
  if (!left && !right) return true;
  if (!left || !right) return false;
  return left.localeCompare(right, 'en', { sensitivity: 'base' }) === 0;
}

/**
 * Real-world currency formatter for INR and USD.
 */
export function formatCurrency(amount, currency = 'INR') {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const locale = currency === 'USD' ? 'en-US' : 'en-IN';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'USD' ? 2 : 0
  }).format(safeAmount);
}

/**
 * Lock-free bounded in-memory TTL cache with singleflight request coalescing.
 * Deduplicates concurrent cache misses without mutex locks and bounds memory growth.
 */
export function createTtlCache(ttlMs = 5 * 60 * 1000, maxEntries = 500) {
  const store = new Map();
  const inFlight = new Map();

  function evictOldestIfNeeded() {
    if (store.size < maxEntries) return;
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) store.delete(oldestKey);
  }

  return {
    async getOrSet(key, fetcher) {
      const normalizedKey = cleanString(key);
      const now = Date.now();
      const cached = store.get(normalizedKey);

      if (cached && cached.expiresAt > now) {
        return { data: cached.value, cacheStatus: 'HIT' };
      }

      if (inFlight.has(normalizedKey)) {
        const data = await inFlight.get(normalizedKey);
        return { data, cacheStatus: 'COALESCED' };
      }

      const promise = (async () => {
        try {
          const freshValue = await fetcher();
          evictOldestIfNeeded();
          store.set(normalizedKey, { value: freshValue, expiresAt: Date.now() + ttlMs });
          return freshValue;
        } finally {
          inFlight.delete(normalizedKey);
        }
      })();

      inFlight.set(normalizedKey, promise);
      const data = await promise;
      return { data, cacheStatus: 'MISS' };
    },
    invalidate(key) {
      store.delete(cleanString(key));
    }
  };
}

/**
 * Attaches an ISO-8601 UTC timestamp to every API JSON response.
 */
export function withTimestamp(payload) {
  return {
    ...payload,
    timestamp: new Date().toISOString()
  };
}