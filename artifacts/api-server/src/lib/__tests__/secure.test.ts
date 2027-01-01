/** @vitest-environment node */
import { describe, expect, it } from "vitest";
import { scrubUrl } from "../secure.js";

describe("scrubUrl", () => {
  it("redacts sensitive query parameters and preserves the rest", () => {
    expect(scrubUrl("/api/pay?token=abc123&shop=7&secret=s3cr3t")).toBe(
      "/api/pay?token=[redacted]&shop=7&secret=[redacted]",
    );
  });

  it("handles values containing '=' and empty values", () => {
    expect(scrubUrl("/x?password=a=b&empty=&apikey")).toBe(
      "/x?password=[redacted]&empty=&apikey",
    );
  });

  it("returns plain paths unchanged and stays linear on adversarial input", () => {
    expect(scrubUrl("/api/healthz")).toBe("/api/healthz");
    const adversarial = `/api/x?${"%".repeat(200_000)}`;
    expect(scrubUrl(adversarial)).toBe(adversarial);
  });
});
