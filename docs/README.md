# Gebya Documentation Map

The repo root keeps only the canonical entry points: [`README.md`](../README.md)
for product setup and architecture and [`AGENTS.md`](../AGENTS.md) for coding
agent conventions. Everything else lives under `docs/` or `plans/`.

## Start here

| Document | Use it for |
| --- | --- |
| [`testing.md`](./testing.md) | Unit, Playwright, curated CI, and nightly test workflows. |
| [`localization.md`](./localization.md) | English/Amharic terminology, currency formatting, pluralization, and the translation review checklist. |
| [`GEBYA_DEVELOPMENT_TEAM_QA.md`](./GEBYA_DEVELOPMENT_TEAM_QA.md) | Product questionnaire answers and go-to-market context. |
| [`ADMIN_TOOLKIT.md`](./ADMIN_TOOLKIT.md) | Platform-admin support console access and workflows. |

## Architecture and product

| Document | Use it for |
| --- | --- |
| [`adr/README.md`](./adr/README.md) | Accepted architecture decisions: revocation, tenant-scoped sync keys, conflict model, cookie-only sessions. |
| [`reference/platform-deep-dive.md`](./reference/platform-deep-dive.md) | June 2026 comprehensive platform reference; verify current behavior against the root README and code. |
| [`product/product-spec.md`](./product/product-spec.md) | Original retail credit tracker product context and design rules. |
| [`product/adaptive-sale-recorder-v2.md`](./product/adaptive-sale-recorder-v2.md) | Adaptive Sale Recorder product specification. |

## Operations and planning

| Document | Use it for |
| --- | --- |
| [`runbooks/README.md`](./runbooks/README.md) | Incident response, observability, sync SLO, backup/restore, load testing, and frontend asset runbooks. |
| [`runbooks/rollback.md`](./runbooks/rollback.md) | Frontend, API bundle, database migration, and feature-flag rollback. Formerly `REVERT.md`. |
| [`operations/field-test-protocol.md`](./operations/field-test-protocol.md) | First-cohort field test plan, observation logs, and success metrics. |
| [`migrations/numeric-money.md`](./migrations/numeric-money.md) | `real` to `numeric(12,2)` migration procedure, pre-flight checks, and rollback. Formerly `MIGRATION_PLAN_NUMERIC_MONEY.md`. |
| [`../plans/README.md`](../plans/README.md) | Launch-readiness plan, pilot kit, open product decisions, and production-readiness template. |

## Security

| Document | Use it for |
| --- | --- |
| [`security/threat-model.md`](./security/threat-model.md) | Threats and controls for auth, invites, sync, sharing, and operations. |
| [`security/permission-matrix.md`](./security/permission-matrix.md) | Executable server permission and tenant rules with test mapping. |
| [`security/known-exposed-credentials.md`](./security/known-exposed-credentials.md) | Historical exposed credentials and rotation checklist. |

## Translation and design reference

- [`AMHARIC_TRANSLATION_INVENTORY.md`](./AMHARIC_TRANSLATION_INVENTORY.md) and
  [`NEW_AMHARIC_STRINGS.md`](./NEW_AMHARIC_STRINGS.md) track dictionary
  vocabulary and release-one Amharic strings.
- [`TRANSLATION-REVIEW-PACKET.md`](./TRANSLATION-REVIEW-PACKET.md) is the
  generated bilingual audit sheet; regenerate it with `node scripts/audit/build.cjs`.
- [`R2-PLAN.md`](./R2-PLAN.md), [`R2-PERMISSION-MATRIX.md`](./R2-PERMISSION-MATRIX.md),
  [`R2-WIREFRAMES.md`](./R2-WIREFRAMES.md), [`R2-BLOCK-MAPPING.md`](./R2-BLOCK-MAPPING.md),
  and [`R2-LABELS-DRAFT.md`](./R2-LABELS-DRAFT.md) preserve the R2 design and
  permission review material.

## Archive

[`archive/README.md`](./archive/README.md) indexes historical audits, delivery
handoffs, deployment summaries, implementation snapshots, and session plans.
Treat those files as point-in-time snapshots, not current behavior. If an
archived detail is still operationally relevant, revalidate it and promote it
into a current document here.

## Adding documentation

Add durable docs under the matching `docs/` or `plans/` section and link them
from this map. Keep only canonical repo entry points at the root; do not add new
session summaries or handoff notes there.
