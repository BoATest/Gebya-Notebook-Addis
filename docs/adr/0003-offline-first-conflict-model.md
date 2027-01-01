# ADR 0003: Offline-first conflict model

- Status: Accepted (documents existing behavior)
- Date: 2026-01
- Owners: API/mobile

## Context

Shops can lose connectivity mid-sale. The client queues sync writes and expects to reconcile after reconnect. Simple "last write arrives wins" can silently erase a newer server record; rejecting updates can lose legitimate same-device edits.

## Decision

Each pushed row carries `syncVersion` and `updatedAt`. For a row already in the same shop/device/local-ID scope:

- Higher incoming `syncVersion` -> update.
- Equal `syncVersion` with newer `updatedAt` -> update.
- Otherwise -> return the server record in `conflicts[]`; do not overwrite.
- New rows are inserted with `syncVersion: 1`.
- Deletion is represented as `active: false` when the table supports it and is reported as a `DELETE` mutation.
- Pushes above the per-table row cap are reported as `truncated` counts so the client re-pushes dropped rows rather than losing them silently.

Tenant scoping from ADR 0002 is a precondition: conflict detection only compares rows in the same business.

## Consequences

- Deterministic server behavior and explicit conflicts for human/client resolution.
- Clock skew can affect the equal-version branch; clients should bump `syncVersion` on edit.
- The conflict UI and pull cursor behavior are client responsibilities; integration tests against staging should cover offline replay for sales, customer credit, and payments.
- A future CRDT or field-level merge would require a new ADR.

## Alternatives considered

- Server-wins only: loses offline edits.
- Client-wins only: lets stale devices overwrite collected payments.
- Operational-transform/CRDT: higher complexity than pilot needs.
