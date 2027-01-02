import { Suspense, lazy, useState } from 'react';
import { useLang } from '../../context/LangContext';

const AdminDashboard = lazy(() => import('../AdminDashboard.jsx'));
const AdminMetricsView = lazy(() => import('../AdminMetricsView.jsx'));
const CrossShopCurationQueue = lazy(() => import('../CrossShopCurationQueue.jsx'));
const AdminShopDetail = lazy(() => import('../AdminShopDetail.jsx'));
const OwnerActivityDashboard = lazy(() => import('../OwnerActivityDashboard.jsx'));
const SupportPanel = lazy(() => import('../SupportPanel.jsx'));

const AdminPanelFallback = () => (
  <div className="text-xs text-gray-400 py-4">Loading...</div>
);

function AdminPanel({
  shopId,
  shopProfile,
  staffMembers,
  isOwner,
  isPlatformAdmin,
  showPlatformAdmin,
}) {
  const { lang } = useLang();
  const [adminSection, setAdminSection] = useState(null);
  const [selectedShop, setSelectedShop] = useState(null);

  const toggleSection = (section) => {
    setAdminSection(adminSection === section ? null : section);
  };

  if (!isOwner && !isPlatformAdmin && !showPlatformAdmin) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl border border-amber-200 overflow-hidden mt-4">
      <div
        className="px-4 py-3 text-xs font-black uppercase tracking-wider"
        style={{ color: 'var(--color-warning)' }}
      >
        {showPlatformAdmin
          ? (lang === 'am' ? 'ፕላትፎርም አስተዳዳሪ' : 'Platform Admin')
          : (lang === 'am' ? 'የሱቅ አስተዳዳሪ' : 'Shop Admin')}
      </div>

      <div className="flex flex-wrap gap-2 px-4 pb-3">
        <AdminTabButton
          label={lang === 'am' ? 'ሜትሪክስ' : 'Metrics'}
          isActive={adminSection === 'metrics'}
          onClick={() => toggleSection('metrics')}
        />
        <AdminTabButton
          label={lang === 'am' ? 'ትንተና' : 'Analytics'}
          isActive={adminSection === 'analytics'}
          onClick={() => toggleSection('analytics')}
        />
        {(isOwner || isPlatformAdmin) && (
          <AdminTabButton
            label={lang === 'am' ? 'ማስተካከያ ወረፍ' : 'Curation'}
            isActive={adminSection === 'curation'}
            onClick={() => toggleSection('curation')}
          />
        )}
        <AdminTabButton
          label={lang === 'am' ? 'እንቅስቃሴ' : 'Activity'}
          isActive={adminSection === 'activity'}
          onClick={() => toggleSection('activity')}
        />
        <AdminTabButton
          label={lang === 'am' ? 'ድጋፍ' : 'Support'}
          isActive={adminSection === 'support'}
          onClick={() => toggleSection('support')}
        />
        {showPlatformAdmin && (
          <AdminTabButton
            label="Admin"
            isActive={adminSection === 'admin'}
            onClick={() => toggleSection('admin')}
          />
        )}
      </div>

      {showPlatformAdmin && (
        <div className="px-4 pb-3">
          <a
            href="/admin"
            className="block w-full py-2.5 rounded-xl text-xs font-bold text-center text-white"
            style={{ background: 'var(--color-primary)' }}
          >
            {lang === 'am' ? 'የመሣሪያ ስርዓት ማዕከል ክፈት' : 'Open Command Center'}
          </a>
          <p
            className="text-[10px] mt-1.5 text-center"
            style={{ color: 'var(--color-text-soft)' }}
          >
            {lang === 'am' ? 'ለቡድኑ ተጋሩ፡ /admin' : 'Share with your team: /admin'}
          </p>
        </div>
      )}

      <AdminSectionContent
        section={adminSection}
        shopId={shopId}
        shopProfile={shopProfile}
        staffMembers={staffMembers}
        selectedShop={selectedShop}
        showPlatformAdmin={showPlatformAdmin}
        onShopSelect={(shop) => {
          setSelectedShop(shop);
          setAdminSection('shopDetail');
        }}
        onBackToAdmin={() => setAdminSection('admin')}
      />
    </div>
  );
}

function AdminTabButton({ label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 min-w-[80px] py-2 rounded-lg text-xs font-bold transition-all ${
        isActive ? 'text-white' : ''
      }`}
      style={
        isActive
          ? { background: 'var(--color-primary)' }
          : { background: 'var(--color-bg-hover)', color: 'var(--color-text)' }
      }
    >
      {label}
    </button>
  );
}

function AdminSectionContent({
  section,
  shopId,
  shopProfile,
  staffMembers,
  selectedShop,
  showPlatformAdmin,
  onShopSelect,
  onBackToAdmin,
}) {
  const { lang } = useLang();

  if (!section) return null;

  return (
    <>
      {section === 'metrics' && (
        <div className="px-4 pb-3">
          <Suspense fallback={<AdminPanelFallback />}>
            <AdminMetricsView shopId={shopId} />
          </Suspense>
        </div>
      )}
      {section === 'analytics' && (
        <div className="px-4 pb-3">
          <Suspense fallback={<AdminPanelFallback />}>
            <LazySimpleAnalytics />
          </Suspense>
        </div>
      )}
      {section === 'curation' && (
        <div className="px-4 pb-3">
          <Suspense fallback={<AdminPanelFallback />}>
            <CrossShopCurationQueue />
          </Suspense>
        </div>
      )}
      {section === 'activity' && (
        <div className="px-4 pb-3">
          <Suspense fallback={<AdminPanelFallback />}>
            <OwnerActivityDashboard shopProfile={shopProfile} staffMembers={staffMembers} />
          </Suspense>
        </div>
      )}
      {section === 'support' && (
        <div className="px-4 pb-3">
          <Suspense fallback={<AdminPanelFallback />}>
            <SupportPanel isAdmin={showPlatformAdmin} />
          </Suspense>
        </div>
      )}
      {section === 'admin' && (
        <div className="px-4 pb-3">
          <Suspense fallback={<AdminPanelFallback />}>
            <AdminDashboard onShopSelect={onShopSelect} />
          </Suspense>
        </div>
      )}
      {section === 'shopDetail' && selectedShop && (
        <div className="px-4 pb-3">
          <Suspense fallback={<AdminPanelFallback />}>
            <AdminShopDetail
              businessId={selectedShop.id}
              onBack={onBackToAdmin}
            />
          </Suspense>
        </div>
      )}
    </>
  );
}

const LazySimpleAnalytics = lazy(() =>
  import('../analytics/SimpleAnalytics.jsx')
);

export default AdminPanel;
