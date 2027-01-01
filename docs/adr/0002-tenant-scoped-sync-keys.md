# ADR 0002: Tenant-scoped sync keys

- Status: Accepted
- Date: 2026-01
- Owners: API/data

## Context

Gebya is offline-first. Rows are identified locally by `local_id` (or `transaction_id`) and `device_id`. A user can belong to more than one business, and a browser/device can push to the currently selected shop. With unique keys and update lookups scoped only by `(device_id, local_id)`, shop B's row with the same local sequence as shop A collides on insert, and a lookup could find and overwrite the other shop's row. Settings and analytics had the same issue for `(device_id, key)`.

## Decision

1. In `/sync/push`, force `data.businessId` from the authenticated business context and ignore any client-supplied value.
2. Scope the existing-row select and both update branches by `device_id`, `local_id`, and `table.businessId` (and the equivalent for keys).
3. Change unique constraints and `onConflictDoUpdate` targets to include `business_id`:
   - `(business_id, device_id, local_id)` and `(business_id, device_id, transaction_id)` for sync entity tables that have those keys.
   - `(business_id, device_id, key)` for `settings` and `analytics`.
4. Ship the schema changes in migration `lib/db/drizzle/0009_tenant_scoped_unique_keys.sql`.

## Deploy and rollback order

1. Apply migration 0009 during a `SYNC_MAINTENANCE=1` window (new writes get 503 with `retry_after`).
2. Deploy API code that uses the widened conflict targets.
3. Remove maintenance mode after a smoke sync test.

The migration only widens uniqueness, so existing data remains valid. If the API must be rolled back before the migration is rolled back, old code still works against wider constraints but remains vulnerable to cross-shop overwrite if the same device serves two shops; restore maintenance mode or disable multi-shop device use until forward-fixed.

## Consequences

- Positive: two shops on one device can use independent local ID sequences without collision or cross-tenant overwrite.
- Cost: all sync lookup/update queries need `business_id` in scope; future sync tables must include it in both schema and migration.
- `settlements` has no baseline `(device_id, local_id)` unique constraint; this migration does not invent one. Follow up with a dedicated uniqueness audit if settlements become sync-critical.

## Alternatives considered

- Device-local IDs globally unique (UUIDs): long-term option, but would require a client migration and rewrite of pull/push assumptions.
- Per-shop database schemas: operationally heavier and unnecessary for pilot scale.
