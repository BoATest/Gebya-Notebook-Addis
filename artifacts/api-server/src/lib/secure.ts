import crypto from "crypto";

/**
 * Constant-time string comparison for secrets (cron tokens, warmup secret,
 * Vercel cron signatures). Returns false if either side is missing.
 * Avoids `===` so a timing side-channel cannot be used to brute-force secrets.
 */
export function safeEqual(
  a: string | string[] | null | undefined,
  b: string | string[] | null | undefined,
): boolean {
  const norm = (v: string | string[] | null | undefined): string | null =>
    v == null ? null : Array.isArray(v) ? (v[0] ?? null) : v;
  const av = norm(a);
  const bv = norm(b);
  if (!av || !bv) return false;
  const ab = Buffer.from(av);
  const bb = Buffer.from(bv);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

const SENSITIVE_KEY_RE = /(secret|token|password|passwd|apikey|api_key|authorization|otp)/i;

/**
 * Strips secret-bearing query parameters from a URL before logging, so request
 * logs never persist credentials (e.g. ?secret=... or ?token=...).
 */
export function scrubUrl(url: string): string {
  if (!url || !url.includes("?")) return url;
  try {
    const qIndex = url.indexOf("?");
    const path = url.slice(0, qIndex);
    const query = url.slice(qIndex + 1);
    // Parse manually instead of with a backtracking regex: user-controlled
    // URLs can be long, and a greedy `[^&]*` scan is quadratic on inputs with
    // many separators but no `=`.
    const cleaned = query
      .split("&")
      .map((part) => {
        const eq = part.indexOf("=");
        if (eq === -1) return part;
        const key = part.slice(0, eq);
        const value = part.slice(eq + 1);
        return SENSITIVE_KEY_RE.test(key) ? `${key}=[redacted]` : `${key}=${value}`;
      })
      .join("&");
    return `${path}?${cleaned}`;
  } catch {
    return url;
  }
}
