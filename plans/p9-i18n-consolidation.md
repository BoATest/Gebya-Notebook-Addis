# P9 — i18n Consolidation Plan

Status: **planned, not started** (the batch only rewrote the two worst screens).

## Problem

- Amharic is the default language (`lang: 'am'`), but most copy lives as inline ternaries: `lang === 'am' ? '…' : '…'` (~990 occurrences across `artifacts/gebya/src`, concentrated in `components/`).
- Only part of the app uses the shared dictionaries (`src/context/dictionaries.js`, `src/labels/*`). Several screens already use local objects (`AuthRequiredPrompt`'s `t`, `PasswordSettings`' `COPY`, `PlanPanel`'s `L`) — that pattern is the right one, but it is not consistent.
- Inline ternaries are hard to review: the Amharic and English sit on the same line, so native reviewers cannot scan a language, and a typo in Amharic is invisible to the `lint:i18n` gate (that gate only checks characters are ASCII + Ethiopic, e.g. it catches Cyrillic/lookalike glyphs, not wrong words).
- Two screens shipped with garbled machine-translated Amharic (`AuthRequiredPrompt.jsx`, `PasswordSettings.jsx`) that no tool caught. Fixed in this batch.

Existing reference material: `docs/AMHARIC_TRANSLATION_INVENTORY.md`, `docs/TRANSLATION-REVIEW-PACKET.md`, `docs/NEW_AMHARIC_STRINGS.md`, `docs/R2-LABELS-DRAFT.md`, `src/labels/`, `tests/labels-*.spec.ts`.

## Approach (incremental, screen by screen)

1. **Pick a screen at a time**, starting with surfaces users see first: onboarding, sign-in/join, Today (sale + expense), Credit (ብድር) add/payment, Settings top-level, Team/Staff.
2. **Extract the screen's strings into a `COPY` object** (`{ am: {…}, en: {…} }`) co-located with the component or in `src/labels/<screen>.js`, mirroring `PasswordSettings.jsx`. Do not convert partially within one component.
3. **Keep keys meaningful and stable**; never reuse a key for two meanings (Amharic needs the noun/verb form to match context — e.g. "order" = order vs command).
4. **Review in Amharic only.** A reviewer reads `COPY.am` as a block without English noise; keep English for reference in a table generated from the object. Record reviewer + date in the PR.
5. **Add unit tests for copy objects** where logic depends on strings (like `tests/labels-transaction-form.spec.ts` exists today) and ensure `lint:i18n` stays green.
6. **Freeze new inline ternaries** in touched files; add a CI metric (count of `lang === 'am'` ternaries) that only goes down, or at least a warning when it increases in a PR. Do not turn on a hard zero-gate until migration is mostly complete.

## Milestones

| Milestone | Scope | Done when |
| --- | --- | --- |
| M0 | This batch: `AuthRequiredPrompt`, `PasswordSettings` rewritten; `plans/` docs. | Merged + native sign-off on those two screens. |
| M1 | Convert the 5 highest-traffic screens to `COPY` objects (auth/join, sale sheet, expense sheet, credit payment, settings root). | No inline `lang === 'am'` in those files; reviewer approved. |
| M2 | Convert remaining `components/settings/*` and `components/shell/*`; add `scripts/i18n-progress.mjs` reporting remaining count. | Progress number tracked per PR; lint green. |
| M3 | Converge on `src/labels/` + `dictionaries.js` only; remove leftover duplicate strings. | Remaining inline ternaries are only non-user-facing/dev logs. |

## Notes / constraints

- Do not change wording for English unless it was wrong; keep the diff to moving strings for untouched copy.
- Preserve interpolation shapes (`${count}`, template literals) — Amharic word order often needs a template function rather than simple concatenation; prefer functions `(n) => \`… ${n} …\`` where numbers are involved.
- Keep Amharic numerals in Latin digits unless the existing screen already uses a specific format; stay consistent with `labels-*` tests.
- The two screens fixed in this batch were rewritten by a non-native reviewer; keep them on the M0 sign-off list before treating them as final.

## Out of scope

- Adding new languages (Tigrinya, Oromo).
- RTL support (not applicable).
- Translating developer logs/console messages.
