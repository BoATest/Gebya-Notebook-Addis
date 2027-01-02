# Gebya (ገበያ) — Notebook

Offline-first bookkeeping PWA for Ethiopian small shops: record sales and expenses in seconds, track customer credit (ብድር) and supplier balances, manage staff with role-based permissions, and optionally sync to the cloud for backup, multi-device use and Telegram reminders. A separate bank/DFI dashboard (`bank.html`) reads consented shop reports for lending decisions.

> **Start here.** The 40+ other `*.md` files in the repo root are historical session notes and audit snapshots. This README, [`REVERT.md`](./REVERT.md) and the files in [`plans/`](./plans/README.md) are the current, maintained docs.

## Repository layout

```text
artifacts/
  gebya/        React 19 + Vite 7 PWA (the product). IndexedDB via Dexie, offline outbox sync.
  api-server/   Express 5 + Drizzle API (auth, sync, backup, business/staff, reminders, admin, analytics).
                Bundled to a single file dist/index.mjs — Vercel imports the COMMITTED bundle.
  mockup-sandbox/  Design preview server (not shipped).
lib/
  db/           Drizzle ORM schema + SQL migrations (Postgres / Neon) — shared by api-server.
  api-spec/, api-zod/, api-client-react/  generated API types/hooks.
scripts/        Repo maintenance scripts.
plans/          Launch-readiness plan, pilot kit, open product decisions.
docs/           Design specs, translation inventory, admin toolkit.
```

## Architecture at a glance

- **Client first, offline by default.** All shop data lives in IndexedDB (`artifacts/gebya/src/db.js`, currently schema v28). The app is usable with no network; writes are queued in `sync_outbox` and pushed by `artifacts/gebya/src/utils/syncEngine.js` when online.
- **Cloud sync & auth.** `api-server` authenticates with phone OTP (Telegram or SMS delivery), optional Google sign-in and optional password. Browser sessions use an httpOnly cookie (`__Host-gebya_token` in production, `gebya_token` in development; `Secure` in production, `SameSite=Lax`, `Path=/`); JWTs (`JWT_SECRET`) are never returned in auth response bodies or stored by the web client. Browser requests go to the same-origin `/api` path, which the frontend Vercel project rewrites to the API project so the session cookie remains first-party. Non-browser clients and cron jobs may still send `Authorization: Bearer`. `/api/sync/push` and `/api/sync/pull` move rows per business; `/api/sync/pull` enforces the member's permissions (for example `can_view_reports = false` members never receive report rows).
- **Roles and permissions.** Members belong to a business with a role (`owner`, `manager`, `trusted_staff`, `cashier`, `viewer`) and per-member overrides for five keys: `can_manage_team`, `can_delete_records`, `can_edit_settings`, `can_add_records`, `can_view_reports` (`lib/db/src/schema/permission-defaults.ts`). Role hierarchy is enforced on the server: managers can tune staff permissions but cannot edit owners or other managers, and only owners add managers. The device UI hides the Report tab and stops rendering it when `can_view_reports` is off.
- **Money.** Server-side amounts are stored as `numeric(12,2)` (Postgres returns strings; API/client code parses before arithmetic). See `MIGRATION_PLAN_NUMERIC_MONEY.md`.
- **Reminders & notifications.** Vercel Cron hits `/api/telegram/reminders/run` (daily), `/api/admin/warmup` and `/api/notifications/cleanup`; all cron routes require `CRON_SECRET` as a Bearer token. Web push uses VAPID keys; optional email via SendGrid; optional SMS.
- **Bank / DFI surface.** `bank.html` → `src/bank-main.tsx` renders the bank dashboard; shop reports are built in `src/api/analytics.js` and stored/matched in `/api/bank/*`.
- **Platform admin.** `/api/admin/*` is protected by `PLATFORM_ADMIN_PHONES` / `PLATFORM_ADMIN_EMAILS` allowlists plus DB membership.
- **Deployment = two Vercel projects.** Frontend from `artifacts/gebya` (static build + PWA service worker). API from `artifacts/api-server` (`api/[...route].ts` imports the committed `dist/index.mjs`; `api/healthz.ts` is a tiny health probe). Both need the environment variables below.

## Quick start

Requirements: **Node 22** and **pnpm 11** (CI uses pnpm 11, Node 22).

