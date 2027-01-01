/**
 * @vitest-environment node
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  PAY_TOKEN_TTL_MS,
  buildReminderPayUrl,
  deriveLegacyPayChannels,
  derivePayChannels,
  signReminderPayToken,
  verifyReminderPayToken,
  type ReminderPayTokenPayload,
} from "../reminderPayLink.js";
import { buildReminderMessage } from "../reminderMessageBuilder.js";

const SECRET = "test-secret-for-reminder-pay-link";
const NOW = 1_800_000_000_000;

function payload(overrides: Partial<ReminderPayTokenPayload> = {}): ReminderPayTokenPayload {
  return {
    v: 1,
    s: 7,
    c: 42,
    a: 250.5,
    l: "en",
    e: NOW + PAY_TOKEN_TTL_MS,
    ...overrides,
  };
}

describe("reminderPayLink tokens", () => {
  it("round-trips a signed payload", () => {
    const token = signReminderPayToken(payload(), SECRET);
    const verified = verifyReminderPayToken(token, SECRET, NOW);
    expect(verified).toEqual(payload());
  });

  it("rejects a tampered payload", () => {
    const token = signReminderPayToken(payload(), SECRET);
    const [body, sig] = token.split(".");
    const forgedBody = Buffer.from(JSON.stringify(payload({ a: 1 })), "utf8").toString("base64url");
    expect(verifyReminderPayToken(`${forgedBody}.${sig}`, SECRET, NOW)).toBeNull();
    expect(forgedBody).not.toBe(body);
  });

  it("rejects a wrong secret and malformed tokens", () => {
    const token = signReminderPayToken(payload(), SECRET);
    expect(verifyReminderPayToken(token, "other-secret", NOW)).toBeNull();
    expect(verifyReminderPayToken("", SECRET, NOW)).toBeNull();
    expect(verifyReminderPayToken("not-a-token", SECRET, NOW)).toBeNull();
    expect(verifyReminderPayToken("a.b.c", SECRET, NOW)).toBeNull();
  });

  it("rejects expired tokens", () => {
    const token = signReminderPayToken(payload({ e: NOW - 1 }), SECRET);
    expect(verifyReminderPayToken(token, SECRET, NOW)).toBeNull();
  });
});

describe("buildReminderPayUrl", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.REMINDER_PAY_LINK_ENABLED;
    delete process.env.REMINDER_PAY_LINK_SECRET;
    delete process.env.JWT_SECRET;
    delete process.env.APP_BASE_URL;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("returns null when the flag is off", () => {
    expect(buildReminderPayUrl({ shopId: 7, customerId: 42, amount: 100, language: "en", now: NOW, secret: SECRET })).toBeNull();
  });

  it("returns null when no secret is available", () => {
    process.env.REMINDER_PAY_LINK_ENABLED = "true";
    expect(buildReminderPayUrl({ shopId: 7, customerId: 42, amount: 100, language: "en" })).toBeNull();
  });

  it("builds a signed URL with rounded amount and language", () => {
    process.env.REMINDER_PAY_LINK_ENABLED = "true";
    const url = buildReminderPayUrl({
      shopId: 7,
      customerId: 42,
      amount: 250.505,
      language: "am",
      now: NOW,
      secret: SECRET,
      baseUrl: "https://gebya.app/",
    });
    expect(url).not.toBeNull();
    expect(url!.startsWith("https://gebya.app/pay?t=")).toBe(true);
    const token = decodeURIComponent(url!.split("?t=")[1]);
    const verified = verifyReminderPayToken(token, SECRET, NOW);
    expect(verified).toMatchObject({ v: 1, s: 7, c: 42, a: 250.51, l: "am", e: NOW + PAY_TOKEN_TTL_MS });
  });

  it("rejects invalid shop/customer/amount inputs", () => {
    process.env.REMINDER_PAY_LINK_ENABLED = "true";
    expect(buildReminderPayUrl({ shopId: 0, customerId: 1, amount: 10, language: "en", secret: SECRET })).toBeNull();
    expect(buildReminderPayUrl({ shopId: 1, customerId: -2, amount: 10, language: "en", secret: SECRET })).toBeNull();
    expect(buildReminderPayUrl({ shopId: 1, customerId: 2, amount: -5, language: "en", secret: SECRET })).toBeNull();
  });
});

describe("derivePayChannels", () => {
  it("maps enabled channels and falls back to shop phone for telebirr", () => {
    const channels = derivePayChannels(
      [
        { id: "telebirr", kind: "wallet", enabled: true, phone: "", usePhoneFromShop: true },
        { id: "cbe_birr", kind: "wallet", enabled: true, phone: "0911111111", account: "1000123456789" },
        { id: "awash_mobile", kind: "wallet", enabled: false, phone: "0922222222" },
        { id: "dashen", kind: "bank", name: "Dashen Bank", enabled: true, account: "999" },
      ],
      "0912345678",
    );
    expect(channels.enabled).toEqual(["tb", "cbe", "bk"]);
    expect(channels.tb).toBe("0912345678");
    expect(channels.cbePhone).toBe("0911111111");
    expect(channels.cbeAccount).toBe("1000123456789");
    expect(channels.awashPhone).toBe("");
    expect(channels.bankName).toBe("Dashen Bank");
    expect(channels.bankAccount).toBe("999");
  });

  it("uses a custom telebirr phone when not inheriting the shop phone", () => {
    const channels = derivePayChannels(
      [{ id: "telebirr", kind: "wallet", enabled: true, phone: "0911000000", usePhoneFromShop: false }],
      "0912345678",
    );
    expect(channels.tb).toBe("0911000000");
    expect(channels.enabled).toEqual(["tb"]);
  });
});

describe("deriveLegacyPayChannels", () => {
  it("falls back to legacy flat settings", () => {
    const channels = deriveLegacyPayChannels(
      {
        enabled_payment_methods: JSON.stringify({ wallets: ["telebirr", "Awash Mobile"], banks: ["CBE"] }),
        shop_pay_telebirr: "0912345678",
        shop_pay_cbe_phone: "",
        shop_pay_cbe_account: "1000123456789",
        shop_pay_awash_phone: "0922222222",
        shop_pay_bank_name: "CBE",
        shop_pay_bank_account: "1000123456789",
      },
      "0912345678",
    );
    expect(channels.enabled).toEqual(["tb", "aw", "bk"]);
    expect(channels.tb).toBe("0912345678");
    expect(channels.awashPhone).toBe("0922222222");
    expect(channels.bankName).toBe("CBE");
  });
});

describe("reminder message pay link", () => {
  const dueDate = new Date("2026-06-24").getTime();

  it("is byte-identical when payUrl is absent", () => {
    const a = buildReminderMessage("en", "John Doe", 1000, dueDate, 5);
    const b = buildReminderMessage("en", "John Doe", 1000, dueDate, 5, undefined, undefined, undefined, undefined);
    expect(a).toBe(b);
    expect(a).not.toContain("Pay now");
  });

  it("appends the English pay line when payUrl is present", () => {
    const msg = buildReminderMessage("en", "John Doe", 1000, dueDate, 5, undefined, undefined, undefined, "https://gebya.app/pay?t=abc");
    expect(msg).toContain("https://gebya.app/pay?t=abc");
    expect(msg).toContain("💳 Pay now: https://gebya.app/pay?t=abc");
  });

  it("appends the Amharic pay line when payUrl is present", () => {
    const msg = buildReminderMessage("am", "ሐበሻ", 1000, dueDate, 5, undefined, undefined, undefined, "https://gebya.app/pay?t=abc");
    expect(msg).toContain("💳 አሁን ይክፈሉ: https://gebya.app/pay?t=abc");
  });
});
