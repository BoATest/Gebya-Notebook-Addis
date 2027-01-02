import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveSchemaAutoMigrate } from "../schemaAutoMigrate";
// @ts-expect-error plain ESM helper shared with the Vercel build entry
import { planVercelBuild } from "../../scripts/vercel-build.mjs";

describe("production deploy safety (R-4 / A-3)", () => {
  it("defaults to check-only in production even when the env var is missing", () => {
    expect(resolveSchemaAutoMigrate({ VERCEL_ENV: "production" })).toBe(false);
    expect(resolveSchemaAutoMigrate({ NODE_ENV: "production" })).toBe(false);
    expect(resolveSchemaAutoMigrate({})).toBe(true);
    expect(resolveSchemaAutoMigrate({ VERCEL_ENV: "preview" })).toBe(true);
  });

  it("honours an explicit override in every environment", () => {
    expect(resolveSchemaAutoMigrate({ VERCEL_ENV: "production", GEBYA_SCHEMA_AUTOMIGRATE: "0" })).toBe(false);
    expect(resolveSchemaAutoMigrate({ VERCEL_ENV: "production", GEBYA_SCHEMA_AUTOMIGRATE: "off" })).toBe(false);
    expect(resolveSchemaAutoMigrate({ VERCEL_ENV: "preview", GEBYA_SCHEMA_AUTOMIGRATE: "1" })).toBe(true);
    expect(resolveSchemaAutoMigrate({ VERCEL_ENV: "production", GEBYA_SCHEMA_AUTOMIGRATE: "true" })).toBe(true);
  });

  it("commits the deploy-time migration build command without legacy vercel.json env", () => {
    const vercel = JSON.parse(readFileSync(resolve(__dirname, "../../vercel.json"), "utf8"));
    // Vercel env vars belong in Project Settings; the runtime code already
    // defaults production to check-only so no dashboard flag is required.
    expect(vercel.env).toBeUndefined();
    expect(vercel.buildCommand).toBe("node ./scripts/vercel-build.mjs");
    expect(resolveSchemaAutoMigrate({ VERCEL_ENV: "production" })).toBe(false);
  });

  it("fails a production build without DATABASE_URL and skips migration on previews", () => {
    const preview = planVercelBuild({ VERCEL_ENV: "preview", DATABASE_URL: "postgres://x" });
    expect(preview.runMigration).toBe(false);
    expect(preview.error).toBeUndefined();

    const missing = planVercelBuild({ VERCEL_ENV: "production" });
    expect(missing.runMigration).toBe(false);
    expect(missing.error).toMatch(/DATABASE_URL/);

    const prod = planVercelBuild({ VERCEL_ENV: "production", DATABASE_URL: "postgres://x" });
    expect(prod.runMigration).toBe(true);
  });
});
