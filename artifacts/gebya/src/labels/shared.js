/**
 * shared labels — labels reused across multiple feature forms.
 *
 * Extracted because TransactionForm uses 'ብር'/'birr' in 6 places and other
 * forms (TodayTab, etc.) use the same pair. Centralizing prevents drift.
 *
 * Depth 3 cap respected (shared → currency → entry).
 * Strings copied verbatim from TransactionForm.jsx (lines L310, 534, 539, 549,
 * 726, 757) — provenance `05fa092` (file untouched since `974292b`).
 * Canonical human-facing wording: 'birr' (EN) and 'ብር' (AM). Use
 * utils/currency.js for formatting; keep ETB for machine-readable payloads.
 */
export const shared = {
  currency: {
    // Canonical human-facing labels (see utils/currency.js).
    sign: { en: 'birr', am: 'ብር' },
  },
};
