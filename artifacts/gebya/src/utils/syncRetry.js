// Pure retry policy helpers for sync requests and the sync-cycle scheduler.
// Keeping the math and error classification here makes jitter bounds and
// non-retryable 4xx handling deterministic under fake timers.

export const SYNC_RETRY_DEFAULTS = Object.freeze({
  maxAttempts: 5,
  baseDelayMs: 1000,
  maxDelayMs: 300000, // 5 minutes
  multiplier: 2,
  jitterRatio: 0.5,
});

/**
 * Equal-jitter exponential backoff: delay is in [cap * (1 - jitterRatio), cap],
 * where cap = min(maxDelayMs, baseDelayMs * multiplier ** attempt).
 * `random` is injectable so tests can assert the exact bounds.
 */
export function computeBackoffDelay(attempt, options = {}) {
  const {
    baseMs = SYNC_RETRY_DEFAULTS.baseDelayMs,
    maxMs = SYNC_RETRY_DEFAULTS.maxDelayMs,
    multiplier = SYNC_RETRY_DEFAULTS.multiplier,
    jitterRatio = SYNC_RETRY_DEFAULTS.jitterRatio,
    random = Math.random,
  } = options;
  const n = Math.max(0, Math.floor(Number(attempt) || 0));
  const cap = Math.min(maxMs, baseMs * Math.pow(multiplier, n));
  const jitter = Math.min(1, Math.max(0, jitterRatio));
  const r = Math.min(1, Math.max(0, Number(random()) || 0));
  const min = cap * (1 - jitter);
  return Math.round(min + (cap - min) * r);
}

/** 408/425/429 and 5xx are transient; other 4xx responses are not retried. */
export function isRetryableHttpStatus(status) {
  const s = Number(status);
  if (!Number.isFinite(s)) return false;
  return s === 408 || s === 425 || s === 429 || (s >= 500 && s <= 599);
}

export function parseRetryAfterMs(response, now = Date.now()) {
  try {
    const raw = response?.headers?.get?.('retry-after');
    if (!raw) return null;
    const trimmed = String(raw).trim();
    const seconds = Number(trimmed);
    if (Number.isFinite(seconds) && seconds >= 0) return Math.round(seconds * 1000);
    const at = Date.parse(trimmed);
    if (Number.isFinite(at)) return Math.max(0, at - now);
  } catch { /* headers unavailable in test doubles */ }
  return null;
}

/**
 * Map an error to a stable, PII-free failure category for telemetry and
 * retry decisions. Never return raw error text: it may include URLs, IDs, or
 * customer-entered content.
 */
export function syncFailureCategory(error) {
  if (!error) return 'unknown';
  if (error.name === 'AbortError' || error.code === 'ETIMEDOUT') return 'timeout';

  const status = Number(error.status);
  if (Number.isFinite(status) && status > 0) {
    if (status === 401) return 'auth';
    if (status === 403) return 'permission';
    if (status === 408) return 'timeout';
    if (status === 429) return 'rate_limited';
    if (status >= 500 && status <= 599) return 'server_error';
    if (status >= 400 && status < 500) return 'client_error';
    return 'http_error';
  }

  const text = String(error.message || error || '').toLowerCase();
  if (!text) return 'unknown';
  if (/\b401\b|unauthori[sz]ed|session expired|token expired/.test(text)) return 'auth';
  if (/\b403\b|missing_permission|permission|not allowed/.test(text)) return 'permission';
  if (/unexpected token|not valid json|is not json|<!doctype|<html|unexpected reply|parse/.test(text)) return 'invalid_response';
  if (/\b429\b|rate limit|too many requests/.test(text)) return 'rate_limited';
  if (/\b(500|502|503|504)\b|server (is )?(busy|unavailable)/.test(text)) return 'server_error';
  if (/timed out|timeout|aborted|abort/.test(text)) return 'timeout';
  if (/failed to fetch|networkerror|network request failed|network error|offline|load failed|internet|econn|socket/.test(text)) return 'network';
  if (/\b400\b|\b404\b|\b409\b|\b422\b|bad request|not found|conflict|unprocessable/.test(text)) return 'client_error';
  return 'unknown';
}

const NON_RETRYABLE_CATEGORIES = new Set(['auth', 'permission', 'client_error']);

export function isRetryableSyncFailure(error) {
  return !NON_RETRYABLE_CATEGORIES.has(syncFailureCategory(error));
}
