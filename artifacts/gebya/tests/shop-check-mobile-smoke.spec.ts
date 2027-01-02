import { expect, test } from '@playwright/test';
import { navTab, saveSimpleSale, startFreshOwner } from './e2e-helpers';

test.use({
  viewport: { width: 360, height: 640 },
  isMobile: true,
  hasTouch: true,
  serviceWorkers: 'block',
});
test.setTimeout(120000);

test('Report dashboard is usable on a cramped phone viewport', async ({ page }) => {
  await startFreshOwner(page, 'Mobile Shop');
  await saveSimpleSale(page, '1200', 'Coffee beans');
  await expect(page.getByRole('status')).toContainText(/sale saved/i);

  await navTab(page, 'Report').click();

  await expect(page.getByText('SHOP STATUS')).toBeVisible();
  await expect(page.getByText("Your day isn't closed yet.")).toBeVisible();
  await expect(page.getByText("TODAY'S BUSINESS")).toBeVisible();
  await expect(page.getByText('1,200.00 birr', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Coffee beans').first()).toBeVisible();
  await expect(page.getByRole('button', { name: /search notebook/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /week/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /month/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /custom/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export', exact: true })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
