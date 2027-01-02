-- 0010_sync_replay_keys.sql
--
-- Additive idempotency ledger for /api/sync/push. A client mutation carries a
-- stable replay_key across retries; the first successful push claims the key
-- in the same transaction as the row write, so a retry after a lost response
-- cannot create a duplicate transaction/ledger entry or audit event.
--
-- Safe to apply online: creates a new table and indexes only, no existing
-- table is altered or locked for writes.

CREATE TABLE IF NOT EXISTS "sync_replay_keys" (
  "id" serial PRIMARY KEY NOT NULL,
  "business_id" integer NOT NULL,
  "device_id" varchar(128) NOT NULL,
  "replay_key" varchar(128) NOT NULL,
  "table_name" varchar(64) NOT NULL,
  "local_id" bigint,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "sync_replay_keys_business_device_key"
  ON "sync_replay_keys" USING btree ("business_id", "device_id", "replay_key");

CREATE INDEX IF NOT EXISTS "sync_replay_keys_created_idx"
  ON "sync_replay_keys" USING btree ("created_at");
