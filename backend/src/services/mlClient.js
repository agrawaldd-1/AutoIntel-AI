import { env } from '../config/env.js';

async function callML(path, options = {}) {
  const url = `${env.mlServiceUrl}${path}`;
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: AbortSignal.timeout(env.mlTimeoutMs),
      ...options,
    });
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      const timeoutErr = new Error('ML inference request timed out');
      timeoutErr.status = 504;
      throw timeoutErr;
    }
    const connErr = new Error('ML inference service is currently unavailable');
    connErr.status = 503;
    throw connErr;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.detail || `ML service error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const mlClient = {
  health: () => callML('/health'),
  ready: () => callML('/health/ready'),
  metadata: () => callML('/metadata'),
  segments: () => callML('/segments'),
  predict: (payload) => callML('/predict', { method: 'POST', body: JSON.stringify(payload) }),
  recommend: (payload) => callML('/recommend', { method: 'POST', body: JSON.stringify(payload) }),
  similar: (payload) => callML('/similar', { method: 'POST', body: JSON.stringify(payload) }),
};
