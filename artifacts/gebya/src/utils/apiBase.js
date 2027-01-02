/**
 * Resolve the API base URL for browser requests.
 *
 * Production web builds should use the same-origin `/api` path so the
 * httpOnly session cookie stays first-party. Local development may point at
 * an absolute API URL (for example http://localhost:4000/api).
 *
 * Empty strings are treated as unset: Vercel injects configured-but-empty
 * VITE_* variables as "", and `??` would otherwise produce relative paths
 * without the `/api` prefix.
 */
function normalizeBase(value) {
  return typeof value === 'string' ? value.trim().replace(/\/+$/, '') : '';
}

export function getApiBase() {
  return (
    normalizeBase(import.meta.env.VITE_API_BASE)
    || normalizeBase(import.meta.env.VITE_SYNC_API_URL)
    || '/api'
  );
}

export function getSyncApiBase() {
  return (
    normalizeBase(import.meta.env.VITE_SYNC_API_URL)
    || normalizeBase(import.meta.env.VITE_API_BASE)
    || '/api'
  );
}

/**
 * Telegram client paths already include `/api`. Return an origin only when
 * local development explicitly configures an absolute API base; otherwise
 * keep requests same-origin.
 */
export function getTelegramApiOrigin() {
  const apiBase = getApiBase();
  if (apiBase === '/api' || apiBase.startsWith('/')) return '';
  return normalizeBase(import.meta.env.VITE_API_BASE_URL) || apiBase.replace(/\/api$/i, '');
}
