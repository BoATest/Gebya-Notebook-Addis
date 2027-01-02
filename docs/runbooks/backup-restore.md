# Backup and Restore Runbook

## Backup

- Workflow: `.github/workflows/backup-production.yml`.
- Secret: `BACKUP_DATABASE_URL` (connection string for the production Neon database using a dedicated read-only `gebya_backup` role; never commit or print it).
- Backup role requirements: `CONNECT` on the database, `USAGE` on `public`, and `SELECT` on all tables and sequences (including default privileges for future sequences). `pg_dump` reads sequence state, so a table-only read-only grant fails; the role must have no write grants.
- Schedule: daily at 02:17 UTC (`17 2 * * *`) plus manual `workflow_dispatch`.
- Format: plain SQL dump of the `public` schema (`gebya-backup.sql`), uploaded as a GitHub Actions artifact with 30-day retention. Provider-managed schemas and extensions are excluded because a stock Postgres container cannot recreate them; use Neon PITR/branch snapshots for those.
- This artifact is a pilot safety net, not a full disaster-recovery plan. For production, also enable Neon point-in-time recovery and store an encrypted copy outside GitHub artifacts.

## Local app backup JSON restore

The Settings → Backup & restore flow can import a local JSON backup into IndexedDB on a phone. Restore is validated completely before any local table is changed.

### Accepted file shape

- Top-level JSON object with `gebya_backup_version: 1`.
- `tables` object containing arrays for a subset of the supported tables; the `transactions` array is required. Supported tables: `transactions`, `customers`, `customer_transactions`, `catalog_entries`, `suppliers`, `supplier_transactions`, `staff_members`, `settings`, `analytics`, `suggestion_log`, `cross_shop_unmatched`, `credit_records`, `credit_payment_logs`, `daily_closings`.
- Unknown top-level tables, non-array table values, a missing/wrong version, malformed rows, or duplicate primary keys cause the whole restore to be rejected with a user-facing error (`describeRestoreError`, English/Amharic). No table is cleared or partially written in that case.
- Every row is validated with the zod schemas in `artifacts/gebya/src/components/settings/backup/backupValidation.js` before mutation.

### Shop, tenant and device safety

- A backup that declares an envelope identifier (`business_id`/`businessId`/`tenant_id`/`tenantId` or `shop_id`/`shopId`) or a `gebya_business_id` setting that conflicts with the current phone's business/shop blocks restore (`cross_shop`). Conflicting identifiers inside one backup are rejected (`conflicting_identity`). A fresh phone with no local shop identity may restore, but the backup's tenant fields are still discarded.
- Settings are an allowlist: shop profile/payment/recovery/closing settings are restored; device IDs, session/auth keys, sync cursors, caches, drafts, privacy flags and unknown keys from the backup are dropped (`droppedSettings`) and never overwrite the current phone. Local-only settings absent from the backup are preserved. The legacy bearer token is not preserved.
- Entity rows keep `device_id` + `remote_local_id` only as a paired origin from a pulled row; otherwise those fields are stripped so a file cannot impersonate another device. `cross_shop_unmatched.shop_id` is stripped.
- Restored `settings` and `analytics` rows get fresh `updated_at` timestamps so key-value sync treats them as changed.

### Sync behaviour after restore

- The restore transaction clears the 14 restore tables and the existing `sync_outbox` (stale queued edits must not overwrite restored data).
- If the phone has an active session (`isSessionActive()`), every restored row in the server-mirrored entity tables (`transactions`, `customers`, `customer_transactions`, `catalog_entries`, `suppliers`, `supplier_transactions`, `staff_members`) is queued in `sync_outbox` in the same transaction. The confirmation dialog tells the user the rows will be queued for sync; after reload the next sync cycle pushes them (subject to the server's per-table row cap, with leftover entries staying queued).
- If the user is signed out, nothing is queued. The confirmation dialog explicitly labels the restore as local-only: data stays on this phone and will not sync to the cloud. The success toast repeats that it is local-only.
- Mobile data is not deleted from the cloud by this flow; a signed-out restore never triggers a push.

### Tests

Run `pnpm --filter @workspace/gebya exec vitest run tests/backup-restore.test.mjs`. Coverage includes valid backup restore, settings filtering/preservation, malformed rows, wrong/missing version, cross-shop and conflicting identifiers, duplicate IDs, sanitized provenance, local-only (signed-out) restore, outbox queueing (signed-in), and post-restore push/drain with mocked sync responses.

## Restore drill procedure

Run this at least once before pilot onboarding and after any schema migration that changes restore assumptions.

1. Create an ephemeral/local Postgres database (never restore over production).
2. Download the latest successful backup artifact from the workflow run.
3. Restore with `psql "$RESTORE_DATABASE_URL" -v ON_ERROR_STOP=1 -f gebya-backup.sql`.
4. Sanity-check:
   - `SELECT count(*) FROM businesses;`
   - `SELECT count(*) FROM users;`
   - `SELECT count(*) FROM transactions;`
   - verify recent rows exist for the newest shop and that `business_members` joins work.
5. Boot the API against the restored database and run login (or a read-only health/query check), sync pull, and a report query.
6. Record the result below: date, workflow run URL, backup size, restore duration, sanity counts, who performed it, issues.
7. Delete the ephemeral database and local dump.

Automated verification: `.github/workflows/restore-drill.yml` (manual trigger with input `backup_run_id`) downloads the `gebya-backup` artifact from that backup run, drops the initdb `public` schema in a disposable PostgreSQL 17 service container, restores the dump with `ON_ERROR_STOP=1` (the dump recreates `public`), and checks that `businesses`, `users`, and `business_members` are queryable and non-empty while `transactions` is queryable. It writes the counts to the run summary and never touches production.

## Drill record

| Date | Performed by | Backup run | Restore duration | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| 2027-01-02 | Perplexity (automated drill) | [53262802924](https://github.com/BoATest/Gebya-Notebook-Addis/actions/runs/53262802924) | 33s workflow (restore step 1s) | Pass | Secondary Supabase database (not production): restore run [53263039616](https://github.com/BoATest/Gebya-Notebook-Addis/actions/runs/53263039616); artifact 22,442 bytes; restored counts: businesses 7, users 11, business_members 8, transactions 0. |
| 2027-01-02 | Perplexity (automated drill) | [53263753125](https://github.com/BoATest/Gebya-Notebook-Addis/actions/runs/53263753125) | 43s workflow (restore step under 1s) | Pass | Production Neon database: restore run [53263825913](https://github.com/BoATest/Gebya-Notebook-Addis/actions/runs/53263825913); artifact 37,304 bytes; restored counts: businesses 207, users 200, business_members 210, transactions 0. Initial backup run 53263621008 failed on sequence SELECT; granted sequence SELECT to `gebya_backup` and reran. |

## If a restore is needed for real

1. Declare an incident (SEV1) and stop writes (`SYNC_MAINTENANCE=1`, announce to pilot shops).
2. Preserve the damaged database (snapshot/export) before restoring.
3. Restore into a new database/branch, verify data, then point the API at it.
4. Run smoke checks; only then remove maintenance mode.
5. Document what was recovered and what (if anything) was lost in the incident postmortem.