```bash
pnpm install --frozen-lockfile
cp artifacts/api-server/.env.example artifacts/api-server/.env   # fill values
cp artifacts/gebya/.env.example artifacts/gebya/.env             # fill values (optional for local UI-only work)

# API (builds the Express app only; bind a port locally with dev:listen, default http://localhost:4000, PORT overrides)
pnpm --filter @workspace/api-server run dev:listen

# Frontend (http://localhost:5173, proxies/points at the API via VITE_* vars)
pnpm --filter @workspace/gebya run dev
```

The frontend runs fully offline without the API; sign-in, cloud sync and reminders need the API and a Postgres database.

## Environment variables

Single source of truth. Copy the examples into `.env` files (never commit `.env`).

### `artifacts/api-server` (Vercel project: API)

| Variable | Required | What it does / failure mode if missing |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string (Neon in production). DB routes fail at runtime without it. Apply migrations in `lib/db/migrations` — see `MIGRATION_PLAN_NUMERIC_MONEY.md`. |
| `JWT_SECRET` | Yes | Signs auth tokens. Server throws at boot if unset (also in `business-legacy.ts`). |
| `JOIN_CODE_SIGNING_KEY` | Yes | HMAC key for shop join codes. Server throws at boot if unset; a random fallback would break verification across serverless instances. |
| `CORS_ORIGIN` | Production yes | Comma-separated allowed origins (e.g. `https://<frontend>.vercel.app`). In production, if no origin matches, cross-origin requests are rejected. `VERCEL_URL` and `FRONTEND_URL` are also allowed automatically. |
| `FRONTEND_URL` | Recommended | Additional allowed origin / link base. |
| `APP_BASE_URL` | Recommended | Public base URL used in invite links and outbound messages (default `https://gebya.app`). |
| `CRON_SECRET` | Production yes | Vercel Cron sends `Authorization: Bearer $CRON_SECRET` to `/api/telegram/reminders/run`, `/api/notifications/cleanup`, `/api/admin/warmup`. Unset ⇒ cron calls are rejected (500/401). |
| `REMINDER_CRON_SECRET` | Optional | Alternative shared secret for external reminder triggers via `x-reminder-cron-secret`. |
| `REMINDER_PAY_LINK_ENABLED` | Optional flag | `true` appends a signed `/pay?t=…` link to Telegram reminders (SMS unchanged). Off restores the old reminder copy. |
| `REMINDER_PAY_LINK_SECRET` | Optional | HMAC secret for reminder pay-link tokens. Falls back to `JWT_SECRET`; if neither exists no link is generated. |
| `SYNC_MAINTENANCE` | Optional flag | Set to `1` to make `/api/sync/push` return `503` with `retry_after` (migration-window gate). |
| `API_RATE_LIMIT_MAX`, `SYNC_RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX` | Optional | Per-IP request caps per window (defaults: 1200/15min globally, 600/5min for sync, 60/15min for login/OTP). `/api/healthz` and `/api/readyz` are exempt from the global cap. |
| `SENTRY_DSN`, `SENTRY_ENVIRONMENT`, `SENTRY_RELEASE` | Optional | Backend error tracking. When `SENTRY_DSN` is set, unhandled 500s are sent to Sentry as envelopes tagged with `request_id`; transport failures are swallowed. |
| `LONG_TOKEN_ENABLED` | Optional flag | `true` enables long-lived tokens governed by `JWT_TTL_OWNER_DAYS` (default 365) and `JWT_TTL_STAFF_DAYS` (default 30); otherwise tokens are 30d. `JWT_REFRESH_WINDOW_DAYS` controls silent refresh. |
| `PREMIUM_REMINDERS_ENABLED` | Optional flag | `true` restricts cron reminders to paid plans. |
| `GOOGLE_CLIENT_ID` | Optional | Enables Google sign-in verification (route returns 503 when unset). |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Optional | Web push delivery (subject defaults to `mailto:admin@gebya.app`). |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_SESSION_STORE`, `TELEGRAM_RATE_LIMIT_PER_SEC`, `ALLOW_EPHEMERAL_TELEGRAM_LINKING` | Optional (Telegram features) | Bot token and public username (both needed to send bot messages), webhook verification, reminder session store and rate limits. |
| `SMS_ENABLED`, `SMS_API_URL`, `SMS_API_KEY`, `SMS_RATE_LIMIT`, `SMS_MONTHLY_LIMIT` | Optional | SMS OTP delivery and caps. |
| `SENDGRID_API_KEY`, `SENDGRID_FROM` | Optional | Email delivery. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` **or** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Recommended | Shared rate-limit / Telegram state store (Vercel KV or Upstash). |
| `PLATFORM_ADMIN_PHONES`, `PLATFORM_ADMIN_EMAILS` | Recommended | Platform-admin allowlists (comma-separated). |
| `ADMIN_WARMUP_SECRET`, `ADMIN_CACHE_TTL_MS` | Optional | Admin cache warmup cron secret and TTL. |
| `GEBYA_PUBLIC_API_BASE_URL` | Optional | Public API URL used when generating links. |
| `REPLIT_DEV_DOMAIN`, `VERCEL_URL`, `NODE_ENV` | Platform | Set by the host; `VERCEL_URL` is added to allowed CORS origins automatically. |
| `TEST_MODE`, `TEST_OWNER_TOKEN`, `TEST_STAFF_TOKEN`, `TEST_VIEWER_TOKEN`, `TEST_CASHIER_TOKEN`, `TEST_NEW_USER_TOKEN`, `API_TEST_URL` | Tests only | Never set in production. |

