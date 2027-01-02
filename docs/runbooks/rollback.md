# Rollback Runbook

> Formerly `REVERT.md` at the repo root. This runbook covers code, API bundle,
> database migration, and feature-flag rollback.

Production runs as **two separate Vercel projects** (frontend `artifacts/gebya`, API `artifacts/api-server`). Pick the smallest layer that fixes the problem; when a change spans both, roll back both. Read the "Code + DB are one unit" warning before touching the database.

## 1. Frontend rollback (static PWA)

1. Vercel dashboard → frontend project → **Deployments**.
2. Find the last known-good production deployment → **⋯ → Promote to Production** (instant, no rebuild; previous URL starts serving it).
3. Or from the CLI: `vercel rollback <deployment-url> --scope <team>` / `vercel promote <deployment-url> --prod`.
4. If the bad change came from a git merge, also revert the commit on `master` (`git revert <sha>`) so the next automatic deploy does not ship it again.

Note: clients cache the PWA shell via the service worker; a promoted deployment serves new assets on next load, but a device that is offline keeps its old shell until it reconnects. Ask pilot users to reopen the app (or pull-to-refresh) to pick up the rollback.

## 2. API rollback

The API Vercel project serves `artifacts/api-server/api/[...route].ts`, which imports the **committed** bundle `artifacts/api-server/dist/index.mjs` (`vercel.json` has `buildCommand: pnpm run build`, but the committed bundle is the source of truth and CI gates it). Two options:

1. **Fastest:** Vercel → API project → Deployments → **Promote to Production** on the previous good deployment. This reverts the served function regardless of git history.
2. **Durable:** `git revert <sha>` (or `git checkout <prev-sha> -- artifacts/api-server/dist/index.mjs`), run `pnpm --filter @workspace/api-server run build`, commit the rebuilt bundle, push. Verify the dist-stale gate locally before pushing:
   ```bash
   (cd artifacts/api-server && node ../gebya/scripts/check-dist-stale.mjs)
   ```

If the failure is a bad environment variable rather than code: fix the variable in Vercel → **Redeploy** (env changes only take effect on a new deployment).

## 3. Database migration rollback (0007 money numeric / 0008 perf indexes)

Source: [`docs/migrations/numeric-money.md`](../migrations/numeric-money.md) §4. Summary:

1. **Before any migration:** `pg_dump "$DATABASE_URL" > pre_money_migration_$(date +%F).sql` **and** create a Neon branch/snapshot from Production. Record the restore point / LSN.
2. The migration SQL is transaction-wrapped (`BEGIN/COMMIT`). A failure mid-flight rolls back automatically; there is no partial state.
3. **Problem found after commit:**
   - Preferred: restore the **Neon branch** (instant) — point a staging connection at the pre-migration branch, verify, then swap `DATABASE_URL` or use Neon restore-to-branch.
   - Fallback: replay the dump into a fresh database and swap `DATABASE_URL` (one env change + redeploy; RPO = dump time).
4. **Code and DB rollback are ONE UNIT.** Pre-migration code is **not** safe against a numeric database: unguarded arithmetic turns numeric-as-string into concatenation (e.g. customer balance) and breaks sync `_deepEqual` type checks. Never run old server code against a migrated DB except transiently during a coordinated rollback window (restore Neon branch AND `git revert` the migration commit together).
5. Maintenance window: set `SYNC_MAINTENANCE=1` on the API project so `/api/sync/push` returns `503` with `retry_after` while you migrate or roll back; unset it after verification.

## 4. Feature-flag / env kill switches (fastest mitigation)

No deploy needed after the env change is saved and the project is redeployed/restarted:

| Flag (API project) | Effect when flipped |
| --- | --- |
| `SYNC_MAINTENANCE=1` | `/api/sync/push` returns `503` + `retry_after`. Clients keep data locally in the outbox and retry later. Use during DB migrations/incidents. |
| `PREMIUM_REMINDERS_ENABLED` | When `true`, cron reminders only run for paid plans. Unset reverts to the free-evaluation behaviour. |
| `LONG_TOKEN_ENABLED` | `true` enables long-lived owner/staff tokens; unset returns to 30d tokens. Also drives the silent-refresh window. |
| `SMS_ENABLED` | `false`/unset stops SMS OTP delivery. |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_BOT_USERNAME` | Removing either makes `isTelegramBotConfigured()` false: bot-sent Telegram messages and Telegram OTP delivery stop; SMS, password and Google sign-in remain available. |
| `CRON_SECRET` | Rotating it invalidates old cron callers; all Vercel Cron routes reject requests without it. Update the Vercel env at the same time (Vercel sends its own `CRON_SECRET` value automatically). |

Frontend build-time flag `VITE_CLOUD_PROOF_UPLOAD_ENABLED` requires a redeploy to change.

Emergency shutdown of a single feature that has no flag: revert that commit's deployment in the relevant Vercel project (sections 1–2).

## 5. Client-side data recovery

- **Restore from a backup file:** Settings → Backup & Sync → Restore from backup file (JSON export produced by the app). Restore replaces local tables and now also clears `sync_outbox`, so stale queued edits cannot overwrite the restored data; the page reloads afterwards. Restore is local: the next sync will reconcile with the server.
- **Start over on this phone:** Settings → Danger Zone → Start over on this phone. This clears local tables and the outbox. It does not delete server-side data; a signed-in device will pull the server copy again on next sync.
- **Corrupt IndexedDB / bad local sync state:** export a JSON backup first if the app opens, then clear site data for the origin and sign in again to re-pull from the server. Last resort for a single device.
- Server-side backup snapshots (`/api/backup/create|list|download|delete`) are per user, not per business, and are optional. Do not rely on them as the primary restore path.

## 6. Post-rollback verification checklist

1. `GET https://<api-project>.vercel.app/api/healthz` returns `{"status":"ok"}`.
2. Frontend loads, existing session works, and a test sale saves locally (toast on failure instead of silent loss).
3. If sync is involved: sign in on a test device, confirm pending count drains and a second device sees the row.
4. If money migration was rolled back: `SYNC_MAINTENANCE` unset only after Neon branch swap verified; check a few customer balances against pre-migration numbers.
5. Cron: `POST /api/telegram/reminders/run` with the current `CRON_SECRET` returns 200 (or the expected no-work response), not 401/500.
6. Record what was rolled back (commit SHA, deployment URL, Neon branch, time) in the incident/PR notes.
