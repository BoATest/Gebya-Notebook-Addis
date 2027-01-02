# Launch-Readiness Batch

Branch: `fix/launch-readiness-batch` → `master`.
Goal: remove the blockers a CTO/consultant review found between the current product and a sellable launch, split into small independent fixes plus decision docs.

## Status board

| ID | Finding | Severity | Status in this batch |
| --- | --- | --- | --- |
| P1 | Saving a customer ledger transaction could fail silently (no error handling around the Dexie write) | P1 UX | **Done** — guarded handler + toast, sheet stays open with the user's data |
| P2 | `can_view_reports` was enforced by the server but never by the UI; staff with it off still saw the Report tab and local data | P1 RBAC | **Done** — Report tab hidden, render gated, user bounced to Today; pure helper + unit tests |
| P3 | Garbled Amharic on the sign-in prompt and password settings (default language!) | P1 trust | **Done** — rewritten in Amharic; native-speaker sign-off still recommended |
| P4 | Managers could edit peer managers' permissions; legacy route let managers create managers | P1 security | **Done** — role hierarchy enforced server-side |
| P5 | Device approve/reject/revoke skipped the owner check when `shop_id` was NULL | P1 security | **Done** — unassigned devices can only be acted on by their registering user |
| P6 | Restore-from-backup and clear-all-data left `sync_outbox` populated, so stale queued edits could be pushed over restored data | P1 data | **Done** — outbox cleared inside the same transaction |
| P7 | No root README, no rollback runbook, no env-var reference; `docs/archive/replit.md` claimed "no backend" | P1 docs | **Done** — see root `README.md` and `docs/README.md` |
| — | CI unblockers: malformed `pnpm-workspace.yaml` catalog, broken `pnpm-lock.yaml`, API typecheck error on numeric money, stale committed API bundle | blocker | **Done** |
| P8 / D1 | No real paid path — "Upgrade" only sets `plan_tier` in IndexedDB, "No payment is taken" | business | **Decision needed** — see `monetization-decision.md` |
| P9 | i18n fragmented (~1000 inline `lang === 'am' ? … : …` ternaries) | quality | **In progress** — `PartialPaymentSheet`, `TodayBusiness`, `SettingsGroupedPage`, `TransactionForm`, `AuthRequiredPrompt`, and `JoinPage` moved to `COPY` objects; `AuthGate` inline string moved to its dictionary; `i18n:progress` script added; 909 inline occurrences remain across 90 files; review packet regenerated with 0 needs-fix; see `p9-i18n-consolidation.md` |
| D2 | Telegram reminders carry no pay/statement link | growth | **Option 1 implemented** — signed `/pay?t=…` link behind `REMINDER_PAY_LINK_ENABLED`; see `d2-reminder-paylink-spike.md` |
| D3 | First-run surface is very wide (~97 components, several parked/orphan files) | product | **Dead-file cleanup done** — 10 parked/unused files removed, orphan baseline shrunk to 3 required `.d.ts` files; first-run UI narrowing still a product decision |

## What changed (by area)

### API (`artifacts/api-server`)
- `src/routes/business.ts` — `PATCH /business/members/:userId/permissions`: loads the caller's role for the business; a non-owner caller gets `403` when the target is an `owner` or `manager`. Owners unchanged (cannot edit themselves, as before).
- `src/routes/business-legacy.ts` —
  - `POST /shops/:shop_id/staff`: a manager requesting `role: "manager"` gets `403` ("Only the owner can add a manager.").
  - `POST /devices/:device_id/{approve,reject,revoke}`: new `isDeviceOwnerOrUnassignedOwner(callerUserId, device)`; `shop_id` set ⇒ caller must be owner of that shop; `shop_id` NULL ⇒ caller must be `device.userId`. Previously the whole check was inside `if (device.shopId)`.
- `src/lib/creditPerformance.ts` — `TxnLike.amount` accepts `number | string` (Drizzle numeric columns are strings). This was a pre-existing typecheck failure that blocked CI.
- `dist/index.mjs` — rebuilt; `check-dist-stale.mjs` passes.

