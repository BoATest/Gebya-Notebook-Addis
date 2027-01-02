import { expect, test, type BrowserContext, type Page, type Route } from '@playwright/test';

// Cookie-only web authentication acceptance test.
//
// The browser session is an httpOnly cookie issued by the API. This spec proves
// that a real browser can boot, rotate an expired cookie, retry a protected
// sync request after a 401, and sign out without any JWT ever touching web
// storage or an Authorization header.

const COOKIE_NAME = 'gebya_token';
const EXPIRED_TOKEN = 'expired-browser-session';
const ROTATED_TOKEN = 'rotated-browser-session';
const ROTATED_AGAIN_TOKEN = 'rotated-again-browser-session';

const OWNER_PERMISSIONS = {
  can_manage_team: true,
  can_delete_records: true,
  can_edit_settings: true,
  can_add_records: true,
  can_view_reports: true,
};

const OWNER_ME = {
  ok: true,
  user: {
    id: 'cookie-user-1',
    phone_number: '+251911234567',
    preferred_lang: 'en',
    created_at: '2026-01-01T00:00:00.000Z',
  },
  has_password: false,
  role: 'owner',
  permissions: OWNER_PERMISSIONS,
  businesses: [{
    business_id: 'cookie-shop-1',
    name: 'Cookie Shop',
    plan: 'free',
    role: 'owner',
    permissions: OWNER_PERMISSIONS,
  }],
  is_platform_admin: false,
};

type RequestRecord = {
  path: string;
  method: string;
  cookie: string | null;
  authorization: string | null;
};

type ResponseRecord = {
  path: string;
  body: string;
};

