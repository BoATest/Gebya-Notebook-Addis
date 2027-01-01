/**
 * Unit tests for utils/navigationTabs.js — which nav tabs are visible for a
 * member given their staff-tab and can_view_reports permissions.
 *
 * Run: npx vitest run tests/navigation-tabs.test.mjs
 */
import { describe, it, expect } from 'vitest';
import { getVisibleTabIds } from '../src/utils/navigationTabs.js';

describe('getVisibleTabIds', () => {
  it('default owner sees all personal tabs but no staff tab', () => {
    expect(getVisibleTabIds()).toEqual(['today', 'credit', 'history', 'settings']);
  });

  it('staff tab appears only when showStaffTab is true', () => {
    expect(getVisibleTabIds({ showStaffTab: true })).toEqual([
      'today',
      'credit',
      'history',
      'staff',
      'settings',
    ]);
  });

  it('report tab is hidden when canViewReports is false', () => {
    expect(getVisibleTabIds({ canViewReports: false })).toEqual(['today', 'credit', 'settings']);
  });

  it('hidden report and staff-visible combinations are independent', () => {
    expect(getVisibleTabIds({ canViewReports: false, showStaffTab: true })).toEqual([
      'today',
      'credit',
      'staff',
      'settings',
    ]);
  });

  it('keeps today, credit and settings always visible', () => {
    const ids = getVisibleTabIds({ canViewReports: false, showStaffTab: false });
    expect(ids).toContain('today');
    expect(ids).toContain('credit');
    expect(ids).toContain('settings');
  });
});
