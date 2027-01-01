# D1 — Monetization Decision: who pays for Gebya?

Status: **open decision** (no paid path exists in the product today).
Owner: product/founder. Written as input to a decision, not as a commitment.

## Where the product stands today

- **No money moves.** `PlanPanel.jsx` "Upgrade" sets `plan_tier = 'plus'` in local IndexedDB and reloads; it is honest on screen that no payment is taken. `artifacts/gebya/src/utils/entitlements.js` defines a free/plus matrix (`max_staff: 3`, `max_transactions_per_month: 500`, `advanced_reports`, `multi_shop`, `priority_support`, `automated_reminders`) but nothing enforces limits and `setPlanTier` is client-side.
- **Server has a plan column and one real gate.** `businesses.plan` exists (migration `0005_add_business_plan_column.sql`). The only production gate wired is `PREMIUM_REMINDERS_ENABLED=true`, which restricts the cron reminder run to premium shops (currently in free-evaluation mode: unset). On-demand reminders from the app are not gated.
- **A second customer already exists in the architecture.** The bank/DFI dashboard (`bank.html` → `BankDashboard`), consented shop reports (`/api/analytics/share`, `/api/analytics/shop/:businessId`, `/api/analytics/shops`), and the credit/trust score utilities are built for lenders, not merchants.

## Options

### A. Merchant subscription ("Gebya Plus")
Shops pay a small monthly fee (mobile money) for convenience features: unlimited staff, automated Telegram reminders, advanced reports, multi-shop, priority support.

- **Pros:** direct revenue, aligns with the daily-use product, no partner needed to start collecting.
- **Cons:** low willingness-to-pay among very small Ethiopian shops; needs a payment rail (Telebirr / CBE Birr / aggregator such as Chapa or SantimPay), receipts, refunds/dunning, and support time. The features that would be behind Plus must be ones shops already value (reminders, reports), not artificial quotas.
- **What must be built before charging:**
  1. Server-side source of truth for `businesses.plan` (webhook/verification from the payment provider), replacing the client-side toggle.
  2. A real upgrade flow (price, terms, payment, receipt) and a downgrade/expiry path.
  3. Server enforcement of the gated capabilities (at minimum cron reminders already exist; decide whether export/reports/staff are gated in API).
  4. Admin tooling to grant/refund/comp plans (partly exists in `/api/admin`).
  5. Pricing test with the pilot cohort before integration work is committed.

### B. Lender / DFI pays (B2B2C)
Shops use Gebya free; banks/MFIs pay for reliable consented cash-flow records, credit-readiness reports, or per-verified-shop onboarding.

- **Pros:** matches the data assets already built; a lender's willingness-to-pay per assessed borrower is much higher than a shop's monthly fee; no consumer payment integration.
- **Cons:** slow sales cycle, requires data completeness and auditability, privacy/consent rigor (shop must opt in per report with an auditable trail), one bad data-quality incident can end a partnership. Revenue depends on a handful of large partners.
- **What must be built / validated:**
  1. A consent flow with an explicit, logged grant per report share (`analytics/shares` exists — verify it records who shared what and when, and that revocation works).
  2. Report quality signals: coverage period, transaction count, owner-verified badges, clear "not a credit score" framing.
  3. A pilot with one MFI/bank on a small number of shops; define the success metric (e.g. reports accepted in loan review).

### C. Hybrid (recommended starting posture)
Keep the core bookkeeping free forever; ship **B as the primary revenue hypothesis** (validate with one lender in parallel with the pilot) and keep **A as an optional convenience tier** only if pilot interviews show merchants ask for paid extras.

- Reason: the merchant base is price-sensitive and the distinct assets (verified ledgers, reminders, trust signals) are worth more to lenders than a few birr a month to a kiosk. Charging merchants before proving daily retention risks killing adoption; charging lenders needs no upfront consumer payment work.

## Decision checklist (answer these first)

1. Which single customer do we bill in the next 90 days — merchants or one lender? (Pick one primary.)
2. If merchants: which mobile-money provider and who owns reconciliation/support? What monthly price is acceptable in customer interviews?
3. If lenders: which institution is the design partner, and what report format/coverage do they accept?
4. Is the "free" tier allowed to include automated reminders during the pilot? (Today `PREMIUM_REMINDERS_ENABLED` is the switch; keep it off while collecting usage data.)
5. Who signs off on any customer-facing price or claim? (The current "Upgrade" wording must not imply a payment exists.)

## Explicitly out of scope for the launch-readiness PR

No payment integration, paywall or pricing page was added. Until this decision is made and the server-side plan source exists, keep the Upgrade screen honest ("no payment is taken") and treat `entitlements.js` as a display-only draft.
