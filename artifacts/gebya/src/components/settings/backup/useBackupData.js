import db from '../../../db';
import { formatEthiopian } from '../../../utils/ethiopianCalendar';
import { isSessionActive, destroySyncEngine } from '../../../utils/syncEngine';
import { apiFetch } from '../../../utils/shared-ui.jsx';
import { escapeCsv as csvCell } from '../../../utils/csv.js';
import {
  validateBackupForRestore,
  isRestorableSettingKey,
  RESTORE_SYNC_TABLES,
} from './backupValidation.js';


const buildCsvSection = (title, headers, rows) =>
  [
    [csvCell(title)],
    headers.map(csvCell),
    ...rows.map((row) => row.map(csvCell)),
    [],
  ]
    .map((row) => row.join(','))
    .join('\n');

const triggerDownload = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportToCSV = async (transactions, lang) => {
  const [customerRows, customerTransactionRows, supplierRows, supplierTransactionRows] =
    await Promise.all([
      db.customers.toArray(),
      db.customer_transactions.toArray(),
      db.suppliers?.toArray?.() || [],
      db.supplier_transactions?.toArray?.() || [],
    ]);

  const transactionSection = buildCsvSection(
    'Transactions',
    ['Date (Ethiopian)', 'Type', 'Item', 'Quantity', 'Amount (birr)', 'Cost (birr)', 'Profit (birr)', 'Payment', 'Customer', 'Entered by', 'Actor role', 'Actor staff ID'],
    transactions.map((tx) => [
      formatEthiopian(tx.created_at, lang), tx.type, tx.item_name || '', tx.quantity || 1,
      tx.amount || 0, tx.cost_price || '',
      tx.profit != null ? tx.profit : '',
      [tx.payment_type, tx.payment_provider].filter(Boolean).join(' ') || '',
      tx.customer_name || '', tx.actor_name_snapshot || '', tx.actor_role || '',
      tx.actor_staff_member_id ?? '',
    ])
  );

  const customerSection = buildCsvSection(
    'Customers',
    ['ID', 'Name', 'Phone', 'Note', 'Telegram', 'Telegram notify enabled', 'Created at (Ethiopian)', 'Updated at (Ethiopian)'],
    customerRows.map((c) => [
      c.id, c.display_name || '', c.phone_number || '', c.note || '',
      c.telegram_username || '', c.telegram_notify_enabled ? 'yes' : 'no',
      c.created_at ? formatEthiopian(c.created_at, lang) : '',
      c.updated_at ? formatEthiopian(c.updated_at, lang) : '',
    ])
  );

  const customerTxSection = buildCsvSection(
    'Customer Ledger Transactions',
    ['ID', 'Customer ID', 'Type', 'Amount (birr)', 'Item note', 'Due date (Ethiopian)', 'Created at (Ethiopian)', 'Updated at (Ethiopian)', 'Entered by', 'Actor role', 'Actor staff ID'],
    customerTransactionRows.map((e) => [
      e.id, e.customer_id, e.type, e.amount || 0, e.item_note || '',
      e.due_date ? formatEthiopian(e.due_date, lang) : '',
      e.created_at ? formatEthiopian(e.created_at, lang) : '',
      e.updated_at ? formatEthiopian(e.updated_at, lang) : '',
      e.actor_name_snapshot || '', e.actor_role || '', e.actor_staff_member_id ?? '',
    ])
  );

  const supplierSection = buildCsvSection(
    'Suppliers',
    ['ID', 'Name', 'Phone', 'Note', 'Active', 'Created at (Ethiopian)', 'Updated at (Ethiopian)'],
    supplierRows.map((s) => [
      s.id, s.display_name || '', s.phone_number || '', s.note || '',
      s.active === false ? 'no' : 'yes',
      s.created_at ? formatEthiopian(s.created_at, lang) : '',
      s.updated_at ? formatEthiopian(s.updated_at, lang) : '',
    ])
  );

  const supplierTxSection = buildCsvSection(
    'Supplier Ledger Transactions',
    ['ID', 'Supplier ID', 'Type', 'Item', 'Quantity', 'Amount (birr)', 'Note', 'Created at (Ethiopian)', 'Updated at (Ethiopian)', 'Entered by', 'Actor role', 'Actor staff ID'],
    supplierTransactionRows.map((e) => [
      e.id, e.supplier_id, e.type, e.item_name || '',
      e.quantity != null ? e.quantity : '', e.amount || 0, e.note || '',
      e.created_at ? formatEthiopian(e.created_at, lang) : '',
      e.updated_at ? formatEthiopian(e.updated_at, lang) : '',
      e.actor_name_snapshot || '', e.actor_role || '', e.actor_staff_member_id ?? '',
    ])
  );

  triggerDownload(
    [transactionSection, customerSection, customerTxSection, supplierSection, supplierTxSection].join('\n'),
    `gebya-backup-full-${new Date().toISOString().split('T')[0]}.csv`,
    'text/csv;charset=utf-8;'
  );
};

