import { useState } from 'react';
import { useLang } from '../../../context/LangContext';
import { fireToast } from '../../Toast';
import { Trash2 } from 'lucide-react';
import { clearAllData, previewBackupRestore, restoreFromJSON } from './useBackupData';
import { describeRestoreError } from './backupRestoreMessages';
import { isSessionActive } from '../../../utils/syncEngine';
import ConfirmDialog from '../../ConfirmDialog';

export default function DangerZoneSection({ totalEntries, totalCustomers, t, includeRestore = true, includeStartOver = true }) {
  const { lang } = useLang();

  const [restoreTarget, setRestoreTarget] = useState(null);
  const [restorePreview, setRestorePreview] = useState(null);
  const [restoreLocalOnly, setRestoreLocalOnly] = useState(false);
  const [showClearStep, setShowClearStep] = useState(0);
  const [showRestoreStep, setShowRestoreStep] = useState(0);
  const [cleared, setCleared] = useState(false);

  const handleImportFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result);
        const preview = await previewBackupRestore(data);
        setRestoreTarget(data);
        setRestorePreview(preview);
        setRestoreLocalOnly(!isSessionActive());
        setShowRestoreStep(1);
      } catch (err) {
        fireToast(describeRestoreError(err, lang), 3200);
        if (import.meta.env.DEV) console.error(err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRestoreConfirm = async () => {
    try {
      const result = await restoreFromJSON(restoreTarget);
      setRestoreTarget(null);
      setRestorePreview(null);
      setShowRestoreStep(0);
      if (result.localOnly) {
        fireToast(
          lang === 'am'
            ? 'በዚህ ስልክ ላይ ብቻ ተመልሷል — ስላልገቡ አይመሳሰልም። በመጫን ላይ…'
            : 'Restored on this phone only — not signed in, so it will not sync. Reloading…',
          3200
        );
      } else if (result.syncQueued) {
        fireToast(
          lang === 'am'
            ? '✓ ተመልሶ ተመሳስሎ ተጀመረ — በመጫን ላይ…'
            : '✓ Restored — queued for sync, reloading…',
          2200
        );
      } else {
        fireToast(lang === 'am' ? '✓ መልሶ ተመለሰ — በመጫን ላይ…' : '✓ Restored — reloading…', 1800);
      }
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      if (import.meta.env.DEV) console.error('Restore failed:', err);
      fireToast(describeRestoreError(err, lang), 3200);
      setRestoreTarget(null);
      setRestorePreview(null);
      setShowRestoreStep(0);
    }
  };

  return (
    <>
      {/* R2.3 (grouped layout): the two rows are separable so "Start over on
          this phone" can live in an isolated danger zone while restore stays
          inside Backup & sync. Legacy callers omit both props → both render
          exactly as before. */}
      {includeRestore && (
      <label className="w-full flex items-center gap-4 px-5 py-4 active:bg-amber-50 transition-colors min-h-[64px] cursor-pointer" style={{ background: 'var(--color-surface)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'var(--color-warning-bg)' }}>
          <Trash2 className="w-5 h-5" style={{ color: 'var(--color-warning)' }} />
        </div>
        <div className="flex-1">
          <div className="font-bold text-gray-800">{lang === 'am' ? 'ከምትኬ ፋይል መልሰው ይጫኑ' : 'Restore from backup file'}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {lang === 'am' ? 'ሁሉንም መረጃ ይተካል · ሁለት ጊዜ ማረጋገጫ ያስፈልጋል' : 'Replaces all data · two-step confirm'}
          </div>
        </div>
        <input type="file" accept=".json,application/json" onChange={handleImportFileSelected} className="hidden" />
      </label>
      )}

      {includeStartOver && (
      <button
        onClick={() => setShowClearStep(1)}
        className="w-full flex items-center gap-4 px-5 py-4 active:bg-red-50 transition-colors min-h-[64px] text-left"
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'var(--color-danger-bg)' }}>
          <Trash2 className="w-5 h-5 text-red-600" />
        </div>
        <div className="flex-1">
          <div className="font-bold text-red-600">{lang === 'am' ? 'መልሰው ጀምር' : 'Start over on this phone'}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {lang === 'am'
              ? 'በዚህ ስልክ ላይ ያለውን ውሂብ ይሰርዛል፣ ፋይሎችን ያጸዳል እና ያስወጣል — መልሶ ማግኘት አይቻልም'
              : 'Deletes data on this phone, clears offline files and signs you out'}
          </div>
        </div>
      </button>
      )}

      {includeStartOver && (
      <>
      <ConfirmDialog
        open={showClearStep === 1}
        title={lang === 'am' ? 'በዚህ ስልክ መልሰው ይጀምሩ?' : 'Start over on this phone?'}
        message={lang === 'am'
          ? `በዚህ ስልክ ላይ ያሉት ${totalEntries} መዝገቦች እና ${totalCustomers} የደንበኞች ደብተሮች ይሰረዛሉ፣ ከመስመር ውጪ ያሉ የመተግበሪያ ፋይሎች ይጸዳሉ እና ከመለያዎ ይወጣሉ። ቀድሞ ያስቀመጡት የደመና ምትኬ አይሰረዝም። መልሶ ማግኘት አይቻልም።`
          : `This will delete ${totalEntries} entries and ${totalCustomers} customer ledgers from this phone, clear offline app files, and sign you out. A cloud backup you saved earlier is not deleted. Cannot be undone.`}
        confirmLabel={lang === 'am' ? 'ቀጥል →' : 'Continue →'}
        cancelLabel={t.cancel}
        tone="danger"
        onConfirm={() => { setShowClearStep(2); }}
        onCancel={() => setShowClearStep(0)}
      />

      <ConfirmDialog
        open={showClearStep === 2}
        title={lang === 'am' ? 'እርግጠኛ ነዎት?' : 'Are you sure?'}
        message={lang === 'am'
          ? 'ይህ የመጨረሻ ማረጋገጫ ነው። በዚህ ስልክ ላይ ያለው ውሂብ በቋሚነት ይሰርዛል። ቅጂ ከፈለጉ መጀመሪያ ምትኬ ያውርዱ።'
          : 'This is your last chance. Data on this phone will be permanently deleted. Download a backup first if you need a copy.'}
        confirmLabel={lang === 'am' ? 'አዎ፣ አሁን ሰርዝ' : 'Yes, delete everything'}
        cancelLabel={lang === 'am' ? 'አይ፣ ይተወው' : 'No, keep my data'}
        tone="danger"
        onConfirm={() => { setShowClearStep(0); clearAllData(setCleared, () => setShowClearStep(0)); }}
        onCancel={() => setShowClearStep(0)}
      />
      </>
      )}

      {includeRestore && (
      <>
      <ConfirmDialog
        open={showRestoreStep === 1}
        title={lang === 'am' ? 'ምትኬ ይመለስ?' : 'Restore from backup?'}
        message={`${lang === 'am'
          ? `ይህ ምትኬ ይዟል: ${restorePreview?.counts?.transactions || 0} ሽያጭ+ወጪ, ${restorePreview?.counts?.customers || 0} ደንበኞች, ${restorePreview?.counts?.suppliers || 0} አቅራቢዎች`
          : `Backup contains: ${restorePreview?.counts?.transactions || 0} sales+expenses, ${restorePreview?.counts?.customers || 0} customers, ${restorePreview?.counts?.suppliers || 0} suppliers`}\n\n${
          restoreLocalOnly
            ? (lang === 'am'
              ? 'አልገቡም። የተመለሰው ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል እና ወደ መደመና አይመሳሰልም።'
              : 'You are not signed in. Restored data stays on this phone only and will not sync to the cloud.')
            : (lang === 'am'
              ? 'ገብተዋል። የተመለሱት ረድፎች ከጫኑ በኋላ ለማመሳሰል ይጠባበቃሉ።'
              : 'You are signed in. Restored rows will be queued for sync after reload.')
        }`}
        confirmLabel={lang === 'am' ? 'ቀጥል →' : 'Continue →'}
        cancelLabel={t.cancel}
        tone="default"
        onConfirm={() => setShowRestoreStep(2)}
        onCancel={() => { setRestoreTarget(null); setRestorePreview(null); setShowRestoreStep(0); }}
      />

      <ConfirmDialog
        open={showRestoreStep === 2}
        title={lang === 'am' ? 'እርግጠኛ ነዎት?' : 'Are you sure?'}
        message={lang === 'am' ? 'ከመመለስ በፊት የአሁኑን መረጃ ምትኬ ይውሰዱ።' : 'Tip: download a backup of current data first.'}
        confirmLabel={lang === 'am' ? 'አዎ፣ መልሰው ጫን' : 'Yes, restore now'}
        cancelLabel={lang === 'am' ? 'አይ፣ ይተወው' : 'No, keep current data'}
        tone="danger"
        onConfirm={handleRestoreConfirm}
        onCancel={() => { setShowRestoreStep(0); setRestoreTarget(null); setRestorePreview(null); }}
      />
      </>
      )}

      {cleared && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ background: 'var(--color-danger-bg)' }}>
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <p className="font-bold text-gray-800">{t.dataCleared}</p>
            <p className="text-sm text-gray-500 mt-1">{t.reloading}</p>
          </div>
        </div>
      )}
    </>
  );
}
