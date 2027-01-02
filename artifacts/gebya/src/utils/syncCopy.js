import { EN, AM, EN_OVERRIDES, AM_OVERRIDES } from '../context/dictionaries.js';

const DICTS = { en: { ...EN, ...EN_OVERRIDES }, am: { ...AM, ...AM_OVERRIDES } };

function dictFor(lang) {
  return DICTS[lang] || DICTS.en;
}

/**
 * Convert any internal sync failure into calm, localized, shopkeeper-friendly
 * copy. Raw backend errors, HTTP status text, HTML parser messages and stack
 * details must never reach the UI.
 */
export function friendlySyncError(raw, lang = 'en') {
  const t = dictFor(lang);
  const text = String(raw || '').toLowerCase();
  if (!text) return t.syncErrorGeneric;
  if (/\b403\b|missing_permission|permission|not allowed/.test(text)) {
    return t.syncErrorPermission;
  }
  if (/\b401\b|unauthori[sz]ed|session expired|token expired/.test(text)) {
    return t.syncErrorAuth;
  }
  if (/unexpected token|not valid json|is not json|<!doctype|<html|unexpected reply|parse/.test(text)) {
    return t.syncErrorParser;
  }
  if (/failed to fetch|networkerror|network request failed|offline|timed out|timeout|load failed|internet/.test(text)) {
    return t.syncErrorOffline;
  }
  if (/\b(429|500|502|503|504)\b|server (is )?(busy|unavailable)|rate limit/.test(text)) {
    return t.syncErrorServer;
  }
  return t.syncErrorGeneric;
}

export function syncStatusLabel(status, lang = 'en') {
  const t = dictFor(lang);
  switch (status) {
    case 'syncing': return t.syncStatusSyncing;
    case 'offline': return t.syncStatusOffline;
    case 'error': return t.syncStatusError;
    case 'unauthenticated': return t.syncStatusUnauthenticated;
    case 'pending': return t.syncStatusPending;
    case 'idle': return t.syncStatusIdle;
    default: return t.syncStatusIdle;
  }
}

export function conflictWarningText(code, lang = 'en') {
  const t = dictFor(lang);
  switch (code) {
    case 'sync_pending_retry': return t.syncPendingRetry;
    case 'sync_conflict_local_kept': return t.syncConflictRecordChanged;
    case 'sync_conflict_pull_kept': return t.syncConflictRecordChanged;
    default: return t.syncConflictRecordChanged;
  }
}

export function entityLabel(table, lang = 'en') {
  const t = dictFor(lang);
  switch (table) {
    case 'transactions': return t.syncEntityTransactions;
    case 'customers': return t.syncEntityCustomer;
    case 'customer_transactions': return t.syncEntityCustomerEntry;
    case 'catalog_entries': return t.syncEntityCatalog;
    case 'suppliers': return t.syncEntitySupplier;
    case 'supplier_transactions': return t.syncEntitySupplierEntry;
    case 'staff_members': return t.syncEntityStaff;
    case 'settlements': return t.syncEntitySettlement;
    default: return t.syncEntityOther;
  }
}

/** One-line, non-technical description of a conflicted record. */
export function conflictRecordLine(conflict, lang = 'en') {
  const t = dictFor(lang);
  const label = entityLabel(conflict?.table, lang);
  const resolution = conflict?.resolution;
  const state = resolution === 'server_won' ? t.syncConflictServerWon : t.syncConflictLocalKept;
  return `${label} · ${state}`;
}

export function conflictReviewNote(lang = 'en') {
  return dictFor(lang).syncConflictReviewNote;
}
