import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { fireToast } from '../Toast';
import { getAuthToken } from '../../utils/syncEngine';
import { setPassword, removePassword } from '../../utils/authClient';

// Amharic copy lives in one block (the previous inline ternaries had drifted
// into garbled Amharic on a trust-sensitive screen). Reviewed against the
// English meaning; native-speaker sign-off still recommended.
const COPY = {
  am: {
    tooShort: 'የይለፍ ቃል ቢያንስ 6 ቁምፊ መሆን አለበት',
    signInRequired: 'መግባት ያስፈልጋል። እባክዎ ይግቡ።',
    saved: 'የይለፍ ቃል በተሳካ ሁኔታ ተቀምጧል',
    saveFailed: 'የይለፍ ቃል ማስቀመጥ አልተሳካም',
    confirmRemove: 'ከእንግዲህ OTP ይጠቀማሉ። የይለፍ ቃል ያስወግዱ?',
    removed: 'የይለፍ ቃል በተሳካ ሁኔታ ተወግዷል',
    removeFailed: 'የይለፍ ቃል ማስወገድ አልተሳካም',
    heading: 'በይለፍ ቃል መግቢያ',
    blurb: 'በፍጥነት ለመግባት የይለፍ ቃል ያዘጋጁ፣ ወይም የOTP ኮዶችን ይጠቀሙ።',
    signedOutTitle: 'በይለፍ ቃል ለመግባት መጀመሪያ ይግቡ።',
    signedOutNote: 'ያለ መለያም ደብተርዎ በዚህ ስልክ ላይ ያለ ኢንተርኔት ይሰራል።',
    remove: 'የይለፍ ቃል አስወግድ',
    newPassword: 'አዲስ የይለፍ ቃል',
    placeholder: '6-32 ቁምፊዎች',
    show: 'አሳይ',
    hide: 'ደብቅ',
    set: 'የይለፍ ቃል ያዘጋጁ',
    saving: 'በማስቀመጥ ላይ…',
  },
  en: {
    tooShort: 'Password must be at least 6 characters',
    signInRequired: 'Sign in required',
    saved: 'Password saved successfully',
    saveFailed: 'Failed to save password',
    confirmRemove: 'You will use OTP again. Remove password?',
    removed: 'Password removed successfully',
    removeFailed: 'Failed to remove password',
    heading: 'PASSWORD LOGIN',
    blurb: 'Set a password for faster logins, or use OTP codes.',
    signedOutTitle: 'Sign in to set a password for faster logins.',
    signedOutNote: 'Your notebook keeps working offline on this phone without an account.',
    remove: 'Remove Password',
    newPassword: 'New Password',
    placeholder: '6-32 characters',
    show: 'Show',
    hide: 'Hide',
    set: 'Set Password',
    saving: 'Saving...',
  },
};

function PasswordSettings({ lang }) {
  const c = lang === 'am' ? COPY.am : COPY.en;
  const hasPassword = useAuthStore(s => s.hasPassword);
  const authChecked = useAuthStore(s => s.checked);
  const authUser = useAuthStore(s => s.user);
  // U-4: a fresh, never-signed-in owner used to see an enabled-looking form
  // whose submit button only ever toasted "Sign in required". Show a calm
  // explanation instead of an account panel they cannot use yet.
  const signedOut = authChecked && !authUser;
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPasswordValue] = useState('');

  const handleSetPassword = async () => {
    if (password.length < 6) {
      fireToast(c.tooShort, 2500);
      return;
    }
    setLoading(true);
    try {
      const token = await getAuthToken();
      if (!token) {
        fireToast(c.signInRequired, 3000);
        return;
      }
      await setPassword(token, password);
      useAuthStore.setState({ hasPassword: true });
      fireToast(c.saved, 2000);
      setPasswordValue('');
    } catch (err) {
      console.error('Failed to set password:', err);
      fireToast(c.saveFailed, 2500);
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePassword = async () => {
    if (!confirm(c.confirmRemove)) {
      return;
    }
    setLoading(true);
    try {
      const token = await getAuthToken();
      if (!token) {
        fireToast(c.signInRequired, 3000);
        return;
      }
      await removePassword(token);
      useAuthStore.setState({ hasPassword: false });
      fireToast(c.removed, 2000);
    } catch (err) {
      console.error('Failed to remove password:', err);
      fireToast(c.removeFailed, 2500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border overflow-hidden mt-4" style={{ borderColor: 'var(--color-border)' }}>
      <div
        className="px-4 py-3 border-b"
        style={{ borderColor: 'var(--color-border-light)', background: 'var(--color-surface-subtle)' }}
      >
        <span className="text-xs font-bold uppercase tracking-wide text-gray-500">
          {c.heading}
        </span>
      </div>
      <div className="px-4 py-3 space-y-3">
        {signedOut ? (
          <div role="status">
            <p className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
              {c.signedOutTitle}
            </p>
            <p className="text-[11px] mt-1" style={{ color: 'var(--color-text-muted)' }}>
              {c.signedOutNote}
            </p>
          </div>
        ) : (
          <>
        <div className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
          {c.blurb}
        </div>

        {hasPassword ? (
          <>
            <button
              onClick={handleRemovePassword}
              disabled={loading}
              className="btn btn--danger w-full"
              aria-label={c.remove}
            >
              {loading ? '...' : c.remove}
            </button>
          </>
        ) : (
          <>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                {c.newPassword}
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPasswordValue(e.target.value)}
                placeholder={c.placeholder}
                maxLength={32}
                className="w-full px-3 py-2.5 border-2 text-sm focus:outline-none focus:border-primary"
                style={{ borderColor: 'var(--color-border)', borderRadius: 0 }}
                aria-label={c.newPassword}
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="mt-1.5 text-xs font-medium"
                style={{ color: 'var(--color-primary)' }}
                aria-label={showPassword ? c.hide : c.show}
              >
                {showPassword ? c.hide : c.show}
              </button>
            </div>
            <button
              onClick={handleSetPassword}
              disabled={loading || password.length < 6}
              className="btn btn--primary w-full"
              aria-label={c.set}
            >
              {loading ? c.saving : c.set}
            </button>
          </>
        )}
          </>
        )}
      </div>
    </div>
  );
}

export default PasswordSettings;
