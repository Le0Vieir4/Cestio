import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

import { initialSchema, migrateDatabase } from '../src/db/migrations.ts';
import { BackupError, decodeBackup, maxBackupBytes } from '../src/features/backup/format.ts';
import { exportBackup, restoreBackup } from '../src/features/backup/storage.ts';
import { productLabel } from '../src/features/shopping/products.ts';
import { displayDate, purchaseDateInput, parsePrice, parseQuantity, subtotalCents, summarize } from '../src/features/shopping/calculations.ts';
import {
  addProductToList, archiveProduct, confirmPrices, createList, createProduct, deleteList, duplicateList,
  finalizeList, getActiveLists, getCatalogProducts, getHistory, getItemForProduct, getItems,
  getLatestPrice, getList, getMonthlyCartTotals, getProducts, increasePlannedQuantity,
  MissingPriceError, registerAndAdd, saveItem, toggleItem,
  archivedListProducts, editProduct, getProduct, reactivateProduct,
} from '../src/features/shopping/repository.ts';

test('localized purchase dates preserve the effective day and invalid dates cannot finalize', async t => {
  assert.equal(displayDate('2026-12-01'), '01/12/2026');
  for (const input of ['01/12/2026', '01122026', '2026-12-01']) {
    assert.equal(purchaseDateInput(input), '2026-12-01');
  }
  assert.throws(() => purchaseDateInput('12/1/2026'), /DD\/MM\/AAAA/);
  const { db, sqlite } = database();
  t.after(() => sqlite.close());
  const list = await createList(db, 'Date fixture');
  await toggleItem(db, await registerAndAdd(db, list, { name: 'Item', unit: 'un' }, '1', '1'));
  await confirmPrices(db, list);
  await assert.rejects(finalizeList(db, list, purchaseDateInput('31/02/2026')), /data.*válida/);
  assert.notEqual((await getList(db, list)).status, 'completed');
  await finalizeList(db, list, purchaseDateInput('01/12/2026'));
  assert.equal((await getList(db, list)).purchase_date, '2026-12-01');
});

function database(path = ':memory:') {
  const sqlite = new DatabaseSync(path);
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec(initialSchema);
  const db = {
    async execAsync(sql) { sqlite.exec(sql); },
    async withExclusiveTransactionAsync(task) { await db.withTransactionAsync(() => task(db)); },
    async getFirstAsync(sql, ...values) { return sqlite.prepare(sql).get(...values) ?? null; },
    async getAllAsync(sql, ...values) { return sqlite.prepare(sql).all(...values); },
    async runAsync(sql, ...values) {
      const result = sqlite.prepare(sql).run(...values);
      return { changes: Number(result.changes) };
    },
    async withTransactionAsync(task) {
      sqlite.exec('BEGIN');
      try { await task(); sqlite.exec('COMMIT'); }
      catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    },
  };
  return { sqlite, db };
}

async function backupFixture(t) {
  const { db, sqlite } = database();
  t.after(() => sqlite.close());
  sqlite.exec('PRAGMA user_version = 1');
  await migrateDatabase(db);
  const list = await createList(db, 'Feira');
  const fruit = await registerAndAdd(db, list, { name: 'Maçã', unit: 'kg' }, '0,333', '');
  await saveItem(db, fruit, { plannedQuantity: '0,333', estimatedPrice: '', actualQuantity: '0,335',
    actualPrice: '5,00', check: true });
  assert.equal((await getList(db, list)).status, 'in_progress');
  const gift = await registerAndAdd(db, list, { name: 'Brinde', unit: 'un' }, '1', '0');
  await toggleItem(db, gift);
  await confirmPrices(db, list);
  await registerAndAdd(db, list, { name: 'Café', unit: 'pct' }, '1', '');
  await finalizeList(db, list, '2026-12-02');
  const { product_id } = await db.getFirstAsync('SELECT product_id FROM shopping_list_items WHERE id = ?', fruit);
  await archiveProduct(db, product_id);
  await db.runAsync('UPDATE products SET name = ? WHERE id = ?', 'Maçã verde', product_id);
  const active = await createList(db, 'Mercado');
  const item = await registerAndAdd(db, active, { name: 'Sal', unit: 'un' }, '1', '2');
  await toggleItem(db, item);
  await toggleItem(db, item);
  return { db, sqlite, list, json: await exportBackup(db) };
}

