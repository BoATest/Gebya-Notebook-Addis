import { shared } from '../labels/shared.js';
import { fmt } from './numformat.js';

/**
 * Canonical currency wording for human-facing Gebya copy.
 *
 * English uses `birr`, Amharic uses `ብር`. Keep the amount and unit separated
 * by one space (`1,200.00 birr` / `1,200.00 ብር`). `ETB` remains acceptable in
 * machine-readable payloads and external ledger identifiers, not in new UI copy.
 */
export function currencyLabel(lang) {
  return lang === 'am' ? shared.currency.sign.am : shared.currency.sign.en;
}

export function formatCurrency(amount, lang, { hidden = false } = {}) {
  if (hidden) return '••••';
  return `${fmt(amount)} ${currencyLabel(lang)}`;
}
