# NEW_AMHARIC_STRINGS.md — strings authored during Release 1

Owner + one Merkato user review these before Release 2 (Phase 1 answer Q12).
Every string below was authored or repaired in R1. Repairs are composed from
tokens already present in the repo (checked against `src/context/dictionaries.js`
and existing user-facing strings) — nothing is machine-translated.

## 1. Corrupted-string repairs (user-facing damage, fixed immediately per Q12)

| File | Repaired to | Was (damage) |
|---|---|---|
| `src/components/settings/NotificationPreferences.jsx` | `ወደ ነባሪ ተመልሷል` (reset-done toast) | `ደ砾ንን ተመልሷል` — CJK U+783E |
| `src/components/settings/NotificationPreferences.jsx` | `ተሰጠ ብር` (Credit Given) | `নISED ብር` — Bengali U+09A8 |
| `src/components/settings/NotificationPreferences.jsx` | `እስከ` (Until label; dictionary token `እስከ`) | `_until` placeholder |
| `src/components/AdminShopDetail.jsx` | `አዲስ` (new) | `አկնա` — Armenian U+056F |
| `src/components/BankDataSharing.jsx` | `ዳሸን ባንክ` (Dashen Bank) | `ዳшен ባንክ` — Cyrillic U+0448 |
| `src/components/settings/BackupDataPanel.jsx` | `መደቃቀፋ ተሳክቷል` (backup done) | `መደቃቀፋ ተሳክኩᏅ` — U+13CF |
| `src/utils/useAutoBackup.js` | `በሂሳብ ቤት መደቃቀፋ ተሳክቷል` | `... ተሳክኩᏅ` — U+13CF |
| `src/utils/customerMetrics.js` | `በጣም ጥሩ` (Excellent grade) | `ተሻшли` — Cyrillic U+0448 |
| `src/components/settings/CatalogPanel.jsx` | `+ አስቀምጥ` (ASCII plus) | `＋ አስቀምጥ` — fullwidth U+FF0B |

## 2. Reminder frequency reconciliation (verified engine set)

The reminder engine (`api-server/src/routes/reminders.ts` +
`services/reminderScheduler.ts`) supports **daily / weekly / disabled only**.
There is no `monthly` — the UI no longer shows or offers it.

| File | String | Meaning |
|---|---|---|
| `src/components/settings/ReminderSettings.jsx` | `በየቀኑ` | Daily (repaired: was `በየኑ`, missing ቀ) |
| `src/components/settings/ReminderSettings.jsx` | `በየቀኑ ማስታወቂያ ይላካል` | Daily subtitle (repaired garbled suffix) |
| `src/components/settings/ReminderSettings.jsx` | `በየሳምንቱ ማስታወቂያ ይላካል` | Weekly subtitle (new) |
| `src/components/settings/ReminderSettings.jsx` | `ድግግሞሽ:` / `ድግግሞሽ` | Frequency label (dictionary `frequency`) |
| `src/components/settings/ReminderSettings.jsx` | `ከዘገዬ ቀን በ1-7 ቀን ውስጥ ይላካል` | Sends within 1–7 days of the due date (repaired garbled description) |
| `src/components/settings/ReminderSettings.jsx` | `ድግግሞሽ ተስተካክሏል` | Frequency updated toast |
| `src/components/settings/ReminderSettings.jsx` | `ማስተካከል አልተሳካም` | Update failed toast (copied from the existing toggle-error string) |

## 3. Dubie card copy (R1 scope: copy fix only)

| File | String | Meaning |
|---|---|---|
| `src/components/settings/DubieRulesPanel.jsx` | `ራስ-ሰር ማስታወቂያ በቅንብሮች → ውሂብ ይተዳደራል።` | Automatic reminders are managed in Settings → Data. **Now a real tab-switching button** (Gate A fold-in). |
| `src/components/settings/tabs/MoneyTab.jsx` | `የዘገዬ ጊዜ · ማስታወቂያ በውሂብ ውስጥ` | Overdue threshold · reminders in Data tab (card subtitle) |

## 4. Gate A additions (Release 1.5)

