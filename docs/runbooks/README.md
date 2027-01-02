# Operations Runbooks

Short, actionable guides for the pilot. Keep them current when routes, env vars, workflows, or alerting change.

| Runbook | Use when |
| --- | --- |
| [`incident-response.md`](./incident-response.md) | Production is down, degraded, leaking data, or a security issue is suspected |
| [`rollback.md`](./rollback.md) | A frontend deploy, API bundle, database migration, or feature flag needs to be rolled back |
| [`observability.md`](./observability.md) | You need to find what happened using logs, request IDs, health checks, or alerts |
| [`sync-slo.md`](./sync-slo.md) | You need to understand sync retry behaviour, SLO targets, or where sync telemetry lives |
| [`backup-restore.md`](./backup-restore.md) | Scheduled backup failed or you need to restore/verify data |
| [`load-testing.md`](./load-testing.md) | Running or reviewing a load test and its first bottleneck |
| [`frontend-assets.md`](./frontend-assets.md) | Changing self-hosted fonts, CSP font/style rules, Vite chunks, or merchant PWA precache rules |

Related: [`rollback.md`](./rollback.md) for code/bundle/migration rollback, [`plans/pilot-kit.md`](../../plans/pilot-kit.md) for pilot operations, [`docs/security/threat-model.md`](../security/threat-model.md) for security context, and [`docs/security/known-exposed-credentials.md`](../security/known-exposed-credentials.md) for the historical credential rotation checklist.
