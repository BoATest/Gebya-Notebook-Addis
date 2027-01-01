# Production-Readiness Template

Use this lightweight template for any feature, migration, integration, or launch slice that changes production behavior. Copy the six headings into the PR description or a short plan; "N/A" is acceptable only with a one-line reason.

## 1. Permissions

- Who can call the new or changed route/UI, by role (owner, manager, trusted staff, cashier, viewer) and by shop?
- Is the business ID taken from the authenticated session/context, never trusted from the request body?
- What happens when a user belongs to two shops, sends a stale token, or is removed/deactivated mid-session?
- Which permission-matrix tests cover this (see `docs/security/permission-matrix.md`)?

## 2. Data

- What tables/columns change? Is a migration needed, and is it backward-compatible for the deploy window?
- Are uniqueness and lookups scoped by `business_id` where a device or phone can span shops?
- What personal or financial data is read, logged, exported, or shared? Is the collection/consent rule respected?
- What is the retention and deletion behavior?

## 3. Failure States

- What does the client show for offline, timeout, 4xx validation, 401 session revoked, 403 role denied, 409 duplicate/conflict, 429 rate limit, and 5xx?
- Can a retry duplicate a payment, sale, invite, or notification? What is the idempotency key?
- Does the server fail closed when a security dependency (DB, secret, signing key) is missing?
- Is the offline queue conflict policy (client wins, server wins, human review) written down?

## 4. Observability

- Structured logs include request ID (and business/user ID where safe) without secrets or full OTPs/tokens.
- What error message and `request_id` can support use to find the event?
- Is there a metric, alert, or dashboard for the failure mode? If not, how will the pilot team notice within one day?
- Which runbook covers the alert (`docs/runbooks/`)?

## 5. Rollback

- Can the code be rolled back independently of the DB migration? If not, what is the safe order?
- Is the committed API bundle (`artifacts/api-server/dist/index.mjs`) rebuilt and committed?
- What feature flag or maintenance mode (`SYNC_MAINTENANCE=1`) stops new writes during rollback?
- What is the restore/repair path for data already written by the new code?

## 6. Tests

- Unit tests added for new branches and failure states.
- Permission/tenant tests added or updated when routes, roles, or tables change.
- Frontend tests updated for new copy/UI states; Amharic strings checked by a native reviewer.
- Required gates run locally: API typecheck/test/build, frontend typecheck/lint:i18n/vitest/build, and design smoke when onboarding/owner home/Settings/Team/Reports changed.
- Migration or restore drill performed where applicable, with result recorded.

## Sign-off

| Area | Owner | Result |
| --- | --- | --- |
| Permissions + tenant isolation | | |
| Data + migration/rollback | | |
| Failure states + UX | | |
| Observability + runbook | | |
| Tests + CI | | |
