import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { escapeCsv } from '../src/utils/csv.js';
import { escapeCsv as helperEscapeCsv } from '../src/utils/customerMetricsHelpers.js';

describe('escapeCsv (S-3 formula-injection guard)', () => {
  it('prefixes cells that start with a formula character', () => {
    expect(escapeCsv('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsv('+1+2')).toBe("'+1+2");
    expect(escapeCsv('-1+2')).toBe("'-1+2");
    expect(escapeCsv('@SUM(1,2)')).toBe("\"'@SUM(1,2)\"");
    expect(escapeCsv('\tcmd')).toBe("'\tcmd");
    expect(escapeCsv('\rcmd')).toBe("\"'\rcmd\"");
  });

  it('quotes commas, quotes, CR and LF per RFC 4180', () => {
    expect(escapeCsv('a,b')).toBe('"a,b"');
    expect(escapeCsv('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsv('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsv('line1\rline2')).toBe('"line1\rline2"');
  });

  it('leaves ordinary text and empty values alone', () => {
    expect(escapeCsv('Abebe Kebede')).toBe('Abebe Kebede');
    expect(escapeCsv('100')).toBe('100');
    expect(escapeCsv(42)).toBe('42');
    expect(escapeCsv(null)).toBe('');
    expect(escapeCsv(undefined)).toBe('');
  });

  it('customer metrics helper re-exports the same encoder', () => {
    expect(helperEscapeCsv).toBe(escapeCsv);
  });

  it('no export file keeps a private unguarded CSV encoder', () => {
    const files = [
      ['../src/utils/supplierLedger.js', "'./csv.js'"],
      ['../src/components/settings/backup/useBackupData.js', "utils/csv.js"],
      ['../src/components/ReportView.jsx', "utils/csv.js"],
      ['../src/components/BankDashboard.jsx', "utils/csv.js"],
    ];
    for (const [rel, needle] of files) {
      const src = readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
      expect(src, rel).toContain(needle);
    }
  });
});
