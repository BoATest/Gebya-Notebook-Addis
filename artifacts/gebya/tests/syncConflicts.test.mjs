/**
 * @vitest-environment node
 *
 * Two-device offline conflict tests. The fake IndexedDB below keeps rows in
 * memory and supports the small Dexie surface syncEngine uses, so the real
 * push/pull/merge logic runs rather than mocked decisions.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockDb, mockFetch, mockUseSyncStore } = vi.hoisted(() => {
  function makeTable(name) {
    const rows = new Map();
    let autoId = 1;
    const matches = (row, field, value) => row[field] === value;
    const makeWhere = (field) => {
      let currentValue;
      let predicate = null;
      const result = () => {
        const list = [...rows.values()].filter(
          (r) => matches(r, field, currentValue) && (!predicate || predicate(r))
        );
        return list;
      };
      return {
        equals: (value) => {
          currentValue = value;
          return {
            and: (fn) => {
              predicate = fn;
              return { first: async () => result()[0], toArray: async () => result() };
            },
            first: async () => result()[0],
            toArray: async () => result(),
          };
        },
        above: (value) => ({
          toArray: async () => [...rows.values()].filter((r) => (r[field] || 0) > value),
        }),
      };
    };
    const api = {
      _rows: rows,
      where: vi.fn((field) => makeWhere(field)),
      get: vi.fn(async (key) => rows.get(key)),
      put: vi.fn(async (row) => {
        const id = row.id ?? row.key ?? autoId++;
        rows.set(id, { ...row, id });
        return id;
      }),
      add: vi.fn(async (row) => {
        const id = autoId++;
        rows.set(id, { ...row, id });
        return id;
      }),
      bulkGet: vi.fn(async (keys) => keys.map((k) => rows.get(k))),
      bulkDelete: vi.fn(async (keys) => { keys.forEach((k) => rows.delete(k)); }),
      delete: vi.fn(async (key) => { rows.delete(key); }),
      toArray: vi.fn(async () => [...rows.values()]),
      count: vi.fn(async () => rows.size),
      clear: () => rows.clear(),
    };
    return api;
  }

  const names = [
    'settings', 'sync_outbox', 'sync_conflicts', 'transactions', 'customers',
    'customer_transactions', 'catalog_entries', 'suppliers', 'supplier_transactions',
    'staff_members', 'settlements', 'analytics',
  ];
  const mockDb = {};
  names.forEach((n) => { mockDb[n] = makeTable(n); });
  mockDb.transaction = vi.fn(async (...args) => {
    const cb = args[args.length - 1];
    return cb();
  });
  const mockFetch = vi.fn();
  const mockUseSyncStore = {
    getState: vi.fn(() => ({
      setSyncState: vi.fn(),
      setConflictWarning: vi.fn(),
      setConflictDetails: vi.fn(),
      setLastConflicts: vi.fn(),
    })),
  };
  return { mockDb, mockFetch, mockUseSyncStore };
});

vi.mock('../src/db.js', () => ({ default: mockDb, db: mockDb }));
vi.mock('../src/utils/cloudProof.js', () => ({
  getOrCreateCloudProofDeviceId: vi.fn().mockResolvedValue('device-A'),
}));
vi.mock('../src/stores/syncStore.js', () => ({ useSyncStore: mockUseSyncStore }));
vi.mock('../src/utils/syncQueue.js', () => ({
  drainTelegramSyncQueue: vi.fn().mockResolvedValue({ processed: 0, records: [] }),
  drainCloudProofQueue: vi.fn().mockResolvedValue({ processed: 0 }),
  enqueueTelegramLedgerUpdate: vi.fn(),
  countPendingTelegramSync: vi.fn().mockResolvedValue(0),
}));
vi.mock('../src/utils/authClient.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    ensureFreshToken: vi.fn().mockResolvedValue({ ok: true, role: 'owner' }),
  };
});

import { initSyncEngine } from '../src/utils/syncEngine.js';
import { useSyncStore } from '../src/stores/syncStore.js';

function jsonResponse(payload, ok = true) {
  return {
    ok,
    status: ok ? 200 : 500,
    statusText: ok ? 'OK' : 'Error',
    json: async () => payload,
  };
}

async function resetDb() {
  Object.values(mockDb).forEach((t) => { if (t?.clear) t.clear(); });
  mockDb.transaction.mockImplementation(async (...args) => args[args.length - 1]());
}

describe('SyncEngine offline conflict handling', () => {
  let engine;

  beforeEach(async () => {
    vi.clearAllMocks();
    await resetDb();
    mockUseSyncStore.getState.mockReturnValue({
      setSyncState: vi.fn(),
      setConflictWarning: vi.fn(),
      setConflictDetails: vi.fn(),
      setLastConflicts: vi.fn(),
    });
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, writable: true, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    globalThis.fetch = mockFetch;
    engine = await initSyncEngine();
    engine.deviceId = 'device-A';
    engine.businessId = 1;
    engine.lastSyncAt = 1000;
  });

  afterEach(() => {
    engine?.destroy();
    delete globalThis.fetch;
    vi.useRealTimers();
  });

  it('keeps the pending local edit on a two-device edit conflict and records the server snapshot', async () => {
    mockDb.transactions._rows.set(10, {
      id: 10, remote_local_id: 42, device_id: 'device-B', transaction_id: 'tx-1',
      amount: 150, active: true, sync_version: 2, updated_at: 200,
    });
    mockFetch.mockResolvedValue(jsonResponse({
      tables: {
        transactions: [{
          localId: 42, deviceId: 'device-B', transactionId: 'tx-1',
          amount: 250, active: true, syncVersion: 3, updatedAt: 300,
        }],
      },
    }));

    await engine._resolveConflicts([
      { table: 'transactions', localId: 42, deviceId: 'device-B', serverVersion: 3, serverUpdatedAt: 300 },
    ], 2);

    const local = mockDb.transactions._rows.get(10);
    expect(local.amount).toBe(150);
    expect(local.sync_version).toBe(4);
    expect(local.updated_at).toBeGreaterThan(300);

    const audits = [...mockDb.sync_conflicts._rows.values()];
    expect(audits).toHaveLength(1);
    expect(audits[0]).toMatchObject({
      table: 'transactions',
      record_id: 10,
      resolution: 'local_won',
      origin_device_id: 'device-B',
      origin_local_id: 42,
    });
    expect(audits[0].local_version.amount).toBe(150);
    expect(audits[0].server_version.amount).toBe(250);
    expect(audits[0].changed_fields).toContain('amount');
    expect(useSyncStore.getState().setConflictWarning).toHaveBeenCalledWith('sync_conflict_local_kept');
  });

  it('does not overwrite a pending local edit or a server tombstone during pull', async () => {
    mockDb.transactions._rows.set(10, {
      id: 10, remote_local_id: 42, device_id: 'device-B', transaction_id: 'tx-2',
      amount: 150, active: true, sync_version: 2, updated_at: 200,
    });
    mockDb.sync_outbox._rows.set('transactions:10', {
      key: 'transactions:10', table: 'transactions', record_id: 10,
      created_at: 250, replay_key: 'transactions:10:rk-1',
    });
    mockFetch.mockResolvedValue(jsonResponse({
      tables: {
        transactions: [{
          localId: 42, deviceId: 'device-B', transactionId: 'tx-2',
          amount: 150, active: false, deletedAt: 300, syncVersion: 3, updatedAt: 300,
        }],
      },
      hasMore: false,
    }));

    await engine._pullAll();

    const local = mockDb.transactions._rows.get(10);
    expect(local.active).toBe(true);
    expect(local.sync_version).toBe(2);
    expect(local.amount).toBe(150);
    expect(mockDb.transactions.put).not.toHaveBeenCalled();

    const audits = [...mockDb.sync_conflicts._rows.values()];
    expect(audits).toHaveLength(1);
    expect(audits[0].resolution).toBe('kept_local_pending');
    expect(audits[0].local_version.active).toBe(true);
    expect(audits[0].server_version.active).toBe(false);
    expect(audits[0].server_version.deleted_at).toBe(300);
    expect(useSyncStore.getState().setConflictWarning).toHaveBeenCalledWith('sync_conflict_pull_kept');
  });

  it('queues a newer local row that was never in the outbox instead of dropping it', async () => {
    mockDb.transactions._rows.set(10, {
      id: 10, transaction_id: 'tx-3', amount: 175, active: true,
      sync_version: 4, updated_at: 400,
    });
    mockFetch.mockResolvedValue(jsonResponse({
      tables: {
        transactions: [{
          localId: 10, deviceId: 'device-A', transactionId: 'tx-3',
          amount: 100, active: true, syncVersion: 2, updatedAt: 200,
        }],
      },
      hasMore: false,
    }));

    await engine._pullAll();

    expect(mockDb.transactions._rows.get(10).amount).toBe(175);
    const queued = mockDb.sync_outbox._rows.get('transactions:10');
    expect(queued).toBeDefined();
    expect(queued.replay_key).toBeTruthy();
    expect(engine._wroteDuringSync).toBe(true);
    const audits = [...mockDb.sync_conflicts._rows.values()];
    expect(audits[0].resolution).toBe('kept_local_newer');
  });

  it('applies a clean server update but saves the overwritten local copy first', async () => {
    mockDb.transactions._rows.set(10, {
      id: 10, transaction_id: 'tx-4', amount: 100, active: true,
      sync_version: 1, updated_at: 100,
    });
    mockFetch.mockResolvedValue(jsonResponse({
      tables: {
        transactions: [{
          localId: 10, deviceId: 'device-A', transactionId: 'tx-4',
          amount: 120, active: true, syncVersion: 2, updatedAt: 200,
        }],
      },
      hasMore: false,
    }));

    await engine._pullAll();

    expect(mockDb.transactions._rows.get(10).amount).toBe(120);
    const audits = [...mockDb.sync_conflicts._rows.values()];
    expect(audits).toHaveLength(1);
    expect(audits[0].resolution).toBe('server_won');
    expect(audits[0].local_version.amount).toBe(100);
    expect(audits[0].server_version.amount).toBe(120);
  });

  it('sends a stable replay key and does not ack a newer edit written during the push', async () => {
    mockDb.transactions._rows.set(1, { id: 1, amount: 50, updated_at: 200 });
    mockDb.sync_outbox._rows.set('transactions:1', {
      key: 'transactions:1', table: 'transactions', record_id: 1,
      created_at: 100, replay_key: 'transactions:1:rk-old',
    });
    mockFetch.mockImplementation(async () => {
      // Simulate a second local edit while the request is in flight.
      mockDb.sync_outbox._rows.set('transactions:1', {
        key: 'transactions:1', table: 'transactions', record_id: 1,
        created_at: 300, replay_key: 'transactions:1:rk-new',
      });
      return jsonResponse({
        ok: true,
        business_id: 1,
        results: { transactions: { count: 1, conflicts: 0, truncated: 0 } },
      });
    });

    await engine._pushAll();

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.tables.transactions[0].replay_key).toBe('transactions:1:rk-old');
    expect(mockDb.sync_outbox.bulkDelete).not.toHaveBeenCalled();
    expect(mockDb.sync_outbox._rows.get('transactions:1').replay_key).toBe('transactions:1:rk-new');
  });

  it('does not misclassify a reported conflict as truncation', async () => {
    mockDb.transactions._rows.set(2, { id: 2, amount: 75, updated_at: 200 });
    mockDb.sync_outbox._rows.set('transactions:2', {
      key: 'transactions:2', table: 'transactions', record_id: 2,
      created_at: 100, replay_key: 'transactions:2:rk-1',
    });
    mockFetch.mockResolvedValue(jsonResponse({
      ok: true,
      results: { transactions: { count: 0, conflicts: 1, truncated: 0 } },
    }));

    await engine._pushAll();

    expect(mockDb.sync_outbox.bulkDelete).toHaveBeenCalledWith(['transactions:2']);
    expect(useSyncStore.getState().setConflictWarning).not.toHaveBeenCalled();
  });
});