### `artifacts/gebya` (Vercel project: frontend, Vite build-time)

| Variable | Required | What it does |
| --- | --- | --- |
| `VITE_SYNC_API_URL` | Optional | Base URL for auth, join and sync calls (default `/api`). Leave empty or `/api` in production so requests stay same-origin through the Vercel `/api/*` rewrite and the httpOnly session cookie is sent. Set an absolute URL only for local development (for example `http://localhost:4000/api`). |
| `VITE_API_BASE` | Optional | Base URL for analytics, notifications, backup and admin calls (default `/api`). Leave empty or `/api` in production for the same-origin cookie session; absolute values are for local development only. |
| `VITE_API_BASE_URL` | Optional | Legacy API origin used by `telegramBotClient.js` only when an absolute local API base is configured. Not needed in production where `/api/*` is proxied same-origin. |
| `VITE_TELEGRAM_BOT_USERNAME` | Recommended | Bot username for Telegram deep links. |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Google sign-in button. |
| `VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT`, `VITE_SENTRY_RELEASE` | Optional | Error reporting (Sentry). |
| `VITE_CLOUD_PROOF_UPLOAD_ENABLED` | Optional flag | Enables cloud proof upload surface. |

`VITE_*` values are baked in at build time — redeploy the frontend after changing them.

## Verification (what CI runs)

```bash
# whole monorepo
pnpm run typecheck

# API
pnpm --filter @workspace/api-server run test
pnpm --filter @workspace/api-server run build
(cd artifacts/api-server && node ../gebya/scripts/check-dist-stale.mjs)   # committed bundle must match a fresh build

# Frontend
pnpm --filter @workspace/gebya run typecheck
pnpm --filter @workspace/gebya run lint:i18n          # no non-ASCII/non-Ethiopic characters in copy
(cd artifacts/gebya && pnpm exec vitest run)
pnpm --filter @workspace/gebya run check:orphans      # with ALLOWED_ORPHANS from .github/workflows/ci.yml
pnpm --filter @workspace/gebya run build
```

Before opening a PR that touches onboarding, owner home, Settings, Team or Reports, also run `pnpm --filter @workspace/gebya run test:design-smoke` (Playwright; requires a browser install). CI runs Playwright on `tests/settings-tabs.spec.ts` and `tests/design-regression-smoke.spec.ts`.

### Bundled API rule

`artifacts/api-server/dist/index.mjs` is committed and is what the Vercel function imports (`api/[...route].ts`). **Any change under `artifacts/api-server/src` must be followed by `pnpm --filter @workspace/api-server run build` and committing the new bundle**, otherwise the dist-stale gate fails and production would keep serving old server code.

## Deployment & rollback

Production is two Vercel projects (frontend + API). Rollback steps for code, the API bundle, database migrations and feature flags are in [`REVERT.md`](./REVERT.md).

## Known issues / limitations

