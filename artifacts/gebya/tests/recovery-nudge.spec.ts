import { expect, test, type Page } from '@playwright/test';
import { readStore, startFreshOwner } from './e2e-helpers';

test.use({ serviceWorkers: 'block' });
test.setTimeout(120000);

async function seedTransactions(page: Page, count: number) {
  await page.evaluate(async (n) => {
    const open = indexedDB.open('GebyaDB');
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const now = Date.now();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('transactions', 'readwrite');
      const store = tx.objectStore('transactions');
      for (let i = 0; i < n; i += 1) {
        store.put({
          type: 'sale',
          amount: 100,
          payment_type: 'cash',
          payment_provider: 'cash',
          created_at: now - (n - i) * 60000,
          updated_at: now - (n - i) * 60000,
        });
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  }, count);
}

async function clearSnooze(page: Page) {
  await page.evaluate(async () => {
    const open = indexedDB.open('GebyaDB');
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('settings', 'readwrite');
      tx.objectStore('settings').delete('recovery_nudge_snoozed_until');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
}

test('recovery nudge appears after 50 records and never blocks usage', async ({ page }) => {
  await startFreshOwner(page, 'Nudge Smoke Shop');
  await seedTransactions(page, 55);
  await page.reload({ waitUntil: 'domcontentloaded' });

  const heading = page.getByRole('heading', { name: 'Your notebook lives on this phone' });
  await expect(heading).toBeVisible();
  await expect(page.getByRole('button', { name: 'Keep my data safe' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remind me later' })).toBeVisible();

  await page.getByRole('button', { name: 'Remind me later' }).click();
  await expect(heading).toHaveCount(0);

  const settingsRows = await readStore<{ key: string; value: unknown }>(page, 'settings');
  expect(settingsRows).toContainEqual(expect.objectContaining({ key: 'recovery_nudge_snoozed_until' }));

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(heading).toHaveCount(0);

  await clearSnooze(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(heading).toBeVisible();
  await page.getByRole('button', { name: 'Keep my data safe' }).click();

  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText('Enter your phone number to restore cloud sync')).toBeVisible();
  await page.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toHaveCount(0);
});
