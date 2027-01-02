import { z } from 'zod';

export const BACKUP_VERSION = 1;

// Tables the local JSON restore understands. Keeping this list explicit means a
// future backup format must bump BACKUP_VERSION instead of being silently
// half-restored by an older client.
export const RESTORE_TABLES = Object.freeze([
  'transactions',
  'customers',
  'customer_transactions',
  'catalog_entries',
  'suppliers',
  'supplier_transactions',
  'staff_members',
  'settings',
  'analytics',
  'suggestion_log',
  'cross_shop_unmatched',
  'credit_records',
  'credit_payment_logs',
  'daily_closings',
]);

// Entity tables that have a server mirror and a durable outbox.
export const RESTORE_SYNC_TABLES = Object.freeze([
  'transactions',
  'customers',
  'customer_transactions',
  'catalog_entries',
  'suppliers',
  'supplier_transactions',
  'staff_members',
]);

// These settings belong to the user's shop data and may come from a backup.
// Device identity, session state, sync cursors, entitlement caches, drafts and
// per-device flags are deliberately NOT in this list: they are preserved from
// the current phone and never overwritten by an imported file.
const RESTORABLE_SETTING_KEYS = new Set([
  'intro_seen',
  'shop_name',
  'shop_phone',
  'shop_telegram',
  'shop_payment_channels',
  'enabled_payment_methods',
  'custom_banks',
  'custom_wallets',
  'shop_pay_telebirr',
  'shop_pay_cbe_phone',
  'shop_pay_cbe_account',
  'shop_pay_awash_phone',
  'shop_pay_bank_name',
  'shop_pay_bank_account',
  'custom_quick_amounts',
  'recurring_expenses',
  'dubie_rules',
  'recovery_phone',
  'recovery_nudge_dismissed',
  'recovery_nudge_snoozed_until',
  'setup_completed_at',
  'trust_score_weights',
]);

export function isRestorableSettingKey(key) {
  return (
    typeof key === 'string'
    && (RESTORABLE_SETTING_KEYS.has(key) || key.startsWith('gebya_closing_'))
  );
}

export class BackupValidationError extends Error {
  constructor(code, details = {}) {
    super(details.message || code);
    this.name = 'BackupValidationError';
    this.code = code;
    Object.assign(this, details);
  }
}

const finiteNumber = z.number().finite();
const optionalTimestamp = finiteNumber.nullish();
const optionalString = z.string().nullish();
const optionalId = z.number().int().positive().nullish();
const optionalVersion = z.number().int().positive().nullish();
const boolish = z.union([z.boolean(), z.number().int().min(0).max(1)]).nullish();
const nonEmptyString = z.string().min(1);
const shopRef = z.union([z.string().min(1), z.number().int()]).nullish();

const baseRow = (shape) => z.object({
  id: z.number().int().positive(),
  sync_version: optionalVersion,
  created_at: optionalTimestamp,
  updated_at: optionalTimestamp,
  ...shape,
}).passthrough();

const kvRow = z.object({
  key: z.string().min(1).max(512),
  value: z.unknown(),
  sync_version: optionalVersion,
  created_at: optionalTimestamp,
  updated_at: optionalTimestamp,
}).passthrough();

const TABLE_SCHEMAS = {
  transactions: baseRow({
    type: nonEmptyString,
    amount: finiteNumber,
  }),
  customers: baseRow({
    display_name: nonEmptyString,
  }),
  customer_transactions: baseRow({
    type: nonEmptyString,
    amount: finiteNumber,
    customer_id: optionalId,
  }),
  catalog_entries: baseRow({
    name: nonEmptyString,
  }),
  suppliers: baseRow({
    display_name: nonEmptyString,
  }),
  supplier_transactions: baseRow({
    type: nonEmptyString,
    amount: finiteNumber,
    supplier_id: optionalId,
  }),
  staff_members: baseRow({
    display_name: nonEmptyString,
    role: optionalString,
    active: boolish,
  }),
  settings: kvRow,
  analytics: kvRow,
  suggestion_log: baseRow({
    catalog_entry_id: optionalId,
    shown_at: optionalTimestamp,
    accepted: boolish,
  }),
  cross_shop_unmatched: baseRow({
    item_name: nonEmptyString,
    shop_id: shopRef,
    occurrence_count: finiteNumber.nullish(),
  }),
  credit_records: baseRow({
    customer_id: optionalId,
    customer_name: optionalString,
    original_amount: finiteNumber.nullish(),
    paid_amount: finiteNumber.nullish(),
    remaining_amount: finiteNumber.nullish(),
  }),
  credit_payment_logs: baseRow({
    credit_record_id: optionalId,
    amount: finiteNumber,
  }),
  daily_closings: baseRow({
    closed_at: optionalTimestamp,
    date_start: optionalTimestamp,
    date_end: optionalTimestamp,
    finalized: boolish,
  }),
};

const isPlainObject = (value) => (
  value !== null && typeof value === 'object' && !Array.isArray(value)
);

const normalizeIdentity = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed || null;
  }
  return null;
};

const uniqueNonNull = (values) => [...new Set(values.filter((v) => v != null))];

function describeIssues(error) {
  return (error.issues || []).map((issue) => {
    const path = issue.path?.length ? `${issue.path.join('.')}: ` : '';
    return `${path}${issue.message}`;
  });
}

/**
 * Validate the envelope and every row before anything in IndexedDB is touched.
 * Throws BackupValidationError with a stable code for user-facing messages.
 */
