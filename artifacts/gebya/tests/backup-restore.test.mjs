/**
 * Backup payload validation and restore integration tests (#88, R-2).
 *
 * Run: pnpm --filter @workspace/gebya exec vitest run tests/backup-restore.test.mjs
 */
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import db from '../src/db.js';
import {
  validateBackupPayload,
  validateBackupForRestore,
  BackupValidationError,
  RESTORE_TABLES,
} from '../src/components/settings/backup/backupValidation.js';
import { describeRestoreError } from '../src/components/settings/backup/backupRestoreMessages.js';
import {
  restoreFromJSON,
  previewBackupRestore,
} from '../src/components/settings/backup/useBackupData.js';
import {
  initSyncEngine,
  destroySyncEngine,
  markSessionActive,
  clearSession,
  isSessionActive,
} from '../src/utils/syncEngine.js';

const NOW = 1_700_000_000_000;

function makeBackup(overrides = {}) {
  const base = {
    gebya_backup_version: 1,
    business_id: 1,
    shop_id: 10,
    tables: {
      transactions: [
        {
          id: 1, type: 'sale', amount: 250.5,
          device_id: 'file-device', created_at: NOW, updated_at: NOW,
        },
      ],
      customers: [{ id: 1, display_name: 'Abebe', created_at: NOW }],
      customer_transactions: [
        { id: 1, customer_id: 1, type: 'credit_add', amount: 100, created_at: NOW },
      ],
      catalog_entries: [{ id: 1, name: 'Bread', created_at: NOW }],
      suppliers: [{ id: 1, display_name: 'Bakery Supply', created_at: NOW }],
      supplier_transactions: [
        { id: 1, supplier_id: 1, type: 'purchase', amount: 50, created_at: NOW },
      ],
      staff_members: [
        { id: 1, display_name: 'Hanna', role: 'cashier', active: 1, created_at: NOW },
      ],
      settings: [
        { key: 'shop_name', value: 'Restored Shop', updated_at: NOW - 5000 },
        { key: 'shop_phone', value: '+251900000000' },
        // Tenant, device, privacy and unknown keys must never be restored.
        { key: 'gebya_business_id', value: 1 },
        { key: 'gebya_device_id', value: 'file-device' },
        { key: 'privacy_mode', value: false },
        { key: 'made_up_setting', value: 'ignore-me' },
      ],
      analytics: [{ key: 'analytics_daily', value: { count: 1 }, updated_at: NOW - 5000 }],
      suggestion_log: [
        { id: 1, catalog_entry_id: 1, shown_at: NOW, accepted: false },
      ],
      cross_shop_unmatched: [
        {
          id: 1, item_name: 'Unknown item', shop_id: 999,
          occurrence_count: 2, created_at: NOW,
        },
      ],
      credit_records: [
        {
          id: 1, customer_id: 1, customer_name: 'Abebe',
          original_amount: 100, paid_amount: 0, remaining_amount: 100, created_at: NOW,
        },
      ],
      credit_payment_logs: [
        { id: 1, credit_record_id: 1, amount: 20, created_at: NOW },
      ],
      daily_closings: [
        { id: 1, closed_at: NOW, date_start: NOW - 86400000, date_end: NOW, finalized: true },
      ],
    },
  };
  return { ...base, ...overrides };
}

async function clearRestoreTables() {
  await Promise.all([
    db.transactions.clear(), db.customers.clear(), db.customer_transactions.clear(),
    db.catalog_entries.clear(), db.suppliers.clear(), db.supplier_transactions.clear(),
    db.staff_members.clear(), db.settings.clear(), db.analytics.clear(),
    db.suggestion_log.clear(), db.cross_shop_unmatched.clear(),
    db.credit_records.clear(), db.credit_payment_logs.clear(),
    db.daily_closings.clear(), db.sync_outbox.clear(), db.identity.clear(),
  ]);
}

async function seedLocalIdentity() {
  await db.settings.bulkPut([
    { key: 'gebya_business_id', value: 1 },
    { key: 'gebya_device_id', value: 'local-device' },
    { key: 'privacy_mode', value: true },
    { key: 'device_only_local_key', value: 'keep-me' },
    { key: 'shop_name', value: 'Old Shop' },
  ]);
  await db.identity.put({ key: 'me', shop_id: 10 });
}

