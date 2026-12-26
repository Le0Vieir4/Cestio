import type { SQLiteDatabase } from 'expo-sqlite';

// Schema statements are fixed application code. User values must use bound parameters.
export const initialSchema = `
CREATE TABLE products (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  brand TEXT,
  category TEXT,
  purchase_unit TEXT NOT NULL CHECK (purchase_unit IN ('un', 'kg', 'L', 'pct')),
  package_size_milli INTEGER CHECK (package_size_milli IS NULL OR package_size_milli > 0),
  package_unit TEXT CHECK (package_unit IN ('g', 'kg', 'ml', 'L', 'un')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  archived_at TEXT,
  CHECK ((package_size_milli IS NULL) = (package_unit IS NULL))
) STRICT;

CREATE TABLE shopping_lists (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  description TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'completed')),
  purchase_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT,
  CHECK (status != 'completed' OR (purchase_date IS NOT NULL AND completed_at IS NOT NULL))
) STRICT;

CREATE TABLE shopping_list_items (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  shopping_list_id TEXT NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
  planned_quantity_milli INTEGER NOT NULL CHECK (planned_quantity_milli BETWEEN 1 AND 9999999),
  purchased_quantity_milli INTEGER CHECK (purchased_quantity_milli IS NULL OR purchased_quantity_milli BETWEEN 1 AND 9999999),
  estimated_unit_price_cents INTEGER CHECK (estimated_unit_price_cents IS NULL OR estimated_unit_price_cents BETWEEN 0 AND 9999999),
  actual_unit_price_cents INTEGER CHECK (actual_unit_price_cents IS NULL OR actual_unit_price_cents BETWEEN 0 AND 9999999),
  is_purchased INTEGER NOT NULL DEFAULT 0 CHECK (is_purchased IN (0, 1)),
  is_actual_price_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (is_actual_price_confirmed IN (0, 1)),
  purchased_at TEXT,
  snapshot_name TEXT NOT NULL CHECK (length(trim(snapshot_name)) > 0),
  snapshot_brand TEXT,
  snapshot_category TEXT,
  snapshot_purchase_unit TEXT NOT NULL CHECK (snapshot_purchase_unit IN ('un', 'kg', 'L', 'pct')),
  snapshot_package_size_milli INTEGER CHECK (snapshot_package_size_milli IS NULL OR snapshot_package_size_milli > 0),
  snapshot_package_unit TEXT CHECK (snapshot_package_unit IN ('g', 'kg', 'ml', 'L', 'un')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (shopping_list_id, product_id),
  CHECK ((snapshot_package_size_milli IS NULL) = (snapshot_package_unit IS NULL)),
  CHECK (snapshot_purchase_unit IN ('kg', 'L') OR planned_quantity_milli % 1000 = 0),
  CHECK (purchased_quantity_milli IS NULL OR snapshot_purchase_unit IN ('kg', 'L') OR purchased_quantity_milli % 1000 = 0),
  CHECK (is_purchased = 0 OR (purchased_quantity_milli IS NOT NULL AND actual_unit_price_cents IS NOT NULL AND purchased_at IS NOT NULL)),
  CHECK (is_actual_price_confirmed = 0 OR actual_unit_price_cents IS NOT NULL)
) STRICT;

CREATE INDEX products_name_idx ON products(name COLLATE NOCASE);
CREATE INDEX shopping_lists_status_idx ON shopping_lists(status);
CREATE INDEX shopping_lists_purchase_date_idx ON shopping_lists(purchase_date);
CREATE INDEX shopping_list_items_list_idx ON shopping_list_items(shopping_list_id, is_purchased);
CREATE INDEX shopping_list_items_product_idx ON shopping_list_items(product_id);

CREATE TRIGGER shopping_list_items_limit BEFORE INSERT ON shopping_list_items
WHEN (SELECT count(*) FROM shopping_list_items WHERE shopping_list_id = NEW.shopping_list_id) >= 1000
BEGIN SELECT RAISE(ABORT, 'List item limit reached'); END;

CREATE TRIGGER shopping_lists_complete_guard BEFORE UPDATE OF status ON shopping_lists
WHEN NEW.status = 'completed' AND OLD.status != 'completed' AND
  (NOT EXISTS (SELECT 1 FROM shopping_list_items WHERE shopping_list_id = NEW.id AND is_purchased = 1)
   OR EXISTS (SELECT 1 FROM shopping_list_items WHERE shopping_list_id = NEW.id AND is_purchased = 1 AND is_actual_price_confirmed = 0))
BEGIN SELECT RAISE(ABORT, 'Purchase requires checked items with confirmed prices'); END;

CREATE TRIGGER shopping_lists_completed_update BEFORE UPDATE ON shopping_lists
WHEN OLD.status = 'completed'
BEGIN SELECT RAISE(ABORT, 'Completed purchase is read-only'); END;

CREATE TRIGGER shopping_lists_completed_delete BEFORE DELETE ON shopping_lists
WHEN OLD.status = 'completed'
BEGIN SELECT RAISE(ABORT, 'Completed purchase is read-only'); END;

CREATE TRIGGER shopping_list_items_completed_insert BEFORE INSERT ON shopping_list_items
WHEN (SELECT status FROM shopping_lists WHERE id = NEW.shopping_list_id) = 'completed'
BEGIN SELECT RAISE(ABORT, 'Completed purchase is read-only'); END;

CREATE TRIGGER shopping_list_items_completed_update BEFORE UPDATE ON shopping_list_items
WHEN (SELECT status FROM shopping_lists WHERE id = OLD.shopping_list_id) = 'completed'
BEGIN SELECT RAISE(ABORT, 'Completed purchase is read-only'); END;

CREATE TRIGGER shopping_list_items_completed_delete BEFORE DELETE ON shopping_list_items
WHEN (SELECT status FROM shopping_lists WHERE id = OLD.shopping_list_id) = 'completed'
BEGIN SELECT RAISE(ABORT, 'Completed purchase is read-only'); END;

CREATE TRIGGER shopping_list_items_snapshot_update
BEFORE UPDATE OF product_id, snapshot_name, snapshot_brand, snapshot_category,
  snapshot_purchase_unit, snapshot_package_size_milli, snapshot_package_unit
ON shopping_list_items
BEGIN SELECT RAISE(ABORT, 'Item product identity is immutable'); END;
`;

const onboardingSchema = `
CREATE TABLE onboarding (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  dismissed INTEGER NOT NULL CHECK (dismissed IN (0, 1))
) STRICT;
INSERT INTO onboarding (id, dismissed)
SELECT 1, EXISTS (SELECT 1 FROM products) OR EXISTS (SELECT 1 FROM shopping_lists);
`;

const migrations = [
  { version: 1, sql: initialSchema },
  { version: 2, sql: onboardingSchema },
] as const;

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;
  const latestVersion = migrations[migrations.length - 1].version;

  if (version > latestVersion) {
    throw new Error('Database version is newer than this application.');
  }

  for (const migration of migrations) {
    if (migration.version <= version) continue;

    // Initialization runs before routes mount, so no other query can enter this transaction.
    await db.withTransactionAsync(async () => {
      await db.execAsync(migration.sql);
      await db.execAsync(`PRAGMA user_version = ${migration.version};`);
    });
  }

  const foreignKeys = await db.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys');
  if (foreignKeys?.foreign_keys !== 1) {
    throw new Error('Database foreign key enforcement is unavailable.');
  }
}
