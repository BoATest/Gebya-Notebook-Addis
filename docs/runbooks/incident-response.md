# Incident Response Runbook

Keep this simple: stabilize first, communicate, then fix and learn. One person can be incident lead even in a small pilot team.

## Severity

| Severity | Examples | Response target |
| --- | --- | --- |
| SEV1 | Data loss/corruption, cross-shop data exposure, payments or login broken for all users, API down | Acknowledge immediately; update every 30 minutes |
| SEV2 | One shop blocked, sync failing for many users, high error/latency, reminders or webhooks broken | Acknowledge within 30 minutes; update hourly |
| SEV3 | Single-user workaround available, cosmetic/UI bug, non-urgent scanner finding | Next business day |

## First 10 minutes

1. **Declare and assign.** State severity, incident lead, and start time in the team channel. Do not debug alone silently.
2. **Capture evidence before changing anything.** Copy the failing `request_id` from the response or `X-Request-Id`, timestamp with timezone, URL, user/shop context (never passwords, OTPs, or tokens), and recent deploy/commit SHA. Export or note relevant log lines; logs rotate.
3. **Check health.** `GET https://<api-host>/api/healthz` for liveness. If a readiness probe exists, check it too. Check Vercel deployment status, Neon/Supabase status, and recent CI/deploy activity.
4. **Contain.**
   - Bad deploy: roll back the frontend and/or API bundle per the [rollback runbook](./rollback.md).
   - Suspected data corruption from sync: set `SYNC_MAINTENANCE=1` on the API project so `/api/sync/push` returns 503 with `retry_after`; tell users to keep devices online but stop retrying manually.
   - Leaked secret: rotate the secret in the provider, then redeploy. Never paste the secret in chat or the incident doc.
   - Cross-tenant exposure or account takeover: use admin tooling only to revoke sessions/devices, preserve evidence, and notify the owner; involve the data owner before further data access.
5. **Decide rollback vs forward fix.** Prefer rollback for a recent regression with no migration. For DB changes, follow the migration order in the PR/ADR; never roll back the database ahead of code unless the migration plan says so.

## Common incidents

| Symptom | Likely cause | First checks / action |
| --- | --- | --- |
| All requests 401 `SESSION_REVOKED` for one user | User logged out elsewhere or staff deactivated; session cookie is revoked or expired | Ask user to sign in again so the browser receives a fresh httpOnly cookie. If widespread, check for accidental bulk revocation or `JWT_SECRET` change. |
| All protected requests 503 `SESSION_CHECK_UNAVAILABLE` | Revocation query failing (DB down/misconfigured) | Check `/api/healthz`, DB status, `DATABASE_URL`, recent migration. Gate fails closed by design. |
| Sync push 503 with `retry_after` | `SYNC_MAINTENANCE=1` set | Confirm planned maintenance window; unset when migration complete. |
| Sync push 500 / unique violation after deploy | Migration 0009 not applied before API deploy | Set maintenance mode, apply migration 0009, smoke test, remove maintenance mode. |
| Login OTP not received | Telegram delivery, provider outage, phone format, rate limit | Check `/api/healthz`, provider status, recent auth logs by request ID (no OTPs). Confirm user's phone is normalized. |
| High latency or timeouts | Traffic spike, slow DB query, cold start | Check logs for `durationMs`, status 5xx/429, recent deploy, DB metrics. Shed load / roll back if tied to deploy. |
| Webhook/cron failures | Secret mismatch or unset secret | Verify env var names exist (do not print values), rotate if needed, replay from provider/cron. |

## Communication template

```
[SEVx] Gebya <area> incident — <status>
Impact: <who/what is affected, since when>
Current action: <rollback/containment/fix in progress>
Workaround: <if any>
Next update: <time>
```

Do not include secrets, OTPs, tokens, full phone numbers, or customer financial details in broad channels.

## After stabilization

1. Confirm recovery with a real login, a read, a sale/sync smoke test, and a payment/reminder check if relevant.
2. Re-enable anything disabled only after the fix is verified.
3. Record a short postmortem within 48 hours: timeline, impact, root cause, detection gap, what went well, action items with owners/dates. For SEV1/SEV2, add tests or a guard for the failure.
4. Update threat model/runbooks/templates if the incident exposed a missing control.
