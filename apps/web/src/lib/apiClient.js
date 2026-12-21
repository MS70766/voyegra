const API_BASE = (import.meta.env.VITE_API_BASE || '/api').trim().replace(/\/+$/, '');
const AI_BASE = (import.meta.env.VITE_AI_BASE || '/ai').trim().replace(/\/+$/, '');

const AUTH_TOKEN_KEY = 'voyegra_auth_token';
const PERSIST_PREFIX = 'voyegra_api_cache_v1:';
const getResponseCache = new Map();
const inFlightGets = new Map();
const MEMORY_TTL_MS = 5 * 60 * 1000;
const PERSIST_MAX_STALE_MS = 24 * 60 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 28000;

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

function normalizePath(path) {
  const raw = String(path || '').trim();
  return raw.startsWith('/') ? raw : `/${raw}`;
}

function isCacheableGet(normPath) {
  return (
    normPath.startsWith('/catalog/') ||
    normPath.startsWith('/guides') ||
    normPath.startsWith('/monuments')
  );
}

function readPersistentCache(cacheKey) {
  try {
    const raw = localStorage.getItem(`${PERSIST_PREFIX}${cacheKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== 'number' || !('data' in parsed)) {
      localStorage.removeItem(`${PERSIST_PREFIX}${cacheKey}`);
      return null;
    }
    if (Date.now() - parsed.ts > PERSIST_MAX_STALE_MS) {
      localStorage.removeItem(`${PERSIST_PREFIX}${cacheKey}`);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writePersistentCache(cacheKey, data) {
  try {
    localStorage.setItem(
      `${PERSIST_PREFIX}${cacheKey}`,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {
    // Quota full or storage disabled: keep in-memory cache working
  }
}

function invalidateCacheMatching(fragment) {
  for (const key of getResponseCache.keys()) {
    if (key.includes(fragment)) getResponseCache.delete(key);
  }
  try {
    const toDelete = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PERSIST_PREFIX) && k.includes(fragment)) {
        toDelete.push(k);
      }
    }
    toDelete.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage restrictions
  }
}

function isTransientStatus(status) {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

function friendlyHttpMessage(status, rawText) {
  if (status === 504) return 'Server took too long to respond (504). Please retry in a moment.';
  if (status === 502 || status === 503) return 'Service is waking up or temporarily unavailable. Please retry.';
  if (status === 429) return 'Too many requests right now. Please wait a few seconds and retry.';
  if (rawText && !rawText.trim().startsWith('<')) return rawText.trim().slice(0, 180);
  return `Request failed (${status})`;
}

async function fetchOnce(url, options, timeoutMs, externalSignal) {
  const controller = new AbortController();
  let timedOut = false;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      const abortErr = new Error('Request cancelled.');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let response;
  try {
    response = await fetch(url, {
      ...options,
      signal: controller.signal,
      credentials: 'include'
    });
  } catch (networkErr) {
    if (externalSignal?.aborted) {
      const abortErr = new Error('Request cancelled.');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    if (timedOut || networkErr?.name === 'AbortError') {
      const err = new Error('Server took longer than expected to respond. Please retry.');
      err.code = 'TIMEOUT';
      throw err;
    }
    const err = new Error('Unable to connect to Voyegra servers. Please check your connection.');
    err.code = 'NETWORK';
    throw err;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }

  const contentType = response.headers.get('content-type') || '';
  let payload = {};
  let rawText = '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => ({}));
  } else {
    rawText = await response.text().catch(() => '');
    try {
      payload = rawText ? JSON.parse(rawText) : {};
    } catch {
      payload = {};
    }
  }

  if (!response.ok) {
    const message =
      payload?.error ||
      payload?.detail ||
      (Array.isArray(payload?.details) ? payload.details.map((d) => d.message).join(', ') : '') ||
      friendlyHttpMessage(response.status, rawText);
    const err = new Error(message);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

async function request(baseUrl, path, options = {}) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, signal: externalSignal, skipCache = false, ...fetchOpts } = options;
  const method = (fetchOpts.method || 'GET').toUpperCase();
  const normPath = normalizePath(path);
  const cacheKey = `${baseUrl}${normPath}`;
  const cacheable = method === 'GET' && !skipCache && isCacheableGet(normPath);

  if (cacheable) {
    const mem = getResponseCache.get(cacheKey);
    if (mem && Date.now() < mem.expiresAt) {
      return mem.data;
    }
    const existing = inFlightGets.get(cacheKey);
    if (existing) {
      return existing;
    }
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (cacheable) {
      const stale = readPersistentCache(cacheKey);
      if (stale) return stale.data;
    }
    throw new Error('You appear to be offline. Check your connection and retry.');
  }

  const token = getStoredAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(fetchOpts.headers || {})
  };

  const run = (async () => {
    const canRetryOnce = method === 'GET' && !externalSignal;
    let lastError;
    for (let attempt = 0; attempt <= (canRetryOnce ? 1 : 0); attempt++) {
      try {
        const payload = await fetchOnce(cacheKey, { ...fetchOpts, headers }, timeoutMs, externalSignal);
        if (cacheable) {
          getResponseCache.set(cacheKey, { data: payload, expiresAt: Date.now() + MEMORY_TTL_MS });
          writePersistentCache(cacheKey, payload);
        } else if (method !== 'GET') {
          if (normPath.includes('/guides')) invalidateCacheMatching('/guides');
          if (normPath.includes('/catalog')) invalidateCacheMatching('/catalog');
        }
        return payload;
      } catch (err) {
        lastError = err;
        const shouldRetry =
          attempt === 0 &&
          canRetryOnce &&
          (err?.code === 'NETWORK' || err?.code === 'TIMEOUT' || isTransientStatus(err?.status));
        if (!shouldRetry) break;
        await new Promise((r) => setTimeout(r, 650));
      }
    }

    if (cacheable) {
      const stale = readPersistentCache(cacheKey);
      if (stale) return stale.data;
    }
    throw lastError;
  })();

  if (cacheable) {
    inFlightGets.set(cacheKey, run);
    run.then(
      () => inFlightGets.delete(cacheKey),
      () => inFlightGets.delete(cacheKey)
    );
  }

  return run;
}

export const coreApi = {
  get: (path, opts) => request(API_BASE, path, { method: 'GET', ...(opts || {}) }),
  post: (path, body, opts) => request(API_BASE, path, { method: 'POST', body: JSON.stringify(body ?? {}), ...(opts || {}) }),
  patch: (path, body, opts) => request(API_BASE, path, { method: 'PATCH', body: JSON.stringify(body ?? {}), ...(opts || {}) }),
  del: (path, opts) => request(API_BASE, path, { method: 'DELETE', ...(opts || {}) })
};

export const aiApi = {
  get: (path, opts) => request(AI_BASE, path, { method: 'GET', ...(opts || {}) }),
  post: (path, body, opts) => request(AI_BASE, path, { method: 'POST', body: JSON.stringify(body ?? {}), ...(opts || {}) })
};