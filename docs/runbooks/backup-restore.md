# Backup and Restore Runbook

## Backup

- Workflow: `.github/workflows/backup-production.yml`.
- Secret: `BACKUP_DATABASE_URL` (connection string for the production Neon database using a dedicated read-only `gebya_backup` role; never commit or print it).
- Backup role requirements: `CONNECT` on the database, `USAGE` on `public`, and `SELECT` on all tables and sequences (including default privileges for future sequences). `pg_dump` reads sequence state, so a table-only read-only grant fails; the role must have no write grants.
- Schedule: daily at 02:17 UTC (`17 2 * * *`) plus manual `workflow_dispatch`.
- Format: plain SQL dump of the `public` schema (`gebya-backup.sql`), uploaded as a GitHub Actions artifact with 30-day retention. Provider-managed schemas and extensions are excluded because a stock Postgres container cannot recreate them; use Neon PITR/branch snapshots for those.
- This artifact is a pilot safety net, not a full disaster-recovery plan. For production, also enable Neon point-in-time recovery and store an encrypted copy outside GitHub artifacts.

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
