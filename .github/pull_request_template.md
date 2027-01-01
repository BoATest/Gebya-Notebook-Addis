## What changed

<!-- One paragraph: problem, change, user impact. -->

## Production-readiness checklist

Complete or mark N/A with a reason for each area from [`plans/production-readiness-template.md`](../plans/production-readiness-template.md):

- [ ] Permissions: role and shop checks are server-side; `business_id` is never trusted from the request body; cross-shop/cross-role tests updated.
- [ ] Data: migration included and backward-compatible, or N/A; tenant-scoped uniqueness reviewed; no secrets or `.env` committed.
- [ ] Failure states: offline, 401 revoked, 403 denied, 409 conflict, 429, and 5xx behavior defined; retries are idempotent.
- [ ] Observability: structured log + `request_id` present for new failure paths; alert/runbook noted if operationally relevant.
- [ ] Rollback: code and bundle rollback path clear; DB migration order and `SYNC_MAINTENANCE=1` window documented when relevant.
- [ ] Tests: added/updated unit tests; required gates run locally (see below).

## Verification

<!-- Paste commands run and results. Tick what applies. -->

- [ ] `pnpm --filter @workspace/api-server run typecheck`
- [ ] `pnpm --filter @workspace/api-server run test`
- [ ] `pnpm --filter @workspace/api-server run build` (and commit `dist/index.mjs` if API source changed)
- [ ] `pnpm --filter @workspace/gebya run typecheck`
- [ ] `pnpm --filter @workspace/gebya run lint:i18n`
- [ ] `cd artifacts/gebya && pnpm exec vitest run`
- [ ] `pnpm --filter @workspace/gebya run build`
- [ ] `pnpm --filter @workspace/gebya run test:design-smoke` (required for onboarding, owner home, Settings, Team, Reports)

## Rollout and rollback

<!-- Deploy order, migration steps, flags, and what to do if it fails. -->

## Screenshots / recordings (UI changes)

<!-- Before/after or N/A. -->

