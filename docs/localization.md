# Localization and copy review

This document records how Gebya keeps English and Amharic copy consistent and
what reviewers should check when a new user-facing string is added. It is the
working companion to `docs/TRANSLATION-REVIEW-PACKET.md` and
`docs/AMHARIC_TRANSLATION_INVENTORY.md`.

## Canonical terminology

| Concept | English | Amharic | Notes |
| --- | --- | --- | --- |
| Currency unit | `birr` | `ብር` | Human-facing UI, reports, stories, share text, and customer notifications use one space between the amount and unit: `1,200.00 birr` / `1,200.00 ብር`. |
| Credit / debt | `Dubie` when naming the product concept; `credit` or `owed` in plain sentences | `ዱቤ` | Existing product copy uses `Dubie` in several places; keep it only where it is a feature name. |
| Privacy masking | `••••` | `••••` | Mask the whole amount including the unit; do not render a currency label next to bullets. |

`ETB` is an ISO code for machine-readable payloads and external ledger
identifiers. Do not add it to new human-facing UI copy. Amounts, unit
formatting, and localized unit labels live in
`artifacts/gebya/src/utils/currency.js` (`currencyLabel`, `formatCurrency`),
backed by `labels/shared.js`. Currency wording in customer Telegram ledger
notifications follows the same `birr` spelling.

## Inventory and reviewed scope

The repository-wide inventory is generated with `node scripts/audit/build.cjs`
from the repository root. The generated packet in
`docs/TRANSLATION-REVIEW-PACKET.md` catalogues every Amharic-bearing string by
file, line, and source shape (`inline-ternary`, `amharic-only`,
`dictionary-key`, `t-helper`, `locale-object`, and `label-object`), with review
status. As of the latest generated packet the inventory contains roughly 2,500
entries; the packet header is authoritative for exact counts after any
regeneration.

This pass removed avoidable inline currency branches from the main Today,
Credit, Report, History, settlement, handover, supplier, notification, admin,
and transaction surfaces and routed them through the shared currency helper.
The remaining inline language branches are tracked by the packet and by
`scripts/check-inline-i18n.mjs`; new English-mode leaks should be fixed rather
than added to the allowlist.

Intentional exceptions:

- The language toggle displays `አማ` / `አማርኛ` while the UI is in English so a
  user can switch back. `scripts/check-inline-i18n.mjs` allowlists only these
  labels.
- Machine-readable API fields, database column names, and stored sync payloads
  keep their existing `_birr` / `ETB` snake-case identifiers. Renaming storage
  keys is a separate migration and must not be coupled to copy fixes.
- Amharic numerals are written with Western digits in the current UI. Amharic
  noun plurality after a numeral is agreed per string with a native reviewer;
  invariant nouns such as `መዝገብ` are acceptable and should be documented next
  to the string when reviewers decide to keep them.

## Pluralization and grammar

English count strings use `utils/plural.js` or dictionary singular/plural
keys. Check the verb as well as the noun:

- `1 customer owes you` / `2 customers owe you`
- `1 sale` / `2 sales`; `1 entry` / `2 entries`
- `All good — 1 sale, ...` / `All good — 2 sales, ...`

Do not build English plural forms with a blanket `s` when the word changes
(`entry` -> `entries`); pass the plural form explicitly. Store singular and
plural dictionary keys next to each other when a string is shared across
screens. Amharic uses the translated form agreed in the dictionary; keep
invariant nouns next to the key rather than forcing an English plural suffix.

## Verification

Run these from `artifacts/gebya` after copy or currency changes:

```bash
pnpm run lint:i18n
pnpm exec vitest run tests/currency.test.mjs tests/customerTelegram.test.mjs
node --test tests/shopStory.test.mjs
pnpm run typecheck && pnpm run build
node scripts/run-playwright-isolated.mjs 4231 tests/i18n-english-mode.spec.ts tests/customer-ledger.spec.ts --project=chromium --reporter=line
```

`tests/currency.test.mjs` locks the English/Amharic unit labels and spacing.
`tests/currency.test.mjs` and `tests/shopStory.test.mjs` cover plural helper
behavior and story copy in both languages. `tests/i18n-english-mode.spec.ts`
guards English-mode screens against Ethiopic leaks, including the customer
detail tabs, entry forms, and settings sub-tabs. Update Playwright assertions
that match old `ETB` or unspaced `170.00birr` strings when a surface migrates.

## Translation review checklist

- [ ] Put reusable copy in `context/dictionaries.js` or `labels/*`; do not add a
      new one-off `lang === 'am' ? ...` branch unless it is a documented
      intentional exception.
- [ ] Add both English and Amharic values, or a localized dictionary key, in the
      same change. Keep placeholder names and punctuation consistent.
- [ ] Have a native Amharic reviewer confirm meaning, register, and terminology
      before claiming the string is verified; mark draft strings for review.
- [ ] Check currency: `birr` / `ብር`, one space before the unit, and no `ETB` in
      new human-facing UI copy. Privacy mode must hide the unit too.
- [ ] Check number, plural noun, and verb agreement in English; check the
      Amharic noun decision and do not leak an English word into Amharic.
- [ ] Check that dates, Ethiopian calendar labels, and time-of-day words use the
      existing localized helpers rather than hardcoded English.
- [ ] Run the checks above and add or update a focused unit/Playwright
      assertion for any newly migrated surface.
- [ ] Regenerate the translation review packet when the inventory changes and
      note any intentional exception in this file or the packet.
