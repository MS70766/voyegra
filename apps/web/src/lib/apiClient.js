const API_BASE = (import.meta.env.VITE_API_BASE || '/api').trim();
const AI_BASE = (import.meta.env.VITE_AI_BASE || '/ai').trim();

export function isNullOrWhitespace(value) {
  return typeof value !== 'string' || value.trim().length === 0;
}

export function formatInr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Math.round(num));
}

async function request(baseUrl, path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      credentials: 'include',
      headers
    });
  } catch (networkErr) {
    if (networkErr?.name === 'AbortError') {
      throw new Error('Request timed out after 20s. Please verify backend services are running.');
    }
    throw new Error('Cannot reach backend server. Ensure api-core (:5000) and ai-engine (:8000) are running.');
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

  return payload;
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