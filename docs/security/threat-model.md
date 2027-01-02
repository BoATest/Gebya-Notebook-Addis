# Gebya Threat Model (pilot scope)

Last reviewed: 2027-01. Review at every launch slice that changes auth, invites, sync, sharing, or payments.

## What we protect

1. Shop ledgers, customer records, phone numbers, and credit balances per business.
2. Account access: phone OTP, optional passwords, httpOnly web session cookies, bearer tokens for non-browser clients, device tokens.
3. Invite codes and invite links that grant staff membership.
4. Bank-data sharing consent and exported reports.
5. Operational secrets: `JWT_SECRET`, `JOIN_CODE_SIGNING_KEY`, `CRON_SECRET`, `TELEGRAM_WEBHOOK_SECRET`, `BACKUP_DATABASE_URL`, payment provider secrets, VAPID keys.
6. Service availability during the pilot (login, sync, sale creation, reminders).

## Actors and trust boundaries

- Owner, manager, trusted staff, cashier, viewer: authenticated members of one or more shops.
- Unauthenticated phone user: can request OTP or use a shop join code.
- Bank/DFI reader: separate user table and consent record; not a shop member.
- Telegram user and platform: messages and webhook callbacks cross a public boundary.
- Vercel/Neon/Supabase infrastructure: hosts code, database, and backups.
- Local device: holds cached shop data and queued writes; may be lost, shared, or stolen.
- Cron caller: must authenticate to maintenance routes; `x-vercel-cron` alone is not trusted.

## Threat scenarios and mitigations

| # | Threat | Current mitigation | Residual risk / next step |
| --- | --- | --- | --- |
| T1 | Account takeover via shop join code: attacker joins with a victim's phone or requests owner role | Valid HMAC join code checked before user lookup/creation; existing phone returns 409 for unauthenticated joins; role derives from invite only; legacy owner invite clamps to `trusted_staff`; invite links require the signed-in phone to match the invite phone | Add rate limiting/alerts on failed join attempts and an explicit expiry test matrix |
| T2 | Stolen/revoked session keeps working after logout or staff removal | Central `requireActiveSession` gate checks `revoked_tokens` by `jti` for every protected route; DB failure fails closed (503); logout revokes the current token and clears cookies; deactivation revokes member devices. Browser sessions use only an httpOnly cookie (`__Host-gebya_token` in production, `gebya_token` in development; `Secure` in production, `SameSite=Lax`, `Path=/`), never a JWT in response bodies or web storage. Browser requests use the same-origin `/api` rewrite so the cookie is first-party; legacy `gebya_token` cookies are accepted during migration and cleared on rotate. Bearer auth remains only for non-browser clients/tests/cron. | One DB lookup per authenticated request; load test will establish whether caching is needed. Legacy cookie compatibility should be removed after one release window. |
| T3 | Staff removes a manager or owner, or manager escalates | Owner/manager hierarchy checks: managers can only deactivate/reactivate staff; server-side `requireRole("owner")` for privileged actions | Enumerate every owner-only route and add matrix cases as routes are added |
| T4 | Invite IDOR: a valid invite link accepted by a different signed-in phone | `POST /business/join/:token` now phone-binds authenticated callers; pending/accepted invite checks include expiry/revocation; mismatch returns 404 without membership insert | Ensure frontend copy tells users to sign in with the invited phone; add HTTP expiry-boundary tests |
| T5 | Cross-tenant write collision: same device/local ID or setting key across two shops | Push forces authenticated `businessId` and scopes select/update by `(device_id, local_id, business_id)`; settings/analytics conflict targets include `business_id`; migration 0009 widens unique keys | Migration 0009 must be applied before API deploy; maintenance window required |
| T6 | Cross-shop data access via `x-business-id` or path IDs | `requireDeviceContext` and `requireRole` reject malformed/foreign business IDs; `requireShopMatch` checks path params; pull queries scope by business | Add automated route inventory test that every shop-scoped route uses a guard |
| T7 | Staff reads or shares financial/customer data without consent | Bank-data share/list/revoke endpoints are owner-only; reports permission remains server-side; audit log records blocked permission attempts | Bank token audience separation is still a follow-up; review report exports for PII minimization |
| T8 | OTP brute force or SMS pumping | Per-phone request window and per-OTP attempt cap; 10-minute expiry; OTP hashed at rest; generic responses where applicable | Per-IP limits are generic; consider phone-prefix/provider spend monitoring during pilot |
| T9 | Forged webhook/cron requests | Telegram webhook requires `TELEGRAM_WEBHOOK_SECRET`; cron routes require `CRON_SECRET`/`REMINDER_CRON_SECRET` or authenticated admin and fail closed when unset | Rotate secrets if logs/env are ever exposed; uptime probe should not depend on secret-bearing routes |
| T10 | Secret leakage in repo, logs, or PRs | `.env` ignored; `.env.example` documented; request logs scrub URLs and avoid tokens; CI secret scanning/dependency review/static analysis are added in the production-readiness batch | Enable push protection and review scanner findings before pilot |
| T11 | Loss of production data | Scheduled production Neon `pg_dump` workflow and documented restore drill (see `docs/runbooks/backup-restore.md`) | Drill depends on `BACKUP_DATABASE_URL`; artifacts are not a substitute for encrypted offsite retention beyond 30 days |
| T12 | Abuse or outage under peak load | Rate limits, Express body limits, sync row caps with truncation reporting, load-test harness | Real baseline must run against a staging environment; fix the first measured bottleneck |

## Out of scope for this pass

- PCI DSS certification of payment providers; we rely on provider-hosted payment flows.
- Full SOC 2-style access review and employee device management.
- Strong customer device attestation; pilot relies on OTP/password, device revocation, and session revocation.

## Review triggers

Revisit this document before enabling bank analytics in production, adding a payment provider, changing JWT/OTP formats, adding a new tenant-scoped table, or onboarding a second shop per device.
