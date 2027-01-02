import db from '../../../db';
import { formatEthiopian } from '../../../utils/ethiopianCalendar';
import { getAuthToken, destroySyncEngine } from '../../../utils/syncEngine';
import { apiFetch } from '../../../utils/shared-ui.jsx';

const csvCell = (value) => {
  const str = value == null ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
};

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
      formatEthiopian(tx.created_at), tx.type, tx.item_name || '', tx.quantity || 1,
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
      c.created_at ? formatEthiopian(c.created_at) : '',
      c.updated_at ? formatEthiopian(c.updated_at) : '',
    ])
  );

  const customerTxSection = buildCsvSection(
    'Customer Ledger Transactions',
    ['ID', 'Customer ID', 'Type', 'Amount (birr)', 'Item note', 'Due date (Ethiopian)', 'Created at (Ethiopian)', 'Updated at (Ethiopian)', 'Entered by', 'Actor role', 'Actor staff ID'],
    customerTransactionRows.map((e) => [
      e.id, e.customer_id, e.type, e.amount || 0, e.item_note || '',
      e.due_date ? formatEthiopian(e.due_date) : '',
      e.created_at ? formatEthiopian(e.created_at) : '',
      e.updated_at ? formatEthiopian(e.updated_at) : '',
      e.actor_name_snapshot || '', e.actor_role || '', e.actor_staff_member_id ?? '',
    ])
  );

  const supplierSection = buildCsvSection(
    'Suppliers',
    ['ID', 'Name', 'Phone', 'Note', 'Active', 'Created at (Ethiopian)', 'Updated at (Ethiopian)'],
    supplierRows.map((s) => [
      s.id, s.display_name || '', s.phone_number || '', s.note || '',
      s.active === false ? 'no' : 'yes',
      s.created_at ? formatEthiopian(s.created_at) : '',
      s.updated_at ? formatEthiopian(s.updated_at) : '',
    ])
  );

  const supplierTxSection = buildCsvSection(
    'Supplier Ledger Transactions',
    ['ID', 'Supplier ID', 'Type', 'Item', 'Quantity', 'Amount (birr)', 'Note', 'Created at (Ethiopian)', 'Updated at (Ethiopian)', 'Entered by', 'Actor role', 'Actor staff ID'],
    supplierTransactionRows.map((e) => [
      e.id, e.supplier_id, e.type, e.item_name || '',
      e.quantity != null ? e.quantity : '', e.amount || 0, e.note || '',
      e.created_at ? formatEthiopian(e.created_at) : '',
      e.updated_at ? formatEthiopian(e.updated_at) : '',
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
    const token = await getAuthToken();
    if (token) await apiFetch('/auth/logout', { method: 'POST' });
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

export const restoreFromJSON = async (data) => {
  if (!data?.tables) throw new Error('Invalid backup');
  const { tables } = data;
  await db.transaction(
    'rw',
    db.transactions, db.customers, db.customer_transactions, db.catalog_entries,
    db.suppliers, db.supplier_transactions, db.staff_members, db.settings, db.analytics,
    db.suggestion_log, db.cross_shop_unmatched, db.credit_records, db.credit_payment_logs, db.daily_closings,
    db.sync_outbox,
    async () => {
      // Preserve device/session-bound settings before wiping.
      const preserved = {};
      for (const key of ['gebya_auth_token', 'privacy_mode', 'gebya_device_id']) {
        const row = await db.settings.get(key).catch(() => null);
        if (row) preserved[key] = row;
      }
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
      if (Object.keys(preserved).length) await db.settings.bulkPut(Object.values(preserved));
      if (Array.isArray(tables.customers))             await db.customers.bulkAdd(tables.customers);
      if (Array.isArray(tables.suppliers))             await db.suppliers.bulkAdd(tables.suppliers);
      if (Array.isArray(tables.catalog_entries))       await db.catalog_entries.bulkAdd(tables.catalog_entries);
      if (Array.isArray(tables.staff_members))         await db.staff_members.bulkAdd(tables.staff_members);
      if (Array.isArray(tables.transactions))          await db.transactions.bulkAdd(tables.transactions);
      if (Array.isArray(tables.customer_transactions)) await db.customer_transactions.bulkAdd(tables.customer_transactions);
      if (Array.isArray(tables.supplier_transactions)) await db.supplier_transactions.bulkAdd(tables.supplier_transactions);
      if (Array.isArray(tables.settings))              await db.settings.bulkAdd(tables.settings);
      if (Array.isArray(tables.analytics))             await db.analytics.bulkAdd(tables.analytics);
      if (Array.isArray(tables.suggestion_log))        await db.suggestion_log.bulkAdd(tables.suggestion_log);
      if (Array.isArray(tables.cross_shop_unmatched))  await db.cross_shop_unmatched.bulkAdd(tables.cross_shop_unmatched);
      if (Array.isArray(tables.credit_records))        await db.credit_records.bulkAdd(tables.credit_records);
      if (Array.isArray(tables.credit_payment_logs))   await db.credit_payment_logs.bulkAdd(tables.credit_payment_logs);
      if (Array.isArray(tables.daily_closings))        await db.daily_closings.bulkAdd(tables.daily_closings);
    }
  );
};
