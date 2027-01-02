import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  buildSecurityHeaders,
  buildCsp,
  PRODUCTION_API_ORIGIN,
  SENTRY_INGEST_SOURCES,
  PERMISSIONS_POLICY,
  HSTS,
} from '../securityHeaders.mjs';

const vercel = JSON.parse(readFileSync(fileURLToPath(new URL('../vercel.json', import.meta.url)), 'utf8'));
const rootHeaders = Object.fromEntries(
  vercel.headers.find((h) => h.source === '/(.*)').headers.map((h) => [h.key, h.value])
);

describe('security headers (S-1 contract)', () => {
  it('vercel.json serves exactly the headers built for production', () => {
    const expected = buildSecurityHeaders({ isDev: false });
    for (const [key, value] of Object.entries(expected)) {
      expect(rootHeaders[key], `missing/mismatched ${key} in vercel.json`).toBe(value);
    }
  });

  it('production CSP does not allow inline or eval scripts', () => {
    const csp = buildCsp({ isDev: false });
    const scriptSrc = csp.split('; ').find((d) => d.startsWith('script-src'));
    expect(scriptSrc).toBe("script-src 'self'");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(scriptSrc).not.toContain("'unsafe-inline'");
  });

  it('connect-src is narrowed to self, the API origin and Sentry ingest', () => {
    const csp = buildCsp({ isDev: false });
    const connectSrc = csp.split('; ').find((d) => d.startsWith('connect-src')).split(' ').slice(1);
    expect(connectSrc).toContain("'self'");
    expect(connectSrc).toContain(PRODUCTION_API_ORIGIN);
    for (const s of SENTRY_INGEST_SOURCES) expect(connectSrc).toContain(s);
    // No bare "https:" wildcard anymore.
    expect(connectSrc).not.toContain('https:');
  });

  it('styles and fonts are same-origin (no Google Fonts origins)', () => {
    const csp = buildCsp({ isDev: false });
    const styleSrc = csp.split('; ').find((d) => d.startsWith('style-src'));
    const fontSrc = csp.split('; ').find((d) => d.startsWith('font-src'));
    expect(styleSrc).toBe("style-src 'self' 'unsafe-inline'");
    expect(fontSrc).toBe("font-src 'self' data:");
    expect(csp).not.toContain('fonts.googleapis.com');
    expect(csp).not.toContain('fonts.gstatic.com');
  });

  it('img-src no longer allows arbitrary remote hosts and hardening directives exist', () => {
    const csp = buildCsp({ isDev: false });
    const imgSrc = csp.split('; ').find((d) => d.startsWith('img-src'));
    expect(imgSrc).toBe("img-src 'self' data: blob:");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
  });

  it('HSTS and the camera permission are present', () => {
    expect(rootHeaders['Strict-Transport-Security']).toBe(HSTS);
    expect(rootHeaders['Permissions-Policy']).toBe(PERMISSIONS_POLICY);
    expect(rootHeaders['Permissions-Policy']).toContain('camera=(self)');
  });

  it('dev CSP keeps HMR working while production does not', () => {
    const dev = buildCsp({ isDev: true });
    expect(dev).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'");
    expect(buildSecurityHeaders({ isDev: true })['Strict-Transport-Security']).toBeUndefined();
  });
});
