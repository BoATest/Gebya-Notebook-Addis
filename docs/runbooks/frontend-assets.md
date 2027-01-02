# Frontend Assets, Fonts, and Precache Runbook

Use this runbook when changing fonts, CSP directives, Vite chunking, service-worker precache rules, or the standalone bank/admin bundles.

## Self-hosted fonts

The merchant app and `/pay` render Amharic with **Noto Sans Ethiopic**. The font is no longer requested from Google Fonts.

- Files live in `artifacts/gebya/src/assets/fonts/`:
  - `noto-sans-ethiopic-ethiopic.woff2` — 198,324 bytes (Ethiopic subset)
  - `noto-sans-ethiopic-latin.woff2` — 31,232 bytes (Latin subset)
  - `noto-sans-ethiopic-latin-ext.woff2` — 17,200 bytes (Latin Extended subset)
  - `OFL.txt` — SIL Open Font License from the upstream [notofonts/ethiopic](https://github.com/notofonts/ethiopic) repository (`https://raw.githubusercontent.com/notofonts/ethiopic/main/OFL.txt`)
- Total committed font payload: **246,756 bytes (~241 KiB)**. The three files are variable woff2 subsets served by Google Fonts v50 for the Ethiopic, Latin, and Latin Extended `unicode-range` blocks.
- Provenance: downloaded from the Google Fonts CSS v50 response for `Noto Sans Ethiopic:wght@400;500;600;700` (`https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;500;600;700&display=swap`) and checked in so builds and offline use do not depend on a third party.
- `src/index.css` declares all three faces with `font-weight: 400 700`, `font-display: swap`, local `url("./assets/fonts/...")` sources, and the matching `unicode-range` values.
- `index.html` preloads only the critical Ethiopic subset (`rel="preload" as="font" type="font/woff2" crossorigin`) and sets `<html lang="am">` to match the app's default locale.
- `src/components/PayPage.jsx` uses the same font stack, without the old `Inter` fallback.
- To refresh or subset the font: regenerate woff2 files with the `OFL.txt` license intact, update sizes/ranges in `src/index.css`, keep the index.html preload pointed at the Ethiopic subset, and update `tests/self-hosted-assets.test.mjs` if filenames or counts change.

### CSP lockstep

The production CSP must stay same-origin for styles and fonts:

- `style-src 'self' 'unsafe-inline'`
- `font-src 'self' data:`

`artifacts/gebya/securityHeaders.mjs` and `artifacts/gebya/vercel.json` must be edited together, and `tests/security-headers.test.mjs` asserts that the CSP has no `fonts.googleapis.com` or `fonts.gstatic.com` origins. `tests/self-hosted-fonts.spec.ts` also checks the served CSP header.

## Vite chunks and precache policy

The merchant service worker precaches only the merchant shell, merchant lazy chunks, icons/manifest, and self-hosted fonts. Bank and admin-only surfaces stay out of the merchant precache:

- `vite.config.ts` Workbox `globIgnores` excludes:
  - `bank.html`, `assets/bank-*.js`
  - `assets/Admin*.js`, `assets/admin-*.js`
  - `assets/OwnerActivityDashboard-*.js`, `assets/SupportPanel-*.js`, `assets/SimpleAnalytics-*.js`, `assets/CrossShopCurationQueue-*.js`
  - `assets/vendor-sentry-*.js`
- `navigateFallbackDenylist` prevents the merchant SPA fallback from serving for `/admin` and `/bank.html`.
- `AdminMetricsView` and `CrossShopCurationQueue` are lazy-loaded from `AdminPanel.jsx`; admin panels only download when opened.
- The bank portal is online-only and intentionally not precached. It imports `apiFetch` from `src/utils/apiFetch.js`, which has no Dexie/authStore dependency. `src/stores/authStore.js` registers the business-id getter once at startup. Do not re-import `authStore` or `db` from `shared-ui.jsx` or `apiFetch.js`; that would pull the merchant IndexedDB layer into the bank bundle again.
- If you add a new admin-only lazy chunk, add its filename pattern to `globIgnores` and to the static guard in `tests/self-hosted-assets.test.mjs`, and verify it is absent from `dist/public/sw.js`.

### Sentry loading

- `src/sentry.ts` dynamically imports `@sentry/react` instead of statically importing the SDK. With no `VITE_SENTRY_DSN`, Rollup tree-shakes the SDK out of the build.
- With `VITE_SENTRY_DSN` configured, the SDK is emitted as `assets/vendor-sentry-*.js` (manual chunk) and loaded asynchronously; it is excluded from the merchant precache.
- `ErrorBoundary.jsx` reports through `reportException()` so it does not statically or dynamically import the Sentry namespace. Keep new error-reporting call sites on that helper.
- Verify both build modes when changing this code: `pnpm --filter @workspace/gebya build` (no DSN) and a local build with a dummy `VITE_SENTRY_DSN` to confirm `vendor-sentry-*.js` exists and is not in `sw.js`.

## Measured impact (2027-01-02, local production build)

Measured with `vite preview`, Chromium mobile emulation (390x844, DPR 2, fresh context, service worker blocked for cold network timing). Baseline was the build after P1 #88 (commit `2387459`); after is the #89 build. Absolute timings are single-run local values and should be treated as directional.

| Metric | Before | After | Change |
| --- | ---: | ---: | ---: |
| Cold network transfer, all requests (CDP encoded bytes) | 598,826 B | 580,386 B | -18,440 B (-3.1%) |
| Cold request count | 26 | 24 | -2 |
| Third-party font requests | 3 (Google CSS + 2 woff2) | 0 | -3 |
| Amharic FCP / LCP | 360 / 360 ms | 348 / 348 ms | -12 / -12 ms |
| English FCP / LCP | 204 / 304 ms | 204 / 288 ms | 0 / -16 ms |
| Merchant precache entries | 70 | 62 | -8 |
| Merchant precache size (PWA output) | 2,098.54 KiB | 1,752.63 KiB | -345.91 KiB (-16.5%) |
| Main bundle raw / gzip | 484.58 / 134.29 kB | 481.33 / 131.16 kB | -3.25 / -3.13 kB |
| Duplicate Sentry namespace chunk | 445,657 B raw / 148,140 B gzip | none | removed |
| Bank portal JS loaded | 371,082 B (4 files, incl. db + shared-ui) | 198,980 B (3 files) | -172,102 B (-46.4%) |
| Sentry chunk when DSN configured | not verified in baseline | 482.62 kB in `vendor-sentry` (160.13 kB gzip), excluded from precache | separate async chunk |

The baseline third-party font payload was 1,027 bytes of Google CSS + 198,551 + 31,772 bytes of woff2 (CDP bytes); after, the local font responses are 199,327 + 32,233 bytes including local response headers, with no external origin. The later same-origin network cost is slightly higher only because local response headers are counted; the request count and third-party dependency are reduced, and the CSS request is gone. Offline after a service-worker install renders both Amharic (`html[lang=am]`) and English (`html[lang=en]`, `body[data-lang=en]`) from precache; the only expected offline failures are `/api/auth/me` and `/api/auth/refresh`.

## Verification checklist

Run from the repository root with Node 22/pnpm available:

```bash
pnpm --filter @workspace/gebya typecheck
pnpm --filter @workspace/gebya lint:i18n
ALLOWED_ORPHANS=src/components/BankDashboard.d.ts,src/types/jsx-modules.d.ts,src/types/pwa-register.d.ts pnpm --filter @workspace/gebya check:orphans
pnpm --filter @workspace/gebya exec vitest run
pnpm --filter @workspace/gebya build
cd artifacts/gebya && node scripts/run-playwright-isolated.mjs 4188 \
  tests/settings-tabs.spec.ts \
  tests/design-regression-smoke.spec.ts \
  tests/i18n-english-mode.spec.ts \
  tests/single-sale-cta.spec.ts \
  tests/cookie-auth.spec.ts \
  tests/self-hosted-fonts.spec.ts \
  --project=chromium --reporter=line
```

`tests/self-hosted-assets.test.mjs` is the fast static contract (no Google links, local font files/OFL, swap/preload, CSP, Workbox exclusions, `apiFetch` decoupling). `tests/self-hosted-fonts.spec.ts` is the browser acceptance check: cold load local woff2 + CSP, offline AM/EN reload, and bank portal not loading `db-*` or `shared-ui`. The PR CI curated Playwright command in `.github/workflows/ci.yml` includes this spec.

For manual inspection after a build:

```bash
pnpm --filter @workspace/gebya serve
# inspect generated precache list
node -e "const s=require('fs').readFileSync('artifacts/gebya/dist/public/sw.js','utf8'); console.log((s.match(/url:\"[^\"]+\"/g)||[]).length, 'precache URLs')"
```

Expected: build output `precache 62 entries` (with the current asset set; size ~1,752.63 KiB), `dist/public/sw.js` contains no `bank-`, `Admin`, `admin-`, `OwnerActivityDashboard`, `SupportPanel`, `SimpleAnalytics`, `CrossShopCurationQueue`, or `vendor-sentry` URLs, and `dist/public/index.html` preloads a hashed `/assets/noto-sans-ethiopic-ethiopic-*.woff2`.
