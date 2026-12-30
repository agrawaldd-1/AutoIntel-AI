import { env } from '../config/env.js';

async function callML(path, options = {}) {
  const url = `${env.mlServiceUrl}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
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
  metadata: () => callML('/metadata'),
  segments: () => callML('/segments'),
  predict: (payload) => callML('/predict', { method: 'POST', body: JSON.stringify(payload) }),
  recommend: (payload) => callML('/recommend', { method: 'POST', body: JSON.stringify(payload) }),
  similar: (payload) => callML('/similar', { method: 'POST', body: JSON.stringify(payload) }),
};
