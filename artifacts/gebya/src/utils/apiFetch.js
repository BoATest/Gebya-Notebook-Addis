import { getApiBase } from './apiBase.js';

const API_BASE = getApiBase();

// The merchant app registers its current business id here from authStore.
// Keeping the dependency inverted lets standalone surfaces (bank portal,
// pay/join) use apiFetch without pulling Dexie/authStore into their bundle.
let businessIdGetter = null;

export function setApiBusinessIdGetter(getter) {
  businessIdGetter = typeof getter === 'function' ? getter : null;
}

export async function apiFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  try {
    const bizId = businessIdGetter?.();
    if (bizId) headers['x-business-id'] = String(bizId);
  } catch {}

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
      credentials: 'include',
    });
    const text = await res.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch { data = text; }
    }
    if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
    return data;
  } finally {
    clearTimeout(timeoutId);
  }
}
