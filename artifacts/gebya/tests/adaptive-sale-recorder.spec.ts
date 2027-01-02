import { expect, test } from '@playwright/test';
import { readStore, saveSimpleSale, startFreshOwner } from './e2e-helpers';

test.use({ serviceWorkers: 'block' });
test.setTimeout(120000);

async function readSales(page) {
  const rows = await readStore<Record<string, unknown>>(page, 'transactions');
  return rows.filter((row) => row.type === 'sale');
}

test('inline sale details become an itemized row and persist the item breakdown', async ({ page }) => {
  await startFreshOwner(page, 'Tigist Shop');

  await page.getByLabel('Amount', { exact: true }).fill('500');
  await page.getByPlaceholder(/what did you sell/i).fill('Charger');
  await page.getByRole('button', { name: /add details/i }).click();

  await expect(page.getByPlaceholder('Item...').first()).toHaveValue('Charger');
  await expect(page.getByRole('button', { name: 'Delete' }).first()).toBeVisible();
  await expect(page.getByText('TOTAL', { exact: true })).toBeVisible();
  await expect(page.getByText('500.00 birr')).toBeVisible();

  const saveSale = page.getByRole('button', { name: /save & next/i });
  await expect(saveSale).toContainText('500.00');
  await saveSale.click();

  await expect(page.getByRole('status')).toContainText(/sale saved/i);
  await expect(page.getByLabel('Amount', { exact: true })).toBeVisible();

  const sales = await readSales(page);
  expect(sales).toHaveLength(1);
  expect(sales[0]).toEqual(expect.objectContaining({
    item_name: 'Charger',
    amount: 500,
    items_subtotal: 500,
    amount_basis: 'items',
    payment_type: 'cash',
    items: [expect.objectContaining({
      name: 'Charger',
      qty: 1,
      unit_price: 500,
      line_total: 500,
    })],
  }));
});

test('a simple amount and context save without turning into an itemized sale', async ({ page }) => {
  await startFreshOwner(page, 'Tigist Shop');
  await saveSimpleSale(page, '123', 'New Gum');

  await expect(page.getByRole('status')).toContainText(/sale saved/i);
  const sales = await readSales(page);
  expect(sales).toHaveLength(1);
  expect(sales[0]).toEqual(expect.objectContaining({
    item_name: 'New Gum',
    amount: 123,
    amount_basis: 'simple',
    payment_type: 'cash',
  }));
});
