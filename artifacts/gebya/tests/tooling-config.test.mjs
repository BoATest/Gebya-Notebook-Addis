/**
 * Tooling config guard (T-1 / T-2).
 *
 * Playwright and vitest share the `tests/` directory. Vitest specs that use
 * the `.spec.ts` extension must be (a) included in vitest.config.ts and
 * (b) ignored in playwright.config.ts. When the two drift apart:
 *   - a vitest spec missing from testIgnore aborts `pnpm test:e2e` during
 *     collection ("test.describe() called here"), and
 *   - a vitest spec missing from vitest `include` silently never runs in CI
 *     (the label specs used to be orphaned like this).
 *
 * This test reads both config files as text (no build step needed) and fails
 * when a vitest `.spec.ts` is not present on both sides.
 *
 * Run: pnpm exec vitest run tests/tooling-config.test.mjs
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(here, '..');

const vitestConfig = readFileSync(path.join(appDir, 'vitest.config.ts'), 'utf8');
const playwrightConfig = readFileSync(path.join(appDir, 'playwright.config.ts'), 'utf8');
const pkg = JSON.parse(readFileSync(path.join(appDir, 'package.json'), 'utf8'));

const VITEST_SPEC_RE = /'tests\/([a-zA-Z0-9_-]+\.spec\.ts)'/g;
const PW_IGNORE_RE = /'\*\*\/([a-zA-Z0-9_-]+\.spec\.ts)'/g;

const vitestSpecs = [...vitestConfig.matchAll(VITEST_SPEC_RE)].map((m) => m[1]);
const pwIgnored = [...playwrightConfig.matchAll(PW_IGNORE_RE)].map((m) => m[1]);

describe('test runner configuration', () => {
  it('lists at least the known vitest specs in vitest include', () => {
    expect(vitestSpecs).toEqual(expect.arrayContaining([
      'duration-format.spec.ts',
      'labels-onboarding.spec.ts',
      'labels-settings.spec.ts',
      'labels-transaction-form.spec.ts',
      'notification-groups.spec.ts',
      'permissions-store.spec.ts',
      'setup-readiness.spec.ts',
    ]));
  });

  it('every vitest .spec.ts is included in vitest include', () => {
    // Any spec that imports vitest is a unit spec and must be included.
    for (const spec of vitestSpecs) {
      expect(existsSync(path.join(here, spec)), `${spec} listed in vitest include but missing`).toBe(true);
    }
  });

  it('every vitest .spec.ts is ignored by Playwright', () => {
    const missing = vitestSpecs.filter((spec) => !pwIgnored.includes(spec));
    expect(missing, `add these to playwright.config.ts testIgnore: ${missing.join(', ')}`).toEqual([]);
  });

  it('does not ignore a Playwright spec that does not exist', () => {
    const stale = pwIgnored.filter((spec) => !existsSync(path.join(here, spec)));
    expect(stale, `stale entries in playwright testIgnore: ${stale.join(', ')}`).toEqual([]);
  });

  it('does not ignore specs that are not vitest specs', () => {
    const stray = pwIgnored.filter((spec) => !vitestSpecs.includes(spec));
    expect(stray, `playwright testIgnore entries that are not run by vitest: ${stray.join(', ')}`).toEqual([]);
  });

  it('no package script points at a spec file that does not exist', () => {
    const broken = [];
    for (const [name, cmd] of Object.entries(pkg.scripts || {})) {
      for (const m of String(cmd).matchAll(/tests\/[a-zA-Z0-9_./-]+\.spec\.ts/g)) {
        if (!existsSync(path.join(appDir, m[0]))) broken.push(`${name} -> ${m[0]}`);
      }
    }
    expect(broken, `remove or fix these scripts: ${broken.join('; ')}`).toEqual([]);
  });
});
