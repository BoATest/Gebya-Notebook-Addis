/**
 * Public pay-page lookup (D2, option 1).
 *
 * GET /api/pay?token=<signed-token>
 *
 * The reminder message carries only the signed token. This endpoint verifies
 * it and returns the shop's display name and configured payment channels so
 * PayPage can prefill the checkout without exposing customer PII in the URL.
 */

import { Router, type IRouter, type Request, type Response } from "express";
import { getReminderPayPageData } from "../services/reminderPayLink.js";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  const raw = req.query.token;
  const token = typeof raw === "string" ? raw.trim() : "";
  if (!token) {
    res.status(400).json({ error: "Missing token", code: "missing_token" });
    return;
  }

  try {
    const data = await getReminderPayPageData(token);
    if (!data) {
      res.status(404).json({ error: "This payment link is invalid or has expired", code: "invalid_or_expired" });
      return;
    }
    res.json(data);
  } catch (err) {
    // Do not log the token or query string here.
    console.error("[PayLink] lookup failed:", err instanceof Error ? err.message : "unknown error");
    res.status(500).json({ error: "Unable to load payment details", code: "lookup_failed" });
  }
});

export default router;
