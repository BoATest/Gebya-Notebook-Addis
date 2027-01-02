# Server Permission Matrix (executable)

This is the current server-side contract for roles and tenant boundaries. The older UI-focused [`docs/R2-PERMISSION-MATRIX.md`](../R2-PERMISSION-MATRIX.md) remains as settings/UI design history; when the two differ, this document and the tests below describe the enforced backend behavior.

## Roles

| Role | Read shop data | Add records | Delete records | Manage staff | Edit settings | View reports | Share bank/business data |
| --- | --- | --- | --- | --- | --- | --- | --- |
| owner | yes | yes | yes | yes | yes | yes | yes |
| manager | yes | yes | yes | staff only (not owner/manager) | yes | no by default (`can_view_reports`, overridable per member) | no |
| trusted_staff | yes | yes | no | no | no | no | no |
| cashier | yes | yes | no | no | no | no | no |
| viewer | yes | no | no | no | no | no | no |

Default permission flags live in `lib/db/src/schema/permission-defaults.ts`. Owners always pass `requirePermission`. Per-member overrides can grant a flag, except owner-only routes such as analytics sharing, which check `role === "owner"` directly.

## Tenant boundary rules

- The authenticated membership (`userId`, `businessId`, `role`) is the source of truth. `businessId` from a request body is overwritten or ignored.
- `x-business-id`, when present, must be a positive integer and must match an active membership. Missing header falls back to the user's first active membership; malformed or foreign values return 401/403 and never fall back to another shop.
- Web sessions are cookie-only; see [ADR 0004](../adr/0004-cookie-only-web-session.md). Shop-scoped params (for example `shop_id`) must match the context business (`requireShopMatch`).
- Sync push/pull and uniqueness keys are scoped by `business_id`. See ADR 0002.
- Offline/local rows are per device and shop; a device linked to two shops must not collide on `(device_id, local_id)` or `(device_id, key)`.

## Session and invite rules

| Case | Expected behavior | Test |
| --- | --- | --- |
| Revoked bearer token on protected route | 401 `SESSION_REVOKED` before handler | `src/middlewares/__tests__/requireActiveSession.test.ts` |
| Revoked `__Host-gebya_token` (production) or legacy `gebya_token` cookie | 401 `SESSION_REVOKED` | same |
| Public auth/logout/refresh/pay/health paths | Gate skipped so expired/revoked sessions can recover | same |
| Revocation store unavailable | 503 `SESSION_CHECK_UNAVAILABLE` (fail closed) | same |
| Unauthenticated join with existing phone | 409 `PHONE_ALREADY_REGISTERED`, no token, no user created | `src/routes/__tests__/business-legacy.join-guard.test.ts` |
| Invalid/expired join code | 404, no user lookup/creation side effects | same |
| Client asks for `role: "manager"`/`"owner"` on shop-code join | Ignored; invite role governs; legacy owner invite clamps to `trusted_staff` | same |
| Invite-link `/business/join/:token` with wrong signed-in phone | 404 `Invite not found`, no membership row | `src/routes/__tests__/business-join-phone.test.ts` |
| Invite-link with matching phone | Joined with invite role, invite marked accepted | same |
| Manager deactivates/reactivates owner or peer manager | 403; no update | `src/routes/__tests__/business-legacy.staff-hierarchy.test.ts` and `business-legacy.test.ts` |
| Manager deactivates/reactivates cashier | 200 | same |
| Cross-shop `x-business-id` | Rejected; no context | `src/routes/__tests__/rbac-matrix.test.ts` |
| Malformed `x-business-id` | Rejected; no fallback | same |
| Deactivated member | No context | same |
| Cashier requests reports permission | 403 + `ATTEMPTED_VIOLATION` audit row | same |
| Manager/cashier/viewer share or revoke bank data | 403 `Owner only`, no DB call | `src/routes/__tests__/analytics-share-permissions.test.ts` |
| Sync row with another shop's `businessId` | Forced to authenticated shop; lookup/update scoped to it | `src/routes/__tests__/sync-tenant-scope.test.ts` |

## Known gaps

- `src/tests/rbac.test.ts` is a DB-gated integration suite and does not run in CI without `TEST_*` tokens and `API_TEST_URL`. The mocked tests above are the always-on gate; run the integration suite against staging before a pilot.
- Bank-facing analytics endpoints use a separate `bankUsers` lookup; token audience separation between merchant and bank roles is still a design follow-up. Recorded in the threat model.
- Invite codes and invite links have expiry/revocation checks in the route code; there is no dedicated HTTP-level test for every expiry boundary in CI yet. Add those with the staging integration suite.
