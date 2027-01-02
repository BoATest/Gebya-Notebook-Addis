/**
 * @vitest-environment node
 */
import { describe, it, expect } from 'vitest';
import {
  friendlySyncError,
  syncStatusLabel,
  conflictWarningText,
  conflictRecordLine,
  entityLabel,
  conflictReviewNote,
} from '../src/utils/syncCopy.js';

describe('friendly sync copy', () => {
  it('never echoes raw backend or parser errors', () => {
    const raw = 'HTTP 503: <!DOCTYPE html> Unexpected token < in JSON at position 0';
    for (const lang of ['en', 'am']) {
      const msg = friendlySyncError(raw, lang);
      expect(msg).not.toContain('HTTP');
      expect(msg).not.toContain('DOCTYPE');
      expect(msg).not.toContain('Unexpected token');
      expect(msg.length).toBeGreaterThan(10);
    }
  });

  it('maps common failure classes to actionable localized copy', () => {
    expect(friendlySyncError('Failed to fetch', 'en')).toMatch(/internet/i);
    expect(friendlySyncError('HTTP 401: Unauthorized', 'en')).toMatch(/session expired/i);
    expect(friendlySyncError('HTTP 403: forbidden', 'en')).toMatch(/permission/i);
    expect(friendlySyncError('HTTP 503: Service Unavailable', 'en')).toMatch(/server is busy/i);
    expect(friendlySyncError('Unexpected token <', 'en')).toMatch(/not understood/i);
    expect(friendlySyncError('weird internal failure', 'en')).toMatch(/could not sync/i);
    expect(friendlySyncError('Failed to fetch', 'am')).toContain('ኢንተርኔት');
  });

  it('localizes status labels and conflict states', () => {
    expect(syncStatusLabel('syncing', 'en')).toBe('Syncing');
    expect(syncStatusLabel('error', 'am')).not.toBe('error');
    expect(syncStatusLabel('unknown-raw-status', 'en')).toBe('Up to date');
    expect(conflictWarningText('sync_pending_retry', 'en')).toMatch(/waiting/i);
    expect(conflictWarningText('anything', 'en')).not.toContain('anything');
    expect(entityLabel('supplier_transactions', 'en')).toBe('Supplier entry');
    expect(entityLabel('internal_table', 'en')).toBe('Record');
    const line = conflictRecordLine({ table: 'transactions', resolution: 'local_won' }, 'en');
    expect(line).toContain('Sale or expense');
    expect(line).not.toContain('transactions');
    expect(conflictRecordLine({ table: 'customers', resolution: 'server_won' }, 'en')).toMatch(/Updated from another device/);
    expect(conflictReviewNote('am').length).toBeGreaterThan(5);
  });
});
