import { describe, it, expect } from 'vitest';
import { COPY as payCopy } from '../src/components/PartialPaymentSheet.jsx';
import { COPY as todayCopy } from '../src/components/TodayBusiness.jsx';
import { COPY as settingsCopy } from '../src/components/settings/SettingsGroupedPage.jsx';
import { COPY as transactionCopy } from '../src/components/TransactionForm.jsx';
import { COPY as authPromptCopy } from '../src/components/shell/AuthRequiredPrompt.jsx';
import { COPY as joinCopy } from '../src/components/JoinPage.jsx';

const screens = [
  ['PartialPaymentSheet', payCopy],
  ['TodayBusiness', todayCopy],
  ['SettingsGroupedPage', settingsCopy],
  ['TransactionForm', transactionCopy],
  ['AuthRequiredPrompt', authPromptCopy],
  ['JoinPage', joinCopy],
];

describe('P9 screen COPY objects', () => {
  for (const [name, copy] of screens) {
    it(`${name}: am and en expose the same keys`, () => {
      expect(Object.keys(copy.am).sort()).toEqual(Object.keys(copy.en).sort());
    });

    it(`${name}: every copy value is a non-empty string or function`, () => {
      for (const lang of ['am', 'en']) {
        for (const [key, value] of Object.entries(copy[lang])) {
          if (typeof value === 'function') {
            expect(key).toBeTruthy();
          } else {
            expect(typeof value, `${lang}.${key}`).toBe('string');
            expect(value.trim(), `${lang}.${key}`).not.toBe('');
          }
        }
      }
    });
  }
});
