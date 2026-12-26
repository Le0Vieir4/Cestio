import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

import { initialSchema, migrateDatabase } from '../src/db/migrations.ts';
import { dismissOnboarding, needsOnboarding } from '../src/db/onboarding.ts';

function createDatabase() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(initialSchema);
  return db;
}

function migrationAdapter(db, failAfterSchema = false) {
  return {
    async execAsync(sql) {
      db.exec(sql);
      if (failAfterSchema && sql === initialSchema) throw new Error('Simulated migration interruption');
    },
    async getFirstAsync(sql) {
      return db.prepare(sql).get() ?? null;
    },
    async withTransactionAsync(task) {
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

const now = '2026-11-29T12:00:00.000Z';

function addProduct(db, id = 'product-1') {
  db.prepare(`INSERT INTO products (id, name, purchase_unit, created_at, updated_at)
    VALUES (?, 'Leite', 'un', ?, ?)`).run(id, now, now);
}

function addList(db, id = 'list-1') {
  db.prepare(`INSERT INTO shopping_lists (id, name, created_at, updated_at)
    VALUES (?, 'Compras da semana', ?, ?)`).run(id, now, now);
}

function addItem(db, overrides = {}) {
  const item = {
    id: 'item-1',
    productId: 'product-1',
    listId: 'list-1',
    plannedQuantity: 2000,
    estimatedPrice: null,
    snapshotName: 'Leite',
    snapshotUnit: 'un',
    ...overrides,
  };
  db.prepare(`INSERT INTO shopping_list_items
    (id, product_id, shopping_list_id, planned_quantity_milli, estimated_unit_price_cents,
     snapshot_name, snapshot_purchase_unit, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    item.id, item.productId, item.listId, item.plannedQuantity, item.estimatedPrice,
    item.snapshotName, item.snapshotUnit, now, now,
  );
}

test('unknown and free prices stay distinct and item snapshots survive catalog edits', () => {
  const db = createDatabase();
  try {
    addProduct(db);
    addList(db);
    addItem(db);
    const row = db.prepare('SELECT estimated_unit_price_cents, snapshot_name FROM shopping_list_items').get();
    assert.equal(row.estimated_unit_price_cents, null);
    db.exec("UPDATE products SET name = 'Leite integral' WHERE id = 'product-1'");
    assert.equal(db.prepare('SELECT snapshot_name FROM shopping_list_items').get().snapshot_name, 'Leite');
    db.exec("UPDATE shopping_list_items SET estimated_unit_price_cents = 0 WHERE id = 'item-1'");
    assert.equal(db.prepare('SELECT estimated_unit_price_cents FROM shopping_list_items').get().estimated_unit_price_cents, 0);
  } finally {
    db.close();
  }
});

test('foreign keys, list uniqueness and cascade preserve product history boundaries', () => {
  const db = createDatabase();
  try {
    addProduct(db);
    addList(db);
    addItem(db);
    assert.throws(() => addItem(db, { id: 'item-2' }), /UNIQUE constraint failed/);
    assert.throws(() => db.exec("DELETE FROM products WHERE id = 'product-1'"), /FOREIGN KEY constraint failed/);
    db.exec("DELETE FROM shopping_lists WHERE id = 'list-1'");
    assert.equal(db.prepare('SELECT count(*) AS count FROM shopping_list_items').get().count, 0);
    assert.equal(db.prepare('SELECT count(*) AS count FROM products').get().count, 1);
  } finally {
    db.close();
  }
});

test('checked items require a positive actual quantity, a known price and a timestamp', () => {
  const db = createDatabase();
  try {
    addProduct(db);
    addList(db);
    addItem(db);
    assert.throws(() => db.exec("UPDATE shopping_list_items SET is_purchased = 1 WHERE id = 'item-1'"), /CHECK constraint failed/);
    db.prepare(`UPDATE shopping_list_items SET is_purchased = 1,
      purchased_quantity_milli = 2000, actual_unit_price_cents = 0, purchased_at = ?
      WHERE id = 'item-1'`).run(now);
    assert.equal(db.prepare('SELECT is_purchased FROM shopping_list_items').get().is_purchased, 1);
  } finally {
    db.close();
  }
});

test('fractional discrete units and prices beyond the approved limit are rejected', () => {
  const db = createDatabase();
  try {
    addProduct(db);
    addList(db);
    assert.throws(() => addItem(db, { plannedQuantity: 333 }), /CHECK constraint failed/);
    assert.throws(() => addItem(db, { estimatedPrice: 10_000_000 }), /CHECK constraint failed/);
    addItem(db, { snapshotUnit: 'kg', plannedQuantity: 333, estimatedPrice: 1000 });
    assert.equal(db.prepare('SELECT planned_quantity_milli FROM shopping_list_items').get().planned_quantity_milli, 333);
  } finally {
    db.close();
  }
});

test('finalization requires a checked item with a confirmed price and freezes history', () => {
  const db = createDatabase();
  try {
    addProduct(db);
    addList(db);
    addItem(db);
    assert.throws(() => db.prepare(`UPDATE shopping_lists SET status = 'completed',
      purchase_date = '2026-11-29', completed_at = ? WHERE id = 'list-1'`).run(now), /confirmed prices/);
    db.prepare(`UPDATE shopping_list_items SET is_purchased = 1,
      purchased_quantity_milli = 2000, actual_unit_price_cents = 500, purchased_at = ?
      WHERE id = 'item-1'`).run(now);
    assert.throws(() => db.prepare(`UPDATE shopping_lists SET status = 'completed',
      purchase_date = '2026-11-29', completed_at = ? WHERE id = 'list-1'`).run(now), /confirmed prices/);
    db.exec("UPDATE shopping_list_items SET is_actual_price_confirmed = 1 WHERE id = 'item-1'");
    db.prepare(`UPDATE shopping_lists SET status = 'completed',
      purchase_date = '2026-11-29', completed_at = ? WHERE id = 'list-1'`).run(now);
    assert.throws(() => db.exec("UPDATE shopping_list_items SET actual_unit_price_cents = 600 WHERE id = 'item-1'"), /read-only/);
    assert.throws(() => db.exec("DELETE FROM shopping_lists WHERE id = 'list-1'"), /read-only/);
  } finally {
    db.close();
  }
});

test('an item cannot silently change its product snapshot', () => {
  const db = createDatabase();
  try {
    addProduct(db);
    addList(db);
    addItem(db);
    assert.throws(() => db.exec("UPDATE shopping_list_items SET snapshot_name = 'Outra marca' WHERE id = 'item-1'"), /immutable/);
  } finally {
    db.close();
  }
});

test('migration is versioned, repeatable and rejects a newer database', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    const adapter = migrationAdapter(db);
    await migrateDatabase(adapter);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 2);
    assert.equal(await needsOnboarding(adapter), true);
    await dismissOnboarding(adapter);
    await dismissOnboarding(adapter);
    assert.equal(db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
    await migrateDatabase(adapter);
    assert.equal(db.prepare('SELECT count(*) AS count FROM products').get().count, 0);
    assert.equal(await needsOnboarding(adapter), false);
    db.exec('PRAGMA user_version = 3');
    await assert.rejects(migrateDatabase(adapter), /newer/);
  } finally {
    db.close();
  }
});

test('v1 upgrades skip onboarding for catalog, draft or history data and preserve records', async () => {
  for (const kind of ['empty', 'catalog', 'draft', 'history']) {
    const db = createDatabase();
    try {
      db.exec('PRAGMA user_version = 1');
      if (kind === 'catalog') addProduct(db);
      if (kind === 'draft') addList(db);
      if (kind === 'history') {
        db.prepare(`INSERT INTO shopping_lists (id, name, status, purchase_date, completed_at, created_at, updated_at)
          VALUES ('past', 'Feira', 'completed', '2026-11-29', ?, ?, ?)`).run(now, now, now);
      }
      const records = () => ['products', 'shopping_lists'].map(table => db.prepare(`SELECT * FROM ${table}`).all());
      const before = records();
      const adapter = migrationAdapter(db);
      await migrateDatabase(adapter);
      assert.equal(await needsOnboarding(adapter), kind === 'empty');
      assert.deepEqual(records(), before);
    } finally {
      db.close();
    }
  }
});

test('an interrupted onboarding upgrade leaves v1 data intact and can retry', async () => {
  const db = createDatabase();
  try {
    db.exec('PRAGMA user_version = 1');
    addList(db);
    const adapter = migrationAdapter(db);
    await assert.rejects(migrateDatabase({
      ...adapter,
      async execAsync(sql) {
        if (sql === 'PRAGMA user_version = 2;') throw new Error('Interrupted upgrade');
        await adapter.execAsync(sql);
      },
    }), /Interrupted upgrade/);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 1);
    assert.equal(db.prepare('SELECT id FROM shopping_lists').get().id, 'list-1');
    await migrateDatabase(adapter);
    assert.equal(await needsOnboarding(adapter), false);
  } finally {
    db.close();
  }
});

test('an interrupted migration rolls back its schema and version', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    await assert.rejects(migrateDatabase(migrationAdapter(db, true)), /Simulated migration interruption/);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 0);
    assert.equal(db.prepare("SELECT count(*) AS count FROM sqlite_master WHERE name = 'products'").get().count, 0);
  } finally {
    db.close();
  }
});
