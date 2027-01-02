// Privacy-safe sync telemetry: counts, durations, and stable reason codes only.
// Never persist record ids, table rows, customer names, phone numbers, tokens,
// raw server messages, or URLs.

export const SYNC_TELEMETRY_KEY = 'gebya_sync_telemetry_v1';
export const MAX_SYNC_TELEMETRY_EVENTS = 50;

const OUTCOMES = new Set([
  'success',
  'error',
  'unauthenticated',
  'paused_offline',
  'retry_exhausted',
]);

const FAILURE_REASONS = new Set([
  'network',
  'timeout',
  'invalid_response',
  'server_error',
  'rate_limited',
  'client_error',
  'auth',
  'permission',
  'http_error',
  'unknown',
]);

function nonNegativeInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.trunc(n)));
}

function normalizeReason(reason) {
  const value = String(reason || '').toLowerCase();
  return FAILURE_REASONS.has(value) ? value : 'unknown';
}

export function buildSyncTelemetryEvent(input = {}) {
  const rawNow = input.finishedAt ?? input.ts;
  const now = Number.isFinite(Number(rawNow)) ? Number(rawNow) : Date.now();
  const hasBounds = Number.isFinite(Number(input.startedAt)) && Number.isFinite(Number(input.finishedAt));
  const outcome = OUTCOMES.has(input.outcome) ? input.outcome : 'error';
  const latency = hasBounds
    ? Math.max(0, Math.round(Number(input.finishedAt) - Number(input.startedAt)))
    : Math.max(0, Math.round(Number(input.latency_ms) || 0));
  const rawRetryScheduled = input.retryScheduledMs ?? input.retry_scheduled_ms;
  const retryScheduled = rawRetryScheduled == null
    ? null
    : Math.max(0, Math.round(Number(rawRetryScheduled) || 0));
  const isFailure = outcome !== 'success';

  return {
    ts: now,
    outcome,
    latency_ms: latency,
    queue_depth: nonNegativeInt(input.queueDepth ?? input.queue_depth),
    retry_attempt: nonNegativeInt(input.retryAttempt ?? input.retry_attempt),
    retry_scheduled_ms: retryScheduled,
    retry_exhausted: Boolean(input.retryExhausted ?? input.retry_exhausted),
    failure_reason: isFailure ? normalizeReason(input.failureReason ?? input.failure_reason) : null,
  };
}

export function appendSyncTelemetry(previous, event) {
  const safeEvent = buildSyncTelemetryEvent(event);
  const prev = previous && typeof previous === 'object' ? previous : {};
  const prevTotals = prev.totals && typeof prev.totals === 'object' ? prev.totals : {};
  const prevByReason = prevTotals.by_reason && typeof prevTotals.by_reason === 'object'
    ? prevTotals.by_reason
    : {};
  const byReason = {};
  for (const [key, value] of Object.entries(prevByReason)) {
    if (FAILURE_REASONS.has(key)) byReason[key] = nonNegativeInt(value);
  }
  if (safeEvent.failure_reason) {
    byReason[safeEvent.failure_reason] = nonNegativeInt(byReason[safeEvent.failure_reason]) + 1;
  }

  const totals = {
    attempts: nonNegativeInt(prevTotals.attempts) + 1,
    successes: nonNegativeInt(prevTotals.successes) + (safeEvent.outcome === 'success' ? 1 : 0),
    failures: nonNegativeInt(prevTotals.failures) + (safeEvent.outcome === 'error' || safeEvent.outcome === 'retry_exhausted' ? 1 : 0),
    unauthenticated: nonNegativeInt(prevTotals.unauthenticated) + (safeEvent.outcome === 'unauthenticated' ? 1 : 0),
    offline_pauses: nonNegativeInt(prevTotals.offline_pauses) + (safeEvent.outcome === 'paused_offline' ? 1 : 0),
    retries_scheduled: nonNegativeInt(prevTotals.retries_scheduled) + (safeEvent.retry_scheduled_ms != null ? 1 : 0),
    retries_exhausted: nonNegativeInt(prevTotals.retries_exhausted) + (safeEvent.retry_exhausted ? 1 : 0),
    by_reason: byReason,
  };

  const recent = Array.isArray(prev.recent) ? prev.recent.slice(-MAX_SYNC_TELEMETRY_EVENTS) : [];
  recent.push(safeEvent);
  if (recent.length > MAX_SYNC_TELEMETRY_EVENTS) {
    recent.splice(0, recent.length - MAX_SYNC_TELEMETRY_EVENTS);
  }

  return {
    version: 1,
    updated_at: safeEvent.ts,
    totals,
    recent,
  };
}
