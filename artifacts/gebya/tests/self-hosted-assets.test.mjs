/**
 * S-7 contract: Noto Sans Ethiopic is self-hosted as subsetted woff2 files,
 * the external Google Fonts request is gone, and the merchant service-worker
 * precache excludes standalone bank/admin/Sentry surfaces.
 *
 * Run: pnpm --filter @workspace/gebya exec vitest run tests/self-hosted-assets.test.mjs
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(here, '..');
const read = (rel) => readFileSync(path.join(appDir, rel), 'utf8');

const indexHtml = read('index.html');
const indexCss = read('src/index.css');
const viteConfig = read('vite.config.ts');

describe('self-hosted fonts (S-7)', () => {
  it('index.html has no Google Fonts request and preloads the Ethiopic face', () => {
    expect(indexHtml).not.toContain('fonts.googleapis.com');
    expect(indexHtml).not.toContain('fonts.gstatic.com');
    expect(indexHtml).toMatch(
      /<link\s+rel="preload"\s+href="\/src\/assets\/fonts\/noto-sans-ethiopic-ethiopic\.woff2"\s+as="font"\s+type="font\/woff2"\s+crossorigin\s*\/?>/,
    );
    expect(indexHtml).toContain('<html lang="am">');
  });

  it('declares the three local subset faces with swap and the 400-700 weight range', () => {
    const faces = indexCss.match(/@font-face\s*\{[\s\S]*?\}/g) || [];
    expect(faces).toHaveLength(3);
    for (const face of faces) {
      expect(face).toContain('font-family: "Noto Sans Ethiopic"');
      expect(face).toContain('font-weight: 400 700');
      expect(face).toContain('font-display: swap');
      expect(face).toMatch(/src: url\("\.\/assets\/fonts\/noto-sans-ethiopic-[a-z-]+\.woff2"\) format\("woff2"\)/);
      expect(face).toContain('unicode-range:');
      expect(face).not.toMatch(/https?:\/\//);
    }
    expect(indexCss).not.toContain('fonts.googleapis.com');
    expect(indexCss).not.toContain('fonts.gstatic.com');
  });

  it('ships valid subsetted woff2 files and the OFL license', () => {
    const files = [
      'src/assets/fonts/noto-sans-ethiopic-ethiopic.woff2',
      'src/assets/fonts/noto-sans-ethiopic-latin.woff2',
      'src/assets/fonts/noto-sans-ethiopic-latin-ext.woff2',
    ];
    let total = 0;
    for (const rel of files) {
      const full = path.join(appDir, rel);
      expect(existsSync(full), `${rel} missing`).toBe(true);
      const bytes = readFileSync(full);
      expect(bytes.subarray(0, 4).toString('ascii')).toBe('wOF2');
      const size = statSync(full).size;
      expect(size).toBeLessThan(250 * 1024);
      total += size;
    }
    // Google's three subsets total ~247 KB versus 343 KB per full TTF.
    expect(total).toBeLessThan(260 * 1024);
    expect(read('src/components/PayPage.jsx')).not.toContain("'Inter', 'Noto Sans Ethiopic'");
    expect(existsSync(path.join(appDir, 'src/assets/fonts/OFL.txt'))).toBe(true);
  });

  it('service worker precache excludes bank, admin-only, Sentry and Google font routes', () => {
    expect(viteConfig).not.toContain('fonts.googleapis.com');
    expect(viteConfig).not.toContain('fonts.gstatic.com');
    expect(viteConfig).not.toContain('google-fonts-cache');
    expect(viteConfig).toContain('globIgnores: [');
    for (const pattern of [
      'bank.html',
      'assets/bank-*.js',
      'assets/Admin*.js',
      'assets/admin-*.js',
      'assets/OwnerActivityDashboard-*.js',
      'assets/SupportPanel-*.js',
      'assets/SimpleAnalytics-*.js',
      'assets/CrossShopCurationQueue-*.js',
      'assets/vendor-sentry-*.js',
    ]) {
      expect(viteConfig).toContain(`"${pattern}"`);
    }
    expect(viteConfig).toContain('navigateFallbackDenylist:');
    expect(viteConfig).toContain('if (id.includes("node_modules/@sentry")) return "vendor-sentry";');
  });

  it('apiFetch is decoupled from Dexie/authStore so bank does not load merchant DB', () => {
    const apiFetch = read('src/utils/apiFetch.js');
    expect(apiFetch).not.toContain('../stores/authStore');
    expect(apiFetch).not.toContain('../db');
    expect(read('src/utils/shared-ui.jsx')).not.toContain('../stores/authStore');
    expect(read('src/components/BankDashboard.jsx')).toContain("from '../utils/apiFetch.js'");
    expect(read('src/stores/authStore.js')).toContain('setApiBusinessIdGetter');
  });
});
