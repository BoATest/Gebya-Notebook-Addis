/**
 * Lightweight backend error tracking to Sentry without adding an SDK
 * dependency. Enabled only when SENTRY_DSN is set; failures here are swallowed
 * so error reporting can never break request handling.
 */
type ErrorContext = {
  requestId?: string;
  method?: string;
  path?: string;
  statusCode?: number;
};

export function buildSentryEnvelope(err: unknown, context: ErrorContext, dsn: string, now = new Date()) {
  const url = new URL(dsn);
  const key = url.username;
  const projectId = url.pathname.replace(/^\/+/, "").split("/")[0];
  if (!key || !projectId) return null;
  const eventId = crypto.randomUUID().replace(/-/g, "");
  const error = err instanceof Error ? err : new Error(String(err));
  const event = {
    event_id: eventId,
    timestamp: Math.floor(now.getTime() / 1000),
    platform: "node",
    level: "error",
    environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || "production",
    release: process.env.SENTRY_RELEASE || undefined,
    tags: {
      service: "gebya-api",
      ...(context.requestId ? { request_id: context.requestId } : {}),
    },
    request: context.method || context.path
      ? { method: context.method, url: context.path }
      : undefined,
    exception: {
      values: [
        {
          type: error.name || "Error",
          value: error.message || "Unhandled error",
        },
      ],
    },
  };
  const header = JSON.stringify({ event_id: eventId, sent_at: now.toISOString() });
  const item = JSON.stringify({ type: "event" });
  return {
    url: `${url.protocol}//${url.host}/api/${projectId}/envelope/`,
    headers: {
      "Content-Type": "application/x-sentry-envelope",
      "X-Sentry-Auth": `Sentry sentry_version=7, sentry_client=gebya-api/1.0, sentry_key=${key}`,
    },
    body: `${header}\n${item}\n${JSON.stringify(event)}\n`,
  };
}

export function captureServerError(err: unknown, context: ErrorContext) {
  const dsn = process.env.SENTRY_DSN?.trim();
  if (!dsn) return;
  try {
    const envelope = buildSentryEnvelope(err, context, dsn);
    if (!envelope) return;
    void fetch(envelope.url, {
      method: "POST",
      headers: envelope.headers,
      body: envelope.body,
    }).catch(() => {});
  } catch {
    // Never let telemetry failures affect the request path.
  }
}