export function validateBackupPayload(input) {
  let data = input;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      throw new BackupValidationError('invalid_json', {
        message: 'Backup file is not valid JSON',
      });
    }
  }
  if (!isPlainObject(data)) {
    throw new BackupValidationError('invalid_envelope', {
      message: 'Backup must be a JSON object',
    });
  }

  if (data.gebya_backup_version !== BACKUP_VERSION) {
    throw new BackupValidationError('unsupported_version', {
      message: `Unsupported backup version: ${String(data.gebya_backup_version ?? 'missing')}`,
      found: data.gebya_backup_version,
    });
  }
  if (!isPlainObject(data.tables)) {
    throw new BackupValidationError('invalid_envelope', {
      message: 'Backup is missing its tables object',
    });
  }

  const tableNames = Object.keys(data.tables);
  for (const tableName of tableNames) {
    if (!RESTORE_TABLES.includes(tableName)) {
      throw new BackupValidationError('unsupported_table', {
        message: `Unsupported backup table: ${tableName}`,
        table: tableName,
      });
    }
    if (!Array.isArray(data.tables[tableName])) {
      throw new BackupValidationError('invalid_table', {
        message: `Backup table ${tableName} must be an array`,
        table: tableName,
      });
    }
  }
  if (!Array.isArray(data.tables.transactions)) {
    throw new BackupValidationError('invalid_table', {
      message: 'Backup is missing the transactions table',
      table: 'transactions',
    });
  }

  const normalizedTables = {};
  const counts = {};
  const droppedSettings = [];

  for (const tableName of RESTORE_TABLES) {
    const rows = data.tables[tableName] || [];
    const schema = TABLE_SCHEMAS[tableName];
    const seenKeys = new Set();
    const accepted = [];

    rows.forEach((rawRow, index) => {
      const parsed = schema.safeParse(rawRow);
      if (!parsed.success) {
        throw new BackupValidationError('invalid_row', {
          message: `Invalid ${tableName} row at position ${index + 1}: ${describeIssues(parsed.error).join('; ')}`,
          table: tableName,
          index,
          issues: describeIssues(parsed.error),
        });
      }

      const row = parsed.data;
      const primaryKey = tableName === 'settings' || tableName === 'analytics'
        ? row.key
        : row.id;
      if (seenKeys.has(primaryKey)) {
        throw new BackupValidationError('duplicate_id', {
          message: `Duplicate ${tableName} key: ${primaryKey}`,
          table: tableName,
          key: primaryKey,
          index,
        });
      }
      seenKeys.add(primaryKey);

      if (tableName === 'settings' && !isRestorableSettingKey(row.key)) {
        droppedSettings.push(row.key);
        return;
      }

      if (tableName === 'settings' || tableName === 'analytics') {
        accepted.push({ ...row });
        return;
      }

      const clean = { ...row };
      if (tableName === 'cross_shop_unmatched') {
        // A global curation queue row must not carry the source tenant's id.
        delete clean.shop_id;
      }
      // Preserve provenance only for rows pulled from another device. Local
      // rows lose the source device id so the server mirrors them under the
      // current device instead of trusting a value supplied by the file.
      if (clean.remote_local_id != null && clean.device_id) {
        // Keep remote_local_id + device_id as the origin pair.
      } else {
        delete clean.remote_local_id;
        delete clean.device_id;
      }
      accepted.push(clean);
    });

    normalizedTables[tableName] = accepted;
    counts[tableName] = accepted.length;
  }

  const rawSettings = data.tables.settings || [];
  const settingsBusinessIds = uniqueNonNull(rawSettings
    .filter((row) => row && row.key === 'gebya_business_id')
    .map((row) => normalizeIdentity(row.value)));
  const envelopeBusinessIds = uniqueNonNull([
    normalizeIdentity(data.business_id),
    normalizeIdentity(data.businessId),
    normalizeIdentity(data.tenant_id),
    normalizeIdentity(data.tenantId),
  ]);
  const envelopeShopIds = uniqueNonNull([
    normalizeIdentity(data.shop_id),
    normalizeIdentity(data.shopId),
  ]);

  return {
    version: BACKUP_VERSION,
    tables: normalizedTables,
    counts,
    droppedSettings,
    backupBusinessIds: uniqueNonNull([...envelopeBusinessIds, ...settingsBusinessIds]),
    backupShopIds: envelopeShopIds,
  };
}

/**
 * Validate an already-parsed backup and check that it does not belong to a
 * different shop than the one currently stored on this phone. A phone with no
 * local shop identity yet (fresh phone / restore before sign-in) may restore
 * the data, but the backup's tenant fields are still discarded from settings.
 */
export function validateBackupForRestore(input, { currentBusinessId = null, currentShopId = null } = {}) {
  const validated = validateBackupPayload(input);
  const currentBusiness = normalizeIdentity(currentBusinessId);
  const currentShop = normalizeIdentity(currentShopId);

  if (validated.backupBusinessIds.length > 1) {
    throw new BackupValidationError('conflicting_identity', {
      message: 'Backup contains conflicting business identifiers',
      ids: validated.backupBusinessIds,
    });
  }
  if (validated.backupShopIds.length > 1) {
    throw new BackupValidationError('conflicting_identity', {
      message: 'Backup contains conflicting shop identifiers',
      ids: validated.backupShopIds,
    });
  }
  if (currentBusiness && validated.backupBusinessIds.some((id) => id !== currentBusiness)) {
    throw new BackupValidationError('cross_shop', {
      message: 'Backup belongs to a different business',
      currentBusinessId: currentBusiness,
      backupBusinessIds: validated.backupBusinessIds,
    });
  }
  if (currentShop && validated.backupShopIds.some((id) => id !== currentShop)) {
    throw new BackupValidationError('cross_shop', {
      message: 'Backup belongs to a different shop',
      currentShopId: currentShop,
      backupShopIds: validated.backupShopIds,
    });
  }
  return validated;
}
