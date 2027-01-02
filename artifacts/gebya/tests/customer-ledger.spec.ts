import { expect, test } from '@playwright/test';
import { navTab, startFreshOwner } from './e2e-helpers';

test.use({ serviceWorkers: 'block' });
test.setTimeout(120000);

async function closeSheetWhenGone(page, buttonName: string) {
  await expect(page.getByRole('button', { name: buttonName, exact: true })).toBeHidden();
}

test('customer ledger stays trustworthy after reload', async ({ page }) => {
  await startFreshOwner(page, 'Tigist Shop');

  await navTab(page, 'Credit').click();
  await page.getByRole('button', { name: 'Add Customer', exact: true }).click();
  await page.getByPlaceholder('e.g. Tigist').fill('Almaz');
  await page.getByRole('button', { name: 'Save customer', exact: true }).click();

  await expect(page.getByText('Almaz', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('YOU ARE OWED')).toBeVisible();

  await page.getByRole('button', { name: /you gave/i }).click();
  await expect(page.getByText('+ Credit', { exact: true })).toBeVisible();
  await page.getByPlaceholder('0').first().fill('250');
  await page.getByPlaceholder(/what they took/i).fill('Sugar');
  await page.getByRole('button', { name: 'Save Credit', exact: true }).click();
  await closeSheetWhenGone(page, 'Save Credit');

  await expect(page.getByText('Sugar')).toBeVisible();
  await expect(page.getByText('+250.00')).toBeVisible();

  await page.getByRole('button', { name: /you got/i }).click();
  await expect(page.getByText('− Payment')).toBeVisible();
  await page.getByPlaceholder('0').first().fill('80');
  await page.getByPlaceholder(/any note about this payment/i).fill('Cash');
  await page.getByRole('button', { name: 'Save Payment', exact: true }).click();
  await closeSheetWhenGone(page, 'Save Payment');

  await expect(page.getByText('170.00 birr')).toBeVisible();
  await expect(page.getByText('Cash')).toBeVisible();
  await expect(page.getByText('Payment received')).toBeVisible();
  await expect(page.getByText('Credit given')).toBeVisible();

  await page.reload({ waitUntil: 'domcontentloaded' });
  await navTab(page, 'Credit').click();
  await expect(page.getByText('170.00 birr')).toBeVisible();
  await page.getByRole('button', { name: /almaz/i }).click();

  await expect(page.getByText('Almaz', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('170.00 birr')).toBeVisible();
  await expect(page.getByText('Sugar')).toBeVisible();
  await expect(page.getByText('Cash')).toBeVisible();
  await expect(page.getByText('Payment received')).toBeVisible();
  await expect(page.getByText('Credit given')).toBeVisible();
});
