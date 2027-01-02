import { test, expect } from '@playwright/test';

/**
 * S-7: self-hosted fonts, no third-party font requests, offline AM/EN render,
 * and bank portal isolation from merchant DB assets.
 */

test.describe('self-hosted fonts and asset surfaces', () => {
  test('cold load fetches local woff2 only and CSP is same-origin', async ({ page }) => {
    const externalUrls: string[] = [];
    const fontResponses: { url: string; status: number }[] = [];
    page.on('request', (req) => {
      const host = new URL(req.url()).hostname;
      if (host === 'fonts.googleapis.com' || host === 'fonts.gstatic.com') externalUrls.push(req.url());
    });
    page.on('response', (res) => {
      if (res.url().includes('/assets/noto-sans-ethiopic-') && res.url().endsWith('.woff2')) {
        fontResponses.push({ url: res.url(), status: res.status() });
      }
    });

    const response = await page.goto('/', { waitUntil: 'load' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('#root')).not.toBeEmpty();
    await page.evaluate(() => document.fonts.ready);

    const csp = response?.headers()['content-security-policy'] ?? '';
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
    expect(csp).toContain("font-src 'self' data:");
    expect(csp).not.toContain('fonts.googleapis.com');
    expect(csp).not.toContain('fonts.gstatic.com');

    expect(externalUrls).toEqual([]);
    expect(fontResponses.length).toBeGreaterThan(0);
    for (const r of fontResponses) expect(r.status).toBe(200);

    const state = await page.evaluate(async () => {
      const root = document.querySelector('#root');
      const text = root?.textContent ?? '';
      await document.fonts.load('600 16px "Noto Sans Ethiopic"', 'ገበያ');
      return {
        htmlLang: document.documentElement.lang,
        hasEthiopic: /[\u1200-\u137F]/.test(text),
        fontReady: document.fonts.check('600 16px "Noto Sans Ethiopic"', 'ገበያ'),
        bodyFont: getComputedStyle(document.body).fontFamily,
        resources: performance.getEntriesByType('resource').map((r) => r.name),
      };
    });

    expect(state.htmlLang).toBe('am');
    expect(state.hasEthiopic).toBe(true);
    expect(state.fontReady).toBe(true);
    expect(state.bodyFont).toContain('Noto Sans Ethiopic');
    const fontResources = state.resources.filter((u) => u.endsWith('.woff2'));
    expect(fontResources.length).toBeGreaterThan(0);
    for (const url of fontResources) {
      expect(new URL(url).origin).toBe(new URL(page.url()).origin);
      expect(url).toContain('/assets/noto-sans-ethiopic-');
    }
  });

  test('offline reload renders Amharic and English from precache', async ({ page, context }) => {
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('#root')).not.toBeEmpty();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) {
      await page.reload({ waitUntil: 'load' });
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    }

    await context.setOffline(true);

    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('#root')).not.toBeEmpty();
    await expect(page.locator('html')).toHaveAttribute('lang', 'am');
    await expect.poll(async () => (await page.locator('#root').innerText()).length).toBeGreaterThan(20);
    const amText = await page.locator('#root').innerText();
    expect(/[\u1200-\u137F]/.test(amText)).toBe(true);
    expect(await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('600 16px "Noto Sans Ethiopic"', 'ገበያ');
    })).toBe(true);

    await page.evaluate(() => localStorage.setItem('gebya_lang', 'en'));
    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('#root')).not.toBeEmpty();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('body')).toHaveAttribute('data-lang', 'en');
    await expect.poll(async () => (await page.locator('#root').innerText()).length).toBeGreaterThan(20);
    const enText = await page.locator('#root').innerText();
    expect(enText).toContain('Your shop notebook');
    expect(enText).toContain('Select Account Type');

    await context.setOffline(false);
  });

  test('bank portal does not load merchant DB or shared-ui chunks', async ({ page }) => {
    const assets: string[] = [];
    page.on('request', (req) => {
      const pathname = new URL(req.url()).pathname;
      if (pathname.startsWith('/assets/')) assets.push(pathname);
    });

    await page.goto('/bank.html', { waitUntil: 'load' });
    await expect(page).toHaveTitle('Gebya Bank Portal');
    await expect(page.locator('#root')).toContainText('Gebya Bank Portal');

    expect(assets.some((p) => /\/bank-[^/]+\.js$/.test(p))).toBe(true);
    expect(assets.some((p) => /\/vendor-react-[^/]+\.js$/.test(p))).toBe(true);
    expect(assets.some((p) => /\/db-[^/]+\.js$/.test(p))).toBe(false);
    expect(assets.some((p) => p.includes('shared-ui'))).toBe(false);
  });
});
