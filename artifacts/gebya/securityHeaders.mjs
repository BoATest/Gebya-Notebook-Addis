// Single source of truth for the browser security headers Gebya serves.
//
// S-1: CSP no longer allows 'unsafe-inline' scripts in production (the
// built index.html contains no inline <script>), connect-src is narrowed to
// the API origin plus Sentry ingest instead of every HTTPS host, img-src is
// limited to local/data/blob sources (all photos are stored locally as data
// URLs), and HSTS is sent on every HTTPS response. Fonts and styles are
// same-origin only (Noto Sans Ethiopic is self-hosted as subsetted woff2).
//
// `vercel.json` cannot import JavaScript, so its header block is kept in
// lockstep by tests/security-headers.test.mjs; both the preview server
// (vite.config.ts) and the contract test call the builders below.

/** Production API origin (matches CORS allowlist in artifacts/api-server). */
export const PRODUCTION_API_ORIGIN = "https://gebya-notebook-addis-api-server.vercel.app";

/** Sentry ingest hosts (regional + legacy). Nothing is sent unless a DSN is configured. */
export const SENTRY_INGEST_SOURCES = [
  "https://*.ingest.sentry.io",
  "https://*.ingest.us.sentry.io",
  "https://*.ingest.de.sentry.io",
];

export const PERMISSIONS_POLICY = "camera=(self), microphone=(self), geolocation=()";
export const HSTS = "max-age=31536000; includeSubDomains";

/**
 * Build the Content-Security-Policy header value.
 *
 * @param {object} [opts]
 * @param {boolean} [opts.isDev] Vite dev server needs inline/eval scripts for HMR.
 * @param {string[]} [opts.apiOrigins] Extra API origins (from VITE_API_BASE etc).
 */
export function buildCsp({ isDev = false, apiOrigins = [] } = {}) {
  const connect = [
    "'self'",
    ...new Set(
      [...apiOrigins, PRODUCTION_API_ORIGIN]
        .map((o) => (typeof o === "string" ? o.trim() : ""))
        .filter(Boolean)
    ),
    ...SENTRY_INGEST_SOURCES,
  ];
  return [
    "default-src 'self'",
    isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self'",
    // Inline styles are used by React style props and the Tailwind runtime.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    // Photos are local data:/blob: URLs; no remote images are rendered.
    "img-src 'self' data: blob:",
    `connect-src ${connect.join(" ")}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

/** Security headers shared by preview/production and vercel.json. */
export function buildSecurityHeaders({ isDev = false, apiOrigins = [] } = {}) {
  /** @type {Record<string, string>} */
  const headers = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": PERMISSIONS_POLICY,
    "Content-Security-Policy": buildCsp({ isDev, apiOrigins }),
  };
  if (!isDev) headers["Strict-Transport-Security"] = HSTS;
  return headers;
}
