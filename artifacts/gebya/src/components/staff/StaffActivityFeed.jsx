import { useEffect, useMemo, useState, useCallback } from 'react';
import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useShallow } from 'zustand/react/shallow';
import { useStaffStore } from '../../stores/staffStore';
import { useLang } from '../../context/LangContext';
import { loadStaffActivityFeed } from '../../utils/staffActivityFeed';
import { startOfLocalDay } from '../../utils/reportSelectors';
import { fmt } from '../../utils/numformat';
import ErrorState from '../ErrorState';
import { ListSkeleton } from '../Skeleton';

// Bug fix (build blocker): this file previously had TWO `export default`
// statements — the function below and `React.memo(...)` at the end — which
// broke every production build with "Multiple exports with the same name
// \"default\"". The function is now a plain declaration; the single memoized
// default export lives at the end of the file.
function StaffActivityFeed({ todayRefreshKey }) {
  const t = useTranslation();
  const { lang } = useLang();
  const store = useStaffStore(useShallow((s) => ({ activities: s.activities, activitiesLoading: s.activitiesLoading, todayRefreshKey: s.todayRefreshKey })));
  const [filter, setFilter] = useState('all');
  const [expandedPeriod, setExpandedPeriod] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await loadStaffActivityFeed();
        if (!cancelled) useStaffStore.setState({ activities: res.activities || [] });
      } catch (err) { console.error('[ActivityFeed]', err); }
    })();
    return () => { cancelled = true; };
  }, [todayRefreshKey]);

  // Defensive: never assume the slice exists (an empty feed renders the
  // empty state instead of throwing during the first render).
  const activities = store.activities || [];
  const loading = store.activitiesLoading || false;

  const filters = [
    { key: 'all', label: t('All', 'ሁሉም') },
    { key: 'sale', label: t('Sales', 'ሽያጭ') },
    { key: 'customer_payment', label: t('Payments', 'ክፍያ') },
    { key: 'customer_credit', label: t('Dubie', 'ዱቤ') },
  ];

  const visible = useMemo(
    () => filter === 'all' ? activities : activities.filter(a => a.event_type === filter),
    [activities, filter]
  );

  const grouped = useMemo(() => {
    const now = Date.now();
    const day = 86400000;
    const todayStart = startOfLocalDay(now);
    const weekStart = todayStart - (new Date(now).getDay() * day);
    const monthStart = new Date(now).getFullYear() + '-' + String(new Date(now).getMonth() + 1).padStart(2, '0');

    const groups = {
      today: { label: t('Today', 'ዛሬ'), items: [] },
      week: { label: t('This week', 'በዚህ ሳምንት'), items: [] },
      month: { label: t('This month', 'በዚህ ወር'), items: [] },
      older: { label: t('Older', 'ቀደም ብሎ'), items: [] },
    };

    for (const a of visible) {
      const ts = a.created_at || 0;
      if (ts >= todayStart) groups.today.items.push(a);
      else if (ts >= weekStart) groups.week.items.push(a);
      else if (String(new Date(ts).getFullYear()) + '-' + String(new Date(ts).getMonth() + 1).padStart(2, '0') === monthStart) groups.month.items.push(a);
      else groups.older.items.push(a);
    }

    return Object.fromEntries(
      Object.entries(groups).filter(([, g]) => g.items.length > 0)
    );
  }, [visible, lang]);

  const periodOrder = ['today', 'week', 'month', 'older'];

  const filterButtons = useMemo(() => filters.map(f => {
    const active = filter === f.key;
    return (
      <button
        key={f.key}
        role="tab"
        aria-selected={active}
        aria-controls={`panel-${f.key}`}
        onClick={() => setFilter(f.key)}
        className="px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap"
        style={{
          background: active ? 'var(--color-primary)' : 'var(--color-surface-muted)',
          color: active ? 'var(--color-bg-white)' : 'var(--color-text-muted)',
        }}
      >
        {f.label}
      </button>
    );
  }), [filters, filter]);

  const periodSections = useMemo(() => periodOrder.filter(p => grouped[p]).map(period => {
    const group = grouped[period];
    const totalAmount = group.items.reduce((sum, a) => sum + Number(a.amount || 0), 0);
    const isExpanded = expandedPeriod === period;
    return (
      <div key={period} className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
        <button
          onClick={() => setExpandedPeriod(isExpanded ? null : period)}
          className="w-full px-3 py-2 flex items-center justify-between text-left"
          style={{ background: 'var(--color-surface-subtle)' }}
        >
          <div>
            <div className="text-xs font-black text-gray-700">{group.label}</div>
            <div className="text-[10px] font-bold" style={{ color: 'var(--color-primary)' }}>
              {group.items.length} {t('activities', 'እንቅስቃሴዎች')}
              {totalAmount > 0 && ` · ${fmt(totalAmount)} ${t('birr', 'ብር')}`}
            </div>
          </div>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
        </button>
        {isExpanded && (
          <div className="px-3 pb-2 space-y-1">
            {group.items.map(a => (
              <div key={a.id} className="flex items-center gap-2 py-1.5 border-b border-gray-50 last:border-0">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black flex-shrink-0" style={{ background: 'var(--color-surface-muted)', color: 'var(--color-text-muted)' }}>
                  {(a.staff_name || 'S').slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-bold text-gray-800 truncate">
                    {a.staff_name}
                    <span style={{ color: 'var(--color-text-soft)', fontWeight: 400 }}> · {a.summary || a.event_type}</span>
                  </div>
                  {a.amount != null && (
                    <div className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{a.amount.toLocaleString()} birr</div>
                  )}
                </div>
                {a.sync_state === 'needs_retry' && (
                  <span className="text-[9px] font-bold px-1 py-0.5 rounded-full" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
                    {t('Retry', 'እንደገና')}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }), [periodOrder, grouped, expandedPeriod, t, fmt]);

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label={t('Filter activities', 'የእንቅስቃሴ ያስተማረ')}>
        {filterButtons}
      </div>

      {loading ? (
        <ListSkeleton items={4} />
      ) : Object.keys(grouped).length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">
          {t('Staff activity will appear here as team members record sales, payments, and Dubie.',
            'የሰራተኞች እንቅስቃሴ እዚህ ይታያል')}
        </p>
      ) : (
        <div className="space-y-2">
          {periodSections}
        </div>
      )}
    </div>
  );
}

export default React.memo(StaffActivityFeed);