| File | String | Meaning |
|---|---|---|
| `src/components/settings/ReminderSettings.jsx` | `ራስ-ሰር ማስታወቂያ ተዘግቷል። ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ።` | Shown when reminders are off: explains the consequence and points at the manual remind flow (tokens: `ራስ-ሰር ማስታወቂያ` ✅, `ተዘግቷል` ✅, `ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ` ✅ DataTab FAQ). |

English: "Automatic reminders are off. You can still remind a customer
from their page."

English counterparts for review: "Automatic reminders are managed in
Settings → Data." and "Overdue threshold · reminders in Data tab".

## Notes for reviewers

- `ተስተካክሏል` ("has been corrected/updated") is the repo's existing toast verb
  (`dictionaries.js: toastCustomerUpdated`); `ድግግሞሽ` is the dictionary's
  `frequency`. The combination in the frequency toast is new — please confirm
  it reads naturally in Merkato Amharic.
- `payment_confirmed` was removed as a separate settings row: the server maps
  both `payment` and `payment_confirmed` to the same preference column
  (`paymentPrefs`), so owners saw two rows that always changed together.

## Label-review MUST FIX — live UI corrections (owner-ordered)

Two objective errors found by the label review were live in shipped UI and
fixed byte-exactly in source (same class as the mojibake finds; process rule
now requires a reviewer pass before ANY label wires):

- `የይምት` → `የሚስጥር` ("password"): የይምት is an insult. 18 occurrences —
  `PasswordSettings.jsx` ×14, `AuthRequiredPrompt.jsx` ×4 (the login prompt —
  every Amharic user sees this).
- `ጌብያ` → `ገበያ` (brand misspelling): 3 occurrences — `OnboardingScreen.jsx`,
  `PwaInstallPanel.jsx`, `DataTab.jsx` ("About Gebya"). Brand rule: shell brand
  stays "Gebya" (Latin); `ገበያ` allowed inside Amharic copy.

### RESOLVED in source — native reviewer still to confirm

The `መዲዛ` and `አስudya` gibberish previously catalogued here has been removed
from live source. `PasswordSettings.jsx`, `AuthRequiredPrompt.jsx`,
`JoinPage.jsx`, `TransactionForm.jsx`, and the other screens converted to
co-located `COPY` objects now use natural Amharic composed from existing
reviewed vocabulary; `AuthGate.jsx`'s brand misspelling was corrected to
`ገበያ`. The regenerated `docs/TRANSLATION-REVIEW-PACKET.md` reports 0
`[NEEDS-FIX]` entries.

`R2-LABELS-DRAFT.md`'s "Gibberish inventory" is retained as the historical
pre-fix snapshot and should not be wired verbatim. The replacement sentences
still need a Merkato native-speaker review before pilot rollout.

## 5. Onboarding phone-conflict panel (`POST /shops` 409 guard)

New copy authored for the client half of the phone-takeover guard: when the
number is already registered the server refuses with
`409 PHONE_ALREADY_REGISTERED` and `OnboardingScreen.jsx` now stops on the form
instead of falling into the offline path. Each AM line below was written from
its EN anchor in `src/labels/onboarding.js` (no machine translation), but has
**not** had the review pass the header asks for.

| File | String | Meaning |
|---|---|---|
| `src/labels/onboarding.js` (`phoneConflictTitle`) | `ይህ ስልክ ቁጥር ቀድሞ ተመዝግቧል` | This phone number is already registered |
| `src/labels/onboarding.js` (`phoneConflictMsg`) | `ይህ ቁጥር በሌላ ማስታወሻ ጥቅም ላይ ስለሚውል ይህ አልተፈጠረም። ያለ ቁጥር ይቀጥሉ፣ ወይም ሌላ ቁጥር ያስገቡ።` | Another notebook already uses this number, so this one was not created. Continue without the number, or enter a different one. |
| `src/labels/onboarding.js` (`phoneConflictContinue`) | `ያለ ቁጥር ቀጥሉ` | Continue without number (primary CTA) |
| `src/labels/onboarding.js` (`phoneConflictChange`) | `ቁጥር ይቀይሩ` | Change number (secondary CTA) |

Reviewer focus: `ማስታወሻ` is the established word for "notebook" in this screen
(`formTitle`), and the panel must not read as a network failure — that is the
whole point of the fix. Buttons must stay short enough for one line at
`text-xs` on a small Android viewport.
