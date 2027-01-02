import { describe, expect, it } from 'vitest';
import { currencyLabel, formatCurrency } from '../src/utils/currency.js';
import { plural } from '../src/utils/plural.js';

describe('currency terminology', () => {
  it('uses birr in English and ብር in Amharic', () => {
    expect(currencyLabel('en')).toBe('birr');
    expect(currencyLabel('am')).toBe('ብር');
  });

  it('formats human-facing amounts with one space before the unit', () => {
    expect(formatCurrency(170, 'en')).toBe('170.00 birr');
    expect(formatCurrency(170, 'am')).toBe('170.00 ብር');
  });

  it('keeps privacy masking localized and unit-free', () => {
    expect(formatCurrency(170, 'am', { hidden: true })).toBe('••••');
  });
});

describe('plural helper', () => {
  it('selects singular only for exactly one', () => {
    expect(plural(1, 'entry', 'entries')).toBe('entry');
    expect(plural(0, 'entry', 'entries')).toBe('entries');
    expect(plural(2, 'entry', 'entries')).toBe('entries');
    expect(plural(2, 'sale')).toBe('sales');
  });
});
