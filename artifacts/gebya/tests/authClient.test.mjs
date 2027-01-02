/**
 * @vitest-environment node
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Lightweight mocks — authClient.js uses fetch with cookie credentials only.
const { mockDb, mockFetch } = vi.hoisted(() => {
  function makeTable() {
    return {
      get: vi.fn().mockResolvedValue(undefined),
      put: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
    };
  }
  const mockDb = { settings: makeTable() };
  const mockFetch = vi.fn();
  return { mockDb, mockFetch };
});

vi.mock('../src/db.js', () => ({ default: mockDb, db: mockDb }));
vi.mock('../src/stores/syncStore.js', () => ({
  useSyncStore: { getState: () => ({ setSyncState: vi.fn() }) },
}));

// In the vitest node env there is no global fetch by default; install our
// mock so authClient.js hits it instead of Node's built-in.
beforeEach(() => {
  globalThis.fetch = mockFetch;
});

import { ensureFreshToken, _resetRefreshForTest, authedFetch } from '../src/utils/authClient.js';

describe('ensureFreshToken dedup', () => {
  beforeEach(() => {
    _resetRefreshForTest();
    mockFetch.mockReset();
    mockDb.settings.get.mockReset();
    mockDb.settings.put.mockReset();
    mockDb.settings.get.mockResolvedValue(undefined);
    mockDb.settings.put.mockResolvedValue(undefined);
  });

  it('calls /api/auth/refresh once with cookies and never reads or stores a JWT', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ ok: true, role: 'owner' }),
    });

    const result = await ensureFreshToken();
    expect(result).toEqual({ ok: true, role: 'owner' });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/refresh'),
      expect.objectContaining({ method: 'POST', credentials: 'include' })
    );
    const [, options] = mockFetch.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
    expect(JSON.stringify(result)).not.toContain('token');
    // No bearer token was persisted in IndexedDB.
    expect(mockDb.settings.get).not.toHaveBeenCalled();
    expect(mockDb.settings.put).not.toHaveBeenCalled();
  });

  it('deduplicates concurrent calls into a single refresh request', async () => {
    let resolveRefresh;
    const inFlight = new Promise((r) => { resolveRefresh = r; });
    mockFetch.mockReturnValueOnce(inFlight);

    // Let the first ensureFreshToken() body reach its fetch() call before
    // we issue the second/third concurrent calls.
    const p1 = ensureFreshToken();
    await new Promise((r) => setImmediate(r));
    const p2 = ensureFreshToken();
    const p3 = ensureFreshToken();

    // Only one in-flight refresh, even though three callers arrived.
    expect(mockFetch).toHaveBeenCalledTimes(1);

    resolveRefresh({ ok: true, json: () => Promise.resolve({ ok: true, role: 'owner' }) });
    const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
    expect(r1).toEqual({ ok: true, role: 'owner' });
    expect(r2).toEqual({ ok: true, role: 'owner' });
    expect(r3).toEqual({ ok: true, role: 'owner' });
    // Still only one fetch.
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('rejects with status-tagged error on a non-2xx response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ error: 'token_revoked' }),
    });

    await expect(ensureFreshToken()).rejects.toThrow(/refresh_failed_401/);
  });

  it('rejects with a network error on fetch failure', async () => {
    mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(ensureFreshToken()).rejects.toThrow(/Failed to fetch/);
  });
});

describe('authedFetch 401 retry', () => {
  beforeEach(() => {
    _resetRefreshForTest();
    mockFetch.mockReset();
    mockDb.settings.get.mockReset();
    mockDb.settings.put.mockReset();
    mockDb.settings.get.mockResolvedValue(undefined);
  });

  it('returns the response on a non-401 status without refreshing', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve({}) });
    const res = await authedFetch('http://x.test/api/foo');
    expect(res.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('refreshes once and retries the original request on 401', async () => {
    // First call: 401. Second call (retry): 200.
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 401, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve({ ok: true }) });

    mockFetch.mockReset();
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 401, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve({ ok: true, role: 'owner' }) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve({ ok: true, data: 'retry-success' }) });

    const res = await authedFetch('http://x.test/api/foo', { headers: { 'x-business-id': '1' } });
    expect(res.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(mockFetch.mock.calls[1][0]).toContain('/auth/refresh');
    // Every request sends the httpOnly cookie; no bearer token is ever attached.
    for (const [, options] of mockFetch.mock.calls) {
      expect(options.credentials).toBe('include');
      expect(options.headers.Authorization).toBeUndefined();
    }
    expect(mockFetch.mock.calls[2][1].headers['x-business-id']).toBe('1');
    expect(mockDb.settings.put).not.toHaveBeenCalled();
  });

  it('returns the 401 when ensureFreshToken also fails', async () => {
    // First call (authedFetch) → 401. Second call (ensureFreshToken's refresh)
    // → server is unreachable, so the fetch itself rejects.
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 401, json: () => Promise.resolve({}) })
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const res = await authedFetch('http://x.test/api/foo');
    // authedFetch returns the original 401 when refresh fails.
    expect(res.status).toBe(401);
    // No retry was attempted.
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
