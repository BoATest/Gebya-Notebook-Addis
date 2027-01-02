import { expect, test } from '@playwright/test';
import { readStore, saveSimpleSale, startFreshOwner } from './e2e-helpers';

test.use({ serviceWorkers: 'block' });
test.setTimeout(120000);

test('offline typed sale is saved locally and survives reload', async ({ page, context }) => {
  await startFreshOwner(page, 'Tigist Shop');

  await page.getByLabel('Amount', { exact: true }).fill('250');
  await page.getByPlaceholder(/what did you sell/i).fill('Sugar');
  await context.setOffline(true);
  await page.getByRole('button', { name: /save & next/i }).click();

  const status = page.getByRole('status');
  await expect(status).toHaveCount(1);
  await expect(status).toContainText(/sale saved/i);
  await expect(status).toContainText(/saved on this phone/i);
  await expect(page.getByText('Sugar')).toBeVisible();

  const saved = await readStore<Record<string, unknown>>(page, 'transactions');
  expect(saved).toContainEqual(expect.objectContaining({
    type: 'sale',
    item_name: 'Sugar',
    amount: 250,
  }));

  await context.setOffline(false);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Sugar')).toBeVisible();

  const afterReload = await readStore<Record<string, unknown>>(page, 'transactions');
  expect(afterReload).toContainEqual(expect.objectContaining({
    type: 'sale',
    item_name: 'Sugar',
    amount: 250,
  }));
});

test('sale saved while offline also survives a second local write', async ({ page, context }) => {
  await startFreshOwner(page, 'Tigist Shop');
  await context.setOffline(true);

  await saveSimpleSale(page, '80', 'Bread');
  await expect(page.getByRole('status')).toContainText(/sale saved/i);
  await context.setOffline(false);

  await saveSimpleSale(page, '40', 'Milk');
  await expect(page.getByText('Bread')).toBeVisible();
  await expect(page.getByText('Milk')).toBeVisible();

  await expect.poll(async () => {
    const rows = await readStore<Record<string, unknown>>(page, 'transactions');
    return rows.filter((row) => row.type === 'sale').length;
  }).toBe(2);
});
