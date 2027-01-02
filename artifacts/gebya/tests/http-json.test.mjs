/**
 * Unit tests for utils/httpJson.js — R-8: sync responses must never surface a
 * raw JSON parser message (e.g. `Unexpected token '<'`) to the shopkeeper.
 *
 * Run: pnpm exec vitest run tests/http-json.test.mjs
 */
import { describe, it, expect } from 'vitest';
import { readJsonResponse } from '../src/utils/httpJson.js';

const res = (body, status = 200) => ({
  status,
  text: async () => body,
});

describe('readJsonResponse', () => {
  it('parses a normal JSON body', async () => {
    await expect(readJsonResponse(res('{"ok":true,"tables":{"customers":[]}}'), 'Push'))
      .resolves.toEqual({ ok: true, tables: { customers: [] } });
  });

  it('treats an empty or whitespace body (204 / 205) as an empty object', async () => {
    await expect(readJsonResponse(res(''), 'Push')).resolves.toEqual({});
    await expect(readJsonResponse(res('   \n'), 'Pull')).resolves.toEqual({});
  });

  it('rejects non-object JSON values with a friendly error', async () => {
    await expect(readJsonResponse(res('null'), 'Pull')).resolves.toEqual({});
    await expect(readJsonResponse(res('"hello"'), 'Pull')).resolves.toEqual({});
    await expect(readJsonResponse(res('42'), 'Pull')).resolves.toEqual({});
  });

  it('never leaks the raw parser message when the server answers with HTML', async () => {
    const html = '<!doctype html><html><body>Service unavailable</body></html>';
    let caught;
    try {
      // A 200 HTML fallback page is the exact production shape from SPA hosts.
      await readJsonResponse(res(html, 200), 'Pull');
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(Error);
    expect(caught.code).toBe('NON_JSON_RESPONSE');
    expect(caught.status).toBe(200);
    expect(caught.message).toMatch(/unexpected reply/i);
    expect(caught.message).not.toMatch(/unexpected token|not valid json|<|>/i);
  });

  it('keeps the HTTP status on the error so callers can log it', async () => {
    let caught;
    try {
      await readJsonResponse(res('<!DOCTYPE html>', 502), 'Push');
    } catch (err) {
      caught = err;
    }
    expect(caught.status).toBe(502);
    expect(caught.message).toMatch(/^Push:/);
  });

  it('supports response doubles that only implement .json()', async () => {
    await expect(readJsonResponse({ status: 200, json: async () => ({ tables: {} }) }, 'Pull'))
      .resolves.toEqual({ tables: {} });
    let caught;
    try {
      await readJsonResponse({ status: 200, json: async () => { throw new SyntaxError("Unexpected token '<'"); } }, 'Pull');
    } catch (err) {
      caught = err;
    }
    expect(caught.code).toBe('NON_JSON_RESPONSE');
    expect(caught.message).not.toMatch(/Unexpected token/);
  });

  it('maps a body read failure to the same friendly error', async () => {
    let caught;
    try {
      await readJsonResponse({ status: 200, text: async () => { throw new Error('stream aborted'); } }, 'Push');
    } catch (err) {
      caught = err;
    }
    expect(caught.code).toBe('NON_JSON_RESPONSE');
    expect(caught.message).not.toMatch(/stream aborted/);
  });
});