- **Monetization is not wired.** The "Upgrade" action only sets `plan_tier` locally and shows "No payment is taken" (`src/components/settings/PlanPanel.jsx`). Choose a paid path before charging — see `plans/monetization-decision.md`.
- **Amharic copy needs native review.** Two screens had garbled machine-translated Amharic and were rewritten (sign-in prompt, password settings); other inline Amharic strings (`lang === 'am' ? … : …`) have not been reviewed line by line. See `docs/AMHARIC_TRANSLATION_INVENTORY.md` and `plans/p9-i18n-consolidation.md`.
- **i18n is fragmented** across ~1000 inline ternaries; there is no single dictionary for most screens.
- **Backup snapshots (`/api/backup/*`) are per user, not per business**, and are limited to 10 snapshots of up to 10 MB each. They are optional-path and not part of the sync flow.
- **Device approval/revocation endpoints are legacy** (`/api/devices/:device_id/*`); unassigned devices (`shop_id` NULL) can only be acted on by the user who registered them.
- **Database migrations `0007_money_numeric` / `0008_perf_indexes`** must be applied with the procedure in `MIGRATION_PLAN_NUMERIC_MONEY.md`; do not run pre-numeric code against a numeric database. Migration `lib/db/drizzle/0009_tenant_scoped_unique_keys.sql` widens sync uniqueness to include `business_id` and must be applied in a `SYNC_MAINTENANCE=1` window before deploying API code that targets the new conflict keys (see ADR 0002).
- **First-run surface is large** (~97 components on the Today tab bundle). See `plans/launch-readiness-batch.md` for the proposed narrowing.

## Documentation index

| Document | Status | Purpose |
| --- | --- | --- |
| `README.md` (this file) | Current | Product overview, architecture, env vars, verification. |
| [`REVERT.md`](./REVERT.md) | Current | Rollback runbook: frontend, API, bundle, DB migrations, flags. |
| [`plans/README.md`](./plans/README.md) | Current | Launch-readiness plan index and status. |
| [`plans/launch-readiness-batch.md`](./plans/launch-readiness-batch.md) | Current | What shipped in the launch-readiness batch and what remains. |
| [`plans/monetization-decision.md`](./plans/monetization-decision.md) | Open decision | Who pays and how. |
| [`plans/d2-reminder-paylink-spike.md`](./plans/d2-reminder-paylink-spike.md) | Spike | Putting a pay/statement link in Telegram reminders. |
| [`plans/p9-i18n-consolidation.md`](./plans/p9-i18n-consolidation.md) | Plan | Consolidating inline Amharic/English ternaries. |
| [`plans/pilot-kit.md`](./plans/pilot-kit.md) | Current | First-cohort pilot runbook and activation metrics. |
| [`AGENTS.md`](./AGENTS.md) | Current | Working conventions and commands for coding agents. |
| `MIGRATION_PLAN_NUMERIC_MONEY.md` | Reference | Money column migration + rollback (§4). |
| [`docs/security/permission-matrix.md`](./docs/security/permission-matrix.md) | Current | Executable server permission/tenant rules and test mapping. |
| [`docs/security/threat-model.md`](./docs/security/threat-model.md) | Current | Threat model for auth, invites, sync, sharing, and operations. |
| [`docs/security/known-exposed-credentials.md`](./docs/security/known-exposed-credentials.md) | Action required | Historical public git objects exposed two env values; rotation checklist. |
| [`docs/runbooks/`](./docs/runbooks/) | Current | Incident response, observability, backup/restore, load-testing runbooks. |
| [`docs/adr/`](./docs/adr/) | Current | Architecture decision records (session revocation, tenant-scoped sync keys, conflict model). |
| [`plans/production-readiness-template.md`](./plans/production-readiness-template.md) | Current | Production-readiness checklist for features and PRs. |
| [`plans/load-test-baseline.md`](./plans/load-test-baseline.md) | Current (staging run pending) | First bottleneck, local limiter verification, harness baseline, and staging load-test plan. |
| `docs/` | Reference | Design specs, R2 permission matrix, translation inventory, admin toolkit. |
| `.github/workflows/ci.yml` | Reference | The exact CI gates. |
| Everything else in the repo root (`AUDIT_*`, `*_SUMMARY.md`, `CREATE_PR_NOW.md`, `replit.md`, …) | Superseded | Historical snapshots from earlier sessions; do not trust for current behavior. |