function cookieHeader(value: string): string {
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Lax`;
}

function clearCookieHeader(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

async function seedShopProfile(page: Page) {
  await page.evaluate(async () => {
    const request = window.indexedDB.open('GebyaDB');
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction('settings', 'readwrite');
        const store = transaction.objectStore('settings');
        store.put({ key: 'intro_seen', value: 'yes' });
        store.put({ key: 'shop_name', value: 'Cookie Shop' });
        store.put({ key: 'shop_phone', value: '+251911234567' });
        store.put({ key: 'shop_category', value: 'grocery' });
        store.put({ key: 'shop_description', value: 'Cookie auth acceptance shop' });
        store.put({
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
            cached_at: Date.now(),
          },
        });
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      });
    } finally {
      db.close();
    }
  });
}

async function readWebStorage(page: Page) {
  return page.evaluate(async () => {
    const settings = await new Promise<Array<Record<string, unknown>>>((resolve, reject) => {
      const request = window.indexedDB.open('GebyaDB');
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction('settings', 'readonly');
        const getAll = transaction.objectStore('settings').getAll();
        getAll.onsuccess = () => resolve(getAll.result || []);
        getAll.onerror = () => reject(getAll.error);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
        transaction.oncomplete = () => db.close();
      };
      request.onerror = () => reject(request.error);
    });

    return {
      settings,
      localStorage: Object.fromEntries(
        Array.from({ length: window.localStorage.length }, (_, index) => {
          const key = window.localStorage.key(index) || '';
          return [key, window.localStorage.getItem(key)];
        }),
      ),
      sessionStorage: Object.fromEntries(
        Array.from({ length: window.sessionStorage.length }, (_, index) => {
          const key = window.sessionStorage.key(index) || '';
          return [key, window.sessionStorage.getItem(key)];
        }),
      ),
    };
  });
}

async function sessionCookie(context: BrowserContext) {
  const cookies = await context.cookies();
  return cookies.find((cookie) => cookie.name === COOKIE_NAME);
}

test('web auth uses an httpOnly cookie for boot, refresh, protected sync, and logout', async ({ page, context }) => {
  test.setTimeout(60_000);

  await context.addCookies([{
    name: COOKIE_NAME,
    value: EXPIRED_TOKEN,
    domain: '127.0.0.1',
    path: '/',
    httpOnly: true,
    secure: false,
    sameSite: 'Lax',
  }]);

  await page.addInitScript(() => {
    window.localStorage.setItem('gebya_lang', 'en');
    // The sign-out row lives on the grouped Settings page (opt-in for now).
    window.localStorage.setItem('gebya_settings_grouped_v2', 'on');
    Object.defineProperty(navigator.serviceWorker, 'register', {
      configurable: true,
      value: async () => ({ unregister: async () => true }),
    });
  });

  const requests: RequestRecord[] = [];
  const authResponses: ResponseRecord[] = [];
  let refreshCount = 0;
  let pushCount = 0;
  let pushNeedsRefresh = false;

  const fulfillJson = (
    route: Route,
    status: number,
    body: unknown,
    headers: Record<string, string> = {},
  ) => route.fulfill({
    status,
    contentType: 'application/json',
    headers,
    body: JSON.stringify(body),
  });

  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const requestHeaders = request.headers();
    const cookie = requestHeaders.cookie || '';
    const authorization = requestHeaders.authorization || null;

    requests.push({
      path,
      method: request.method(),
      cookie: cookie || null,
      authorization,
    });

    const respond = (status: number, body: unknown, headers: Record<string, string> = {}) => {
      const serialized = JSON.stringify(body);
      if (path.startsWith('/api/auth/')) {
        authResponses.push({ path, body: serialized });
      }
      return fulfillJson(route, status, body, headers);
    };

    const hasToken = (token: string) => cookie.includes(`${COOKIE_NAME}=${token}`);

    if (path === '/api/auth/me') {
      if (hasToken(ROTATED_TOKEN) || hasToken(ROTATED_AGAIN_TOKEN)) {
        return respond(200, OWNER_ME);
      }
      return respond(401, { error: 'token_expired' });
    }

    if (path === '/api/auth/refresh') {
      refreshCount += 1;
      if (hasToken(EXPIRED_TOKEN)) {
        return respond(200, { ok: true, role: 'owner' }, { 'set-cookie': cookieHeader(ROTATED_TOKEN) });
      }
      if (hasToken(ROTATED_TOKEN)) {
        return respond(200, { ok: true, role: 'owner' }, { 'set-cookie': cookieHeader(ROTATED_AGAIN_TOKEN) });
      }
      return respond(401, { error: 'invalid_session' });
    }

    if (path === '/api/auth/logout') {
      return respond(200, { ok: true }, { 'set-cookie': clearCookieHeader() });
    }

    if (path.startsWith('/api/sync/push')) {
      pushCount += 1;
      if (pushNeedsRefresh && hasToken(ROTATED_TOKEN)) {
        pushNeedsRefresh = false;
        return respond(401, { error: 'token_expired' });
      }
      if (hasToken(ROTATED_TOKEN) || hasToken(ROTATED_AGAIN_TOKEN)) {
        return respond(200, { ok: true, business_id: 'cookie-shop-1' });
      }
      return respond(401, { error: 'unauthenticated' });
    }

    if (path.startsWith('/api/sync/pull')) {
      if (hasToken(ROTATED_TOKEN) || hasToken(ROTATED_AGAIN_TOKEN)) {
        return respond(200, { ok: true, tables: {}, hasMore: false, pulled_at: Date.now() });
      }
      return respond(401, { error: 'unauthenticated' });
    }

    if (path === '/api/events/push') {
      if (!hasToken(ROTATED_TOKEN) && !hasToken(ROTATED_AGAIN_TOKEN)) {
        return respond(401, { error: 'unauthenticated' });
      }
      return respond(200, { results: [] });
    }

    if (path === '/api/notifications') {
      return respond(200, { notifications: [], unread_count: 0 });
    }

    return respond(200, { ok: true, staff: [], members: [], businesses: [] });
  });

  // First boot: /auth/me sees the expired cookie (401), the client calls
  // /auth/refresh, the browser stores the rotated httpOnly cookie, and /auth/me
  // succeeds without any token being written to IndexedDB.
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect.poll(async () => (await sessionCookie(context))?.value).toBe(ROTATED_TOKEN);
  expect(refreshCount).toBe(1);

  await seedShopProfile(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('nav').getByRole('button', { name: 'More' })).toBeVisible({ timeout: 20_000 });

  const bootCookie = await sessionCookie(context);
  expect(bootCookie).toMatchObject({
    name: COOKIE_NAME,
    value: ROTATED_TOKEN,
    httpOnly: true,
    sameSite: 'Lax',
  });

  const storageAfterBoot = await readWebStorage(page);
  expect(storageAfterBoot.settings.some((row) => row.key === 'gebya_auth_token')).toBe(false);
  const bootStorageDump = JSON.stringify({
    localStorage: storageAfterBoot.localStorage,
    sessionStorage: storageAfterBoot.sessionStorage,
  });
  expect(bootStorageDump).not.toContain('gebya_auth_token');
  expect(bootStorageDump).not.toMatch(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/);

  expect(requests.some((request) => request.path === '/api/auth/me' && request.cookie?.includes(`${COOKIE_NAME}=${ROTATED_TOKEN}`))).toBe(true);
  expect(requests.some((request) => request.path === '/api/auth/refresh' && request.cookie?.includes(`${COOKIE_NAME}=${EXPIRED_TOKEN}`))).toBe(true);

  // Protected sync 401 recovery: the next push sees a stale cookie, the client
  // rotates it once, and retries the same push with the rotated cookie.
  pushNeedsRefresh = true;
  await page.getByLabel('Amount', { exact: true }).first().fill('75');
  await page.getByRole('button', { name: /save & next/i }).first().click();

  await expect.poll(() => pushCount, { timeout: 20_000 }).toBeGreaterThanOrEqual(2);
  await expect.poll(async () => (await sessionCookie(context))?.value).toBe(ROTATED_AGAIN_TOKEN);
  expect(refreshCount).toBeGreaterThanOrEqual(2);

  const syncRequests = requests.filter((request) => request.path.startsWith('/api/sync/'));
  expect(syncRequests.length).toBeGreaterThanOrEqual(2);
  expect(syncRequests.some((request) => request.cookie?.includes(`${COOKIE_NAME}=${ROTATED_TOKEN}`))).toBe(true);
  expect(syncRequests.some((request) => request.cookie?.includes(`${COOKIE_NAME}=${ROTATED_AGAIN_TOKEN}`))).toBe(true);

  // Sign out through the real Settings UI. The server clears the cookie and
  // the client clears session state; no bearer token was ever involved.
  await page.locator('nav').getByRole('button', { name: 'More' }).click();
  await expect(page.getByText('Owner', { exact: true })).toBeVisible();
  const signOutRow = page.locator('button').filter({ hasText: /Sign out/i }).first();
  await expect(signOutRow).toHaveCount(1);
  await signOutRow.scrollIntoViewIfNeeded();
  await signOutRow.click();
  await expect(page.getByRole('heading', { name: 'Sign out?' })).toBeVisible();
  await page.locator('div.fixed.inset-0').getByRole('button', { name: 'Sign out', exact: true }).click();

  await expect.poll(async () => Boolean(await sessionCookie(context))).toBe(false);
  expect(requests.some((request) => request.path === '/api/auth/logout')).toBe(true);
  expect(requests.some((request) => request.path === '/api/auth/logout' && request.cookie?.includes(`${COOKIE_NAME}=${ROTATED_AGAIN_TOKEN}`))).toBe(true);

  // Every API request in the flow relied on the cookie, never Authorization.
  for (const request of requests) {
    expect(request.authorization, `${request.method} ${request.path} sent an Authorization header`).toBeNull();
  }
  for (const response of authResponses) {
    expect(response.body, `${response.path} leaked a JWT`).not.toMatch(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/);
    const parsed = JSON.parse(response.body);
    expect(parsed).not.toHaveProperty('token');
    expect(parsed).not.toHaveProperty('refreshed_token');
    expect(parsed).not.toHaveProperty('device_token');
    expect(parsed).not.toHaveProperty('auth_token');
  }

  const storageAfterLogout = await readWebStorage(page);
  expect(storageAfterLogout.settings.some((row) => row.key === 'gebya_auth_token')).toBe(false);
});
