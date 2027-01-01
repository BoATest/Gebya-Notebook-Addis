/**
 * Bottom-nav / side-nav tab visibility.
 *
 * Pure so the rules are unit-testable (tests/navigation-tabs.test.mjs).
 * - "staff" tab only when the caller can manage the team or is a staff member.
 * - "history" (Report) tab is hidden when the owner has turned off
 *   can_view_reports for this user. The server already blocks /sync/pull for
 *   those rows, but the device still holds local data — the UI must not show a
 *   report the owner switched off.
 */
export const TAB_IDS = ['today', 'credit', 'history', 'staff', 'settings'];

export function getVisibleTabIds({ showStaffTab = false, canViewReports = true } = {}) {
  return TAB_IDS.filter((id) => {
    if (id === 'staff' && !showStaffTab) return false;
    if (id === 'history' && !canViewReports) return false;
    return true;
  });
}
