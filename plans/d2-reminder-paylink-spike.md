# D2 — Spike: Put a pay / statement link in Telegram reminders

Status: **Option 1 implemented (behind `REMINDER_PAY_LINK_ENABLED`).**

Implementation notes (v1):
- Token: `artifacts/api-server/src/services/reminderPayLink.ts` signs a stateless HMAC-SHA256 payload `{v,s,c,a,l,e}` (shop id, customer id, rounded balance, language, 30-day expiry) using `REMINDER_PAY_LINK_SECRET` (fallback `JWT_SECRET`). URL is `${APP_BASE_URL}/pay?t=<token>`.
- Public lookup: `GET /api/pay?token=…` (`artifacts/api-server/src/routes/pay.ts`) verifies the token and returns shop name, amount, language, shop contact and payment channels read from the synced `settings` rows (unified `shop_payment_channels`, legacy keys fallback). No customer name/PII is returned or placed in the URL. Responses are `Cache-Control: no-store`; tokens are scrubbed from the address bar by PayPage.
- Delivery: `buildReminderMessage` gained an optional trailing `payUrl`; with the flag off (or no secret) messages are byte-identical to before. Telegram reminders (scheduler, `/test`, `/remind`, admin resend) carry the link; SMS fallback intentionally omits it.
- PayPage: `/pay?t=…` fetches the lookup endpoint, shows loading/invalid/expired states in English and Amharic, then renders the same channel cards.
- Still open: optional telemetry ("reminder sent with link", "/pay opened") and the pilot cohort comparison; statement page (Option 2) remains unscheduled.

## Current state (verified in source)

- Reminder text is built by `buildReminderMessage(language, customerName, balance, dueDate, daysHeld, urgency, daysUntilDue, overdueDays)` in `artifacts/api-server/src/services/reminderMessageBuilder.ts`. It shows shop name ("Gebya"), customer name, formatted balance, due date/overdue wording, and tells the customer to type `/balance` or `/paid` in the bot. **No URL, no shop id, no customer id, no payment details** — the builder does not even receive them.
- Delivery happens in `reminderSender.ts` (Telegram → SMS fallback) and in `reminders.ts` (cron run + on-demand). `APP_BASE_URL` is used elsewhere on the server for invite links; it is not used for reminders.
- The pay page already exists: `artifacts/gebya/src/components/PayPage.jsx`, served at `/pay` (`src/main.tsx` path check, lazy-loaded). It is **pure client-side** and reads URL params:
  `to` (shop), `amount`, `from` (customer), `ref`, `phone`, `tg`, and channel details `tb`, `cbe_p`, `cbe_a`, `aw_p`, `bk_n`, `bk_a`, `enabled`, `lang`. Sensitive params are moved into `sessionStorage` and scrubbed from the URL after load. It does not move money: it lists USSD/app shortcuts and lets the customer pay the shop directly, then the shop confirms in Gebya.
- Shop payment channels live in the local `settings` key `shop_payment_channels` (`AppShell.jsx`). `settings` rows are part of cloud sync (`lib/db/src/schema/settings.ts`, keyed by device + key + business), so the server can in principle read the latest value for a business — but check whether sensitive keys are filtered on push before relying on it.
- Existing customer-facing ledger messages shared *from the app* (`artifacts/gebya/src/utils/customerTelegram.js` → `buildCustomerLedgerTelegramMessage`) are built on-device, where payment channels are already available. Reminders are built on the **server**, which is the gap.

## Option 1 (v1, smallest): link to the existing /pay page with signed params

**Flow:** cron/on-demand reminder → server builds a URL to `APP_BASE_URL/pay?...` → appended to the Telegram message ("💳 Pay now: <link>") → customer opens PayPage → picks their channel and pays the shop directly.

**Needs:**
1. `buildReminderMessage` gains an optional `payUrl?: string` (keeps existing callers/tests valid; add snapshot tests for with/without link, both languages).
2. `reminderSender.sendReminder(...)` and the `/reminders/run` + `/remind/:customerId` routes pass the context needed to build the link: `shopId`, `shopName`, `customerId`, `customerName`, current balance, and the shop's payment channels.
3. Server reads the shop's `shop_payment_channels` (latest `settings` row for the business by `updated_at`, or a dedicated column if cleaner). If none exist, fall back to a link without channel params (PayPage already renders contact info) or omit the link.
4. URL must not be a forgery vector: the amount is informational only and the shop confirms payment manually, so a signed token isn't strictly required for v1 — but use an opaque short `ref` rather than customer PII in query strings, and keep phone/account params out of the visible URL (PayPage already scrubs them; note they still travel in the Telegram message, which Telegram stores).
5. Define link expiry only if a statement/token URL is added later; a static `/pay` URL does not expire.

**Effort (estimate):** ~1–2 dev days including tests; no DB migration. Deploy risk: medium-low (reminder text is user-facing and in Amharic/English).

**Risks / open questions:**
- **Privacy:** payment account numbers/usernames would be sent through Telegram's servers. Decide whether the link may carry them, or whether the link should only open a page that asks the shop-server for channel info (requires a new small endpoint + probably a signed per-balance token). Telegram already carries balance + name today, but account identifiers are more sensitive.
- **SMS fallback:** SMS messages have length limits; append the link only when the message is sent via Telegram, or shorten the copy.
- **Server data freshness:** if `shop_payment_channels` is intentionally excluded from sync (privacy promise "nothing leaves your phone"), option 1 cannot read it server-side and needs a shop opt-in setting that syncs only channels.
- **Abuse:** anyone with the link sees the shop's receiving details (already the case wherever the shop shares its /pay link).

## Option 2 (richer): public statement page per balance

A short link to a read-only statement (shop name, customer name, balance, recent entries, pay channels) rendered from server data behind a random, revocable token stored in KV/DB. More useful ("show me why I owe this") but needs a new public route, token lifecycle, PII/consent review, and a statement layout in Amharic. Estimate: ~1 week+ and a privacy review. Do this only if pilots show customers ask for proof or pay after reminders.

## Recommendation

Run **Option 1** as a small experiment in one pilot cohort, gated behind a server env flag (e.g. `REMINDER_PAY_LINK_ENABLED=true`) so it can be turned off without a deploy. Instrument it (reminder sent with link, `/pay` opened) and compare repayment timing against the cohort without links before investing in Option 2.

## Acceptance criteria for Option 1 (when scheduled)

- Reminder messages without a `payUrl` are byte-identical to today (existing reminder-sender tests stay green).
- With the flag on and channels configured for the shop, Telegram reminder text ends with a working `/pay` link that opens on a phone and shows the shop's channels.
- SMS fallback still sends valid text (decide: no link, or shortened link).
- No customer PII or account number appears in server logs or reminder history beyond what already exists today.
- Flag off restores current behaviour instantly.
