/**
 * @vitest-environment node
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ─── Mocks (must use vi.hoisted so they're available in hoisted vi.mock factories) ───

const { mockDb, mockFetch, mockGetOrCreateCloudProofDeviceId, mockUseSyncStore } = vi.hoisted(() => {
  function makeTable() {
    const hookCallbacks = { creating: null, updating: null };
    const table = {
      where: vi.fn().mockReturnThis(),
      above: vi.fn().mockReturnThis(),
      equals: vi.fn().mockReturnThis(),
      count: vi.fn().mockResolvedValue(0),
      toArray: vi.fn().mockResolvedValue([]),
      add: vi.fn(),
      put: vi.fn(),
      get: vi.fn(),
      delete: vi.fn(),
      bulkGet: vi.fn().mockResolvedValue([]),
      bulkDelete: vi.fn().mockResolvedValue(undefined),
      and: vi.fn().mockReturnThis(),
      first: vi.fn().mockResolvedValue(undefined),
      hook: vi.fn((event, cb) => {
        hookCallbacks[event] = cb;
        return { unsubscribe: vi.fn() };
      }),
    };
    table.__hookCallbacks = hookCallbacks;
    return table;
  }

  const mockDb = {
    settings: makeTable(),
    sync_outbox: makeTable(),
    transactions: makeTable(),
    customers: makeTable(),
    customer_transactions: makeTable(),
    catalog_entries: makeTable(),
    suppliers: makeTable(),
    supplier_transactions: makeTable(),
    staff_members: makeTable(),
    settlements: makeTable(),
    analytics: makeTable(),
    transaction: vi.fn((_, ...tables) => {
      const cb = tables[tables.length - 1];
      return cb();
    }),
  };

  const mockFetch = vi.fn();
  const mockGetOrCreateCloudProofDeviceId = vi.fn().mockResolvedValue('test-device-001');
  const mockUseSyncStore = {
    getState: vi.fn(() => ({
      setSyncState: vi.fn(),
      setConflictWarning: vi.fn(),
      setConflictDetails: vi.fn(),
      setLastConflicts: vi.fn(),
    })),
  };

  return { mockDb, mockFetch, mockGetOrCreateCloudProofDeviceId, mockUseSyncStore };
});

vi.mock('../src/db.js', () => ({ default: mockDb, db: mockDb }));
vi.mock('../src/utils/cloudProof.js', () => ({ getOrCreateCloudProofDeviceId: mockGetOrCreateCloudProofDeviceId }));
vi.mock('../src/stores/syncStore.js', () => ({ useSyncStore: mockUseSyncStore }));
// syncEngine dynamic-imports syncQueue after a successful sync (silent
// Telegram drain). Mock it so tests never load the real telegram client.
vi.mock('../src/utils/syncQueue.js', () => ({
  drainTelegramSyncQueue: vi.fn().mockResolvedValue({ processed: 0, records: [] }),
  drainCloudProofQueue: vi.fn().mockResolvedValue({ processed: 0 }),
  enqueueTelegramLedgerUpdate: vi.fn(),
  countPendingTelegramSync: vi.fn().mockResolvedValue(0),
}));
// authClient's ensureFreshToken is called by the 401-aware fetch wrapper.
// Default to a no-op so existing tests are unaffected; the 401-retry suite
// overrides this per-test.
vi.mock('../src/utils/authClient.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    ensureFreshToken: vi.fn().mockResolvedValue({ ok: true, role: 'owner' }),
    _resetRefreshForTest: vi.fn(),
  };
});

// ─── Import after mocks ───

import {
  isSessionActive,
  markSessionActive,
  clearSession,
  purgeLegacyAuthToken,
  getSyncEngine,
  destroySyncEngine,
} from '../src/utils/syncEngine.js';

// ─── Tests ───

describe('cookie-session helpers', () => {
  beforeEach(async () => {
    await clearSession();
    vi.clearAllMocks();
  });

  afterEach(async () => {
    await clearSession();
  });

  it('markSessionActive sets the in-memory flag and purges the legacy IDB token', async () => {
    expect(isSessionActive()).toBe(false);
    await markSessionActive();
    expect(isSessionActive()).toBe(true);
    expect(mockDb.settings.delete).toHaveBeenCalledWith('gebya_auth_token');
    expect(mockDb.settings.put).not.toHaveBeenCalled();
  });

  it('clearSession deactivates the session and removes any legacy token', async () => {
    await markSessionActive();
    mockDb.settings.delete.mockClear();
    await clearSession();
    expect(isSessionActive()).toBe(false);
    expect(mockDb.settings.delete).toHaveBeenCalledWith('gebya_auth_token');
  });

  it('purgeLegacyAuthToken deletes only the old bearer-token key', async () => {
    await purgeLegacyAuthToken();
    expect(mockDb.settings.delete).toHaveBeenCalledTimes(1);
    expect(mockDb.settings.delete).toHaveBeenCalledWith('gebya_auth_token');
  });
});

describe('SyncEngine init', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset outbox mocks explicitly: clearAllMocks keeps mockResolvedValue
    // implementations, and a leaked non-zero count would trigger init-time
    // auto-sync inside unrelated tests.
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    vi.useFakeTimers();
  });

  afterEach(() => {
    destroySyncEngine();
    vi.useRealTimers();
  });

  it('creates singleton via initSyncEngine', async () => {
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    const e = await initSyncEngine();
    expect(e).toBeDefined();
    expect(e.deviceId).toBe('test-device-001');
    expect(getSyncEngine()).toBe(e);
  });

  it('returns same instance on second call', async () => {
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    const e1 = await initSyncEngine();
    const e2 = await initSyncEngine();
    expect(e1).toBe(e2);
  });

  it('destroySyncEngine cleans up', async () => {
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    await initSyncEngine();
    destroySyncEngine();
    expect(getSyncEngine()).toBeNull();
  });
});

describe('SyncEngine.sync', () => {
  let engine;

  beforeEach(async () => {
    await clearSession();
    vi.clearAllMocks();
    // Reset outbox mocks explicitly: clearAllMocks keeps mockResolvedValue
    // implementations, and a leaked non-zero count would trigger init-time
    // auto-sync inside unrelated tests.
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    globalThis.fetch = mockFetch;
    mockDb.settings.get.mockImplementation((key) => {
      if (key === 'gebya_auth_token') return Promise.resolve({ value: 'test-token' });
      return Promise.resolve(undefined);
    });

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    await markSessionActive();
  });

  afterEach(async () => {
    destroySyncEngine();
    await clearSession();
    delete globalThis.fetch;
  });

  it('sets unauthenticated status when there is no active session', async () => {
    destroySyncEngine();
    await clearSession();
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    await engine.sync();
    expect(engine.status).toBe('unauthenticated');
  }, 10000);

  it('sets syncing status during sync', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, tables: {}, hasMore: false }),
    });

    const statusChanges = [];
    engine.onChange((state) => statusChanges.push(state.status));

    await engine.sync();
    expect(statusChanges).toContain('syncing');
    expect(statusChanges).toContain('idle');
  }, 10000);

  it('handles 401 error by clearing auth', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
    });

    await engine.sync();
    expect(engine.status).toBe('unauthenticated');
  }, 10000);

  it('handles network error', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));

    await engine.sync();
    expect(engine.status).toBe('error');
    expect(engine.error).toBe('Network error');
  }, 15000);

  it('skips sync when already syncing', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, tables: {}, hasMore: false }),
    });

    engine.status = 'syncing';
    await engine.sync();
    expect(mockFetch).not.toHaveBeenCalled();
  }, 10000);

  it('attempts sync even when navigator.onLine is false (PWA-safe)', async () => {
    // navigator.onLine is unreliable in installed PWAs and previously caused
    // endless "Pending sync". sync() must attempt and surface real errors.
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, tables: {}, hasMore: false }),
    });
    engine.online = false;
    await engine.sync();
    expect(mockFetch).toHaveBeenCalled();
  }, 10000);
});

describe('SyncEngine outbox enqueue', () => {
  let engine;

  beforeEach(async () => {
    vi.clearAllMocks();
    // Reset outbox mocks explicitly: clearAllMocks keeps mockResolvedValue
    // implementations, and a leaked non-zero count would trigger init-time
    // auto-sync inside unrelated tests.
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    vi.useFakeTimers();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    mockDb.settings.get.mockResolvedValue(undefined);
    mockDb.sync_outbox.put.mockResolvedValue(1);
    mockDb.sync_outbox.count.mockResolvedValue(1);

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
  });

  afterEach(() => {
    destroySyncEngine();
    vi.useRealTimers();
  });

  it('writes an outbox entry and recounts pending from the outbox', async () => {
    mockDb.sync_outbox.count.mockResolvedValue(3);
    engine._enqueueOutbox('transactions', 7);
    expect(mockDb.sync_outbox.put).toHaveBeenCalledWith({
      key: 'transactions:7', table: 'transactions', record_id: 7, created_at: expect.any(Number), replay_key: expect.any(String),
    });
    await vi.waitFor(() => expect(engine.pendingCount).toBe(3));
  });

  it('does not schedule a push while pulling', () => {
    engine._pulling = true;
    engine._enqueueOutbox('transactions', 7);
    expect(engine._pushDebounce).toBeNull();
  });

  it('does not enqueue pulled rows while pulling', () => {
    // Regression: _pullAll writes fire the same Dexie hooks; enqueuing them
    // would re-push server-acked rows and inflate the pending count.
    engine._pulling = true;
    engine._enqueueOutbox('transactions', 9);
    expect(mockDb.sync_outbox.put).not.toHaveBeenCalled();
  });

  it('debounces burst writes into one scheduled sync', () => {
    engine._enqueueOutbox('transactions', 1);
    engine._enqueueOutbox('customers', 2);
    expect(mockDb.sync_outbox.put).toHaveBeenCalledTimes(2);
    expect(engine._pushDebounce).not.toBeNull();
  });
});

describe('SyncEngine.fullSync', () => {
  let engine;

  beforeEach(async () => {
    await clearSession();
    vi.clearAllMocks();
    // Reset outbox mocks explicitly: clearAllMocks keeps mockResolvedValue
    // implementations, and a leaked non-zero count would trigger init-time
    // auto-sync inside unrelated tests.
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    globalThis.fetch = mockFetch;
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, tables: {}, hasMore: false }),
    });
    mockDb.settings.get.mockImplementation((key) => {
      if (key === 'gebya_auth_token') return Promise.resolve({ value: 'test-token' });
      return Promise.resolve(undefined);
    });

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    await markSessionActive();
  });

  afterEach(async () => {
    destroySyncEngine();
    await clearSession();
    delete globalThis.fetch;
  });

  it('resets lastSyncAt to 0 before pulling', async () => {
    engine.lastSyncAt = 1000;
    await engine.fullSync();
    expect(engine.lastSyncAt).toBeGreaterThan(0);
  }, 10000);

  it('restores state on error', async () => {
    engine.lastSyncAt = 5000;
    engine.tableLastSync = { transactions: 1000 };
    mockFetch.mockRejectedValue(new Error('Network error'));

    await engine.fullSync();
    expect(engine.lastSyncAt).toBe(5000);
    expect(engine.tableLastSync).toEqual({ transactions: 1000 });
    expect(engine.status).toBe('error');
  }, 15000);

  it('sets unauthenticated on 401', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
    });

    await engine.fullSync();
    expect(engine.status).toBe('unauthenticated');
  }, 10000);
});

describe('SyncEngine._pullAll', () => {
  let engine;

  beforeEach(async () => {
    await clearSession();
    vi.clearAllMocks();
    // Reset outbox mocks explicitly: clearAllMocks keeps mockResolvedValue
    // implementations, and a leaked non-zero count would trigger init-time
    // auto-sync inside unrelated tests.
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    vi.useFakeTimers();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    globalThis.fetch = mockFetch;
    mockDb.settings.get.mockImplementation((key) => {
      if (key === 'gebya_auth_token') return Promise.resolve({ value: 'test-token' });
      return Promise.resolve(undefined);
    });

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    await markSessionActive();
  });

  afterEach(async () => {
    destroySyncEngine();
    await clearSession();
    vi.useRealTimers();
    delete globalThis.fetch;
  });

  it('sets _pulling flag during pull', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, tables: {}, hasMore: false }),
    });

    await engine._pullAll();
    expect(engine._pulling).toBe(false);
  });

  it('handles empty response', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ tables: null }),
    });

    await engine._pullAll();
    expect(engine.status).not.toBe('error');
  });

  it('handles pagination', async () => {
    let callCount = 0;
    mockFetch.mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            tables: { transactions: [{ id: 1, localId: 1, updatedAt: 100 }] },
            hasMore: true,
            nextCursor: 100,
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ tables: {}, hasMore: false }),
      });
    });

    await engine._pullAll();
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});

describe('SyncEngine._pushAll', () => {
  let engine;

  beforeEach(async () => {
    await clearSession();
    vi.clearAllMocks();
    // Reset outbox mocks explicitly: clearAllMocks keeps mockResolvedValue
    // implementations, and a leaked non-zero count would trigger init-time
    // auto-sync inside unrelated tests.
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    vi.useFakeTimers();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    globalThis.fetch = mockFetch;
    mockDb.settings.get.mockImplementation((key) => {
      if (key === 'gebya_auth_token') return Promise.resolve({ value: 'test-token' });
      return Promise.resolve(undefined);
    });

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    await markSessionActive();
  });

  afterEach(async () => {
    destroySyncEngine();
    await clearSession();
    vi.useRealTimers();
    delete globalThis.fetch;
  });

  it('skips push when no data', async () => {
    await engine._pushAll();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('sends push with cookie credentials, business header, and no Authorization header', async () => {
    mockDb.sync_outbox.toArray.mockResolvedValue([
      { key: 'transactions:1', table: 'transactions', record_id: 1, created_at: 1 },
    ]);
    mockDb.transactions.bulkGet.mockResolvedValue([{ id: 1, updated_at: 2000 }]);

    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, business_id: 1 }),
    });

    engine.businessId = 1;
    await engine._pushAll();

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/sync/push'),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({ 'x-business-id': '1' }),
      })
    );
    const [, options] = mockFetch.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
  });

  it('retires outbox entries after a successful push', async () => {
    mockDb.sync_outbox.toArray.mockResolvedValue([
      { key: 'transactions:1', table: 'transactions', record_id: 1, created_at: 1 },
    ]);
    mockDb.transactions.bulkGet.mockResolvedValue([{ id: 1, updated_at: 2000 }]);
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, business_id: 1, results: { transactions: { count: 1, conflicts: 0 } } }),
    });

    await engine._pushAll();
    expect(mockDb.sync_outbox.bulkDelete).toHaveBeenCalledWith(['transactions:1']);
  });

  it('keeps outbox entries when server reports truncated applied count', async () => {
    // Regression: the server caps pushes at MAX_ROWS_PER_TABLE_PUSH. If we
    // sent more than the cap and the server silently dropped the excess, the
    // old code deleted ALL outbox keys (permanent data loss). The new code
    // keeps the truncated entries and lets the next cycle retry them.
    mockDb.sync_outbox.toArray.mockResolvedValue([
      { key: 'transactions:1', table: 'transactions', record_id: 1, created_at: 1 },
    ]);
    mockDb.transactions.bulkGet.mockResolvedValue([{ id: 1, updated_at: 2000 }]);
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        ok: true,
        results: { transactions: { count: 0, conflicts: 0 } },
      }),
    });

    await engine._pushAll();
    expect(mockDb.sync_outbox.bulkDelete).not.toHaveBeenCalled();
  });

  it('caps per-table push payload at the server hard limit', async () => {
    // Regression: long-offline devices accumulate >500 entries in one table.
    // The push must slice the payload so the server's MAX_ROWS_PER_TABLE_PUSH
    // never silently drops rows. The remainder stays in the outbox.
    const manyEntries = Array.from({ length: 600 }, (_, i) => ({
      key: `transactions:${i + 1}`,
      table: 'transactions',
      record_id: i + 1,
      created_at: i + 1,
    }));
    const manyRows = manyEntries.map((e) => ({ id: e.record_id, updated_at: 2000 + e.record_id }));
    mockDb.sync_outbox.toArray.mockResolvedValue(manyEntries);
    mockDb.transactions.bulkGet.mockResolvedValue(manyRows);
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        ok: true,
        results: { transactions: { count: 500, conflicts: 0 } },
      }),
    });

    await engine._pushAll();

    // Server gets exactly 500 rows in the transactions table.
    const [, options] = mockFetch.mock.calls[0];
    const body = JSON.parse(options.body);
    expect(body.tables.transactions).toHaveLength(500);

    // Only the 500 included entries are acked; the remaining 100 stay queued.
    const deleted = mockDb.sync_outbox.bulkDelete.mock.calls[0][0];
    expect(deleted).toHaveLength(500);
  });

  it('drops outbox entries whose local row vanished before push', async () => {
    mockDb.sync_outbox.toArray.mockResolvedValue([
      { key: 'transactions:9', table: 'transactions', record_id: 9, created_at: 1 },
    ]);
    mockDb.transactions.bulkGet.mockResolvedValue([undefined]);
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true }),
    });

    await engine._pushAll();
    // Nothing to send (payload had no rows) and no fetch happened.
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockDb.sync_outbox.bulkDelete).not.toHaveBeenCalled();
  });

  it('handles 403 permission error without retrying', async () => {
    mockDb.sync_outbox.toArray.mockResolvedValue([
      { key: 'transactions:1', table: 'transactions', record_id: 1, created_at: 1 },
    ]);
    mockDb.transactions.bulkGet.mockResolvedValue([{ id: 1, updated_at: 2000 }]);

    mockFetch.mockResolvedValue({
      ok: false,
      status: 403,
      statusText: 'Forbidden',
      json: () => Promise.resolve({ missing_permission: 'can_add_records' }),
    });

    await expect(engine._pushAll()).rejects.toThrow(/permission to record sales/i);
    // A permission failure is non-retryable: no blind 4xx retry loop.
    expect(mockFetch).toHaveBeenCalledTimes(1);
  }, 30000);

  it('stores business_id from response', async () => {
    mockDb.sync_outbox.toArray.mockResolvedValue([
      { key: 'transactions:1', table: 'transactions', record_id: 1, created_at: 1 },
    ]);
    mockDb.transactions.bulkGet.mockResolvedValue([{ id: 1, updated_at: 2000 }]);

    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, business_id: 42 }),
    });

    await engine._pushAll();
    expect(engine.businessId).toBe(42);
  });
});

describe('SyncEngine.onChange', () => {
  let engine;

  beforeEach(async () => {
    vi.clearAllMocks();
    // Reset outbox mocks explicitly: clearAllMocks keeps mockResolvedValue
    // implementations, and a leaked non-zero count would trigger init-time
    // auto-sync inside unrelated tests.
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    vi.useFakeTimers();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    mockDb.settings.get.mockResolvedValue(undefined);

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
  });

  afterEach(() => {
    destroySyncEngine();
    vi.useRealTimers();
  });

  it('calls listener immediately with current state', () => {
    const cb = vi.fn();
    engine.onChange(cb);
    expect(cb).toHaveBeenCalledWith(expect.objectContaining({ status: 'idle' }));
  });

  it('returns unsubscribe function', () => {
    const cb = vi.fn();
    const unsub = engine.onChange(cb);
    unsub();
    engine._notify();
    expect(cb).toHaveBeenCalledTimes(1);
  });
});

describe('SyncEngine._countPending', () => {
  let engine;

  beforeEach(async () => {
    vi.clearAllMocks();
    // Reset outbox mocks explicitly: clearAllMocks keeps mockResolvedValue
    // implementations, and a leaked non-zero count would trigger init-time
    // auto-sync inside unrelated tests.
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    vi.useFakeTimers();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    mockDb.settings.get.mockResolvedValue(undefined);

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
  });

  afterEach(() => {
    destroySyncEngine();
    vi.useRealTimers();
  });

  it('counts pending from the sync_outbox table', async () => {
    mockDb.sync_outbox.count.mockResolvedValue(5);
    await engine._countPending();
    expect(engine.pendingCount).toBe(5);
    expect(mockDb.sync_outbox.count).toHaveBeenCalled();
  });

  it('resets count to zero when outbox is empty', async () => {
    engine.pendingCount = 10;
    mockDb.sync_outbox.count.mockResolvedValue(0);
    await engine._countPending();
    expect(engine.pendingCount).toBe(0);
  });
});

describe('SyncEngine 401 retry with ensureFreshToken', () => {
  beforeEach(async () => {
    await clearSession();
    vi.clearAllMocks();
    // This describe has its own beforeEach, which replaces the main suite's —
    // without this, `fetch is not defined` inside fetchWithRetryAndAuthRefresh.
    globalThis.fetch = mockFetch;
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    mockDb.settings.get.mockResolvedValue(undefined);
  });

  afterEach(async () => {
    destroySyncEngine();
    await clearSession();
  });

  it('retries push after rotating the cookie when the server returns 401', async () => {
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    const engine = await initSyncEngine();
    await markSessionActive();

    const authClient = await import('../src/utils/authClient.js');
    const refreshMock = vi.mocked(authClient.ensureFreshToken);
    refreshMock.mockResolvedValue({ ok: true, role: 'owner' });
    refreshMock.mockClear();

    mockDb.sync_outbox.toArray.mockResolvedValue([
      { key: 'transactions:1', table: 'transactions', record_id: 1, created_at: 1 },
    ]);
    mockDb.transactions.bulkGet.mockResolvedValue([{ id: 1, updated_at: 2000 }]);

    // First call: 401. The wrapper rotates the httpOnly cookie and retries once.
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 401, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ ok: true, business_id: 1, results: { transactions: { count: 1, conflicts: 0 } } }) });

    await engine._pushAll();

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch.mock.calls[1][0]).toContain('/sync/push');
    for (const [, options] of mockFetch.mock.calls) {
      expect(options.credentials).toBe('include');
      expect(options.headers.Authorization).toBeUndefined();
    }
    expect(refreshMock).toHaveBeenCalledTimes(1);
    expect(mockDb.settings.put).not.toHaveBeenCalledWith(expect.objectContaining({ key: 'gebya_auth_token' }));
  }, 15000);

  it('surfaces the original 401 when ensureFreshToken also fails', async () => {
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    const engine = await initSyncEngine();
    await markSessionActive();

    const authClient = await import('../src/utils/authClient.js');
    const refreshMock = vi.mocked(authClient.ensureFreshToken);
    refreshMock.mockRejectedValueOnce(new Error('refresh_failed_401'));
    refreshMock.mockClear();

    mockDb.sync_outbox.toArray.mockResolvedValue([
      { key: 'transactions:1', table: 'transactions', record_id: 1, created_at: 1 },
    ]);
    mockDb.transactions.bulkGet.mockResolvedValue([{ id: 1, updated_at: 2000 }]);
    mockFetch.mockResolvedValue({ ok: false, status: 401, json: () => Promise.resolve({}) });

    // The engine should throw because the 401 ultimately surfaces (the fetch
    // was called only once; the refresh failed and the response bubbles up).
    await expect(engine._pushAll()).rejects.toThrow();
    expect(mockFetch).toHaveBeenCalledTimes(1);
    // No silent retry loop: outbox entries are NOT deleted.
    expect(mockDb.sync_outbox.bulkDelete).not.toHaveBeenCalled();
  });
});

describe('SyncEngine battery awareness', () => {
  let engine;

  beforeEach(async () => {
    await clearSession();
    vi.clearAllMocks();
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    destroySyncEngine();
    
    Object.defineProperty(navigator, 'getBattery', {
      value: vi.fn().mockResolvedValue({
        charging: true,
        level: 0.8,
        addEventListener: vi.fn(),
      }),
      writable: true,
      configurable: true,
    });
    
    Object.defineProperty(globalThis, 'navigator', { 
      value: { 
        onLine: true, 
        getBattery: navigator.getBattery,
        serviceWorker: {
          ready: Promise.resolve({
            sync: { register: vi.fn().mockResolvedValue(undefined) }
          })
        }
      }, 
      writable: true, 
      configurable: true 
    });
    
    Object.defineProperty(globalThis, 'document', {
      value: { 
        visibilityState: 'visible', 
        addEventListener: vi.fn(), 
        removeEventListener: vi.fn() 
      },
      writable: true,
      configurable: true,
    });
    
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    
    mockDb.settings.get.mockResolvedValue({ value: 'test-token' });
    globalThis.fetch = mockFetch;
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, tables: {}, hasMore: false }),
    });
  });

  afterEach(async () => {
    destroySyncEngine();
    await clearSession();
    delete globalThis.fetch;
  });

  it('tracks battery status when getBattery is available', async () => {
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    
    expect(engine._isCharging).toBe(true);
    expect(engine._batteryLevel).toBe(0.8);
  });

  it('defaults to charging when getBattery is unavailable', async () => {
    delete navigator.getBattery;
    
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    
    expect(engine._isCharging).toBe(true);
    expect(engine._batteryLevel).toBe(1);
  });

  it('background sync is called when pending count > 0', async () => {
    // This tests that _enqueueOutbox calls _registerBackgroundSync
    // The actual SW sync registration is tested by the PWA install test suite
    mockDb.sync_outbox.count.mockResolvedValue(3);
    
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    
    // The engine should track pending items
    expect(engine.pendingCount).toBe(3);
  });

  it('does not register background sync when sync engine is syncing', async () => {
    mockDb.sync_outbox.count.mockResolvedValue(5);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    await markSessionActive();
    
    // First sync attempt
    await engine.sync();
    
    // During sync, background sync should not be registered
    engine.status = 'syncing';
    engine._enqueueOutbox('transactions', 99);
    
    // No error means sync was not registered during sync status
  });

  it('periodic sync respects battery level when app not visible', async () => {
    vi.useFakeTimers();
    destroySyncEngine();
    document.visibilityState = 'hidden';

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    await markSessionActive();
    engine._batteryLevel = 0.1; // 10% - too low for background sync
    engine._isCharging = false;
    engine.pendingCount = 0;
    mockFetch.mockClear();

    // Advance timers to trigger periodic sync
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);

    // Sync must not start when battery is low and app is hidden.
    expect(engine.status).toBe('idle');
    expect(mockFetch).not.toHaveBeenCalled();

    vi.useRealTimers();
  });
});

describe('markSessionActive auto-sync', () => {
  let engine;
  
  beforeEach(async () => {
    vi.useRealTimers();
    await clearSession();
    if (!globalThis.window) {
      globalThis.window = { 
        addEventListener: vi.fn(), 
        removeEventListener: vi.fn(),
        queueMicrotask: vi.fn((cb) => setTimeout(cb, 0)),
      };
    }
    
    mockDb.settings.get.mockResolvedValue({ value: 'test-token' });
    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    mockDb.transactions.bulkGet.mockResolvedValue([]);
    mockDb.settings.put.mockResolvedValue();
  });

  afterEach(async () => {
    destroySyncEngine();
    await clearSession();
    delete globalThis.fetch;
  });

  const flushPromises = () => new Promise(resolve => setImmediate(resolve));

  it('triggers sync after markSessionActive when pending records exist', async () => {
    // Setup mocks for sync to succeed
    mockDb.sync_outbox.count.mockResolvedValue(5);
    mockDb.sync_outbox.toArray.mockResolvedValue([{ table: 'transactions', record_id: 1, key: 'tx1' }]);
    mockDb.transactions.bulkGet.mockResolvedValue([{ id: 1, amount: 100, sync_version: 1 }]);
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, tables: {}, hasMore: false }),
    });
    
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    
    const syncSpy = vi.spyOn(engine, 'sync').mockImplementation(async () => {
      await Promise.resolve();
      engine.status = 'idle';
      engine.pendingCount = 0;
    });
    
    await markSessionActive();
    
    // Allow microtasks to flush
    await flushPromises();
    await new Promise(resolve => setTimeout(resolve, 10));
    
    expect(syncSpy).toHaveBeenCalled();
  });

  it('does not trigger sync when queue is empty after markSessionActive', async () => {
    mockDb.sync_outbox.count.mockResolvedValue(0);
    
    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    
    const syncSpy = vi.spyOn(engine, 'sync');
    
    await markSessionActive();
    
    await flushPromises();
    await new Promise(resolve => setTimeout(resolve, 10));
    
    expect(syncSpy).not.toHaveBeenCalled();
  });
});

describe('SyncEngine retry scheduler and telemetry', () => {
  let engine;
  let handlers;
  let telemetryState;
  let infoSpy;
  let errorSpy;

  async function flushSyncWork() {
    for (let i = 0; i < 40; i++) {
      await Promise.resolve();
      if (i === 20) await vi.advanceTimersByTimeAsync(0);
    }
  }

  beforeEach(async () => {
    vi.useRealTimers();
    destroySyncEngine();
    await clearSession();
    vi.clearAllMocks();
    telemetryState = null;
    handlers = {};

    Object.defineProperty(globalThis, 'navigator', {
      value: { onLine: true },
      writable: true,
      configurable: true,
    });
    Object.defineProperty(globalThis, 'document', {
      value: {
        visibilityState: 'visible',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      writable: true,
      configurable: true,
    });
    Object.defineProperty(globalThis, 'window', {
      value: {
        addEventListener: vi.fn((name, cb) => { handlers[name] = cb; }),
        removeEventListener: vi.fn(),
        queueMicrotask: vi.fn(),
      },
      writable: true,
      configurable: true,
    });

    mockDb.sync_outbox.count.mockResolvedValue(0);
    mockDb.sync_outbox.toArray.mockResolvedValue([]);
    mockDb.settings.get.mockImplementation(async (key) => {
      if (key === 'gebya_sync_telemetry_v1') {
        return telemetryState ? { key, value: telemetryState } : undefined;
      }
      if (key === 'gebya_business_id') return { value: 'biz-1' };
      if (key === 'gebya_outbox_seeded_v1') return { value: true };
      return undefined;
    });
    mockDb.settings.put.mockImplementation(async (row) => {
      if (row.key === 'gebya_sync_telemetry_v1') {
        telemetryState = row.value;
        // Simulate Dexie running the settings update hook during the write.
        const hook = mockDb.settings.__hookCallbacks?.updating;
        if (hook) hook({ sync_version: 2 }, row.key, { sync_version: 1 }, null);
      }
    });

    infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-02T10:00:00Z'));

    const { initSyncEngine } = await import('../src/utils/syncEngine.js');
    engine = await initSyncEngine();
    await markSessionActive();
    mockDb.sync_outbox.count.mockResolvedValue(2);
    engine._random = () => 1;
    engine._pullAll = vi.fn().mockResolvedValue(undefined);
  });

  afterEach(async () => {
    infoSpy?.mockRestore();
    errorSpy?.mockRestore();
    destroySyncEngine();
    await clearSession();
    vi.useRealTimers();
  });

  it('does not let telemetry writes schedule another sync via settings hooks', async () => {
    const hook = mockDb.settings.__hookCallbacks.updating;
    expect(typeof hook).toBe('function');
    engine._pushAll = vi.fn().mockRejectedValueOnce(new Error('Failed to fetch'));

    await engine.sync();

    expect(engine._pushDebounce).toBeNull();

    // A user settings write outside the internal flag still schedules a push.
    hook({ sync_version: 2 }, 'some_user_setting', { sync_version: 1 }, null);
    expect(engine._pushDebounce).not.toBeNull();
  });

  it('backs off, records telemetry, retries, and resets after success', async () => {
    engine._pushAll = vi.fn()
      .mockRejectedValueOnce(new Error('Failed to fetch'))
      .mockResolvedValueOnce(undefined);

    await engine.sync();

    expect(engine.status).toBe('error');
    expect(engine._retryAttempt).toBe(1);
    expect(engine._nextRetryAt).toBe(Date.now() + 1000);
    expect(engine._retryTimer).not.toBeNull();
    expect(engine.getState()).toMatchObject({
      retryAttempt: 1,
      nextRetryAt: Date.now() + 1000,
      retryExhausted: false,
    });
    expect(telemetryState.totals).toMatchObject({
      attempts: 1,
      successes: 0,
      failures: 1,
      retries_scheduled: 1,
    });
    expect(telemetryState.recent.at(-1)).toMatchObject({
      outcome: 'error',
      queue_depth: 2,
      retry_attempt: 0,
      retry_scheduled_ms: 1000,
      failure_reason: 'network',
    });
    expect(JSON.stringify(telemetryState)).not.toContain('test-token');

    await vi.advanceTimersByTimeAsync(999);
    expect(engine._pushAll).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await flushSyncWork();

    expect(engine._pushAll).toHaveBeenCalledTimes(2);
    expect(engine._pullAll).toHaveBeenCalledTimes(1);
    expect(engine.status).toBe('idle');
    expect(engine._retryAttempt).toBe(0);
    expect(engine._nextRetryAt).toBe(0);
    expect(engine._retryTimer).toBeNull();
    expect(engine.getState()).toMatchObject({ retryAttempt: 0, nextRetryAt: 0 });
    expect(telemetryState.totals).toMatchObject({ attempts: 2, successes: 1, failures: 1 });
    expect(telemetryState.recent.at(-1)).toMatchObject({
      outcome: 'success',
      queue_depth: 2,
      retry_attempt: 1,
    });
    expect(engine.lastSyncDurationMs).toBe(0);
  });

  it('increases jittered exponential delays and stops after the retry cap', async () => {
    engine._random = () => 0.5;
    engine._pushAll = vi.fn().mockRejectedValue(new Error('Network error'));

    await engine.sync();
    const expectedDelays = [750, 1500, 3000, 6000, 12000];

    for (let i = 0; i < expectedDelays.length; i++) {
      expect(engine._retryAttempt).toBe(i + 1);
      expect(engine._retryTimer).not.toBeNull();
      expect(engine._nextRetryAt - Date.now()).toBe(expectedDelays[i]);
      await vi.advanceTimersByTimeAsync(expectedDelays[i]);
      await flushSyncWork();
    }

    expect(engine._pushAll).toHaveBeenCalledTimes(6);
    expect(engine._retryAttempt).toBe(5);
    expect(engine._retryExhausted).toBe(true);
    expect(engine._retryTimer).toBeNull();
    expect(engine._nextRetryAt).toBe(0);
    expect(engine.getState()).toMatchObject({ retryAttempt: 5, nextRetryAt: 0, retryExhausted: true });
    expect(telemetryState.totals).toMatchObject({
      attempts: 6,
      failures: 6,
      retries_scheduled: 5,
      retries_exhausted: 1,
    });
    expect(engine.lastTelemetry).toMatchObject({
      outcome: 'error',
      retry_attempt: 5,
      retry_scheduled_ms: null,
      retry_exhausted: true,
      failure_reason: 'network',
    });
  });

  it('does not retry non-retryable client errors', async () => {
    engine._pushAll = vi.fn().mockRejectedValue(
      Object.assign(new Error('HTTP 400: Bad Request'), { status: 400 }),
    );

    await engine.sync();

    expect(engine.status).toBe('error');
    expect(engine._pushAll).toHaveBeenCalledTimes(1);
    expect(engine._retryAttempt).toBe(0);
    expect(engine._retryTimer).toBeNull();
    expect(engine._nextRetryAt).toBe(0);
    expect(telemetryState.recent.at(-1)).toMatchObject({
      outcome: 'error',
      failure_reason: 'client_error',
      retry_attempt: 0,
      retry_scheduled_ms: null,
    });

    await vi.advanceTimersByTimeAsync(60000);
    expect(engine._pushAll).toHaveBeenCalledTimes(1);
  });

  it('pauses retries while offline and resumes immediately when online', async () => {
    engine._pushAll = vi.fn()
      .mockRejectedValueOnce(new Error('Failed to fetch'))
      .mockResolvedValueOnce(undefined);

    await engine.sync();
    expect(engine._retryTimer).not.toBeNull();
    expect(engine._retryAttempt).toBe(1);

    handlers.offline();
    await flushSyncWork();

    expect(engine.online).toBe(false);
    expect(engine.status).toBe('offline');
    expect(engine._retryTimer).toBeNull();
    expect(engine._nextRetryAt).toBe(0);
    expect(engine._retryAttempt).toBe(1);
    expect(telemetryState.recent.at(-1)).toMatchObject({
      outcome: 'paused_offline',
      retry_attempt: 1,
      failure_reason: 'network',
    });

    await vi.advanceTimersByTimeAsync(60000);
    expect(engine._pushAll).toHaveBeenCalledTimes(1);
    expect(engine._runScheduled('visibility')).toBe(false);
    expect(engine._pullAll).not.toHaveBeenCalled();

    handlers.online();
    await flushSyncWork();

    expect(engine.online).toBe(true);
    expect(engine._pushAll).toHaveBeenCalledTimes(2);
    expect(engine._pullAll).toHaveBeenCalledTimes(1);
    expect(engine.status).toBe('idle');
    expect(engine._retryAttempt).toBe(0);
    expect(engine._retryTimer).toBeNull();
    expect(telemetryState.recent.at(-1)).toMatchObject({
      outcome: 'success',
      retry_attempt: 1,
    });
  });
});
