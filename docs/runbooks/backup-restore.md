# Backup and Restore Runbook

## Backup

- Workflow: `.github/workflows/backup-supabase.yml`.
- Secret: `SUPABASE_BACKUP_URL` (database connection string with permission to run `pg_dump`; never commit or print it).
- Schedule: daily at 02:17 UTC (`17 2 * * *`) plus manual `workflow_dispatch`.
- Format: plain SQL dump of the `public` schema (`gebya-backup.sql`), uploaded as a GitHub Actions artifact with 30-day retention. Supabase-managed schemas (`auth`, `storage`, `extensions`, etc.) are excluded because a stock Postgres container cannot recreate Supabase extensions; use provider PITR for those.
- This artifact is a pilot safety net, not a full disaster-recovery plan. For production, also enable provider point-in-time recovery and store an encrypted copy outside GitHub artifacts.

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

Automated verification: `.github/workflows/restore-drill.yml` (manual trigger with input `backup_run_id`) downloads the `gebya-backup` artifact from that backup run, recreates an empty `public` schema in a disposable PostgreSQL 17 service container, restores the dump with `ON_ERROR_STOP=1`, and checks that `businesses`, `users`, `transactions`, and `business_members` are queryable and non-empty. It writes the counts to the run summary and never touches production.

## Drill record

| Date | Performed by | Backup run | Restore duration | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | First documented drill is scheduled with the operations slice; requires `SUPABASE_BACKUP_URL` and at least one successful backup artifact. |

## If a restore is needed for real

1. Declare an incident (SEV1) and stop writes (`SYNC_MAINTENANCE=1`, announce to pilot shops).
2. Preserve the damaged database (snapshot/export) before restoring.
3. Restore into a new database/branch, verify data, then point the API at it.
4. Run smoke checks; only then remove maintenance mode.
5. Document what was recovered and what (if anything) was lost in the incident postmortem.
