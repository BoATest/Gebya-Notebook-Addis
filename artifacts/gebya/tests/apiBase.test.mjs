/**
 * @vitest-environment node
 */
import { describe, it, expect, vi, afterEach } from 'vitest';

async function loadApiBase(env = {}) {
  vi.resetModules();
  vi.stubEnv('VITE_API_BASE', '');
  vi.stubEnv('VITE_SYNC_API_URL', '');
  vi.stubEnv('VITE_API_BASE_URL', '');
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return import('../src/utils/apiBase.js');
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('apiBase', () => {
  it('treats empty Vercel-style env values as unset and uses same-origin /api', async () => {
    const { getApiBase, getSyncApiBase, getTelegramApiOrigin } = await loadApiBase();
    expect(getApiBase()).toBe('/api');
    expect(getSyncApiBase()).toBe('/api');
    expect(getTelegramApiOrigin()).toBe('');
  });

  it('uses and normalizes an explicit local API base', async () => {
    const { getApiBase, getSyncApiBase } = await loadApiBase({
      VITE_API_BASE: ' http://localhost:4000/api/ ',
    });
    expect(getApiBase()).toBe('http://localhost:4000/api');
    expect(getSyncApiBase()).toBe('http://localhost:4000/api');
  });

  it('falls back between API variables when one is empty', async () => {
    const { getApiBase, getSyncApiBase } = await loadApiBase({
      VITE_API_BASE: '',
      VITE_SYNC_API_URL: 'http://127.0.0.1:4000/api/',
    });
    expect(getApiBase()).toBe('http://127.0.0.1:4000/api');
    expect(getSyncApiBase()).toBe('http://127.0.0.1:4000/api');
  });

  it('keeps Telegram requests same-origin in production even if a legacy absolute URL is present', async () => {
    const { getTelegramApiOrigin } = await loadApiBase({
      VITE_API_BASE: '',
      VITE_SYNC_API_URL: '',
      VITE_API_BASE_URL: 'https://gebya-notebook-addis-api-server.vercel.app',
    });
    expect(getTelegramApiOrigin()).toBe('');
  });

  it('uses the configured origin for Telegram in local development', async () => {
    const { getTelegramApiOrigin } = await loadApiBase({
      VITE_API_BASE: 'http://localhost:4000/api',
      VITE_API_BASE_URL: 'http://localhost:4000/',
    });
    expect(getTelegramApiOrigin()).toBe('http://localhost:4000');
  });
});
