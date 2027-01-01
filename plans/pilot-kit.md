# Pilot Kit — First Cohort

Purpose: prove that real shops use Gebya daily, trust it with their credit (ብድር) records, and would recommend or pay for it — before building monetization or extra growth features.

## Goals (decide pass/fail after 4 weeks)

1. **Activation:** a new shop records its first real sale within 24 hours of onboarding.
2. **Habit:** ≥ 60% of shops record transactions on ≥ 3 distinct days in week 2 and week 4.
3. **Credit fit:** ≥ 50% of shops use customer credit (credit added or payment recorded) at least once a week.
4. **Cloud value:** ≥ 40% sign in and turn on sync (or link Telegram for reminders) by week 2.
5. **Willingness:** at least 3 shops say yes to a concrete price or lender-report concept in week-4 interviews.

If goals 1–3 fail, do not build monetization (D1) or pay links (D2); fix onboarding and the daily loop first.

## Cohort

- 8–12 shops, mix of small retail/kiosk, food/beverage and service (barber, phone repair).
- At least 3 already keep a paper notebook (they are the target user), at least 2 use nothing today.
- One owner per shop with a smartphone; for 2–3 shops also invite one staff member to test the Team features.
- Recruit in person or through a known local network; avoid shops that are already friends with the team (honest feedback matters).

## Onboarding script (15–20 min, in Amharic)

1. Open the app URL on the owner's phone → install to home screen ("Add to Home Screen" / PWA prompt).
2. Shop name and phone number. Language: Amharic.
3. Record **one real sale** together (today's first sale, not a test). Verify it appears in Today's list.
4. Record **one real expense** (e.g. transport, restock).
5. Add **one real customer** who owes money today, with amount and due date. Show the credit list (ብድር) and how a partial payment is recorded.
6. Show the Report tab and one shared summary.
7. Optional (only if they want cloud/multi-device): sign in with phone OTP, enable sync, confirm "Synced".
8. Optional: link Telegram to their shop for reminders (explain what a customer receives).
9. Give the one-page card: "1) sale 2) expense 3) customer payment" + support phone/Telegram.
10. Ask them to record tomorrow's first sale before the next visit. Note the date.

Do **not** in week 1: teach reports analytics, staff permissions, suppliers, backup files, or plans ("Upgrade"). Keep the first week to the daily loop.

## Week-by-week

| Week | Visit / call | Focus |
| --- | --- | --- |
| 0 | Onboarding (in person) | First real sale, expense, credit customer. |
| 1 | In person or call (10 min) | Did they use it daily? What stopped them? Fix friction on the spot. Check sync sign-in. |
| 2 | Call (10 min) + data check | Habit and credit usage. Staff invite for the 2–3 multi-staff shops. |
| 3 | No visit (message check-in) | Let them run unassisted; log any support messages. |
| 4 | In person (20 min) | Structured interview (below), demo of reminders/backup if relevant, price/willingness questions. |

## Metrics — what to look at and where

The app keeps usage events **on the device** (`trackEvent` → IndexedDB `analytics` table, only when the user turns on "Error & usage reporting") and has no central product-analytics pipeline yet. For the pilot, combine the on-device signals with your visit notes:

| Metric | How to observe |
| --- | --- |
| First sale within 24h | On-device event `first_sale` (Settings → Error & usage reporting on) and Today list at the week-1 visit. |
| Active days / week | Count days with entries at each visit, or `session_start` events if reporting is on. |
| Transactions per active day | Today/History list count at visit; `transaction_created` events. |
| Credit usage | Presence of customers with balances + `credit_added`, `payment_recorded` events. |
| Staff invited / device approved | Team screen; `staff_added`, `staff_join_complete`, `device_approved`. |
| Telegram linked / reminders | Customer Telegram link screen; `telegram_linked`. |
| Sharing / reports | Report share and `report_shared`. |
| Problems | `sale_workspace_save_error` events and any error toast the shop reports. |

Record each shop's weekly numbers in one simple sheet (shop, week, active days, entries, credit use, sync/Telegram on, issues). If a shop agrees, turn on "Error & usage reporting" so events are stored on-device; never enable it silently.

## Week-4 interview (15 min, record answers verbatim in Amharic)

1. What did you use it for this month? What did you still write on paper?
2. Show me the last time something went wrong or you got confused.
3. If the phone was lost today, what would you lose? Would you pay for cloud backup? How much per month?
4. Do you send reminders to customers who owe you? How? Would you send one from Gebya with your payment options?
5. Would your bank/microfinance accept this record as proof of sales? Would you share it?
6. Would you recommend it to another shop? To whom?
7. Price probe (only if they see value): "If Gebya cost X birr per month for reminders + backup + unlimited staff, would you pay?" Test 50 / 100 / 200 ETB anchors in different shops.

## Support and escalation

- Define one support channel (Telegram or phone) and one responder; log every issue with shop, date, what happened, screenshot if possible.
- **Stop-ship list** (fix before adding any new shop): data loss, wrong balance, inability to save a sale, login/sync dead-end, garbled Amharic on a screen they use.
- Known honest answers: "Upgrade" does not charge (no payment is taken); sync/backup snapshots are per user; restore replaces local data.

## Exit report (one page)

After week 4 write: shops onboarded / active at week 4, goal results vs thresholds above, top 5 friction points with evidence, top 3 feature requests, willingness-to-pay notes, and a go/no-go recommendation for D1 (who pays) and D2 (pay link in reminders).
