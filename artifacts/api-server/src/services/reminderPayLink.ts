/**
 * Reminder pay-link service (D2, option 1).
 *
 * Reminder messages are built on the server, where payment-channel settings are
 * not directly available. Instead of putting account numbers in the Telegram
 * message URL (which Telegram stores), reminders carry a short opaque token:
 *
 *     ${APP_BASE_URL}/pay?t=<token>
 *
 * The token is HMAC-signed (stateless, no migration) and only contains the shop
 * id, customer id, balance snapshot, language and expiry. The public
 * GET /api/pay?token=... endpoint verifies the token and returns the shop's
 * display name and payment channels read from the synced `settings` rows.
 *
 * Behaviour is gated by REMINDER_PAY_LINK_ENABLED=true so it can be turned off
 * without a deploy. When the flag is off (or no signing secret exists),
 * `buildReminderPayUrl` returns null and reminder text is byte-identical to
 * the old copy.
 */

import crypto from "crypto";
import { db } from "@workspace/db";
import { businesses, settings } from "@workspace/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import type { ReminderLanguage } from "../types/reminders.js";

export const PAY_TOKEN_VERSION = 1 as const;
export const PAY_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAX_TOKEN_LENGTH = 2048;

const PAY_SETTING_KEYS = [
  "shop_payment_channels",
  "shop_phone",
  "shop_telegram",
  // Legacy channel keys kept as a fallback for devices that have not
  // migrated to the unified `shop_payment_channels` row yet.
  "enabled_payment_methods",
  "shop_pay_telebirr",
  "shop_pay_cbe_phone",
  "shop_pay_cbe_account",
  "shop_pay_awash_phone",
  "shop_pay_bank_name",
  "shop_pay_bank_account",
] as const;

export interface ReminderPayTokenPayload {
  v: typeof PAY_TOKEN_VERSION;
  /** shop / business id */
  s: number;
  /** customer id */
  c: number;
  /** balance snapshot in ETB (rounded to 2 decimals) */
  a: number;
  /** reminder language */
  l: ReminderLanguage;
  /** expiry (unix ms) */
  e: number;
}

export interface PayChannel {
  id?: string;
  kind?: string;
  name?: string;
  enabled?: boolean;
  phone?: string;
  account?: string;
  usePhoneFromShop?: boolean;
  custom?: boolean;
}

export interface PayPageChannels {
  /** Which card groups to show: subset of ["tb","cbe","aw","bk"] */
  enabled: string[];
  tb: string;
  cbePhone: string;
  cbeAccount: string;
  awashPhone: string;
  bankName: string;
  bankAccount: string;
}

export interface ReminderPayPageData {
  v: typeof PAY_TOKEN_VERSION;
  shopName: string;
  amount: number;
  lang: ReminderLanguage;
  shopPhone: string;
  shopTelegram: string;
  channels: PayPageChannels;
}

// ─── config / env ─────────────────────────────────────────────────────

/** Signing secret: dedicated env first, then JWT_SECRET (already required). */
export function getPayLinkSecret(): string | null {
  const secret = (process.env.REMINDER_PAY_LINK_SECRET || process.env.JWT_SECRET || "").trim();
  return secret.length > 0 ? secret : null;
}

/** Feature flag + secret check. Flag off restores the old reminder text. */
export function isReminderPayLinkEnabled(): boolean {
  return process.env.REMINDER_PAY_LINK_ENABLED === "true" && getPayLinkSecret() !== null;
}

function getPublicBaseUrl(): string {
  const raw = (process.env.APP_BASE_URL || "https://gebya.app").trim();
  return raw.replace(/\/+$/, "");
}

// ─── token signing / verification ────────────────────────────────────

function deriveKey(secret: string): Buffer {
  // Domain-separate the reminder-pay-link key from other uses of the secret.
  return crypto.createHmac("sha256", secret).update("gebya-reminder-pay-link-v1").digest();
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto.createHmac("sha256", deriveKey(secret)).update(encodedPayload).digest("base64url");
}

