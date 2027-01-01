/** @vitest-environment node */
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildSentryEnvelope, captureServerError } from "../errorTracking.js";

const DSN = "https://publickey123@o123456.ingest.sentry.io/789012";

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.SENTRY_DSN;
});

describe("errorTracking", () => {
  it("builds a Sentry envelope with request id and exception details", () => {
    const fixedNow = new Date("2026-01-02T03:04:05.000Z");
    const envelope = buildSentryEnvelope(
      new TypeError("database exploded"),
      { requestId: "req-abc", method: "GET", path: "/api/sync/pull?token=redacted" },
      DSN,
      fixedNow,
    );
    expect(envelope).not.toBeNull();
    expect(envelope!.url).toBe("https://o123456.ingest.sentry.io/api/789012/envelope/");
    expect(envelope!.headers["X-Sentry-Auth"]).toContain("sentry_key=publickey123");

    const lines = envelope!.body.trim().split("\n");
    expect(lines).toHaveLength(3);
    const header = JSON.parse(lines[0]);
    expect(header.sent_at).toBe(fixedNow.toISOString());
    expect(JSON.parse(lines[1])).toEqual({ type: "event" });
    const event = JSON.parse(lines[2]);
    expect(event.event_id).toBe(header.event_id);
    expect(event.tags).toEqual({ service: "gebya-api", request_id: "req-abc" });
    expect(event.request).toEqual({ method: "GET", url: "/api/sync/pull?token=redacted" });
    expect(event.exception.values[0]).toEqual({ type: "TypeError", value: "database exploded" });
  });

  it("returns null for a DSN without a key or project id", () => {
    expect(buildSentryEnvelope(new Error("x"), {}, "https://example.com/")).toBeNull();
  });

  it("swallows transport failures and does nothing without SENTRY_DSN", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("network down"))));
    expect(() => captureServerError(new Error("no dsn"), { requestId: "r1" })).not.toThrow();
    process.env.SENTRY_DSN = DSN;
    expect(() => captureServerError(new Error("send fails"), { requestId: "r2" })).not.toThrow();
    await Promise.resolve();
  });

  it("posts an envelope when SENTRY_DSN is configured", async () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response("", { status: 200 })));
    vi.stubGlobal("fetch", fetchMock);
    process.env.SENTRY_DSN = DSN;
    captureServerError(new Error("boom"), { requestId: "r3", method: "POST", path: "/api/sync/push" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://o123456.ingest.sentry.io/api/789012/envelope/");
    expect(init.method).toBe("POST");
    expect(String(init.body)).toContain("boom");
  });
});
