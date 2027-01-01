import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { requireDb } from "@workspace/db";
import { revokedTokens } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const JWT_COOKIE_NAME = "gebya_token";

/** Public endpoints that must remain reachable with an expired/revoked cookie. */
const PUBLIC_PATHS = [
  /^\/(?:api\/)?healthz$/,
  /^\/(?:api\/)?readyz$/,
  /^\/(?:api\/)?auth\/(?:otp|verify|login|refresh|logout|google-admin)$/,
  /^\/(?:api\/)?pay$/,
  /^\/(?:api\/)?telegram\/webhook$/,
];

function requestPath(req: Request): string {
  const path = (req.originalUrl || req.url || req.path || "").split("?")[0];
  return path || "/";
}

function isPublicPath(path: string): boolean {
  return PUBLIC_PATHS.some((pattern) => pattern.test(path));
}

export function getSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization || "";
  const match = String(authHeader).match(/^Bearer\s+(.+)$/i);
  if (match) return match[1];
  const cookieToken = (req as any).cookies?.[JWT_COOKIE_NAME];
  return typeof cookieToken === "string" && cookieToken ? cookieToken : null;
}

/**
 * Centralised session-revocation gate.
 *
 * `verifyJwt` only checks signature/expiry. Logout writes the token's `jti` to
 * `revoked_tokens`; without this middleware every protected route kept
 * accepting that token until natural expiry (up to a year for owners).
 *
 * Runs once per request before the API router. Public auth/health/pay routes
 * are skipped so a user with an expired/revoked cookie can still log in,
 * refresh, log out, or open a signed pay link.
 */
export async function requireActiveSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  const path = requestPath(req);
  if (isPublicPath(path)) return next();

  const token = getSessionToken(req);
  if (!token) return next();

  let decoded: { jti?: string } | null = null;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET as string, { clockTolerance: 60 }) as { jti?: string };
  } catch {
    // Invalid/expired tokens are rejected by the route-level verifier (401).
    // Public routes that read an optional token treat it as unauthenticated.
    return next();
  }

  if (!decoded?.jti) return next();

  try {
    const rows = await requireDb()
      .select({ jti: revokedTokens.jti })
      .from(revokedTokens)
      .where(eq(revokedTokens.jti, decoded.jti))
      .limit(1);
    if (rows.length > 0) {
      res.status(401).json({
        error: "Session has been revoked. Please sign in again.",
        code: "SESSION_REVOKED",
        request_id: (res.locals as any)?.requestId,
      });
      return;
    }
  } catch (err) {
    console.error("[api:session-check]", JSON.stringify({
      requestId: (res.locals as any)?.requestId,
      path: scrubForLog(path),
      message: err instanceof Error ? err.message : "session revocation check failed",
    }));
    res.status(503).json({
      error: "Session check temporarily unavailable. Please retry.",
      code: "SESSION_CHECK_UNAVAILABLE",
      request_id: (res.locals as any)?.requestId,
    });
    return;
  }
  next();
}

function scrubForLog(path: string): string {
  return path.replace(/([?&](?:token|t|code|secret)=)[^&]+/gi, "$1[redacted]");
}
