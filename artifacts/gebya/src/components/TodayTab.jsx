import { Suspense } from 'react';
import { Minus, RotateCw, Share2 } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useAppStore } from '../stores/appStore';
import ProfitCard from './ProfitCard';
import TxRow from './TxRow';
import TrustCard from './TrustCard';
import { PanelFallback } from './Fallbacks';
import { LearningInsights, SaleWorkspace } from '../utils/lazyImports';
import RunningTotalPill from './RunningTotalPill';
import { computeStaffTodayTotals, computeTodayTotalsByStaff } from '../utils/staffTodayTotals';
import { fmt } from '../utils/numformat';
import { usePermissionsStore } from '../stores/permissionsStore';

export default function TodayTab({
  transactions,
  todayTransactions,
  yesterdayNet,
  ledgerTransactions,
  lastSavedSnapshot,
  onShareReport,
  onSave,
  onDeleteTransaction,
  enabledProviders,
  catalogEntries,
  customers,
  onSaveCatalogEntry,
  onAddCustomerInline,
  onAddProvider,
  todaysSales,
  actorLabel,
  shopProfile,
  initialPaymentType,
  initialPaymentProvider,
  activeStaffMemberId = null,
  staffMembers = [],
}) {
  const todaySales = todaysSales;
  const { lang, t } = useLang();
  const setShowForm = useAppStore(s => s.setShowForm);
  const setActiveTab = useAppStore(s => s.setActiveTab);
  const setShowCustomerForm = useAppStore(s => s.setShowCustomerForm);
  const setEditTarget = useAppStore(s => s.setEditTarget);
  const setDeleteTarget = useAppStore(s => s.setDeleteTarget);
  const canAddRecords = usePermissionsStore(s => s.hasPermission('can_add_records'));

  // Phase 8c: live running totals
  const isStaffActor = activeStaffMemberId != null
    && staffMembers.some(m => String(m.id) === String(activeStaffMemberId) && m.active !== false);
  const staffOwnTotals = isStaffActor
    ? computeStaffTodayTotals(todayTransactions, activeStaffMemberId)
    : null;
  const ownerBreakdown = isStaffActor ? null : computeTodayTotalsByStaff(todayTransactions, staffMembers);
  const activeStaffToday = ownerBreakdown ? ownerBreakdown.byStaff.filter(s => s.salesCount > 0) : [];

  return (
    <div className="space-y-4">
      <ProfitCard transactions={todayTransactions} yesterdayNet={yesterdayNet} compact={true} />

      {/* Phase 8c: live running totals */}
      {isStaffActor && staffOwnTotals ? (
        <div>
          <RunningTotalPill
            total={staffOwnTotals.salesTotal}
            count={staffOwnTotals.salesCount}
            creditCount={staffOwnTotals.creditCount}
            lang={lang}
          />
        </div>
      ) : (ownerBreakdown && (ownerBreakdown.owner.salesCount > 0 || activeStaffToday.length > 0)) ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {ownerBreakdown.owner.salesCount > 0 && (
            <RunningTotalPill
              total={ownerBreakdown.owner.salesTotal}
              count={ownerBreakdown.owner.salesCount}
              creditCount={ownerBreakdown.owner.creditCount}
              lang={lang}
              compact
            />
          )}
          {activeStaffToday.map(s => (
            <RunningTotalPill
              key={s.staffId}
              label={s.name}
              total={s.salesTotal}
              count={s.salesCount}
              creditCount={s.creditCount}
              lang={lang}
              compact
            />
          ))}
        </div>
      ) : null}

      {/* The inline New Sale workspace is the one primary sale action on the
          Today tab in both empty and populated states. It grows in place via
          "+ Add details" instead of duplicating a sticky "New Sale" CTA. */}
      <Suspense fallback={<PanelFallback label={t.loading} />}>
        <SaleWorkspace
          variant="inline"
          onSave={onSave}
          onDeleteTransaction={onDeleteTransaction}
          enabledProviders={enabledProviders}
          catalogEntries={catalogEntries}
          customers={customers}
          onSaveCatalogEntry={onSaveCatalogEntry}
          onAddCustomerInline={onAddCustomerInline}
          onAddProvider={onAddProvider}
          transactions={todaySales}
          actorLabel={actorLabel}
          shopProfile={shopProfile}
          initialPaymentType={initialPaymentType}
          initialPaymentProvider={initialPaymentProvider}
        />
      </Suspense>

      {/* Secondary in-page actions keep Expense and Credit reachable without
          a sticky bar that duplicates the primary sale form. */}
      <div className="flex gap-2" role="group" aria-label={lang === 'am' ? 'ተጨማሪ ምዝገቦች' : 'More entries'}>
        {canAddRecords && (
          <button
            type="button"
            onClick={() => setShowForm('expense')}
            aria-label={t.expenseButton}
            className="flex-1 min-w-0 min-h-[44px] px-3 py-2 flex items-center justify-center gap-1.5 press-scale"
            style={{ background: 'var(--color-bg-white)', border: '1.5px solid var(--color-danger)', borderRadius: 'var(--radius-md)' }}
          >
            <Minus className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-danger)', strokeWidth: 2.5 }} aria-hidden="true" />
            <span className="font-bold text-xs sm:text-sm truncate" style={{ color: 'var(--color-danger)' }}>{t.expenseButton}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setActiveTab('credit');
            if (!customers || customers.length === 0) setShowCustomerForm(true);
          }}
          aria-label={t.creditButton}
          className="flex-1 min-w-0 min-h-[44px] px-3 py-2 flex items-center justify-center gap-1.5 press-scale"
          style={{ background: 'var(--color-bg-white)', border: '1.5px solid var(--color-info)', borderRadius: 'var(--radius-md)' }}
        >
          <RotateCw className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-info)', strokeWidth: 2.5 }} aria-hidden="true" />
          <span className="font-bold text-xs sm:text-sm truncate" style={{ color: 'var(--color-info)' }}>{t.creditButton}</span>
        </button>
      </div>

      <Suspense fallback={null}>
        <LearningInsights />
      </Suspense>

      {/* Today entries */}
      <div>
        <div className="flex items-center justify-between pb-1.5">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 font-sans">
            {lang === 'am' ? 'ምዝገባዎች' : 'ENTRIES'}{' '}
            <span className="ml-1 text-[11px] font-semibold text-gray-400 tracking-normal normal-case">· {todayTransactions.length}</span>
          </h3>
          <button onClick={onShareReport} className="p-1.5 press-scale" aria-label={lang === 'am' ? 'አጋራ' : 'Share'}>
            <Share2 className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {todayTransactions.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>{lang === 'am' ? 'ገና ምንም ምዝገባ የለም' : 'No entries yet'}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-soft)' }}>{lang === 'am' ? 'ለመጀመር ከላይ ይጫኑ' : 'Tap above to start'}</p>
            {transactions.length === 0 && ledgerTransactions.length === 0 && (
              <TrustCard
                totalEntries={0}
                todayCount={0}
                lastSavedSnapshot={lastSavedSnapshot}
                t={t}
              />
            )}
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
            {todayTransactions.map(tx => (
              <TxRow
                key={tx.id}
                tx={tx}
                onTap={() => setEditTarget(tx)}
                onEdit={() => setEditTarget(tx)}
                onDelete={() => setDeleteTarget(tx)}
                t={t}
                lang={lang}
                fmt={fmt}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
