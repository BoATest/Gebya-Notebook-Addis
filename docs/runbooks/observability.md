# Observability Runbook

## What exists now

- **Structured request logs**: every API request emits one JSON line on `console.info` with prefix `[api]`, fields `requestId`, `method`, `path` (URL scrubbed of query secrets), `statusCode`, and `durationMs`.
- **Request IDs**: generated per request, returned in the `X-Request-Id` response header and in error bodies (`request_id`). Users should quote this ID in support reports.
- **Error logs**: `[api:error]` JSON with `requestId`, `method`, `path`, `message`, and stringified `cause` for unhandled route errors (500 response includes `request_id`).
- **Session gate logs**: `[api:session-check]` when the revocation store fails (503).
- **Health**: `GET /api/healthz` (and `/healthz`) returns `{ "status": "ok" }` when the Express app boots. It is a liveness check and intentionally does not require the database or a token. `GET /api/readyz` (and `/readyz`) runs `select 1` against Postgres with a 3s timeout and returns `200 {"status":"ready","db":"ok","latency_ms":…}` or `503 {"status":"not_ready","db":"unavailable","request_id":…}` with an `[api:ready]` log line.
- **Rate limits**: health/readiness probes are exempt from the global per-IP limiter. Auth and sync have their own caps (see README env table). A 429 spike from one IP may be a shared/NAT shop or a client retry loop; check whether the IP serves many devices before tightening caps.
- **Backend errors**: when `SENTRY_DSN` is set, unhandled 500s are sent to Sentry as an envelope with `request_id`, method, scrubbed path, and exception type/message. Send failures are swallowed; missing `SENTRY_DSN` disables reporting with no effect on requests.
- **Frontend**: Sentry is initialized from `VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT`, and `VITE_SENTRY_RELEASE` when configured. Source maps are uploaded during build when `SENTRY_SOURCE_MAPS=true`.
- **Client sync telemetry**: each sync cycle emits a PII-free `[sync:telemetry]` console line and appends a rolling summary to IndexedDB `settings` key `gebya_sync_telemetry_v1` (queue depth, retry attempts, final failure category, latency). The merchant sync sheet shows pending records, last sync duration, retry attempts, and next retry. See [`sync-slo.md`](./sync-slo.md) for retry policy, SLO targets, and support checks.
- **Uptime alerts**: `.github/workflows/uptime-check.yml` runs every 15 minutes (and on manual dispatch) against `vars.UPTIME_URL` or the production `/api/readyz` default. After 3 failed attempts it opens or comments on a GitHub issue labeled `uptime`; on recovery it comments and closes the open issue.

## Finding what happened

1. Ask for the `request_id` shown in the error toast/response or captured from `X-Request-Id`.
2. In Vercel logs (API project), search for `"requestId":"<id>"`. The `[api]` completion line shows status and duration; `[api:error]` shows the message.
3. Group by status: 401/403 near a deploy suggests auth/role/session changes; 429 is rate limiting; 500 with DB errors suggests migration/outage; 503 `SESSION_CHECK_UNAVAILABLE` means the revocation query failed.
4. Never ask users to send OTPs, bearer tokens, passwords, or full `.env` files.

## Health and uptime checks

| Check | Path | Expected | Notes |
| --- | --- | --- | --- |
| Liveness | `/api/healthz` | 200 `{"status":"ok"}` | Safe for uptime monitors; no auth |
| Readiness | `/api/readyz` | 200 when DB reachable, 503 otherwise | Do not use as liveness if DB maintenance should not restart app |
| Root status | `/` | 200 service identity JSON | Informational |

The in-repo uptime workflow probes production every 15 minutes after 3 consecutive failures within one run. For the pilot, also point an external monitor at `/api/readyz` from at least two regions (5-minute interval, alert after 2 failures) and route to a monitored channel/email; GitHub issues alone are not paged. Alert on `status >= 500` or timeout > 5s; do not alert on a single 401/403 spike from a user.

## Deployment checklist for observability

- Set `SENTRY_DSN` / `SENTRY_ENVIRONMENT` / `SENTRY_RELEASE` for the API project if backend error tracking is enabled; set the `VITE_SENTRY_*` equivalents for frontend.
- Optionally set repository variable `UPTIME_URL` to override the default production readiness URL; set `BACKUP_DATABASE_URL` for scheduled backups.
- Confirm the `uptime-check` workflow has run on `master` after deploy and that `/api/readyz` returns 200 from the production API.
- Backend Sentry reporting is enabled only if `SENTRY_DSN` is set in the API project env; add `SENTRY_ENVIRONMENT` and `SENTRY_RELEASE` for filtering.
- Verify alerts reach a monitored channel during the pilot; an alert nobody reads is not an alert.
- Review 429 and 503 rates after each deploy and after load tests.
