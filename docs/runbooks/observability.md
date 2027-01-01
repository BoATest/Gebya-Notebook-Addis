# Observability Runbook

## What exists now

- **Structured request logs**: every API request emits one JSON line on `console.info` with prefix `[api]`, fields `requestId`, `method`, `path` (URL scrubbed of query secrets), `statusCode`, and `durationMs`.
- **Request IDs**: generated per request, returned in the `X-Request-Id` response header and in error bodies (`request_id`). Users should quote this ID in support reports.
- **Error logs**: `[api:error]` JSON with `requestId`, `method`, `path`, `message`, and stringified `cause` for unhandled route errors (500 response includes `request_id`).
- **Session gate logs**: `[api:session-check]` when the revocation store fails (503).
- **Health**: `GET /api/healthz` (and `/healthz`) returns `{ "status": "ok" }` when the Express app boots. It is a liveness check and intentionally does not require the database or a token. `/api/readyz` is reserved for a dependency-aware readiness check when added.
- **Frontend**: Sentry is initialized from `VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT`, and `VITE_SENTRY_RELEASE` when configured. Source maps are uploaded during build when `SENTRY_SOURCE_MAPS=true`.
- **Uptime alerts** and backend error tracking are configured in the operations workflow and env examples; see the deployment checklist below.

## Finding what happened

1. Ask for the `request_id` shown in the error toast/response or captured from `X-Request-Id`.
2. In Vercel logs (API project), search for `"requestId":"<id>"`. The `[api]` completion line shows status and duration; `[api:error]` shows the message.
3. Group by status: 401/403 near a deploy suggests auth/role/session changes; 429 is rate limiting; 500 with DB errors suggests migration/outage; 503 `SESSION_CHECK_UNAVAILABLE` means the revocation query failed.
4. Never ask users to send OTPs, bearer tokens, passwords, or full `.env` files.

## Health and uptime checks

| Check | Path | Expected | Notes |
| --- | --- | --- | --- |
| Liveness | `/api/healthz` | 200 `{"status":"ok"}` | Safe for uptime monitors; no auth |
| Readiness (when present) | `/api/readyz` | 200 when DB reachable, 503 otherwise | Do not use as liveness if DB maintenance should not restart app |
| Root status | `/` | 200 service identity JSON | Informational |

Recommended uptime alert policy: probe production every 5 minutes from at least two regions, alert after 2 consecutive failures, and send to the on-call channel plus email. Alert on `status >= 500` or timeout > 5s; do not alert on a single 401/403 spike from a user.

## Deployment checklist for observability

- Set `SENTRY_DSN` / `SENTRY_ENVIRONMENT` / `SENTRY_RELEASE` for the API project if backend error tracking is enabled; set the `VITE_SENTRY_*` equivalents for frontend.
- Set a repository variable or secret for the uptime monitor target URL (see `.github/workflows/uptime-check.yml`).
- Verify alerts reach a monitored channel during the pilot; an alert nobody reads is not an alert.
- Review 429 and 503 rates after each deploy and after load tests.
