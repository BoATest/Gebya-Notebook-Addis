# Architecture Decision Records

Short records of decisions that are expensive to reverse or that future contributors might otherwise re-litigate. ADRs describe the decision, the forces, and the consequences; they do not replace code comments or runbooks.

| ADR | Status | Decision |
| --- | --- | --- |
| [`0001-central-session-revocation-gate.md`](./0001-central-session-revocation-gate.md) | Accepted | Check revoked JWT IDs centrally for protected routes |
| [`0002-tenant-scoped-sync-keys.md`](./0002-tenant-scoped-sync-keys.md) | Accepted | Scope sync uniqueness and updates by business, device, and local ID |
| [`0003-offline-first-conflict-model.md`](./0003-offline-first-conflict-model.md) | Accepted (existing behavior) | Version + updatedAt ordering with explicit conflict reporting |

New ADR: copy `0000-template.md`, use the next number, and link it here in the same PR.