async function seedExistingLocalData() {
  await seedLocalIdentity();
  await db.transactions.bulkAdd([
    { id: 91, type: 'sale', amount: 77, created_at: NOW - 1000 },
  ]);
  await db.customers.bulkAdd([
    { id: 92, display_name: 'Existing Customer', created_at: NOW - 1000 },
  ]);
  await db.sync_outbox.put({
    key: 'transactions:91', table: 'transactions', record_id: 91, created_at: NOW,
  });
}

describe('backup payload validation', () => {
  it('accepts a valid backup, strips unsafe provenance and drops non-restorable settings', () => {
    const result = validateBackupForRestore(makeBackup(), {
      currentBusinessId: 1,
      currentShopId: 10,
    });
    expect(result.version).toBe(1);
    expect(result.tables.transactions).toHaveLength(1);
    expect(result.tables.transactions[0].device_id).toBeUndefined();
    expect(result.tables.cross_shop_unmatched[0].shop_id).toBeUndefined();
    expect(result.tables.settings.map((r) => r.key)).toEqual(['shop_name', 'shop_phone']);
    expect(result.droppedSettings).toEqual(expect.arrayContaining([
      'gebya_business_id', 'gebya_device_id', 'privacy_mode', 'made_up_setting',
    ]));
    expect(Object.keys(result.tables)).toEqual([...RESTORE_TABLES]);
  });

  it('keeps provenance only when remote_local_id and device_id are paired', () => {
    const backup = makeBackup();
    backup.tables.transactions = [
      { id: 1, type: 'sale', amount: 10, device_id: 'origin-device', remote_local_id: 55 },
      { id: 2, type: 'sale', amount: 20, remote_local_id: 66 },
    ];
    const result = validateBackupPayload(backup);
    expect(result.tables.transactions[0]).toMatchObject({
      device_id: 'origin-device', remote_local_id: 55,
    });
    expect(result.tables.transactions[1].remote_local_id).toBeUndefined();
    expect(result.tables.transactions[1].device_id).toBeUndefined();
  });

  it('rejects wrong or missing version', () => {
    expect(() => validateBackupPayload(makeBackup({ gebya_backup_version: 2 })))
      .toThrowError(expect.objectContaining({ code: 'unsupported_version' }));
    const missing = makeBackup();
    delete missing.gebya_backup_version;
    expect(() => validateBackupPayload(missing))
      .toThrowError(expect.objectContaining({ code: 'unsupported_version' }));
  });

  it('rejects malformed rows with a clear user-facing message', () => {
    let caught;
    try {
      validateBackupPayload(makeBackup({
        tables: {
          transactions: [{ id: 1, type: 'sale', amount: 'not-a-number' }],
        },
      }));
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(BackupValidationError);
    expect(caught.code).toBe('invalid_row');
    expect(describeRestoreError(caught, 'en')).toContain('Nothing was changed');
    expect(describeRestoreError(caught, 'am')).toBeTruthy();
  });

  it('rejects duplicate IDs in an entity table', () => {
    const backup = makeBackup();
    backup.tables.customers = [
      { id: 7, display_name: 'One' },
      { id: 7, display_name: 'Two' },
    ];
    expect(() => validateBackupPayload(backup))
      .toThrowError(expect.objectContaining({ code: 'duplicate_id', table: 'customers', key: 7 }));
  });

  it('rejects duplicate settings keys', () => {
    const backup = makeBackup();
    backup.tables.settings = [
      { key: 'shop_name', value: 'A' },
      { key: 'shop_name', value: 'B' },
    ];
    expect(() => validateBackupPayload(backup))
      .toThrowError(expect.objectContaining({ code: 'duplicate_id', table: 'settings' }));
  });

  it('blocks cross-shop backups for both business and shop identifiers', () => {
    expect(() => validateBackupForRestore(makeBackup(), {
      currentBusinessId: 2, currentShopId: 10,
    })).toThrowError(expect.objectContaining({ code: 'cross_shop' }));

    expect(() => validateBackupForRestore(makeBackup(), {
      currentBusinessId: 1, currentShopId: 11,
    })).toThrowError(expect.objectContaining({ code: 'cross_shop' }));
  });

  it('allows restore on a fresh phone with no local identity, but still drops backup tenant fields', () => {
    const result = validateBackupForRestore(makeBackup(), {
      currentBusinessId: null,
      currentShopId: null,
    });
    expect(result.tables.settings.find((r) => r.key === 'gebya_business_id')).toBeUndefined();
  });

  it('rejects conflicting identifiers inside the backup envelope', () => {
    const backup = makeBackup({ business_id: 1, businessId: 2 });
    expect(() => validateBackupForRestore(backup, {}))
      .toThrowError(expect.objectContaining({ code: 'conflicting_identity' }));
  });
});

describe('restoreFromJSON integration', () => {
  let originalFetch;

  beforeEach(async () => {
    destroySyncEngine();
    await clearSession();
    await clearRestoreTables();
    await seedLocalIdentity();
    vi.restoreAllMocks();
    Object.defineProperty(globalThis, 'navigator', {
      value: { onLine: true }, writable: true, configurable: true,
    });
    Object.defineProperty(globalThis, 'document', {
      value: {
        visibilityState: 'visible',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      writable: true, configurable: true,
    });
    if (!globalThis.window) {
      globalThis.window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }
    originalFetch = globalThis.fetch;
  });

  afterEach(async () => {
    destroySyncEngine();
    await clearSession();
    vi.restoreAllMocks();
    if (originalFetch === undefined) delete globalThis.fetch;
    else globalThis.fetch = originalFetch;
  });

  it('validates a backup before showing restore counts and errors clearly in the UI helper', async () => {
    const preview = await previewBackupRestore(makeBackup());
    expect(preview.counts.transactions).toBe(1);
    await expect(previewBackupRestore(makeBackup({ gebya_backup_version: 99 })))
      .rejects.toMatchObject({ code: 'unsupported_version' });
  });

  it('restores all tables, preserves local-only settings and reports local-only when signed out', async () => {
    expect(isSessionActive()).toBe(false);
    const result = await restoreFromJSON(makeBackup());

    expect(result.localOnly).toBe(true);
    expect(result.syncQueued).toBe(false);
    expect(result.queuedCount).toBe(0);
    expect(result.counts.transactions).toBe(1);
    expect(result.counts.customers).toBe(1);
    expect(await db.transactions.count()).toBe(1);
    expect(await db.customers.get(1)).toMatchObject({ display_name: 'Abebe' });
    expect(await db.cross_shop_unmatched.get(1)).not.toHaveProperty('shop_id');
    expect(await db.transactions.get(1)).not.toHaveProperty('device_id');
    expect(await db.analytics.get('analytics_daily')).toMatchObject({ value: { count: 1 } });

    // Local-only keys survive; backup's device/tenant/unknown keys do not.
    expect((await db.settings.get('gebya_business_id'))?.value).toBe(1);
    expect((await db.settings.get('gebya_device_id'))?.value).toBe('local-device');
    expect((await db.settings.get('privacy_mode'))?.value).toBe(true);
    expect((await db.settings.get('device_only_local_key'))?.value).toBe('keep-me');
    // Shop settings present in the backup are restored, with fresh sync stamps.
    expect((await db.settings.get('shop_name'))?.value).toBe('Restored Shop');
    expect((await db.settings.get('shop_phone'))?.value).toBe('+251900000000');
    expect((await db.settings.get('shop_name'))?.updated_at).toBeGreaterThan(NOW);
    expect(await db.settings.get('made_up_setting')).toBeUndefined();

    // Signed-out restores never create queued work for a future session.
    expect(await db.sync_outbox.count()).toBe(0);
    expect(result.droppedSettings).toContain('gebya_device_id');
  });

  it('keeps current shop setting when the backup omits that key', async () => {
    const backup = makeBackup();
    backup.tables.settings = [{ key: 'shop_phone', value: '+251911111111' }];
    await restoreFromJSON(backup);
    expect((await db.settings.get('shop_name'))?.value).toBe('Old Shop');
    expect((await db.settings.get('shop_phone'))?.value).toBe('+251911111111');
  });

  it('rejects malformed rows without changing existing local data', async () => {
    await seedExistingLocalData();
    const backup = makeBackup();
    backup.tables.customers = [{ id: 5, display_name: '' }];

    await expect(restoreFromJSON(backup)).rejects.toMatchObject({ code: 'invalid_row' });
    expect(await db.transactions.count()).toBe(1);
    expect(await db.transactions.get(91)).toMatchObject({ amount: 77 });
    expect(await db.customers.count()).toBe(1);
    expect(await db.customers.get(92)).toMatchObject({ display_name: 'Existing Customer' });
    expect((await db.settings.get('shop_name'))?.value).toBe('Old Shop');
    expect(await db.sync_outbox.count()).toBe(1);
  });

  it('rejects wrong version, cross-shop backups and duplicate IDs with no partial write', async () => {
    await seedExistingLocalData();

    await expect(restoreFromJSON(makeBackup({ gebya_backup_version: 2 })))
      .rejects.toMatchObject({ code: 'unsupported_version' });

    const crossShop = makeBackup({ business_id: 2 });
    crossShop.tables.settings = crossShop.tables.settings.map((row) => (
      row.key === 'gebya_business_id' ? { ...row, value: 2 } : row
    ));
    await expect(restoreFromJSON(crossShop))
      .rejects.toMatchObject({ code: 'cross_shop' });

    const duplicate = makeBackup();
    duplicate.tables.transactions.push({ id: 1, type: 'expense', amount: 5 });
    await expect(restoreFromJSON(duplicate))
      .rejects.toMatchObject({ code: 'duplicate_id' });

    expect(await db.transactions.count()).toBe(1);
    expect(await db.transactions.get(91)).toMatchObject({ amount: 77 });
    expect((await db.settings.get('shop_name'))?.value).toBe('Old Shop');
    expect(await db.sync_outbox.count()).toBe(1);
  });

  it('queues restored entity rows in the outbox when a session exists', async () => {
    await markSessionActive();
    const result = await restoreFromJSON(makeBackup());

    expect(result.localOnly).toBe(false);
    expect(result.syncQueued).toBe(true);
    expect(result.queuedCount).toBe(7);

    const outbox = await db.sync_outbox.toArray();
    expect(outbox.map((entry) => entry.key).sort()).toEqual([
      'catalog_entries:1',
      'customer_transactions:1',
      'customers:1',
      'staff_members:1',
      'supplier_transactions:1',
      'suppliers:1',
      'transactions:1',
    ]);
    expect(outbox.some((entry) => entry.table === 'settings')).toBe(false);
    expect(outbox.some((entry) => entry.table === 'analytics')).toBe(false);
  });

  it('pushes restored rows and drains the outbox on the next sync cycle', async () => {
    await markSessionActive();
    await restoreFromJSON(makeBackup());

    const pushBodies = [];
    globalThis.fetch = vi.fn(async (url, options = {}) => {
      const u = String(url);
      if (u.includes('/sync/push')) {
        const body = JSON.parse(options.body);
        pushBodies.push(body);
        const results = {};
        for (const [table, rows] of Object.entries(body.tables || {})) {
          results[table] = { count: rows.length };
        }
        return {
          ok: true, status: 200, statusText: 'OK',
          text: async () => JSON.stringify({ ok: true, results }),
        };
      }
      if (u.includes('/sync/pull')) {
        return {
          ok: true, status: 200, statusText: 'OK',
          text: async () => JSON.stringify({ ok: true, tables: {}, hasMore: false }),
        };
      }
      throw new Error(`Unexpected fetch: ${u}`);
    });

    await initSyncEngine();

    await vi.waitFor(async () => {
      expect(pushBodies.length).toBeGreaterThan(0);
      expect(await db.sync_outbox.count()).toBe(0);
    }, { timeout: 4000, interval: 20 });

    const pushed = pushBodies[0];
    expect(pushed.tables.transactions).toHaveLength(1);
    expect(pushed.tables.transactions[0]).toMatchObject({ id: 1, type: 'sale', amount: 250.5 });
    expect(pushed.tables.customers[0]).toMatchObject({ id: 1, display_name: 'Abebe' });
    expect(pushed.tables.cross_shop_unmatched).toBeUndefined();
    // Restored KV rows are stamped for sync, while device/tenant keys never leave.
    expect(pushed.tables.settings.find((r) => r.key === 'shop_name')?.value).toBe('Restored Shop');
    expect(pushed.tables.settings.find((r) => r.key === 'gebya_device_id')).toBeUndefined();
    expect(pushed.tables.settings.find((r) => r.key === 'gebya_business_id')).toBeUndefined();
    expect(isSessionActive()).toBe(true);
  });
});
