-- 0009_tenant_scoped_unique_keys.sql
--
-- A device can be linked to a user who belongs to more than one shop. Sync
-- writes are scoped by the authenticated business_id (x-business-id), so
-- uniqueness must include business_id as well — otherwise the same device's
-- local_id / setting key in shop B collides with shop A's row.
--
-- This migration widens every sync-table unique key from
-- (device_id, local_id) to (business_id, device_id, local_id), and likewise
-- for transaction_id, settings (device_id, key), analytics (device_id, key).
-- Widening a unique key cannot orphan or duplicate rows; existing data stays
-- valid. Apply BEFORE deploying API code that targets the new conflict keys.
--
-- Run inside the SYNC_MAINTENANCE=1 window (see MIGRATION_PLAN_NUMERIC_MONEY.md).

BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '120s';

-- transactions
ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_device_local;
ALTER TABLE transactions ADD CONSTRAINT transactions_device_local UNIQUE (business_id, device_id, local_id);
ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_device_txn;
ALTER TABLE transactions ADD CONSTRAINT transactions_device_txn UNIQUE (business_id, device_id, transaction_id);

-- customers
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_device_local;
ALTER TABLE customers ADD CONSTRAINT customers_device_local UNIQUE (business_id, device_id, local_id);
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_device_txn;
ALTER TABLE customers ADD CONSTRAINT customers_device_txn UNIQUE (business_id, device_id, transaction_id);

-- customer_transactions
ALTER TABLE customer_transactions DROP CONSTRAINT IF EXISTS cust_txn_device_local;
ALTER TABLE customer_transactions ADD CONSTRAINT cust_txn_device_local UNIQUE (business_id, device_id, local_id);
ALTER TABLE customer_transactions DROP CONSTRAINT IF EXISTS cust_txn_device_txn;
ALTER TABLE customer_transactions ADD CONSTRAINT cust_txn_device_txn UNIQUE (business_id, device_id, transaction_id);

-- catalog_entries
ALTER TABLE catalog_entries DROP CONSTRAINT IF EXISTS catalog_device_local;
ALTER TABLE catalog_entries ADD CONSTRAINT catalog_device_local UNIQUE (business_id, device_id, local_id);
ALTER TABLE catalog_entries DROP CONSTRAINT IF EXISTS catalog_device_txn;
ALTER TABLE catalog_entries ADD CONSTRAINT catalog_device_txn UNIQUE (business_id, device_id, transaction_id);

-- suppliers
ALTER TABLE suppliers DROP CONSTRAINT IF EXISTS suppliers_device_local;
ALTER TABLE suppliers ADD CONSTRAINT suppliers_device_local UNIQUE (business_id, device_id, local_id);
ALTER TABLE suppliers DROP CONSTRAINT IF EXISTS suppliers_device_txn;
ALTER TABLE suppliers ADD CONSTRAINT suppliers_device_txn UNIQUE (business_id, device_id, transaction_id);

-- supplier_transactions
ALTER TABLE supplier_transactions DROP CONSTRAINT IF EXISTS supp_txn_device_local;
ALTER TABLE supplier_transactions ADD CONSTRAINT supp_txn_device_local UNIQUE (business_id, device_id, local_id);
ALTER TABLE supplier_transactions DROP CONSTRAINT IF EXISTS supp_txn_device_txn;
ALTER TABLE supplier_transactions ADD CONSTRAINT supp_txn_device_txn UNIQUE (business_id, device_id, transaction_id);

-- staff_members
ALTER TABLE staff_members DROP CONSTRAINT IF EXISTS staff_device_local;
ALTER TABLE staff_members ADD CONSTRAINT staff_device_local UNIQUE (business_id, device_id, local_id);
ALTER TABLE staff_members DROP CONSTRAINT IF EXISTS staff_device_txn;
ALTER TABLE staff_members ADD CONSTRAINT staff_device_txn UNIQUE (business_id, device_id, transaction_id);

-- settings + analytics (also referenced by onConflictDoUpdate in /sync/push)
ALTER TABLE settings DROP CONSTRAINT IF EXISTS settings_device_key;
ALTER TABLE settings ADD CONSTRAINT settings_business_device_key UNIQUE (business_id, device_id, key);
ALTER TABLE analytics DROP CONSTRAINT IF EXISTS analytics_device_key;
ALTER TABLE analytics ADD CONSTRAINT analytics_business_device_key UNIQUE (business_id, device_id, key);

COMMIT;

-- Post-run sanity (expect 16 unique constraints):
--   SELECT conname, conrelid::regclass
--     FROM pg_constraint
--    WHERE contype = 'u'
--      AND conname IN (
--        'transactions_device_local','transactions_device_txn',
--        'customers_device_local','customers_device_txn',
--        'cust_txn_device_local','cust_txn_device_txn',
--        'catalog_device_local','catalog_device_txn',
--        'suppliers_device_local','suppliers_device_txn',
--        'supp_txn_device_local','supp_txn_device_txn',
--        'staff_device_local','staff_device_txn',
--        'settings_business_device_key','analytics_business_device_key'
--      );
--   Note: settlements has no device/local unique constraint in the baseline.
