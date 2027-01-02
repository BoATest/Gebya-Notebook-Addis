// Pure helpers for the sync engine: case conversion, pull-row mapping, and a
// fetch wrapper with jittered exponential backoff. No module-level state.

import {
  computeBackoffDelay,
  isRetryableHttpStatus,
  parseRetryAfterMs,
} from './syncRetry.js';

export function camelToSnake(str) {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

export function mapPullRow(row) {
  const mapped = {};
  for (const [key, value] of Object.entries(row)) {
    const snakeKey = camelToSnake(key);
    mapped[snakeKey] = value;
  }
  // Preserve the origin (deviceId, localId) so later edits re-key to the same
  // server row even when local auto-increment ids collide across devices.
  if (row.localId != null) mapped.remote_local_id = row.localId;
  mapped.id = row.localId || row.id;
  return mapped;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function httpError(res) {
  const status = Number(res?.status) || 0;
  const statusText = res?.statusText ? `: ${res.statusText}` : '';
  const err = new Error(`HTTP ${status}${statusText}`);
  err.name = 'HttpError';
  err.status = status;
  return err;
}

function backoffDelayFor(attempt, baseDelay, maxDelay, random, res) {
  let delay = computeBackoffDelay(attempt, {
    baseMs: baseDelay,
    maxMs: maxDelay,
    random,
  });
  const retryAfter = parseRetryAfterMs(res);
  if (retryAfter != null) delay = Math.min(maxDelay, Math.max(delay, retryAfter));
  return delay;
}

/**
 * Fetch wrapper with bounded exponential backoff and equal jitter.
 * Network failures, 408/425/429, and 5xx are retried. Non-retryable 4xx
 * responses are returned to the caller immediately so it can surface the
 * server's permission/error body without hammering the API.
 */
export async function fetchWithRetry(
  url,
  options,
  retries = 3,
  baseDelay = 1000,
  { maxDelay = 30000, random = Math.random } = {},
) {
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(url, options);
    } catch (err) {
      if (attempt >= retries) throw err;
      await sleep(backoffDelayFor(attempt, baseDelay, maxDelay, random));
      continue;
    }
    if (res.ok) return res;
    if (!isRetryableHttpStatus(res.status)) return res;
    if (attempt >= retries) throw httpError(res);
    await sleep(backoffDelayFor(attempt, baseDelay, maxDelay, random, res));
  }
}

/**
 * fetchWithRetry + transparent 401 recovery. The session travels in an
 * httpOnly cookie (credentials: 'include'); on a 401 we call onAuthExpired
 * once to rotate the cookie and retry without building any bearer header.
 */
export async function fetchWithRetryAndAuthRefresh(
  url,
  options,
  { retries = 3, baseDelay = 1000, maxDelay = 30000, random = Math.random, onAuthExpired } = {},
) {
  let didRefresh = false;
  for (let attempt = 0; ; attempt++) {
    const reqOptions = {
      credentials: 'include',
      ...(options || {}),
      headers: { ...((options && options.headers) || {}) },
    };
    let res;
    try {
      res = await fetch(url, reqOptions);
    } catch (err) {
      if (attempt >= retries) throw err;
      await sleep(backoffDelayFor(attempt, baseDelay, maxDelay, random));
      continue;
    }
    if (res.ok) return res;
    if (res.status === 401 && !didRefresh && typeof onAuthExpired === 'function') {
      try {
        await onAuthExpired();
        didRefresh = true;
        continue; // retry with the refreshed cookie
      } catch {
        return res; // refresh failed; surface the original 401
      }
    }
    if (!isRetryableHttpStatus(res.status)) return res;
    if (attempt >= retries) throw httpError(res);
    await sleep(backoffDelayFor(attempt, baseDelay, maxDelay, random, res));
  }
}