// R-3: "Start over on this phone" must leave the phone genuinely clean.
// Previously it wiped 15 IndexedDB tables only, leaving behind:
//   * Cache Storage (the PWA precache + runtime caches served stale app code
//     and kept the installed app looking "set up"),
//   * localStorage preferences (gebya_lang, privacy mode, onboarding flags),
//   * the server session (httpOnly 30-day cookie + the bearer token) — so the
//     "fresh" phone was still silently signed in on the next visit.
// Now: stop background sync, end the server session if signed in, wipe the
// database, drop every cache and local preference, then reload to onboarding.
export const clearAllData = async (setCleared, setShowClearConfirm) => {
  // 1. Stop the sync engine so a push in flight cannot re-create rows.
  try { destroySyncEngine(); } catch { /* not initialised */ }

  // 2. Sign out on the server (revokes the token + clears the httpOnly
  //    cookie). Best effort: a signed-out or offline phone just skips this.
  try {
    if (isSessionActive()) await apiFetch('/auth/logout', { method: 'POST' });
  } catch { /* offline or already signed out — the local wipe is the point */ }

  // 3. Wipe the local database.
  await db.transaction(
    'rw',
    db.transactions, db.customers, db.customer_transactions, db.catalog_entries,
    db.suppliers, db.supplier_transactions, db.staff_members, db.settings, db.analytics,
    db.suggestion_log, db.cross_shop_unmatched, db.credit_records, db.credit_payment_logs, db.daily_closings,
    db.sync_outbox,
    async () => {
      await Promise.all([
        db.transactions.clear(), db.customers.clear(),
        db.customer_transactions.clear(), db.catalog_entries.clear(),
        db.suppliers.clear(), db.supplier_transactions.clear(),
        db.staff_members?.clear?.() || Promise.resolve(),
        db.settings.clear(), db.analytics?.clear?.() || Promise.resolve(),
        db.suggestion_log?.clear?.() || Promise.resolve(),
        db.cross_shop_unmatched?.clear?.() || Promise.resolve(),
        db.credit_records?.clear?.() || Promise.resolve(),
        db.credit_payment_logs?.clear?.() || Promise.resolve(),
        db.daily_closings?.clear?.() || Promise.resolve(),
        // Outbox entries reference rows that are about to be wiped/replaced.
        // Leaving them queued lets the next sync push stale updates/deletes
        // over the restored (or intentionally cleared) data.
        db.sync_outbox.clear(),
      ]);
    }
  );
  // 4. Drop every Cache Storage entry (service-worker precache + runtime).
  try {
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch { /* cache API unavailable (private mode / older webview) */ }

  // 5. Clear localStorage (language, privacy mode, onboarding / tour flags).
  try { window.localStorage.clear(); } catch { /* storage disabled */ }
  try { window.sessionStorage.clear(); } catch { /* storage disabled */ }

  setCleared(true);
  setShowClearConfirm(false);
  setTimeout(() => window.location.reload(), 800);
};

async function readCurrentShopIdentity() {
  let currentBusinessId = null;
  let currentShopId = null;
  try {
    const bizRow = await db.settings.get('gebya_business_id');
    currentBusinessId = bizRow?.value ?? null;
  } catch { /* non-fatal: no local shop identity yet */ }
  try {
    const identity = await db.identity.get('me');
    currentShopId = identity?.shop_id ?? null;
  } catch { /* non-fatal: identity store may not exist yet */ }
  return { currentBusinessId, currentShopId };
}

export const previewBackupRestore = async (data) => {
  const { currentBusinessId, currentShopId } = await readCurrentShopIdentity();
  return validateBackupForRestore(data, { currentBusinessId, currentShopId });
};

export const restoreFromJSON = async (data) => {
  const { currentBusinessId, currentShopId } = await readCurrentShopIdentity();
  const validated = validateBackupForRestore(data, { currentBusinessId, currentShopId });
  const { tables, counts, droppedSettings } = validated;
  const shouldQueueForSync = isSessionActive();

  // Stop hooks/listeners before mutating. Validation above already completed,
  // so invalid input never interrupts an active sync or touches local data.
  try { destroySyncEngine(); } catch { /* not initialised */ }

  let queuedCount = 0;
  const restoredAt = Date.now();

  await db.transaction(
    'rw',
    db.transactions, db.customers, db.customer_transactions, db.catalog_entries,
    db.suppliers, db.supplier_transactions, db.staff_members, db.settings, db.analytics,
    db.suggestion_log, db.cross_shop_unmatched, db.credit_records, db.credit_payment_logs, db.daily_closings,
    db.sync_outbox,
    async () => {
      // Keep every local-only setting (device id, shop/business id, session and
      // sync state, entitlement cache, drafts, unknown local keys). For
      // shop-data settings, use the backup value when supplied and keep the
      // current value when the backup does not mention that key.
      const backupSettings = tables.settings || [];
      const backupSettingKeys = new Set(backupSettings.map((row) => row.key));
      const localSettings = await db.settings.toArray();
      const preservedSettings = localSettings.filter(
        (row) => !isRestorableSettingKey(row.key) || !backupSettingKeys.has(row.key),
      );
      const restoredSettings = backupSettings
        .filter((row) => isRestorableSettingKey(row.key))
        .map((row) => ({
          ...row,
          created_at: row.created_at ?? restoredAt,
          // KV sync pushes rows newer than the current cursor; stamping restored
          // settings now makes them eligible even when the backup is old.
          updated_at: restoredAt,
        }));
      const restoredAnalytics = (tables.analytics || []).map((row) => ({
        ...row,
        created_at: row.created_at ?? restoredAt,
        updated_at: restoredAt,
      }));

      await Promise.all([
        db.transactions.clear(), db.customers.clear(),
        db.customer_transactions.clear(), db.catalog_entries.clear(),
        db.suppliers.clear(), db.supplier_transactions.clear(),
        db.staff_members?.clear?.() || Promise.resolve(),
        db.settings.clear(), db.analytics?.clear?.() || Promise.resolve(),
        db.suggestion_log?.clear?.() || Promise.resolve(),
        db.cross_shop_unmatched?.clear?.() || Promise.resolve(),
        db.credit_records?.clear?.() || Promise.resolve(),
        db.credit_payment_logs?.clear?.() || Promise.resolve(),
        db.daily_closings?.clear?.() || Promise.resolve(),
        // Outbox entries reference rows that are about to be wiped/replaced.
        // Leaving them queued lets the next sync push stale updates/deletes
        // over the restored (or intentionally cleared) data.
        db.sync_outbox.clear(),
      ]);

      if (preservedSettings.length) await db.settings.bulkPut(preservedSettings);
      if (restoredSettings.length) await db.settings.bulkPut(restoredSettings);
      if (tables.customers?.length) await db.customers.bulkAdd(tables.customers);
      if (tables.suppliers?.length) await db.suppliers.bulkAdd(tables.suppliers);
      if (tables.catalog_entries?.length) await db.catalog_entries.bulkAdd(tables.catalog_entries);
      if (tables.staff_members?.length) await db.staff_members.bulkAdd(tables.staff_members);
      if (tables.transactions?.length) await db.transactions.bulkAdd(tables.transactions);
      if (tables.customer_transactions?.length) await db.customer_transactions.bulkAdd(tables.customer_transactions);
      if (tables.supplier_transactions?.length) await db.supplier_transactions.bulkAdd(tables.supplier_transactions);
      if (restoredAnalytics.length) await db.analytics.bulkAdd(restoredAnalytics);
      if (tables.suggestion_log?.length) await db.suggestion_log.bulkAdd(tables.suggestion_log);
      if (tables.cross_shop_unmatched?.length) await db.cross_shop_unmatched.bulkAdd(tables.cross_shop_unmatched);
      if (tables.credit_records?.length) await db.credit_records.bulkAdd(tables.credit_records);
      if (tables.credit_payment_logs?.length) await db.credit_payment_logs.bulkAdd(tables.credit_payment_logs);
      if (tables.daily_closings?.length) await db.daily_closings.bulkAdd(tables.daily_closings);

      if (shouldQueueForSync) {
        const outboxRows = [];
        for (const tableName of RESTORE_SYNC_TABLES) {
          for (const row of tables[tableName] || []) {
            outboxRows.push({
              key: `${tableName}:${row.id}`,
              table: tableName,
              record_id: row.id,
              created_at: restoredAt,
            });
          }
        }
        if (outboxRows.length) {
          await db.sync_outbox.bulkPut(outboxRows);
          queuedCount = outboxRows.length;
        }
      }
    },
  );

  return {
    counts,
    droppedSettings,
    localOnly: !shouldQueueForSync,
    syncQueued: shouldQueueForSync && queuedCount > 0,
    queuedCount,
  };
};
