import { expect, type Page } from '@playwright/test';

/** Set English before the first navigation and keep API calls local-only. */
export async function prepareEnglishPage(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem('gebya_lang', 'en');
  });
  await page.route('**/api/**', (route) => route.abort());
}

export async function resetFreshLocalData(page: Page) {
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
}

export async function startFreshOwner(page: Page, shopName = 'Tigist Shop') {
  await prepareEnglishPage(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await resetFreshLocalData(page);
  await page.reload({ waitUntil: 'domcontentloaded' });

  await page.getByRole('button', { name: /shop owner/i }).click();
  await page.getByPlaceholder(/enter your name/i).fill(shopName);
  await page.getByRole('button', { name: /^\s*start\s*$/i }).click();
  await expect(page.getByRole('button', { name: /recording as/i })).toContainText(shopName, {
    timeout: 20000,
  });
}

export function navTab(page: Page, name: string) {
  return page.locator('nav').getByRole('button', { name, exact: true });
}

export async function openSettings(page: Page) {
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('tab', { name: 'Shop', exact: true })).toBeVisible();
}

export async function saveSimpleSale(page: Page, amount: string, details?: string) {
  await page.getByLabel('Amount', { exact: true }).fill(amount);
  if (details) {
    await page.getByPlaceholder(/what did you sell/i).fill(details);
  }
  await page.getByRole('button', { name: /save & next/i }).click();
}

export async function readStore<T = Record<string, unknown>>(page: Page, storeName: string): Promise<T[]> {
  return page.evaluate(async (name) => {
    const request = window.indexedDB.open('GebyaDB');
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise<T[]>((resolve, reject) => {
        const tx = db.transaction(name, 'readonly');
        const store = tx.objectStore(name);
        const getAll = store.getAll();
        getAll.onsuccess = () => resolve(getAll.result as T[]);
        getAll.onerror = () => reject(getAll.error);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }, storeName);
}
