import { db, requireDb } from "@workspace/db";
import { businessMembers } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { verifyJwt } from "../routes/auth.js";
import { getSessionToken } from "../lib/authCookie.js";

function getUserIdFromRequest(req: any): number | null {
  const token = getSessionToken(req);
  if (!token) return null;
  return verifyJwt(token)?.userId || null;
}

/**
 * Middleware that enforces role-based access.
 * Usage: router.delete("/something", requireRole("owner"), handler)
 *
 * Phase 3 — apply to:
 *   - DELETE /sync/record (when added)
 *   - POST /business/invite
 *   - DELETE /business/members/:id
 */
export function requireRole(...roles: string[]) {
  return async (req: any, res: any, next: any) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) return res.status(401).json({ error: "Authorization required" });

    const bizHeader = req.headers["x-business-id"] ?? req.headers["X-Business-Id"];
    const hasBizHeader = bizHeader !== undefined && bizHeader !== null && String(bizHeader).trim() !== "";
    const requestedBizId = hasBizHeader ? Number(bizHeader) : null;

    const filters: any[] = [eq(businessMembers.userId, userId), eq(businessMembers.active, true)];
    if (hasBizHeader) {
      if (requestedBizId === null || !Number.isInteger(requestedBizId) || requestedBizId <= 0) {
        return res.status(400).json({ error: "Invalid x-business-id header" });
      }
      filters.push(eq(businessMembers.businessId, requestedBizId));
    }

    const rows = await requireDb()
      .select({ role: businessMembers.role })
      .from(businessMembers)
      .where(and(...filters))
      .limit(1);

    if (!rows.length || !roles.includes(rows[0].role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    next();
  };
}
