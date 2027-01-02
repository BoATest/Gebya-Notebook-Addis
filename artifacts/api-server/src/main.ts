import 'dotenv/config';
import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
// @ts-ignore
import helmet from "helmet";
import cookieParser from "cookie-parser";
import router from "./routes/index.js";
import { ensureSchema } from "./ensureSchema.js";
import { resolveSchemaAutoMigrate } from "./schemaAutoMigrate.js";
import { warmDb, requireDb } from "@workspace/db";
import { sql } from "drizzle-orm";
import { scrubUrl } from "./lib/secure.js";
import { captureServerError } from "./lib/errorTracking.js";
import { globalRateLimiter, authRateLimiter } from "./rateLimits.js";
import { requireActiveSession } from "./middlewares/requireActiveSession.js";

const app: Express = express();
// Trust the first proxy hop (Vercel) so req.ip reflects the real client IP
// behind X-Forwarded-For; required for accurate express-rate-limit behavior.
app.set("trust proxy", 1);
const isProduction = process.env.NODE_ENV === "production";

function createRequestId() {
  return `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 6)}`;
}

// ---- CORS CONFIG ----
const configuredOrigins = (process.env.CORS_ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = [
  process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}`
    : null,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.FRONTEND_URL || null,
  "https://gebya-notebook-addis-gebya.vercel.app",
  ...configuredOrigins,
].filter(Boolean) as string[];

function isAllowedOrigin(origin?: string | null) {
  if (!origin) {
    return true;
  }
  if (!isProduction && allowedOrigins.length === 0) {
    return true;
  }
  if (isProduction && allowedOrigins.length === 0) {
    console.error("[security] CORS_ORIGIN is not set in production. Rejecting all cross-origin requests.");
    return false;
  }
  // Local dev origins only outside production. Preview *.vercel.app subdomains
  // are attacker-controllable, so they are NEVER trusted — they must be added
  // explicitly via CORS_ORIGIN.
  if (!isProduction && (origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1"))) {
    return true;
  }
  return allowedOrigins.includes(origin);
}

// ---- SAFE HELMET ----
try {
  const h = (helmet as any)?.default ?? helmet;
  if (typeof h === "function") {
    app.use(h());
  }
} catch (e) {
  console.error("Helmet failed:", e);
}

// ---- CORS PREFLIGHT HANDLER ----
// Vercel serverless intercepts OPTIONS before reaching cors middleware,
// so we handle it explicitly BEFORE cors middleware to ensure it returns 200.
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === "OPTIONS") {
    const origin = req.headers.origin;
    // Only echo the origin when it is actually allowed. Sending "*" together
    // with credentials: true is invalid and rejected by browsers; for
    // disallowed origins we omit the header so the request is refused.
    if (origin && isAllowedOrigin(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, X-Business-Id");
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Max-Age", "86400");
    }
    res.status(200).end();
    return;
  }
  next();
});

// ---- CORS ----
app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// ---- RATE LIMITS ----
// Health/readiness probes are exempt so uptime checks and deploys always get a
// truthful answer; auth/OTP endpoints get the stricter credential limiter.
app.use(globalRateLimiter);
app.use(["/api/auth/otp", "/auth/otp", "/api/auth/login", "/auth/login"], authRateLimiter);

// ---- BODY PARSING ----
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// ---- COOKIE PARSING (for httpOnly JWT cookie) ----
app.use(cookieParser());

// ---- REQUEST CONTEXT ----
app.use((req, res, next) => {
  const requestId = createRequestId();
  const startedAt = Date.now();
  res.locals.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  res.on("finish", () => {
    console.info("[api]", JSON.stringify({
      requestId,
      method: req.method,
      path: scrubUrl(req.originalUrl || req.url),
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    }));
  });
  next();
});

// ---- ROOT ----
// Opening the API base URL (e.g. http://localhost:8080/ or the deployed
// api-server URL) used to return Express's default "Cannot GET /". Return a
// small status payload so the service is discoverable from the browser.
app.get("/", (_req, res) => {
  res.status(200).json({
    service: "gebya-api",
    status: "ok",
    message: "Gebya Notebook API",
    health: "/healthz",
    api: "/api",
  });
});

// In-app health check so /api/healthz resolves through the main Express app
// (not only the separate Vercel function). Handy for uptime probes and confirms
// the bundled server boots without depending on the standalone healthz file.
app.get("/api/healthz", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// Dependency-aware readiness probe: liveness (/api/healthz) answers as soon as
// the process boots; /api/readyz also proves the database is reachable so
// uptime monitors and deploys can distinguish a dead app from a dead DB.
const readyzHandler = async (_req: Request, res: Response) => {
  const startedAt = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      requireDb().execute(sql`select 1`),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("readiness timeout (3000ms)")), 3000);
      }),
    ]);
    res.status(200).json({ status: "ready", db: "ok", latency_ms: Date.now() - startedAt });
  } catch (err) {
    console.error("[api:ready]", JSON.stringify({
      requestId: res.locals.requestId,
      message: err instanceof Error ? err.message : "readiness check failed",
      durationMs: Date.now() - startedAt,
    }));
    res.status(503).json({
      status: "not_ready",
      db: "unavailable",
      request_id: res.locals.requestId,
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
};
app.get("/api/readyz", readyzHandler);
app.get("/readyz", readyzHandler);

// ---- SESSION REVOCATION GATE ----
// Every protected request checks revoked_tokens once; public auth/health/pay
// routes are skipped inside the middleware. Mounted before the API router.
app.use(requireActiveSession);

// ---- ROUTES ----
// Schema convergence is versioned (see ensureSchema.ts, R-4/A-3). On a DB that
// already records the bundled schema version this is a single SELECT — no DDL
// runs on the request path. When the DB is behind:
//   * GEBYA_SCHEMA_AUTOMIGRATE unset/true  → apply in the background, once per
//     version (idempotent, non-blocking) in local/dev.
//   * Production (VERCEL_ENV=production or NODE_ENV=production), or an explicit
//     GEBYA_SCHEMA_AUTOMIGRATE=0|false|off|no → check only; log a warning and
//     leave the schema untouched. Run `pnpm --filter @workspace/api-server
//     db:migrate` at deploy time instead. Production defaults to check-only so a
//     missing dashboard variable can never re-enable DDL on the request path.
// Fire-and-forget either way: routes are never blocked by migration work.
const schemaAutoMigrate = resolveSchemaAutoMigrate();
// Warm the DB connection pool before schema migration to reduce cold-start latency
warmDb().catch(() => {});
ensureSchema({ apply: schemaAutoMigrate }).catch(() => {});

app.use("/", router);
app.use("/api", router);

// ---- ERROR HANDLER ----
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const requestId = res.locals.requestId || createRequestId();
  console.error("[api:error]", JSON.stringify({
    requestId,
    method: req.method,
    path: scrubUrl(req.originalUrl || req.url),
    message: err instanceof Error ? err.message : "Unhandled error",
    cause:
      err instanceof Error && (err as any).cause
        ? String((err as any).cause)
        : undefined,
  }));
  captureServerError(err, {
    requestId,
    method: req.method,
    path: scrubUrl(req.originalUrl || req.url),
  });
  if (res.headersSent) {
    return;
  }
  res.status(500).json({
    error: "Internal server error",
    request_id: requestId,
  });
});

export default app;