export function signReminderPayToken(payload: ReminderPayTokenPayload, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${body}.${signPayload(body, secret)}`;
}

export function verifyReminderPayToken(
  token: string,
  secret: string,
  now: number = Date.now(),
): ReminderPayTokenPayload | null {
  if (!token || typeof token !== "string" || token.length > MAX_TOKEN_LENGTH) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  if (!body || !signature) return null;

  const expected = signPayload(body, secret);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const p = parsed as Partial<ReminderPayTokenPayload>;
  if (p.v !== PAY_TOKEN_VERSION) return null;
  if (!Number.isInteger(p.s) || !Number.isInteger(p.c) || !Number.isInteger(p.e)) return null;
  if ((p.s as number) <= 0 || (p.c as number) <= 0) return null;
  if (typeof p.a !== "number" || !Number.isFinite(p.a) || p.a < 0) return null;
  if (p.l !== "am" && p.l !== "en") return null;
  if ((p.e as number) <= now) return null;
  return p as ReminderPayTokenPayload;
}

// ─── URL building ────────────────────────────────────────────────────

export interface BuildPayUrlInput {
  shopId: number;
  customerId: number;
  amount: number;
  language: ReminderLanguage;
  now?: number;
  secret?: string | null;
  baseUrl?: string;
}

/**
 * Build `${APP_BASE_URL}/pay?t=<signed-token>`.
 * Returns null when the feature is off, the secret is missing, or the inputs
 * are invalid — callers can then omit the line from the reminder.
 */
export function buildReminderPayUrl(input: BuildPayUrlInput): string | null {
  // The feature flag always gates link generation, even when a secret is
  // injected explicitly (e.g. in tests).
  if (process.env.REMINDER_PAY_LINK_ENABLED !== "true") return null;
  const secret = input.secret !== undefined ? input.secret : getPayLinkSecret();
  if (!secret) return null;

  const { shopId, customerId, amount, language } = input;
  if (!Number.isInteger(shopId) || shopId <= 0) return null;
  if (!Number.isInteger(customerId) || customerId <= 0) return null;
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) return null;

  const now = input.now ?? Date.now();
  const payload: ReminderPayTokenPayload = {
    v: PAY_TOKEN_VERSION,
    s: shopId,
    c: customerId,
    a: Math.round(amount * 100) / 100,
    l: language === "am" ? "am" : "en",
    e: now + PAY_TOKEN_TTL_MS,
  };
  const token = signReminderPayToken(payload, secret);
  const base = (input.baseUrl ?? getPublicBaseUrl()).replace(/\/+$/, "");
  return `${base}/pay?t=${encodeURIComponent(token)}`;
}

// ─── channel derivation (pure, testable) ─────────────────────────────

function parseJson(value: string | null | undefined): unknown {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function derivePayChannels(channels: PayChannel[], shopPhone: string): PayPageChannels {
  const list = Array.isArray(channels) ? channels : [];
  const enabledChannels = list.filter((c) => c && c.enabled);
  const ids = new Set(enabledChannels.map((c) => c.id));

  const enabled: string[] = [];
  if (ids.has("telebirr")) enabled.push("tb");
  if (ids.has("cbe_birr")) enabled.push("cbe");
  if (ids.has("awash_mobile")) enabled.push("aw");
  if (enabledChannels.some((c) => c.kind === "bank")) enabled.push("bk");

  const telebirr = enabledChannels.find((c) => c.id === "telebirr");
  const cbeBirr = enabledChannels.find((c) => c.id === "cbe_birr");
  const awashMobile = enabledChannels.find((c) => c.id === "awash_mobile");
  const bank = enabledChannels.find((c) => c.kind === "bank" && str(c.account));

  return {
    enabled,
    tb: telebirr ? (telebirr.usePhoneFromShop ? shopPhone : str(telebirr.phone) || shopPhone) : "",
    cbePhone: str(cbeBirr?.phone),
    cbeAccount: str(cbeBirr?.account),
    awashPhone: str(awashMobile?.phone),
    bankName: str(bank?.name),
    bankAccount: str(bank?.account),
  };
}

export function deriveLegacyPayChannels(
  values: Record<string, string | undefined>,
  shopPhone: string,
): PayPageChannels {
  const enabledProviders = parseJson(values.enabled_payment_methods) as
    | { banks?: unknown; wallets?: unknown }
    | null;
  const wallets = Array.isArray(enabledProviders?.wallets) ? (enabledProviders!.wallets as unknown[]) : [];
  const banks = Array.isArray(enabledProviders?.banks) ? (enabledProviders!.banks as unknown[]) : [];
  const walletNames = new Set(wallets.map((w) => str(w).toLowerCase()));
  const bankNames = new Set(banks.map((b) => str(b).toLowerCase()));

  const enabled: string[] = [];
  if (walletNames.has("telebirr")) enabled.push("tb");
  if (walletNames.has("cbe birr")) enabled.push("cbe");
  if (walletNames.has("awash mobile")) enabled.push("aw");
  if (bankNames.size > 0) enabled.push("bk");

  return {
    enabled,
    tb: str(values.shop_pay_telebirr) || shopPhone,
    cbePhone: str(values.shop_pay_cbe_phone),
    cbeAccount: str(values.shop_pay_cbe_account),
    awashPhone: str(values.shop_pay_awash_phone),
    bankName: str(values.shop_pay_bank_name),
    bankAccount: str(values.shop_pay_bank_account),
  };
}

function latestSettingsMap(
  rows: Array<{ key: string; value: string | null; updatedAt: number | null; createdAt: number }>,
): Record<string, string> {
  const latest: Record<string, { at: number; value: string }> = {};
  for (const row of rows) {
    if (!row || typeof row.key !== "string") continue;
    const at = Number(row.updatedAt ?? row.createdAt ?? 0);
    const current = latest[row.key];
    if (!current || at > current.at) {
      latest[row.key] = { at, value: row.value ?? "" };
    }
  }
  const out: Record<string, string> = {};
  for (const [key, entry] of Object.entries(latest)) out[key] = entry.value;
  return out;
}

// ─── public lookup (used by GET /api/pay) ────────────────────────────

/**
 * Verify a token and return the data PayPage needs. Returns null for any
 * invalid / expired token or missing shop — callers map that to a 404.
 */
export async function getReminderPayPageData(
  token: string,
  now: number = Date.now(),
): Promise<ReminderPayPageData | null> {
  const secret = getPayLinkSecret();
  if (!secret) return null;
  const payload = verifyReminderPayToken(token, secret, now);
  if (!payload) return null;
  if (!db) return null;

  const bizRows = await db
    .select({ id: businesses.id, name: businesses.name })
    .from(businesses)
    .where(eq(businesses.id, payload.s))
    .limit(1);
  const business = bizRows[0];
  if (!business) return null;

  const settingRows = await db
    .select({
      key: settings.key,
      value: settings.value,
      updatedAt: settings.updatedAt,
      createdAt: settings.createdAt,
    })
    .from(settings)
    .where(
      and(
        eq(settings.businessId, payload.s),
        inArray(settings.key, [...PAY_SETTING_KEYS]),
      ),
    );

  const values = latestSettingsMap(settingRows);
  const shopPhone = values.shop_phone || "";
  const shopTelegram = values.shop_telegram || "";
  const parsedChannels = parseJson(values.shop_payment_channels);
  const channels = Array.isArray(parsedChannels) && parsedChannels.length > 0
    ? derivePayChannels(parsedChannels as PayChannel[], shopPhone)
    : deriveLegacyPayChannels(values, shopPhone);

  return {
    v: PAY_TOKEN_VERSION,
    shopName: business.name || "Gebya",
    amount: payload.a,
    lang: payload.l,
    shopPhone,
    shopTelegram,
    channels,
  };
}
