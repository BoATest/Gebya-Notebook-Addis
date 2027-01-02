import { expect, test, type Page } from '@playwright/test';

async function onboardFreshShop(page: Page) {
  await page.addInitScript(() => localStorage.setItem('gebya_lang', 'en'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem('gebya_lang', 'en');
    await new Promise<void>((resolve) => {
      const request = window.indexedDB.deleteDatabase('GebyaDB');
      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
      request.onblocked = () => resolve();
    });
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /shop owner/i }).click();
  await page.getByPlaceholder(/enter your name/i).fill('CTA Test Shop');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByText(/cta test shop/i).first()).toBeVisible({ timeout: 20000 });
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

async function expectSingleSaleSurface(page: Page) {
  await expect(page.getByRole('heading', { name: 'New Sale' })).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'New Sale' })).toBeVisible();
  await expect(page.getByRole('button', { name: /save & next/i })).toHaveCount(1);
  await expect(page.getByRole('button', { name: /save & next/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Record a Sale' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Record your first sale' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'New Sale' })).toHaveCount(0);
  const moreEntries = page.getByRole('group', { name: 'More entries' });
  await expect(moreEntries.getByRole('button', { name: 'Expense', exact: true })).toBeVisible();
  await expect(moreEntries.getByRole('button', { name: 'Credit', exact: true })).toBeVisible();
}

for (const viewport of [{ width: 360, height: 800 }, { width: 390, height: 844 }, { width: 1280, height: 900 }]) {
  test(`Today has one primary New Sale action at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.route('**/api/**', (route) => route.abort());
    await onboardFreshShop(page);
    await expectSingleSaleSurface(page);
    await expectNoHorizontalOverflow(page);

    // Populated state keeps the same single inline form.
    await page.getByLabel('Amount', { exact: true }).first().fill('125');
    await page.getByRole('button', { name: /save & next/i }).first().click();
    await expect(page.getByText('125', { exact: false }).first()).toBeVisible();
    await expectSingleSaleSurface(page);
    await expectNoHorizontalOverflow(page);
  });
}

test('secondary Expense action remains reachable from Today', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route('**/api/**', (route) => route.abort());
  await onboardFreshShop(page);
  await page.getByRole('button', { name: 'Expense', exact: true }).click();
  await expect(page.getByRole('heading', { name: /expense/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back' })).toBeVisible();
  await expect(page.getByRole('button', { name: /save expense/i })).toBeVisible();
});

test('Amharic Today keeps one New Sale heading and localized secondary actions at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route('**/api/**', (route) => route.abort());
  await onboardFreshShop(page);
  await page.getByRole('button', { name: /switch to amharic/i }).click();
  await expect(page.getByRole('heading', { name: 'አዲስ ሽያጭ' })).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'አዲስ ሽያጭ' })).toBeVisible();
  const moreEntries = page.getByRole('group', { name: 'ተጨማሪ ምዝገቦች' });
  await expect(moreEntries.getByRole('button', { name: 'ወጪ', exact: true })).toBeVisible();
  await expect(moreEntries.getByRole('button', { name: 'ዱቤ', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /ሽያጭ ምዝግብ/ })).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});
