/**
 * @vitest-environment node
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  SYNC_RETRY_DEFAULTS,
  computeBackoffDelay,
  isRetryableHttpStatus,
  isRetryableSyncFailure,
  syncFailureCategory,
} from '../src/utils/syncRetry.js';
import {
  SYNC_TELEMETRY_KEY,
  appendSyncTelemetry,
  buildSyncTelemetryEvent,
} from '../src/utils/syncTelemetry.js';
import { fetchWithRetryAndAuthRefresh } from '../src/utils/syncEngineHelpers.js';

describe('sync retry policy', () => {
  it('computes equal-jitter exponential backoff within bounds', () => {
    for (let attempt = 0; attempt <= 5; attempt++) {
      const cap = Math.min(SYNC_RETRY_DEFAULTS.maxDelayMs, 1000 * Math.pow(2, attempt));
      const low = computeBackoffDelay(attempt, { random: () => 0 });
      const high = computeBackoffDelay(attempt, { random: () => 1 });
      const mid = computeBackoffDelay(attempt, { random: () => 0.5 });
      expect(low).toBe(Math.round(cap / 2));
      expect(high).toBe(cap);
      expect(mid).toBeGreaterThanOrEqual(low);
      expect(mid).toBeLessThanOrEqual(high);
    }
    expect(computeBackoffDelay(25, { random: () => 1 })).toBe(SYNC_RETRY_DEFAULTS.maxDelayMs);
    expect(computeBackoffDelay(25, { random: () => 0 })).toBe(SYNC_RETRY_DEFAULTS.maxDelayMs / 2);
    expect(computeBackoffDelay(2, { baseMs: 1000, maxMs: 5000, random: () => 1 })).toBe(4000);
    expect(computeBackoffDelay(3, { baseMs: 1000, maxMs: 5000, random: () => 1 })).toBe(5000);
  });

  it('treats only transient HTTP statuses as retryable', () => {
    for (const status of [408, 425, 429, 500, 502, 503, 504]) {
      expect(isRetryableHttpStatus(status)).toBe(true);
    }
    for (const status of [400, 401, 403, 404, 409, 422]) {
      expect(isRetryableHttpStatus(status)).toBe(false);
    }
  });

  it('classifies failures by stable category and never returns raw text', () => {
    const raw = 'HTTP 403 for customer Abebe 0911223344 token=secret';
    expect(syncFailureCategory(Object.assign(new Error(raw), { status: 403 }))).toBe('permission');
    expect(syncFailureCategory(new Error('Failed to fetch'))).toBe('network');
    expect(syncFailureCategory(new Error('HTTP 503: Service Unavailable'))).toBe('server_error');
    expect(syncFailureCategory(new Error('HTTP 429: Too Many Requests'))).toBe('rate_limited');
    expect(syncFailureCategory(new Error("Unexpected token '<'"))).toBe('invalid_response');
    expect(syncFailureCategory(new Error(raw))).toBe('permission');
    expect(isRetryableSyncFailure(new Error('Failed to fetch'))).toBe(true);
    expect(isRetryableSyncFailure(Object.assign(new Error(raw), { status: 403 }))).toBe(false);
    expect(isRetryableSyncFailure(Object.assign(new Error('HTTP 400'), { status: 400 }))).toBe(false);
    expect(syncFailureCategory(new Error(raw))).not.toMatch(/Abebe|0911|secret/);
  });

  it('does not retry non-retryable 4xx responses', async () => {
    const res403 = { ok: false, status: 403, statusText: 'Forbidden', json: () => Promise.resolve({}) };
    const fetchMock = vi.fn().mockResolvedValue(res403);
    globalThis.fetch = fetchMock;
    try {
      const res = await fetchWithRetryAndAuthRefresh('/api/sync/push', {}, {
        retries: 3,
        baseDelay: 1000,
        random: () => 1,
      });
      expect(res).toBe(res403);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      delete globalThis.fetch;
    }
  });
});

describe('fetch retry jitter and Retry-After', () => {
  afterEach(() => {
    vi.useRealTimers();
    delete globalThis.fetch;
  });

  it('retries 503 with exponential jittered delays using fake timers', async () => {
    vi.useFakeTimers();
    const ok = { ok: true, status: 200, json: () => Promise.resolve({ ok: true }) };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 503, statusText: 'Service Unavailable' })
      .mockResolvedValueOnce({ ok: false, status: 503, statusText: 'Service Unavailable' })
      .mockResolvedValueOnce(ok);
    globalThis.fetch = fetchMock;

    const promise = fetchWithRetryAndAuthRefresh('/api/sync/pull', {}, {
      retries: 2,
      baseDelay: 1000,
      maxDelay: 30000,
      random: () => 1,
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(1999);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    await expect(promise).resolves.toBe(ok);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('honours Retry-After up to the cap for rate limits', async () => {
    vi.useFakeTimers();
    const ok = { ok: true, status: 200 };
    const rateLimited = {
      ok: false,
      status: 429,
      statusText: 'Too Many Requests',
      headers: { get: (name) => (name === 'retry-after' ? '2' : null) },
    };
    const fetchMock = vi.fn().mockResolvedValueOnce(rateLimited).mockResolvedValueOnce(ok);
    globalThis.fetch = fetchMock;

    const promise = fetchWithRetryAndAuthRefresh('/api/sync/push', {}, {
      retries: 2,
      baseDelay: 500,
      maxDelay: 30000,
      random: () => 0,
    });
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(1999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await expect(promise).resolves.toBe(ok);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('sync telemetry', () => {
  it('builds a PII-free event with queue depth, retries, reason, and latency', () => {
    const event = buildSyncTelemetryEvent({
      outcome: 'error',
      startedAt: 1000,
      finishedAt: 1240,
      queueDepth: 3,
      retryAttempt: 2,
      retryScheduledMs: 750,
      failureReason: 'network',
    });
    expect(event).toEqual({
      ts: 1240,
      outcome: 'error',
      latency_ms: 240,
      queue_depth: 3,
      retry_attempt: 2,
      retry_scheduled_ms: 750,
      retry_exhausted: false,
      failure_reason: 'network',
    });
    expect(SYNC_TELEMETRY_KEY).toBe('gebya_sync_telemetry_v1');

    const unsafe = buildSyncTelemetryEvent({
      outcome: 'error',
      failureReason: 'Abebe 0911223344 token=secret',
      queueDepth: 1,
    });
    expect(unsafe.failure_reason).toBe('unknown');
    expect(JSON.stringify(unsafe)).not.toMatch(/Abebe|0911|secret/);
  });

  it('aggregates totals and keeps a rolling 50-event window', () => {
    let state = null;
    for (let i = 0; i < 55; i++) {
      state = appendSyncTelemetry(state, buildSyncTelemetryEvent({
        outcome: 'success',
        startedAt: 1000 + i,
        finishedAt: 1010 + i,
        queueDepth: 0,
        retryAttempt: 0,
      }));
    }
    state = appendSyncTelemetry(state, buildSyncTelemetryEvent({
      outcome: 'error',
      startedAt: 2000,
      finishedAt: 2100,
      queueDepth: 4,
      retryAttempt: 1,
      retryScheduledMs: 1500,
      failureReason: 'server_error',
    }));
    expect(state.recent).toHaveLength(50);
    expect(state.totals.attempts).toBe(56);
    expect(state.totals.successes).toBe(55);
    expect(state.totals.failures).toBe(1);
    expect(state.totals.retries_scheduled).toBe(1);
    expect(state.totals.by_reason.server_error).toBe(1);
    expect(state.recent[state.recent.length - 1].failure_reason).toBe('server_error');
  });
});
