import { pgTable, serial, integer, bigint, varchar, timestamp, unique, index } from "drizzle-orm/pg-core";

/**
 * Idempotency ledger for sync pushes.
 *
 * Each local mutation carries a client-generated replay key. The first push
 * that reaches the server claims (business_id, device_id, replay_key) inside
 * the same transaction that applies the row. A retry after a lost response
 * presents the same key, hits the unique constraint, and is acknowledged as
 * already applied without writing a second transaction/ledger row or emitting
 * duplicate audit/notification events.
 *
 * Keys are intentionally retained: retries can arrive days later after a
 * long-offline device reconnects. Retention cleanup is an operational task.
 */
export const syncReplayKeys = pgTable(
  "sync_replay_keys",
  {
    id: serial("id").primaryKey(),
    businessId: integer("business_id").notNull(),
    deviceId: varchar("device_id", { length: 128 }).notNull(),
    replayKey: varchar("replay_key", { length: 128 }).notNull(),
    tableName: varchar("table_name", { length: 64 }).notNull(),
    localId: bigint("local_id", { mode: "number" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [
    unique("sync_replay_keys_business_device_key").on(t.businessId, t.deviceId, t.replayKey),
    index("sync_replay_keys_created_idx").on(t.createdAt),
  ],
);

export type SyncReplayKey = typeof syncReplayKeys.$inferSelect;
