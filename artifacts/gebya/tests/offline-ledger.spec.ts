import { expect, test } from '@playwright/test';
import { navTab, startFreshOwner } from './e2e-helpers';

test.use({ serviceWorkers: 'block' });
test.setTimeout(120000);

test('offline credit save keeps the record and survives reload', async ({ page, context }) => {
  await startFreshOwner(page, 'Tigist Shop');

  await navTab(page, 'Credit').click();
  await page.getByRole('button', { name: 'Add Customer', exact: true }).click();
  await page.getByPlaceholder('e.g. Tigist').fill('Almaz');
  await page.getByRole('button', { name: 'Save customer', exact: true }).click();
  await expect(page.getByText('Almaz', { exact: true }).first()).toBeVisible();

  // Open the credit sheet while still online so its lazy chunk is available,
  // then go offline for the actual write.
  await page.getByRole('button', { name: /you gave/i }).click();
  await expect(page.getByText('+ Credit', { exact: true })).toBeVisible();

  await context.setOffline(true);
  await page.getByPlaceholder('0').first().fill('250');
  await page.getByPlaceholder(/what they took/i).fill('Sugar');
  await page.getByRole('button', { name: 'Save Credit', exact: true }).click();

  await expect(page.getByRole('status')).toContainText(/dubie recorded|saved on this phone/i);
  await expect(page.getByText(/\+250\.00/)).toBeVisible();
  await expect(page.getByText('Sugar')).toBeVisible();

  await context.setOffline(false);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await navTab(page, 'Credit').click();
  await page.getByRole('button', { name: /almaz/i }).click();
  await expect(page.getByText(/\+250\.00/)).toBeVisible();
  await expect(page.getByText('Sugar')).toBeVisible();
});