### Frontend (`artifacts/gebya`)
- `src/components/AppShell.jsx` — wrapped `handleSaveCustomerTransaction` in try/catch with `console.error` + `fireToast(t.saveFailed…)`, returning `false` on failure; reads `can_view_reports` from the permissions store, redirects away from `history` when it is revoked, gates the `history` render; passes `canViewReports` to both navs.
- `src/components/CustomerTransactionSheet.jsx` — `catch` added before `finally`, logs and toasts, keeps the sheet open (data not lost).
- `src/utils/navigationTabs.js` (new) — pure `getVisibleTabIds({ showStaffTab, canViewReports })`.
- `src/components/SideNav.jsx`, `src/components/AppBottomNav.jsx` — use `getVisibleTabIds`; new `canViewReports` prop (default `true` for backwards compatibility).
- `src/components/shell/AuthRequiredPrompt.jsx` — Amharic copy block rewritten (password is `የይለፍ ቃል`, natural error/expiry/rate-limit strings, code sent via SMS/Telegram reworded).
- `src/components/settings/PasswordSettings.jsx` — refactored to a `COPY.am` / `COPY.en` object; garbled Amharic replaced (e.g. Show/Hide `አሳይ`/`ደብቅ`, Saving `በማስቀመጥ ላይ…`, 6-32 characters `6-32 ቁምፊዎች`).
- `src/components/settings/backup/useBackupData.js` — `clearAllData` and `restoreFromJSON` include `db.sync_outbox` in the rw transaction and clear it with the other tables.
- `tests/navigation-tabs.test.mjs` (new) — 5 cases for tab visibility.

### Tooling / CI
- `pnpm-workspace.yaml` — removed duplicate/mis-indented `vite` and `zod` catalog entries; `pnpm install --frozen-lockfile` passes.
- `pnpm-lock.yaml` — regenerated from the last healthy lockfile with `pnpm install --lockfile-only`; only vite-related churn.
- `README.md`, `docs/runbooks/rollback.md`, `.env.example` (API + frontend), `plans/*`, and `docs/archive/replit.md` corrections.

## Verification (run locally, Node 22 / pnpm 11)

```bash
pnpm run typecheck                                          # all packages pass
pnpm --filter @workspace/api-server run test                 # 21 files, 385 passed, 14 skipped (rbac.test.ts skipped: needs DB)
pnpm --filter @workspace/api-server run build
(cd artifacts/api-server && node ../gebya/scripts/check-dist-stale.mjs)   # committed bundle current
pnpm --filter @workspace/gebya run lint:i18n                 # pass
pnpm --filter @workspace/gebya run build                     # vite build ok
(cd artifacts/gebya && pnpm exec vitest run)                 # 19 files, 357 passed
```

Not run here (need a browser download or a live database): Playwright design smoke, `rbac.test.ts`, and the DB-backed E2E suite. CI runs the Playwright core set (`settings-tabs`, `design-regression-smoke`).

## Remaining / recommended next slices

1. **Amharic native review** of `AuthRequiredPrompt.jsx` and `PasswordSettings.jsx` (and eventually the rest of the inline copy). Rewrites are grammatical and consistent, but they are still our translations.
2. **D1 monetization decision** (plans/monetization-decision.md). Until a paid rail exists, the product is free and the "Upgrade" button is local-only.
3. **D2 pay/statement link in reminders** — spike with estimated effort and the signed-token design.
4. **D3 narrow the first-run surface.** Parked/unused files were removed and the CI orphan baseline now holds only three required declaration files. The remaining product slice — a focused first-run (Today = sale/expense + credit summary + one "more" sheet) — still needs a product decision on what moves.
5. **Backup snapshots** are per-user, not per-business; if cloud backup becomes a selling point, scope them to the business and document retention.
6. **Pilot execution** — see `pilot-kit.md`.
