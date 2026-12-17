const API_BASE = (import.meta.env.VITE_API_BASE || '/api').trim();
const AI_BASE = (import.meta.env.VITE_AI_BASE || '/ai').trim();

const AUTH_TOKEN_KEY = 'voyegra_auth_token';
const getResponseCache = new Map();
const inFlightGets = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

export function isNullOrWhitespace(value) {
  return typeof value !== 'string' || value.trim().length === 0;
}

export function formatInr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '\u20B90';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Math.round(num));
}

export function getStoredAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function isCacheableGet(path) {
  return path.startsWith('/catalog/') || path.startsWith('/guides') || path.startsWith('/monuments');
}

async function request(baseUrl, path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const cacheKey = `${baseUrl}${path}`;
  const cacheable = method === 'GET' && isCacheableGet(path);

  if (cacheable) {
    const cached = getResponseCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }
    const existing = inFlightGets.get(cacheKey);
    if (existing) {
      return existing;
    }
  }

  const run = (async () => {
    const token = getStoredAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);

    let response;
    try {
      response = await fetch(cacheKey, {
        ...options,
        signal: controller.signal,
        credentials: 'include',
        headers
      });
    } catch (networkErr) {
      if (networkErr?.name === 'AbortError') {
        throw new Error('Server took longer than expected to respond. Please retry.');
      }
      throw new Error('Unable to connect to Voyegra servers. Please check your connection.');
    } finally {
      clearTimeout(timer);
    }

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        payload?.error ||
        payload?.detail ||
        (Array.isArray(payload?.details) ? payload.details.map((d) => d.message).join(', ') : '') ||
        `Request failed (${response.status})`;
      const err = new Error(message);
      err.status = response.status;
      err.payload = payload;
      throw err;
    }

    if (cacheable) {
      getResponseCache.set(cacheKey, { data: payload, expiresAt: Date.now() + CACHE_TTL_MS });
    } else if (method !== 'GET') {
      for (const key of getResponseCache.keys()) {
        if (key.includes('/guides')) getResponseCache.delete(key);
      }
    }

    return payload;
  })();

  if (cacheable) {
    inFlightGets.set(cacheKey, run);
    run.finally(() => inFlightGets.delete(cacheKey));
  }

  return run;
}

export const coreApi = {
  get: (path) => request(API_BASE, path, { method: 'GET' }),
  post: (path, body) => request(API_BASE, path, { method: 'POST', body: JSON.stringify(body ?? {}) }),
  patch: (path, body) => request(API_BASE, path, { method: 'PATCH', body: JSON.stringify(body ?? {}) }),
  del: (path) => request(API_BASE, path, { method: 'DELETE' })
};

export const aiApi = {
  get: (path) => request(AI_BASE, path, { method: 'GET' }),
  post: (path, body) => request(AI_BASE, path, { method: 'POST', body: JSON.stringify(body ?? {}) })
};