import { expect, test, type Page } from '@playwright/test';

async function onboardFreshShop(page: Page) {
  await page.addInitScript(() => localStorage.setItem('gebya_lang', 'en'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem('gebya_lang', 'en');
    await new Promise<void>((resolve, reject) => {
      const request = window.indexedDB.deleteDatabase('GebyaDB');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () => resolve();
    });
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /shop owner/i }).click();
  await page.getByPlaceholder(/enter your name/i).fill('Toast Test Shop');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByText(/toast test shop/i).first()).toBeVisible({ timeout: 20000 });
}

async function recordSimpleSale(page: Page, amount: string) {
  await page.getByLabel('Amount', { exact: true }).first().fill(amount);
  await page.getByRole('button', { name: /save & next/i }).first().click();
}

test('a saved sale shows one consolidated status toast with Undo', async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort());
  await onboardFreshShop(page);
  await recordSimpleSale(page, '125');

  const status = page.getByRole('status');
  await expect(status).toHaveCount(1);
  await expect(status).toHaveAttribute('aria-live', 'polite');
  await expect(status).toHaveAttribute('aria-atomic', 'true');
  await expect(status).toContainText('Sale saved - keep going');
  await expect(status.getByRole('button', { name: 'Undo' })).toBeVisible();

  // The old transient labels must not stack as separate cards.
  await expect(page.getByRole('status')).toHaveCount(1);
  await expect(page.getByText('Saved ✓')).toHaveCount(0);
  await expect(status).not.toContainText('saved on this phone');
});

test('an offline save replaces the previous toast and mentions local storage once', async ({ page, context }) => {
  await page.route('**/api/**', (route) => route.abort());
  await onboardFreshShop(page);
  await context.setOffline(true);
  await recordSimpleSale(page, '80');

  const status = page.getByRole('status');
  await expect(status).toHaveCount(1);
  await expect(status).toContainText('Sale saved - keep going — saved on this phone');
  await expect(status.getByRole('button', { name: 'Undo' })).toBeVisible();
});


test('Amharic saves use localized confirmation and Undo labels', async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort());
  await onboardFreshShop(page);
  await page.getByRole('button', { name: /switch to amharic/i }).click();
  await expect(page.getByRole('button', { name: /switch to english/i })).toBeVisible();

  await page.getByLabel('መጠን', { exact: true }).first().fill('75');
  await page.getByRole('button', { name: /አስቀምጥ · ቀጥል/ }).first().click();

  const status = page.getByRole('status');
  await expect(status).toHaveCount(1);
  await expect(status).toContainText('ሽያጭ ተቀምጧል');
  await expect(status.getByRole('button', { name: 'መልስ' })).toBeVisible();
});
