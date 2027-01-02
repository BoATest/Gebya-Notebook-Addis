type SentryModule = typeof import("@sentry/react");

const dsn = import.meta.env.VITE_SENTRY_DSN;
const environment = import.meta.env.VITE_SENTRY_ENVIRONMENT;
const release = import.meta.env.VITE_SENTRY_RELEASE;

let sentryEnabled = false;
let sentryModule: SentryModule | null = null;
let sentryInitPromise: Promise<void> | null = null;
// Incremented on consent-off so an in-flight dynamic import from an earlier
// attempt cannot re-enable reporting after the user disabled it.
let sentryInitAttempt = 0;

// User consent gate for error reporting. Gebya's privacy promise is
// "nothing leaves your phone without opt-in": error reports (Sentry) are
// exception-only (no analytics, no PII — sendDefaultPii is false), but the
// user can still switch them off from Settings → Data → Error reporting.
// Default is ON only when a DSN is configured; without a DSN nothing is sent.
const ERROR_REPORTING_KEY = 'gebya_error_reporting';

export function isErrorReportingEnabled(): boolean {
  try {
    return typeof localStorage !== 'undefined' &&
      localStorage.getItem(ERROR_REPORTING_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setErrorReportingPreference(enabled: boolean) {
  try {
    localStorage.setItem(ERROR_REPORTING_KEY, enabled ? 'on' : 'off');
  } catch {
    // ignore storage errors (private mode)
  }
  if (!enabled) {
    sentryEnabled = false;
    sentryInitAttempt += 1;
    sentryInitPromise = null;
    const moduleToClose = sentryModule;
    sentryModule = null;
    try {
      const closing = moduleToClose?.close();
      if (closing && typeof closing.catch === 'function') {
        void closing.catch(() => {});
      }
    } catch {
      // ignore close errors
    }
  } else {
    // Re-arm reporting without a reload if the user turns it back on.
    void initSentry();
  }
}

/**
 * Load and initialize Sentry lazily. Nothing from @sentry/react is part of
 * the merchant startup bundle; the chunk is only fetched when a DSN is
 * configured and error reporting is enabled.
 */
export function initSentry(): Promise<void> | void {
  if (!dsn || sentryEnabled || sentryInitPromise) return sentryInitPromise ?? undefined;
  if (!isErrorReportingEnabled()) return;

  const attempt = ++sentryInitAttempt;
  sentryInitPromise = import("@sentry/react")
    .then((Sentry) => {
      if (attempt !== sentryInitAttempt) return;
      if (!isErrorReportingEnabled()) {
        sentryInitPromise = null;
        return;
      }

      sentryModule = Sentry;
      Sentry.init({
        dsn,
        environment,
        release,
        sendDefaultPii: false,
      });

      sentryEnabled = true;

      if (typeof window !== "undefined") {
        window.__gebyaTestSentry = () => {
          Sentry.captureException(new Error("Gebya Sentry test error"));
        };
      }
    })
    .catch(() => {
      // Do not retry a failed chunk load on every render; allow a later
      // explicit toggle/reload to try again.
      if (attempt === sentryInitAttempt) {
        sentryInitPromise = null;
        sentryModule = null;
        sentryEnabled = false;
      }
    });

  return sentryInitPromise;
}

/**
 * Report a render/exception error through the lazy Sentry module. Used by
 * ErrorBoundary so it never pulls the whole @sentry/react namespace into the
 * startup bundle just to call captureException. No-op when reporting is off
 * or no DSN initialized Sentry.
 */
export function reportException(
  error: unknown,
  captureContext?: Parameters<SentryModule["captureException"]>[1],
) {
  if (!isErrorReportingEnabled()) return;

  const capture = () => {
    if (!sentryEnabled || !sentryModule || !isErrorReportingEnabled()) return;
    try {
      sentryModule.captureException(error, captureContext);
    } catch {
      // never let reporting break the fallback UI
    }
  };

  if (sentryEnabled) {
    capture();
  } else if (sentryInitPromise) {
    void sentryInitPromise.then(capture);
  }
}

declare global {
  interface Window {
    __gebyaTestSentry?: () => void;
  }

  interface ImportMetaEnv {
    readonly VITE_SENTRY_DSN?: string;
    readonly VITE_SENTRY_ENVIRONMENT?: string;
    readonly VITE_SENTRY_RELEASE?: string;
  }
}
