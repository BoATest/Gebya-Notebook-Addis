import { lazy, Suspense, useEffect, useState } from 'react';
import BackupDataPanel from '../BackupDataPanel';
import DisplayPrivacyPanel from '../DisplayPrivacyPanel';
import ExportPanel from '../ExportPanel';
import PwaInstallPanel from '../../PwaInstallPanel';
import SyncStatusIndicator from '../../SyncStatusIndicator';
import TabCard from '../TabCard';
import ReminderSettings from '../ReminderSettings';
import NotificationPreferences from '../NotificationPreferences';
import PasswordSettings from '../PasswordSettings';
import { isErrorReportingEnabled, setErrorReportingPreference } from '../../../sentry';
import { APP_VERSION } from '../../../utils/appVersion';

// R2.3 fix (owner-locked): real version string, same source as the grouped page.
const BUILD_DATE = import.meta.env?.VITE_BUILD_DATE || '';

export default function DataTab({
  pwa,
  transactions,
  customerSummaries,
  lang,
  shopId,
}) {
  const totalEntries = (transactions || []).length;
  const dataBadge = totalEntries > 0 ? `${totalEntries}` : (lang === 'am' ? 'ባዶ' : 'Empty');
  const dataTone = totalEntries > 0 ? 'ok' : 'neutral';

  // Error-reporting consent (Sentry). Default ON, user can switch off.
  const [errorReporting, setErrorReportingState] = useState(true);
  useEffect(() => {
    setErrorReportingState(isErrorReportingEnabled());
  }, []);

  const toggleErrorReporting = () => {
    const next = !errorReporting;
    setErrorReportingPreference(next);
    setErrorReportingState(next);
  };

  return (
    <div>
      {/* Reminders, notification prefs, and password — rendered ONCE, here at
          the top of the Data tab. These used to be rendered outside the tab
          panels in SettingsPage, which duplicated them on every tab. */}
      <div className="mt-4">
        <ReminderSettings shopId={shopId} lang={lang} />
      </div>
      <div className="mt-4">
        <NotificationPreferences lang={lang} />
      </div>
      <div className="mt-4">
        <PasswordSettings lang={lang} />
      </div>

      {/* Your Data — backup + export combined */}
      <TabCard
        icon="📦"
        title={lang === 'am' ? 'የእርስዎ ውሂብ' : 'Your Data'}
        subtitle={lang === 'am'
          ? `${totalEntries} መዝገብ · ምትኬ እና ውጤት`
          : `${totalEntries} entries · backup & export`}
        badge={dataBadge}
        badgeTone={dataTone}
      >
        <BackupDataPanel
          transactions={transactions}
          customerSummaries={customerSummaries}
        />
        <div className="mt-3">
          <ExportPanel transactions={transactions} />
        </div>
      </TabCard>

      {/* Display & Privacy */}
      <TabCard
        icon="🎨"
        title={lang === 'am' ? 'ማሳያ እና ግላዊነት' : 'Display & Privacy'}
        subtitle={lang === 'am' ? 'ጨለማ/ብርሃን ሁነታ፣ መጠኖችን ደብቅ' : 'Dark/light mode, hide amounts'}
        badgeTone="neutral"
      >
        <DisplayPrivacyPanel />
        <div
          className="mt-3 flex items-center justify-between gap-3 px-4 py-3 rounded-xl"
          style={{ background: 'var(--color-surface-soft, #f6f6f4)', border: '1px solid var(--color-border-light)' }}
        >
          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-700">
              {lang === 'am' ? 'የስህተት እና አጠቃቀም ሪፖርት' : 'Error & usage reporting'}
            </p>
            <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'am'
                ? 'መተግበሪያው ሲታገድ ለማስተካከል እና ለማሻሻል ይረዳል። ምንም የግል መረጃ አይላክም።'
                : 'Helps fix crashes and improve the app. Never includes personal data.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={errorReporting}
            aria-label={lang === 'am' ? 'የስህተት እና አጠቃቀም ሪፖርት' : 'Error & usage reporting'}
            onClick={toggleErrorReporting}
            className="flex-shrink-0 relative inline-flex h-7 w-12 items-center rounded-full transition-colors"
            style={{ background: errorReporting ? 'var(--color-primary, #1B4332)' : 'var(--color-bg-disabled, #d9d9d4)' }}
          >
            <span
              className="inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform"
              style={{ transform: errorReporting ? 'translateX(26px)' : 'translateX(3px)' }}
            />
          </button>
        </div>
      </TabCard>

      {/* Install App */}
      {pwa && pwa.shouldShowInstallPrompt && (
        <TabCard
          icon="📲"
          title={lang === 'am' ? 'መተግበሪያውን ይጫኑ' : 'Install the App'}
          subtitle={lang === 'am' ? 'እንደ መተግበሪያ ይክፈቱ — ከመስመር ውጭም ይሰራል' : 'Use it like a native app — works offline too'}
          badgeTone="neutral"
        >
          <PwaInstallPanel pwa={pwa} />
        </TabCard>
      )}

      {/* Sync Status */}
      <TabCard
        icon="☁️"
        title={lang === 'am' ? 'ማስተካከያ' : 'Sync Status'}
        subtitle={lang === 'am' ? 'የውሂብ መስተካከያ ማስታወሻ' : 'Cloud sync status & backup'}
        badgeTone="neutral"
      >
        <SyncStatusIndicator onSyncNow />
      </TabCard>

      {/* Help & Support */}
      <TabCard
        icon="❓"
        title={lang === 'am' ? 'እርዳታ እና ድጋፍ' : 'Help & Support'}
        subtitle={lang === 'am' ? 'ጥያቄዎችን ያግኙ፡ ችግር ያመልክቱ' : 'Get answers, report a problem'}
        badgeTone="neutral"
      >
        <div className="space-y-3">
          {/* FAQ */}
          <div className="bg-white rounded-2xl border border-green-100/50 overflow-hidden px-5 py-4 text-sm text-gray-500">
            <p className="font-bold text-gray-800 mb-2">{lang === 'am' ? 'ተደጋጋሚ ጥያቄዎች' : 'Common Questions'}</p>
            <div className="space-y-2">
              <div>
                <p className="text-xs font-bold text-gray-700">{lang === 'am' ? 'ዱቤ እንዴት ላስታውሳል?' : 'How do I remind a customer about dubie?'}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {lang === 'am'
                    ? 'ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ → ቴሌግራም፣ ዋትስአፕ ወይም SMS ይምረጡ'
                    : 'Open the customer → tap "Remind" → choose Telegram, WhatsApp, or SMS'}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-700">{lang === 'am' ? 'ሽያጭ ሲመዘገብ ቅናሽ እንዴት ልጨምር?' : 'How do I add a discount to a sale?'}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {lang === 'am'
                    ? 'ሽያጭ ሲመዘገብ → "+ Add discount" ይጫኑ → መጠኑን ያስገቡ (ከሽያጭ ድምር በላይ መሆን አይችልም)'
                    : 'While recording a sale → tap "+ Add discount" → enter amount (cannot exceed sale total)'}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-700">{lang === 'am' ? 'ውሂቤ ወዴት ይሄዳል?' : 'Where is my data stored?'}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {lang === 'am'
                    ? 'ሁሉም ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል። ምንም ወደ ውጭ አይላክም።'
                    : 'All data stays on this phone only. Nothing is sent to the cloud unless you choose to backup.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </TabCard>

      {/* About Gebya */}
      <TabCard
        icon="ℹ️"
        title={lang === 'am' ? 'ስለ ገበያ' : 'About Gebya'}
        subtitle={APP_VERSION}
        badgeTone="neutral"
      >
        <div className="bg-white rounded-2xl border border-green-100/50 overflow-hidden px-5 py-4 text-sm text-gray-500">
          <p className="font-bold text-gray-800 mb-1">{lang === 'am' ? 'Gebya · የንግድ ማስታወሻ' : 'Gebya · Business Notebook'}</p>
          <p className="text-xs mb-2">Business Notebook for Ethiopian shopkeepers</p>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {lang === 'am' ? 'ሁሉም ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል' : 'All data stays on this phone only'}
          </p>
          {BUILD_DATE && (
            <p className="text-[10px] mt-2" style={{ color: 'var(--color-text-soft)' }}>
              {lang === 'am' ? 'የግንባታ ቀን' : 'Built'}: {BUILD_DATE}
            </p>
          )}
        </div>
      </TabCard>
    </div>
  );
}
