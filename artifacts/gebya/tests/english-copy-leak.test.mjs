import { describe, expect, it } from 'vitest';
import { LABELS } from '../src/labels/index.js';
import { EN, EN_OVERRIDES } from '../src/context/dictionaries.js';

const ETHIOPIC = /[\u1200-\u137F\u1380-\u139F\u2D80-\u2DDF\uAB00-\uAB2F]/;

function collectEnglishStrings(node, path, out) {
  if (!node || typeof node !== 'object') return;
  if (Object.prototype.hasOwnProperty.call(node, 'en')) {
    const value = node.en;
    if (typeof value === 'string') out.push([path, value]);
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    collectEnglishStrings(child, path ? `${path}.${key}` : key, out);
  }
}

describe('English copy contains no Ethiopic script', () => {
  it('all labels entries have English values free of Ethiopic text', () => {
    const entries = [];
    collectEnglishStrings(LABELS, '', entries);
    expect(entries.length).toBeGreaterThan(0);
    const allowed = new Set(['onboarding.langToggleLabel', 'onboarding.langToggleText']);
    const leaks = entries.filter(([key, value]) => !allowed.has(key) && ETHIOPIC.test(value));
    expect(leaks, `Leaked labels: ${JSON.stringify(leaks)}`).toEqual([]);
  });

  it('central English dictionaries contain no Ethiopic values', () => {
    for (const [name, dict] of [['EN', EN], ['EN_OVERRIDES', EN_OVERRIDES]]) {
      const leaks = Object.entries(dict).filter(([, value]) => typeof value === 'string' && ETHIOPIC.test(value));
      expect(leaks, `${name} leaks: ${JSON.stringify(leaks.slice(0, 20))}`).toEqual([]);
    }
  });
});
