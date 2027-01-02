import { expect, test, type Page } from '@playwright/test';

// I-1..I-4 regression guard: in English mode no screen should render Ethiopic
// script (except the language toggle that switches back to Amharic).
//
// Covers the four leaks from the review report (Ethiopian month name, Ethiopian
// clock day-part, the Shop checklist "record" CTA and the About footer) and any
// future inline `lang === 'am' ? ...` slip on the main tabs.

const ETHIOPIC = /[\u1200-\u137F\u1380-\u139F\u2D80-\u2DDF\uAB00-\uAB2F]/;

async function resetToEnglish(page: Page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem('gebya_lang', 'en');
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase('GebyaDB');
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    });
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
}

async function seedOwner(page: Page) {
  await page.evaluate(async () => {
    const request = indexedDB.open('GebyaDB');
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result as IDBDatabase);
      request.onerror = () => reject(request.error);
    });
    const now = Date.now();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(
        ['settings', 'identity', 'transactions', 'customers', 'customer_transactions'],
        'readwrite'
      );
      const settings = tx.objectStore('settings');
      settings.put({ key: 'shop_name', value: 'I18n QA Shop' });
      settings.put({ key: 'shop_phone', value: '+251911000001' });
      settings.put({ key: 'intro_seen', value: 'true' });
      settings.put({
        key: 'cached_permissions',
        value: {
          permissions: {
            can_manage_team: true,
            can_delete_records: true,
            can_edit_settings: true,
            can_add_records: true,
            can_view_reports: true,
          },
          role: 'owner',
          cached_at: now,
        },
      });
      tx.objectStore('identity').put({
        key: 'me',
        shop_id: 'i18n-qa-shop',
        shop_name: 'I18n QA Shop',
        join_code: 'I18N-QA01',
        join_url: '/?join=I18N-QA01',
        device_id: 'i18n-qa-device',
        device_token: 'i18n-qa-token',
        staff_id: 'i18n-qa-staff',
        display_name: 'I18n QA Shop',
        phone_number: '+251911000001',
        role: 'owner',
        permissions: {},
        device_status: 'active',
        phone_required: false,
        approval_required: false,
      });
      tx.objectStore('transactions').put({
        id: 1,
        type: 'sale',
        amount: 500,
        item_name: 'Bread',
        quantity: 1,
        payment_type: 'cash',
        profit: 100,
        cost_price: 400,
        created_at: now - 60 * 60 * 1000,
        updated_at: now - 60 * 60 * 1000,
      });
      tx.objectStore('customers').put({
        id: 'i18n-cust-1',
        display_name: 'Abebe QA',
        phone_number: '+251911000002',
        balance: 300,
        has_overdue: true,
        overdue_days: 6,
        transaction_count: 1,
        latest_due_date: now - 6 * 86400000,
        created_at: now - 40 * 86400000,
        updated_at: now - 86400000,
      });
      tx.objectStore('customer_transactions').put({
        id: 'i18n-tx-1',
        customer_id: 'i18n-cust-1',
        type: 'credit_add',
        amount: 300,
        item_note: 'Sugar 5kg',
        due_date: now - 6 * 86400000,
        created_at: now - 7 * 86400000,
        updated_at: now - 7 * 86400000,
        payment_method: 'cash',
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
}

async function ethiopicLeaks(page: Page): Promise<string[]> {
  return page.evaluate((filterOut: string[]) => {
    const ETH = /[\u1200-\u137F\u1380-\u139F\u2D80-\u2DDF\uAB00-\uAB2F]/;
    const leaks: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!parent) continue;
      const style = window.getComputedStyle(parent);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const text = (node.nodeValue || '').trim();
      if (!text || !ETH.test(text)) continue;
      // The language toggle intentionally shows the target language name.
      if (filterOut.includes(text)) continue;
      leaks.push(text.slice(0, 80));
    }
    return Array.from(new Set(leaks));
  }, ['አማ', 'አማርኛ']);
}

test.describe('i18n — English mode renders no Ethiopic text', () => {
  test.use({ serviceWorkers: 'block' });
  test.setTimeout(120000);

  test.beforeEach(async ({ page }) => {
    await page.route('**/api/**', (route) => route.abort());
    await page.addInitScript(() => localStorage.setItem('gebya_lang', 'en'));
    await resetToEnglish(page);
    await seedOwner(page);
    await expect(page.getByText('Recording as')).toBeVisible();
  });

  test('main tabs show no Ethiopic text in English mode', async ({ page }) => {
    const tabs = ['Today', 'Credit', 'Report', 'Staff', 'More'];
    const found: Record<string, string[]> = {};
    for (const tab of tabs) {
      await page.locator('nav').getByRole('button').filter({ hasText: tab }).first().click();
      await page.waitForTimeout(400);
      const leaks = await ethiopicLeaks(page);
      if (leaks.length) found[tab] = leaks;
    }
    expect(found, `Ethiopic text leaked into English mode: ${JSON.stringify(found)}`).toEqual({});
  });

  test('customer detail tabs show no Ethiopic text in English mode', async ({ page }) => {
    await page.locator('nav').getByRole('button').filter({ hasText: 'Credit' }).first().click();
    await page.getByText('Abebe QA').first().click();
    await expect(page.getByRole('tablist', { name: 'Customer detail sections' })).toBeVisible();
    const found: Record<string, string[]> = {};
    for (const tab of ['Timeline', 'Promises', 'Notes']) {
      await page.getByRole('tab', { name: tab, exact: true }).click();
      await page.waitForTimeout(300);
      const leaks = await ethiopicLeaks(page);
      if (leaks.length) found[tab] = leaks;
    }
    // Also check the overflow actions and edit-customer dialogs.
    await page.getByRole('button', { name: /More actions|Edit customer/i }).first().click();
    await page.waitForTimeout(300);
    const dialogLeaks = await ethiopicLeaks(page);
    if (dialogLeaks.length) found['dialog'] = dialogLeaks;
    expect(found, `Ethiopic text leaked into English customer detail: ${JSON.stringify(found)}`).toEqual({});
  });

  test('entry forms show no Ethiopic text in English mode', async ({ page }) => {
    const found: Record<string, string[]> = {};
    for (const type of ['sale', 'expense', 'credit']) {
      await page.evaluate((t) => {
        window.dispatchEvent(new CustomEvent('gebya:open-form', { detail: { type: t } }));
      }, type);
      await page.waitForTimeout(500);
      const leaks = await ethiopicLeaks(page);
      if (leaks.length) found[type] = leaks;
      const back = page.getByRole('button', { name: /^(Back|Cancel)$/i }).first();
      if (await back.isVisible().catch(() => false)) await back.click();
      await page.waitForTimeout(200);
    }
    expect(found, `Ethiopic text leaked into English entry forms: ${JSON.stringify(found)}`).toEqual({});
  });

  test('settings sub-tabs show no Ethiopic text in English mode', async ({ page }) => {
    await page.locator('nav').getByRole('button').filter({ hasText: 'More' }).first().click();
    const found: Record<string, string[]> = {};
    for (const tab of ['Shop', 'Money', 'Data']) {
      await page.getByRole('tab', { name: tab, exact: true }).click();
      await page.waitForTimeout(400);
      const leaks = await ethiopicLeaks(page);
      if (leaks.length) found[tab] = leaks;
    }
    expect(found, `Ethiopic text leaked into English settings: ${JSON.stringify(found)}`).toEqual({});
  });
});