test('backup round trip preserves snapshots, unknown and zero prices, history guards and local settings', async t => {
  const { db, sqlite, list, json } = await backupFixture(t);
  const original = decodeBackup(json);
  assert.equal('onboarding' in original, false);
  await createList(db, 'Extra');
  sqlite.exec('UPDATE onboarding SET dismissed = 1');
  let safety;
  await restoreBackup(db, json, async text => { safety = decodeBackup(text); });
  assert.equal(safety.shopping_lists.length, 3);
  const result = decodeBackup(await exportBackup(db));
  assert.deepEqual({ ...result, exportedAt: original.exportedAt }, original);
  assert.equal((await getMonthlyCartTotals(db, '2026-12')).get(list), 168);
  assert.equal(sqlite.prepare('SELECT dismissed FROM onboarding').get().dismissed, 1);
  assert.throws(() => sqlite.exec('DELETE FROM shopping_lists'), /read-only/);
  assert.throws(() => sqlite.exec("UPDATE shopping_list_items SET snapshot_name = 'Outro'"), /immutable|read-only/);
});

test('invalid, oversized and inconsistent backups fail before any safety copy or live change', async t => {
  const { db, json } = await backupFixture(t);
  assert.throws(() => decodeBackup('{'), BackupError);
  assert.throws(() => decodeBackup('á'.repeat(maxBackupBytes / 2 + 1)), /25 MiB/);
  for (const mutate of [
    data => data.version++,
    data => data.products.push(data.products[0]),
    data => data.shopping_lists[0].purchase_date = '2026-02-30',
    data => data.products.length = 0,
    data => data.shopping_list_items[0].actual_unit_price_cents = -1,
    data => data.shopping_list_items[0].planned_quantity_milli = 0,
    data => data.shopping_list_items.find(i => i.is_purchased).is_actual_price_confirmed = 0,
    data => data.shopping_list_items.find(i => i.snapshot_purchase_unit === 'un').planned_quantity_milli = 500,
  ]) {
    const data = JSON.parse(json);
    mutate(data);
    await assert.rejects(restoreBackup(db, JSON.stringify(data), async () => assert.fail()), BackupError);
  }
});

