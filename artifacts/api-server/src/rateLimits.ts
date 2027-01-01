// @ts-ignore
import rateLimit from "express-rate-limit";

function positiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function createLimiter(options: Record<string, unknown>, fallbackName: string): any {
  try {
    const rl = (rateLimit as any)?.default ?? rateLimit;
    if (typeof rl === "function") return rl(options);
  } catch (e) {
    console.error(`[rate-limit] ${fallbackName} failed to initialize:`, e);
  }
  return (_req: any, _res: any, next: any) => next();
}

const isProbePath = (req: any) => {
  const path = String(req.originalUrl || req.url || "").split("?")[0];
  return /^\/(?:api\/)?(?:healthz|readyz)$/.test(path);
};

// Sync push/pull. Previously 60/5min per IP, which throttled a shop with a few
// devices behind one NAT (each sync cycle can issue push + pull, and the client
// also polls permissions every 30s). 600/5min still bounds abuse while leaving
// headroom for multi-device shops.
const syncRateLimiter = createLimiter({
  windowMs: 5 * 60 * 1000,
  max: positiveInt(process.env.SYNC_RATE_LIMIT_MAX, 600),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Sync rate limit exceeded. Slow down." },
}, "SyncRateLimit");

// Global API safety net. 200/15min per IP was far below normal multi-device
// shop traffic (permission polling alone is ~30 req/15min per open device).
const globalRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: positiveInt(process.env.API_RATE_LIMIT_MAX, 1200),
  standardHeaders: true,
  legacyHeaders: false,
  skip: isProbePath,
  message: { error: "Too many requests." },
}, "GlobalRateLimit");

// Credential/OTP endpoints get a stricter per-IP cap because they are the
// unauthenticated brute-force surface. Per-phone OTP limits and per-account
// password lockout remain the first line of defense inside the routes.
const authRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: positiveInt(process.env.AUTH_RATE_LIMIT_MAX, 60),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please wait and try again." },
}, "AuthRateLimit");

export { syncRateLimiter, globalRateLimiter, authRateLimiter };
