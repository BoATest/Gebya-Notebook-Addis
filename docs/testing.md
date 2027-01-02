# Browser E2E testing

Gebya's Playwright suite runs against a locally built frontend (`pnpm build` + Vite preview). It never uses a production account and never sends real SMS or Telegram messages: tests either abort `/api/**` or fulfil the request inside Playwright.

## Rules for Playwright specs

- Set `gebya_lang` (normally to `en`) in `page.addInitScript()` before the first `page.goto()`.
- Prefer role/label locators (`getByRole`, `getByLabel`, `getByPlaceholder`) over CSS selectors or DOM structure.
- Use `test.use({ serviceWorkers: 'block' })` when API routing must be deterministic, or use local IndexedDB only. Open lazy sheets while online before testing an offline write, so their chunks are already loaded.
- Keep specs self-contained: reset `GebyaDB` and localStorage, mock any API dependency, and avoid timing sleeps where an assertion can be used.
- Start new specs from `tests/e2e-helpers.ts` (`startFreshOwner`, `openSettings`, `navTab`, `readStore`).

## Localization checks

Copy and currency changes are covered by `pnpm run lint:i18n`,
`tests/currency.test.mjs`, `node --test tests/shopStory.test.mjs`, and the
English-mode leak test `tests/i18n-english-mode.spec.ts`. `tests/customer-ledger.spec.ts`
asserts the canonical spaced currency wording after list reload and customer
detail navigation. See `docs/localization.md` for the terminology table,
pluralization rules, inventory status, and translation review checklist.

## Curated pull-request gate

`.github/workflows/ci.yml` runs the curated core set on every pull request:

- `settings-tabs.spec.ts`
- `design-regression-smoke.spec.ts`
- `i18n-english-mode.spec.ts`
- `single-sale-cta.spec.ts`
- `cookie-auth.spec.ts`
- `self-hosted-fonts.spec.ts`
- `settings-reset.spec.ts`
- `offline-sale.spec.ts`
- `customer-ledger.spec.ts`
- `recovery-nudge.spec.ts`
- `shop-check-mobile-smoke.spec.ts`
- `adaptive-sale-recorder.spec.ts`

Only specs verified green against the local preview build belong in this list. If a spec is flaky or needs an external service, fix it before promoting it.

## Nightly full suite

`.github/workflows/e2e-nightly.yml` runs the remaining local Playwright suite on a schedule and on demand. It writes `nightly-results.json`, uploads `test-results/` (failed traces/screenshots) plus the JSON report as workflow artifacts, and prints pass/fail/flaky totals and failures to the job summary through `scripts/summarize-playwright.mjs`. The JSON artifact is retained as trend data for comparing nightly runs.

## Stale-spec audit (issue #94)

These specs were rewritten for the current UI and local-first test harness:

| Spec | Current coverage |
| --- | --- |
| `settings-reset.spec.ts` | Shop profile save plus two-step `Start over on this phone` reset back to onboarding |
| `offline-sale.spec.ts` | Offline sale confirmation, local IndexedDB persistence, reload survival, and a second local write |
| `customer-ledger.spec.ts` | Customer creation, credit, payment, balance timeline, and reload persistence |
| `recovery-nudge.spec.ts` | 50-record phone-recovery nudge, snooze persistence, and sign-in prompt handoff |
| `adaptive-sale-recorder.spec.ts` | Inline simple sale and itemized sale breakdown persistence |
| `shop-check-mobile-smoke.spec.ts` | Current Report dashboard at 360×640 with one sale and no horizontal overflow |
| `cloud-proof-local-contract.spec.ts` | Local-only cloud contract: offline sale and customer flows render and persist without production APIs |
| `onboarding.spec.ts` | First-run onboarding plus same-session owner permission stamping while `/api/me` is pending |
| `offline-ledger.spec.ts` | Credit saved offline from the current customer detail sheet survives reload |
| `promise-recording.spec.ts` | Promise to pay form, persistence, clear, and cancel from current customer detail |
| `transfer-balance.spec.ts` | Transfer credit moved from More actions through the current sheet, including reversal/credit ledger rows and insufficient balance |
| `staff-event-sync.spec.ts` | Offline sale/payment staff event queue, retry, and local ledger retention against current Today/Credit flows |

These obsolete specs were deleted because their screens or flows no longer exist:

| Deleted spec | Reason |
| --- | --- |
| `network-resilience.spec.ts` | Tested removed navigation/copy; replaced by `offline-sale.spec.ts`, `offline-ledger.spec.ts`, and the staff-event sync spec |
| `staff-attribution.spec.ts` | Tested the removed local staff-selector flow; current staff work is invite-based and covered by staff/activity specs and unit tests |
| `closing-mobile-viewport.spec.ts` | Cash-closing report section was removed from the current Report view; mobile report coverage now lives in `shop-check-mobile-smoke.spec.ts` |
| `__explore.spec.ts` | One-off exploratory screenshot journey with obsolete sale-button assumptions |
| `debug-seed.spec.ts` | Manual console-dump debug script with no assertions |
| `photo-lifecycle.spec.ts` | Legacy bottom-bar Sale workspace and old edit modal selectors; current inline sale flow no longer exposes those controls. Proof-photo model code remains covered by typecheck/build, and a current-flow photo spec is a follow-up candidate |
| `sale-button-routing.spec.ts` | Old bottom-bar Sale/Itemized/Simple switch; superseded by `adaptive-sale-recorder.spec.ts` for the inline Simple vs itemized flow |
| `telegram-resend.spec.ts` | Old customer-detail Telegram Linked/Resend controls; current UI moved Telegram actions into the More sheet and reminder history and uses different copy |
| `telegram-slow-network.spec.ts` | Old Telegram connect sheet selectors; current customer Telegram flow is different and has no local-only live-account coverage |
