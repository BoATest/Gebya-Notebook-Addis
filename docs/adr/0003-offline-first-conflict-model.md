# ADR 0003: Offline-first conflict model

- Status: Accepted (hardened for P2 #92)
- Date: 2026-01
- Owners: API/mobile

## Context

Shops can lose connectivity mid-sale. The web/PWA client queues every local mutation in a durable IndexedDB outbox and pushes after reconnect. Two devices can edit or delete the same row while offline, a retry can replay a push whose response was lost, and a long-offline device can hit the per-table push cap. Simple "last write arrives wins" can silently erase a newer record; rejecting every update loses legitimate same-device edits.

## Decision

Each pushed row carries `syncVersion`, `updatedAt`, and a stable `replay_key`. Tenant scoping from ADR 0002 is a precondition: conflict detection only compares rows in the same business.

### Ordering policy

For an existing row in the same `(business, device_id, local_id)` origin scope (the push may come from another device that pulled and edited the row, so the row's `device_id` provenance is used):

1. Higher incoming `syncVersion` wins.
2. Equal `syncVersion` with newer incoming `updatedAt` wins.
3. Otherwise the server returns the stored snapshot in `conflicts[]` and does not overwrite. The client keeps its pending local value (last-write-wins with the pending local mutation treated as newest), bumps the local version, and re-pushes.
4. A new row is inserted with `syncVersion: 1`.
5. The client pushes before pulling so a pending local edit is never overwritten by the pull phase.

### Per-entity policy

| Entity | Delete / archive representation | Conflict policy |
| --- | --- | --- |
| `transactions` | `deleted_at` tombstone (soft delete) | Version + `updatedAt` LWW; pending local mutation wins on push, clean server update wins on pull, both audited |
| `customer_transactions` | Append-only ledger; corrections use reversal entries | Version + `updatedAt` LWW; replay keys prevent duplicate credit/payment entries |
| `suppliers` | `active: false` / `deleted_at` archive | Version + `updatedAt` LWW; archived rows stay in history |
| `supplier_transactions` | `deleted_at` tombstone plus `active: false` | Version + `updatedAt` LWW; soft delete syncs and is audited as `DELETE` |
| `customers` | `active: false` archive | Version + `updatedAt` LWW; no hard delete after sync |
| `catalog_entries` | `active: false` archive | Version + `updatedAt` LWW |
| `staff_members` | `active: false` / `deactivated_at` | Version + `updatedAt` LWW |
| `settlements` | Reconciliation status change | Version + `updatedAt` LWW; status review recorded in mutation audit |
| `settings`, `analytics` | Key/value, device-scoped | Per-key newer `updated_at` wins; device-scoped noise is not user-facing pending data |

### Replay idempotency

Every local mutation gets a fresh `replay_key` in `sync_outbox`: `table:recordId:uuid`. Retries reuse the same key. In `/sync/push`, the server claims `(business_id, device_id, replay_key)` in `sync_replay_keys` inside the same transaction before applying a row. An already-claimed key is counted as applied (`replayed`) and skipped: no second row write, audit mutation, or notification. A newer local edit during an in-flight push replaces the outbox replay key, and the client only acks an outbox entry whose current replay key equals the key it sent.

### No silent loss

Before either side replaces the other, the client persists a durable snapshot in IndexedDB `sync_conflicts` (`table`, `record_id`, origin device/local id, changed fields, local and server versions, resolution, policy, timestamp):

- `local_won` — push conflict, pending local version kept and re-pushed.
- `kept_local_pending` — pull saw a queued local edit plus a remote update/delete; local kept.
- `kept_local_newer` — local row is newer but had no outbox entry; local kept and queued for push.
- `server_won` — clean pull overwrote a changed local copy; the overwritten snapshot is retained.

The server also records `CREATE`/`UPDATE`/`DELETE` mutations in its audit log and only notifies on create.

### Partial failures and truncation

Pushes above the per-table row cap return `truncated` counts; the client keeps those outbox entries for the next cycle instead of acking them. Conflict rows are counted in `conflicts` rather than `truncated`, so they are not misclassified as truncation. Conflict resolution re-push rounds are bounded to 3 per sync; a persistent conflict stays queued for the next scheduled cycle.

### Schema

`lib/db/drizzle/0010_sync_replay_keys.sql` adds the additive, idempotent `sync_replay_keys` table. It is safe to apply online before the API deploy; the client IndexedDB `sync_conflicts` store is an additive Dexie v29 version.

## Consequences

- Deterministic server behavior, explicit conflicts, idempotent retries, and a durable local audit trail on both sides of a conflict.
- Clock skew can affect the equal-version branch; clients bump `syncVersion` on edit.
- The conflict UI shows localized, non-technical copy (entity label plus kept/updated state) and never raw backend or parser errors.
- Growth of `sync_replay_keys` is bounded by operational retention (keys are kept long enough to cover retry windows) and can be pruned by scheduled job in a future change.
- A future CRDT or field-level merge would require a new ADR.

## Alternatives considered

- Server-wins only: loses offline edits.
- Client-wins only: lets stale devices overwrite collected payments.
- Hard deletes: cannot propagate tombstones and leave stale outbox entries.
- Operational-transform/CRDT: higher complexity than pilot needs.