test('failed safety copy or interrupted replacement rolls back tables, indexes and history guards on disk', async t => {
  const { json } = await backupFixture(t);
  const dir = mkdtempSync(join(tmpdir(), 'cestio-restore-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'trial.db');
  const { db, sqlite } = database(path);
  try {
    sqlite.exec('PRAGMA user_version = 1');
    await migrateDatabase(db);
    await restoreBackup(db, json, async () => {});
    await createList(db, 'Keep');
    await assert.rejects(restoreBackup(db, json, async () => { throw new Error('No space'); }), /No space/);
    const run = db.runAsync;
    db.runAsync = async (sql, ...args) => {
      if (sql.startsWith('INSERT INTO shopping_list_items')) throw new Error('Interrupted');
      return run(sql, ...args);
    };
    await assert.rejects(restoreBackup(db, json, async () => {}), /Interrupted/);
  } finally { sqlite.close(); }
  const reopened = new DatabaseSync(path);
  try {
    assert.equal(reopened.prepare('SELECT count(*) AS n FROM shopping_lists').get().n, 3);
    assert.equal(reopened.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
    assert.throws(() => reopened.exec('DELETE FROM shopping_lists'), /read-only/);
  } finally { reopened.close(); }
});

test('fixed-precision quantities, half-up per-item rounding and partial totals', () => {
  assert.equal(parseQuantity('0,333', 'kg'), 333);
  assert.equal(parseQuantity('3', 'un'), 3000);
  assert.throws(() => parseQuantity('0,5', 'un'));
  assert.throws(() => parseQuantity('10000', 'kg'));
  assert.equal(parsePrice(''), null);
  assert.equal(parsePrice('0'), 0);
  assert.equal(parsePrice('4,99'), 499);
  assert.throws(() => parsePrice('4,999'));
  assert.equal(subtotalCents(333, 1000), 333);
  assert.equal(subtotalCents(1, 500), 1);
  const totals = summarize([
    { planned_quantity_milli: 2000, purchased_quantity_milli: 3000,
      estimated_unit_price_cents: 500, actual_unit_price_cents: 400, is_purchased: 1 },
    { planned_quantity_milli: 1000, purchased_quantity_milli: null,
      estimated_unit_price_cents: null, actual_unit_price_cents: null, is_purchased: 0 },
  ]);
  assert.deepEqual(totals, { plannedCents: 1000, cartCents: 1200, remainingCents: 0,
    projectedCents: 1200, missingPrices: 1, missingRemainingPrices: 1, checkedCount: 1, totalCount: 2 });
  const checkedWithoutEstimate = summarize([{ planned_quantity_milli: 1000, purchased_quantity_milli: 1000,
    estimated_unit_price_cents: null, actual_unit_price_cents: 500, is_purchased: 1 }]);
  assert.equal(checkedWithoutEstimate.missingPrices, 1);
  assert.equal(checkedWithoutEstimate.missingRemainingPrices, 0);
  assert.equal(checkedWithoutEstimate.projectedCents, 500);
});

test('hybrid registration rolls back, checking preserves planning, and history stays read-only', async () => {
  const { sqlite, db } = database();
  try {
    const listId = await createList(db, 'Mercado');
    assert.match(listId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    await assert.rejects(registerAndAdd(db, listId, { name: 'Arroz', unit: 'un' }, '0,5', '5,00'));
    assert.equal((await db.getFirstAsync('SELECT count(*) AS n FROM products')).n, 0);
    await assert.rejects(registerAndAdd(db, 'missing-list', { name: 'Arroz', unit: 'un' }, '1', '5,00'), /não encontrada/);
    assert.equal((await db.getFirstAsync('SELECT count(*) AS n FROM products')).n, 0);
    const itemId = await registerAndAdd(db, listId, { name: 'Leite', unit: 'un' }, '2', '5,50');
    const missingId = await registerAndAdd(db, listId, { name: 'Banana', unit: 'kg' }, '0,333', '');
    assert.equal((await getItems(db, listId)).length, 2);
    await assert.rejects(toggleItem(db, missingId), MissingPriceError);
    await toggleItem(db, itemId);
    assert.equal((await getList(db, listId)).status, 'in_progress');
    assert.equal((await getItems(db, listId)).find((i) => i.id === itemId).is_actual_price_confirmed, 0);
    await saveItem(db, itemId, { plannedQuantity: '2', estimatedPrice: '5,50', actualQuantity: '3', actualPrice: '4,99' });
    const purchased = (await getItems(db, listId)).find((i) => i.id === itemId);
    assert.equal(purchased.planned_quantity_milli, 2000);
    assert.equal(purchased.purchased_quantity_milli, 3000);
    assert.equal(summarize(await getItems(db, listId)).cartCents, 1497);
    await toggleItem(db, itemId);
    assert.equal(summarize(await getItems(db, listId)).cartCents, 0);
    await toggleItem(db, itemId);
    assert.equal((await getItems(db, listId)).find((i) => i.id === itemId).actual_unit_price_cents, 499);
    await finalizeList(db, listId, '2026-11-29');
    assert.equal((await getHistory(db, '2026-11')).length, 1);
    assert.equal((await getLatestPrice(db, purchased.product_id)).price, 499);
    assert.equal((await getMonthlyCartTotals(db, '2026-11')).get(listId), 1497);
    assert.equal((await getMonthlyCartTotals(db, '2026-12')).size, 0);
    const catalog = await getCatalogProducts(db, 'Leit');
    assert.equal(catalog.length, 1);
    assert.equal(catalog[0].latest_price_cents, 499);
    assert.equal(catalog[0].latest_price_date, '2026-11-29');
    await assert.rejects(toggleItem(db, itemId), /finalizada/);
    await assert.rejects(deleteList(db, listId), /excluída/);
    const copyId = await duplicateList(db, listId);
    const copy = await getItems(db, copyId);
    assert.equal((await getList(db, copyId)).status, 'draft');
    assert.equal(copy.find((i) => i.product_id === purchased.product_id).estimated_unit_price_cents, 499);
    assert.equal(copy.filter((i) => i.is_purchased).length, 0);
  } finally { sqlite.close(); }
});

test('unreviewed copied prices block finalization; bulk review and pending items are allowed', async () => {
  const { sqlite, db } = database();
  try {
    const listId = await createList(db, 'Semana');
    const productId = await createProduct(db, { name: 'Café', unit: 'un' });
    const itemId = await addProductToList(db, listId, productId, '1', '10,00');
    await registerAndAdd(db, listId, { name: 'Açúcar', unit: 'un' }, '1', '');
    await assert.rejects(finalizeList(db, listId), /ao menos um item/);
    await toggleItem(db, itemId);
    await assert.rejects(finalizeList(db, listId), /Revise/);
    await confirmPrices(db, listId);
    await finalizeList(db, listId, '2026-11-30');
    const items = await getItems(db, listId);
    assert.equal(summarize(items).cartCents, 1000);
    assert.equal(summarize(items).missingPrices, 1);
    assert.equal((await getActiveLists(db)).length, 0);
    await assert.rejects(addProductToList(db, listId, productId, '1', '1'), /finalizadas/);
  } finally { sqlite.close(); }
});

test('saving a copied estimate without review does not silently confirm it', async () => {
  const { sqlite, db } = database();
  try {
    const listId = await createList(db, 'Teste');
    const itemId = await registerAndAdd(db, listId, { name: 'Feijão', unit: 'un' }, '1', '8,00');
    await saveItem(db, itemId, { plannedQuantity: '1', estimatedPrice: '8,00',
      actualQuantity: '1', actualPrice: '8,00', check: true, confirmPrice: false });
    assert.equal((await getItems(db, listId))[0].is_actual_price_confirmed, 0);
    await assert.rejects(finalizeList(db, listId), /Revise/);
    await saveItem(db, itemId, { plannedQuantity: '1', estimatedPrice: '8,00',
      actualQuantity: '1', actualPrice: '8,00', confirmPrice: true });
    assert.equal((await getItems(db, listId))[0].is_actual_price_confirmed, 1);
  } finally { sqlite.close(); }
});

test('confirmed changes survive closing and reopening the local SQLite file', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'cestio-shopping-'));
  const path = join(directory, 'shopping.db');
  try {
    const first = database(path);
    const listId = await createList(first.db, 'Compra offline');
    const itemId = await registerAndAdd(first.db, listId, { name: 'Banana', unit: 'kg' }, '0,333', '10,00');
    await toggleItem(first.db, itemId);
    first.sqlite.close();

    const reopened = new DatabaseSync(path);
    const rows = reopened.prepare('SELECT * FROM shopping_list_items WHERE shopping_list_id = ?').all(listId);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].purchased_quantity_milli, 333);
    assert.equal(summarize(rows).cartCents, 333);
    reopened.close();
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('Home keeps partial drafts, free items and rounded cart spending distinct from finalized lists', async t => {
  const { db, sqlite } = database();
  t.after(() => sqlite.close());
  const list = await createList(db, 'Feira');
  const home = async () => (await getActiveLists(db)).find(row => row.id === list);
  assert.equal((await home()).item_count, 0);
  await registerAndAdd(db, list, { name: 'Café', unit: 'un' }, '1', '');
  assert.equal((await home()).estimated_count, 0);
  await registerAndAdd(db, list, { name: 'Brinde', unit: 'un' }, '1', '0');
  assert.equal((await home()).estimated_count, 1);
  const a = await registerAndAdd(db, list, { name: 'Banana', unit: 'kg' }, '0,333', '5,00');
  const b = await registerAndAdd(db, list, { name: 'Maçã', unit: 'kg' }, '0,333', '5,00');
  assert.equal((await home()).planned_cents, 334);
  await toggleItem(db, a);
  await toggleItem(db, b);
  assert.equal((await home()).cart_cents, 334);
  await saveItem(db, a, { plannedQuantity: '0,333', estimatedPrice: '5', actualQuantity: '0,555', actualPrice: '3' });
  await toggleItem(db, b);
  const row = await home();
  const totals = summarize(await getItems(db, list));
  assert.equal(row.cart_cents, totals.cartCents);
  assert.equal(row.planned_cents, totals.plannedCents);
  assert.equal(row.checked_count, totals.checkedCount);
  assert.equal(row.item_count - row.estimated_count, totals.missingPrices);
  await finalizeList(db, list);
  assert.equal(await home(), undefined);
});

test('catalog corrections preserve snapshots; brand, package and unit changes create separate variants', async t => {
  const { db, sqlite } = database();
  t.after(() => sqlite.close());
  const original = { name: 'Café', brand: 'Serra', unit: 'un', packageSize: '0,500', packageUnit: 'kg' };
  const id = await createProduct(db, original);
  const list = await createList(db, 'Feira');
  await addProductToList(db, list, id, '1', '');
  const correction = { ...original, name: 'Café moído', category: 'Bebidas', packageSize: '0.5' };
  assert.equal(await editProduct(db, id, correction), id);
  assert.equal((await getProduct(db, id)).category, 'Bebidas');
  assert.equal(productLabel((await getItems(db, list))[0]), 'Café · Serra · 0,5 kg');
  for (const change of [{ brand: 'Vale' }, { unit: 'pct' }, { packageSize: '1' }, { packageUnit: 'g' }, { packageSize: '' }]) {
    assert.notEqual(await editProduct(db, id, { ...correction, ...change }), id);
  }
  assert.equal(productLabel(await getProduct(db, id)), 'Café moído · Serra · 0,5 kg');
  for (const packageSize of ['0', '-5', '1,0001', 'NaN']) {
    await assert.rejects(editProduct(db, id, { ...correction, packageSize }), /embalagem/);
  }
  assert.equal((await getProducts(db)).length, 6);
  await archiveProduct(db, id);
  assert.deepEqual((await getCatalogProducts(db, 'Serra', true)).map(p => p.id), [id]);
  await assert.rejects(editProduct(db, id, original), /Reative/);
  await reactivateProduct(db, id);
  assert.equal((await getProduct(db, id)).archived_at, null);
});

test('mixed replacement and reactivation use target prices, preserve history and create unchecked drafts', async t => {
  const { db, list, json } = await backupFixture(t);
  const original = await getItems(db, list);
  const [fruit] = await archivedListProducts(db, list);
  const gift = original.find(i => i.snapshot_name === 'Brinde');
  await archiveProduct(db, gift.product_id);
  const replacement = await createProduct(db, { name: 'Pera', unit: 'kg' });
  const other = await createList(db, 'Outra');
  await toggleItem(db, await addProductToList(db, other, replacement, '1', '7,50'));
  await confirmPrices(db, other);
  await finalizeList(db, other);
  const choices = new Map([[fruit.id, replacement], [gift.product_id, gift.product_id]]);
  const copy = await duplicateList(db, list, choices);
  assert.equal((await getList(db, copy)).status, 'draft');
  const rows = await getItems(db, copy);
  assert.equal(rows.length, 3);
  assert.ok(rows.every(i => !i.is_purchased && i.actual_unit_price_cents === null));
  const pear = rows.find(i => i.product_id === replacement);
  assert.equal(pear.estimated_unit_price_cents, 750);
  assert.equal(pear.planned_quantity_milli, 333);
  assert.equal(rows.find(i => i.product_id === gift.product_id).estimated_unit_price_cents, 0);
  assert.ok((await getProduct(db, fruit.id)).archived_at);
  assert.equal((await getProduct(db, gift.product_id)).archived_at, null);
  assert.deepEqual(await getItems(db, list), original);
  assert.equal(decodeBackup(json).shopping_lists.length + 2, decodeBackup(await exportBackup(db)).shopping_lists.length);
});

test('duplicate targets, incompatible units and interrupted writes leave the catalog and list unchanged', async t => {
  const { db, sqlite } = database();
  t.after(() => sqlite.close());
  const list = await createList(db, 'Semana');
  const first = await createProduct(db, { name: 'Arroz', unit: 'un' });
  const second = await createProduct(db, { name: 'Feijão', unit: 'un' });
  const third = await createProduct(db, { name: 'Banana', unit: 'kg' });
  for (const id of [first, second]) await addProductToList(db, list, id, '1', '4,99');
  await archiveProduct(db, first);
  await assert.rejects(duplicateList(db, list, new Map([[first, second]])), /já está/);
  await assert.rejects(duplicateList(db, list, new Map([[first, third]])), /mesma unidade/);
  sqlite.exec(`CREATE TRIGGER fail_copy BEFORE INSERT ON shopping_list_items
    BEGIN SELECT RAISE(ABORT, 'interrupted'); END;`);
  await assert.rejects(duplicateList(db, list, new Map([[first, first]])), /interrupted/);
  assert.equal((await getActiveLists(db)).length, 1);
  assert.deepEqual((await archivedListProducts(db, list)).map(p => p.id), [first]);
});

test('archiving excludes a product from the catalog and blocks duplication without changing history', async () => {
  const { sqlite, db } = database();
  try {
    const id = await createList(db, 'Semana');
    const itemId = await registerAndAdd(db, id, { name: 'Arroz', unit: 'un' }, '1', '7,00');
    const productId = (await getItems(db, id))[0].product_id;
    await archiveProduct(db, productId);
    assert.equal((await getProducts(db)).length, 0);
    await assert.rejects(duplicateList(db, id), /Reative Arroz/);
    assert.equal((await getItems(db, id))[0].id, itemId);
    assert.equal((await getActiveLists(db)).length, 1);
  } finally { sqlite.close(); }
});

test('duplicate add increases planning atomically without changing actual values or finalized history', async () => {
  const { sqlite, db } = database();
  try {
    const listId = await createList(db, 'Semana');
    const productId = await createProduct(db, { name: 'Arroz', unit: 'un' });
    const itemId = await addProductToList(db, listId, productId, '2', '5,00');
    assert.equal((await getItemForProduct(db, listId, productId)).id, itemId);
    await toggleItem(db, itemId);
    await increasePlannedQuantity(db, itemId, '3');
    const item = (await getItems(db, listId))[0];
    assert.equal(item.planned_quantity_milli, 5000);
    assert.equal(item.purchased_quantity_milli, 2000);
    assert.equal(item.estimated_unit_price_cents, 500);
    assert.equal(item.actual_unit_price_cents, 500);
    assert.deepEqual([summarize([item]).plannedCents, summarize([item]).cartCents], [2500, 1000]);
    await assert.rejects(increasePlannedQuantity(db, itemId, '9995'), /limite/);
    assert.equal((await getItems(db, listId))[0].planned_quantity_milli, 5000);
    await confirmPrices(db, listId);
    await finalizeList(db, listId, '2026-11-29');
    await assert.rejects(increasePlannedQuantity(db, itemId, '1'), /limite ou o estado/);
    assert.equal((await getItems(db, listId))[0].planned_quantity_milli, 5000);
  } finally { sqlite.close(); }
});

test('catalog price ranking uses purchase date while monthly totals round each checked item', async () => {
  const { sqlite, db } = database();
  try {
    const productId = await createProduct(db, { name: 'Café % especial', unit: 'kg' });
    const secondProductId = await createProduct(db, { name: 'Leite', unit: 'kg' });
    const december = await createList(db, 'Dezembro');
    const decemberItem = await addProductToList(db, december, productId, '0,5', '10,00');
    await toggleItem(db, decemberItem);
    await confirmPrices(db, december);
    await finalizeList(db, december, '2026-12-01');

    const november = await createList(db, 'Novembro');
    const first = await addProductToList(db, november, productId, '0,5', '0,01');
    const second = await addProductToList(db, november, secondProductId, '0,5', '0,01');
    await toggleItem(db, first);
    await toggleItem(db, second);
    await confirmPrices(db, november);
    await finalizeList(db, november, '2026-11-30');

    assert.equal((await getMonthlyCartTotals(db, '2026-11')).get(november), 2);
    assert.equal((await getMonthlyCartTotals(db, '2026-12')).get(december), 500);
    const catalog = await getCatalogProducts(db, '%');
    assert.equal(catalog.length, 1);
    assert.equal(catalog[0].id, productId);
    assert.equal(catalog[0].latest_price_cents, 1000);
    assert.equal(catalog[0].latest_price_date, '2026-12-01');
  } finally { sqlite.close(); }
});
