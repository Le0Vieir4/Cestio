import type { SQLiteDatabase } from 'expo-sqlite';

import { localDate, parsePrice, parseQuantity, subtotalCents, type PurchaseUnit } from './calculations.ts';
import { changesVariant, packageDetails, type PackageUnit } from './products.ts';

export type ShoppingList = {
  id: string;
  name: string;
  description: string | null;
  status: 'draft' | 'in_progress' | 'completed';
  purchase_date: string | null;
  created_at: string;
  completed_at: string | null;
  item_count?: number;
  checked_count?: number;
};

export type Product = {
  id: string;
  name: string;
  brand: string | null;
  category: string | null;
  purchase_unit: PurchaseUnit;
  package_size_milli: number | null;
  package_unit: PackageUnit | null;
  archived_at: string | null;
};

export type CatalogProduct = Product & {
  latest_price_cents: number | null;
  latest_price_date: string | null;
};

export type ShoppingItem = {
  id: string;
  product_id: string;
  shopping_list_id: string;
  planned_quantity_milli: number;
  purchased_quantity_milli: number | null;
  estimated_unit_price_cents: number | null;
  actual_unit_price_cents: number | null;
  is_purchased: number;
  is_actual_price_confirmed: number;
  purchased_at: string | null;
  snapshot_name: string;
  snapshot_brand: string | null;
  snapshot_package_size_milli: number | null;
  snapshot_package_unit: PackageUnit | null;
  snapshot_purchase_unit: PurchaseUnit;
  created_at: string;
};

export type ProductInput = {
  name: string;
  brand?: string;
  category?: string;
  unit: PurchaseUnit;
  packageSize?: string;
  packageUnit?: PackageUnit;
};

const now = () => new Date().toISOString();

async function newId(db: SQLiteDatabase): Promise<string> {
  const row = await db.getFirstAsync<{ id: string }>('SELECT lower(hex(randomblob(16))) AS id');
  if (!row) throw new Error('Não foi possível criar um identificador.');
  const hex = row.id;
  const variant = '89ab'[Number.parseInt(hex[16], 16) % 4];
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20)}`;
}

function requiredName(value: string): string {
  const name = value.trim();
  if (!name) throw new Error('Informe um nome.');
  return name;
}

export async function getList(db: SQLiteDatabase, id: string): Promise<ShoppingList> {
  const list = await db.getFirstAsync<ShoppingList>('SELECT * FROM shopping_lists WHERE id = ?', id);
  if (!list) throw new Error('Lista não encontrada.');
  return list;
}

export type ActiveList = ShoppingList & {
  item_count: number;
  checked_count: number;
  estimated_count: number;
  planned_cents: number;
  cart_cents: number;
};

export async function getActiveLists(db: SQLiteDatabase): Promise<ActiveList[]> {
  // SQLite integer division mirrors subtotalCents: round each line before summing.
  return db.getAllAsync<ActiveList>(`SELECT l.*, count(i.id) AS item_count,
    coalesce(sum(i.is_purchased), 0) AS checked_count,
    count(i.estimated_unit_price_cents) AS estimated_count,
    coalesce(sum((i.planned_quantity_milli * i.estimated_unit_price_cents + 500) / 1000), 0) AS planned_cents,
    sum(CASE WHEN i.is_purchased = 1 THEN (i.purchased_quantity_milli * i.actual_unit_price_cents + 500) / 1000
      ELSE 0 END) AS cart_cents FROM shopping_lists l
    LEFT JOIN shopping_list_items i ON i.shopping_list_id = l.id
    WHERE l.status != 'completed' GROUP BY l.id ORDER BY l.created_at DESC, l.id DESC`);
}

export async function getHistory(db: SQLiteDatabase, month: string): Promise<ShoppingList[]> {
  return db.getAllAsync<ShoppingList>(`SELECT l.*, count(i.id) AS item_count,
    coalesce(sum(i.is_purchased), 0) AS checked_count FROM shopping_lists l
    LEFT JOIN shopping_list_items i ON i.shopping_list_id = l.id
    WHERE l.status = 'completed' AND substr(l.purchase_date, 1, 7) = ?
    GROUP BY l.id ORDER BY l.purchase_date DESC, l.completed_at DESC, l.id DESC`, month);
}

export async function getMonthlyCartTotals(db: SQLiteDatabase, month: string): Promise<Map<string, number>> {
  const items = await db.getAllAsync<{
    shopping_list_id: string; purchased_quantity_milli: number; actual_unit_price_cents: number;
  }>(`SELECT i.shopping_list_id, i.purchased_quantity_milli, i.actual_unit_price_cents
    FROM shopping_list_items i JOIN shopping_lists l ON l.id = i.shopping_list_id
    WHERE l.status = 'completed' AND substr(l.purchase_date, 1, 7) = ? AND i.is_purchased = 1`, month);
  const totals = new Map<string, number>();
  for (const item of items) {
    totals.set(item.shopping_list_id, (totals.get(item.shopping_list_id) ?? 0) +
      subtotalCents(item.purchased_quantity_milli, item.actual_unit_price_cents));
  }
  return totals;
}

export async function createList(db: SQLiteDatabase, name: string, description = ''): Promise<string> {
  const id = await newId(db);
  const timestamp = now();
  await db.runAsync(`INSERT INTO shopping_lists (id, name, description, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)`, id, requiredName(name), description.trim() || null, timestamp, timestamp);
  return id;
}

export async function editList(db: SQLiteDatabase, id: string, name: string, description: string): Promise<void> {
  const result = await db.runAsync(`UPDATE shopping_lists SET name = ?, description = ?, updated_at = ?
    WHERE id = ? AND status != 'completed'`, requiredName(name), description.trim() || null, now(), id);
  if (!result.changes) throw new Error('Esta lista não pode mais ser editada.');
}

export async function deleteList(db: SQLiteDatabase, id: string): Promise<void> {
  const result = await db.runAsync("DELETE FROM shopping_lists WHERE id = ? AND status != 'completed'", id);
  if (!result.changes) throw new Error('Esta lista não pode ser excluída.');
}

export async function getProducts(db: SQLiteDatabase, query = ''): Promise<Product[]> {
  const search = `%${query.trim().replace(/[\\%_]/g, '\\$&')}%`;
  return db.getAllAsync<Product>(`SELECT * FROM products WHERE archived_at IS NULL
    AND (name LIKE ? ESCAPE '\\' OR brand LIKE ? ESCAPE '\\')
    ORDER BY name COLLATE NOCASE, brand COLLATE NOCASE, id`, search, search);
}

export async function getCatalogProducts(db: SQLiteDatabase, query = '', archived = false): Promise<CatalogProduct[]> {
  const search = `%${query.trim().replace(/[\\%_]/g, '\\$&')}%`;
  return db.getAllAsync<CatalogProduct>(`WITH matched AS (
    SELECT * FROM products WHERE (archived_at IS NOT NULL) = ?
      AND (name LIKE ? ESCAPE '\\' OR brand LIKE ? ESCAPE '\\')
  ), ranked AS (
    SELECT i.product_id, i.actual_unit_price_cents AS price, l.purchase_date AS date,
      row_number() OVER (PARTITION BY i.product_id
        ORDER BY l.purchase_date DESC, l.completed_at DESC, l.id DESC) AS position
    FROM shopping_list_items i JOIN shopping_lists l ON l.id = i.shopping_list_id
    JOIN matched p ON p.id = i.product_id
    WHERE i.is_purchased = 1 AND i.is_actual_price_confirmed = 1 AND l.status = 'completed'
  )
  SELECT p.*, ranked.price AS latest_price_cents, ranked.date AS latest_price_date
  FROM matched p LEFT JOIN ranked ON ranked.product_id = p.id AND ranked.position = 1
  ORDER BY p.name COLLATE NOCASE, p.brand COLLATE NOCASE, p.id`, archived ? 1 : 0, search, search);
}

export async function getProduct(db: SQLiteDatabase, id: string): Promise<Product> {
  const product = await db.getFirstAsync<Product>('SELECT * FROM products WHERE id = ?', id);
  if (!product) throw new Error('Produto não encontrado.');
  return product;
}

async function insertProduct(db: SQLiteDatabase, input: ProductInput): Promise<string> {
  const id = await newId(db);
  const timestamp = now();
  const pack = packageDetails(input);
  await db.runAsync(`INSERT INTO products (id, name, brand, category, purchase_unit,
    package_size_milli, package_unit, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, id, requiredName(input.name), input.brand?.trim() || null,
    input.category?.trim() || null, input.unit, pack.size, pack.unit, timestamp, timestamp);
  return id;
}

export async function createProduct(db: SQLiteDatabase, input: ProductInput): Promise<string> {
  return insertProduct(db, input);
}

export async function editProduct(db: SQLiteDatabase, id: string, input: ProductInput): Promise<string> {
  const product = await getProduct(db, id);
  if (product.archived_at) throw new Error('Reative o produto antes de editar.');
  if (changesVariant(product, input)) return insertProduct(db, input);
  const result = await db.runAsync(`UPDATE products SET name = ?, category = ?, updated_at = ?
    WHERE id = ? AND archived_at IS NULL`, requiredName(input.name), input.category?.trim() || null, now(), id);
  if (!result.changes) throw new Error('Não foi possível atualizar o produto.');
  return id;
}

export async function reactivateProduct(db: SQLiteDatabase, id: string) {
  const result = await db.runAsync('UPDATE products SET archived_at = NULL, updated_at = ? WHERE id = ? AND archived_at IS NOT NULL', now(), id);
  if (!result.changes) throw new Error('O produto não está mais arquivado.');
}

export async function archiveProduct(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync('UPDATE products SET archived_at = ?, updated_at = ? WHERE id = ? AND archived_at IS NULL', now(), now(), id);
}

export async function getLatestPrice(db: SQLiteDatabase, productId: string): Promise<{ price: number; date: string } | null> {
  return db.getFirstAsync<{ price: number; date: string }>(`SELECT i.actual_unit_price_cents AS price, l.purchase_date AS date
    FROM shopping_list_items i JOIN shopping_lists l ON l.id = i.shopping_list_id
    WHERE i.product_id = ? AND i.is_purchased = 1 AND i.is_actual_price_confirmed = 1
      AND l.status = 'completed' ORDER BY l.purchase_date DESC, l.completed_at DESC, l.id DESC LIMIT 1`, productId);
}

export async function getItems(db: SQLiteDatabase, listId: string): Promise<ShoppingItem[]> {
  return db.getAllAsync<ShoppingItem>(`SELECT * FROM shopping_list_items WHERE shopping_list_id = ?
    ORDER BY is_purchased ASC, created_at ASC, id ASC`, listId);
}

export async function getItem(db: SQLiteDatabase, id: string): Promise<ShoppingItem> {
  const item = await db.getFirstAsync<ShoppingItem>('SELECT * FROM shopping_list_items WHERE id = ?', id);
  if (!item) throw new Error('Item não encontrado.');
  return item;
}

export async function getItemForProduct(db: SQLiteDatabase, listId: string, productId: string): Promise<ShoppingItem | null> {
  return db.getFirstAsync<ShoppingItem>(
    'SELECT * FROM shopping_list_items WHERE shopping_list_id = ? AND product_id = ?', listId, productId);
}

export async function increasePlannedQuantity(db: SQLiteDatabase, itemId: string, quantity: string): Promise<void> {
  const item = await getItem(db, itemId);
  const increase = parseQuantity(quantity, item.snapshot_purchase_unit);
  const result = await db.runAsync(`UPDATE shopping_list_items SET planned_quantity_milli = planned_quantity_milli + ?,
    updated_at = ? WHERE id = ? AND planned_quantity_milli <= ? AND EXISTS
    (SELECT 1 FROM shopping_lists WHERE id = shopping_list_id AND status != 'completed')`,
  increase, now(), itemId, 9_999_999 - increase);
  if (!result.changes) throw new Error('Não foi possível somar a quantidade. Verifique o limite ou o estado da lista.');
}

async function insertItem(db: SQLiteDatabase, listId: string, product: Product,
  quantity: string, price: string): Promise<string> {
  if (product.archived_at) throw new Error('Reative este produto antes de adicioná-lo.');
  const list = await getList(db, listId);
  if (list.status === 'completed') throw new Error('Compras finalizadas não podem ser alteradas.');
  const id = await newId(db);
  const timestamp = now();
  await db.runAsync(`INSERT INTO shopping_list_items
    (id, product_id, shopping_list_id, planned_quantity_milli, estimated_unit_price_cents,
      snapshot_name, snapshot_brand, snapshot_category, snapshot_purchase_unit,
      snapshot_package_size_milli, snapshot_package_unit, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, id, product.id, listId,
    parseQuantity(quantity, product.purchase_unit), parsePrice(price), product.name, product.brand,
    product.category, product.purchase_unit, product.package_size_milli, product.package_unit,
    timestamp, timestamp);
  return id;
}

export async function addProductToList(db: SQLiteDatabase, listId: string, productId: string,
  quantity: string, price: string): Promise<string> {
  return insertItem(db, listId, await getProduct(db, productId), quantity, price);
}

export async function registerAndAdd(db: SQLiteDatabase, listId: string, productInput: ProductInput,
  quantity: string, price: string): Promise<string> {
  // Validate before opening the transaction; creation and list registration commit together.
  requiredName(productInput.name);
  parseQuantity(quantity, productInput.unit);
  parsePrice(price);
  let itemId = '';
  await db.withTransactionAsync(async () => {
    const id = await insertProduct(db, productInput);
    itemId = await insertItem(db, listId, await getProduct(db, id), quantity, price);
  });
  return itemId;
}

export async function saveItem(db: SQLiteDatabase, id: string, values: {
  plannedQuantity: string; estimatedPrice: string;
  actualQuantity: string; actualPrice: string; check?: boolean; confirmPrice?: boolean;
}): Promise<void> {
  const item = await getItem(db, id);
  const planned = parseQuantity(values.plannedQuantity, item.snapshot_purchase_unit);
  const estimated = parsePrice(values.estimatedPrice);
  const actual = values.actualQuantity.trim() ? parseQuantity(values.actualQuantity, item.snapshot_purchase_unit) : null;
  const price = parsePrice(values.actualPrice);
  const checked = item.is_purchased === 1 || values.check === true;
  if (checked && (actual === null || price === null)) throw new Error('Informe a quantidade e o preço reais antes de marcar.');
  const timestamp = now();
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(`UPDATE shopping_list_items SET planned_quantity_milli = ?,
    estimated_unit_price_cents = ?, purchased_quantity_milli = ?, actual_unit_price_cents = ?,
    is_purchased = ?, is_actual_price_confirmed = ?, purchased_at = ?, updated_at = ?
    WHERE id = ? AND EXISTS (SELECT 1 FROM shopping_lists WHERE id = shopping_list_id AND status != 'completed')`,
  planned, estimated, actual, price, checked ? 1 : 0,
  price === null ? 0 : values.confirmPrice === false ? item.is_actual_price_confirmed : 1,
    checked ? item.purchased_at ?? timestamp : item.purchased_at,
    timestamp, id);
    if (!result.changes) throw new Error('Este item não pode mais ser editado.');
    if (checked) await startPurchase(db, id, timestamp);
  });
}

async function startPurchase(db: SQLiteDatabase, itemId: string, timestamp: string) {
  await db.runAsync(`UPDATE shopping_lists SET status = 'in_progress', started_at = coalesce(started_at, ?),
    updated_at = ? WHERE id = (SELECT shopping_list_id FROM shopping_list_items WHERE id = ?) AND status = 'draft'`,
  timestamp, timestamp, itemId);
}

export class MissingPriceError extends Error {}

export async function toggleItem(db: SQLiteDatabase, id: string): Promise<void> {
  const item = await getItem(db, id);
  if (item.is_purchased) {
    const result = await db.runAsync(`UPDATE shopping_list_items SET is_purchased = 0, updated_at = ?
      WHERE id = ? AND EXISTS (SELECT 1 FROM shopping_lists WHERE id = shopping_list_id AND status != 'completed')`, now(), id);
    if (!result.changes) throw new Error('Esta compra já foi finalizada.');
    return;
  }
  const price = item.actual_unit_price_cents ?? item.estimated_unit_price_cents;
  if (price === null) throw new MissingPriceError('Preço não informado.');
  const timestamp = now();
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(`UPDATE shopping_list_items SET is_purchased = 1,
      purchased_quantity_milli = ?, actual_unit_price_cents = ?,
      is_actual_price_confirmed = ?, purchased_at = coalesce(purchased_at, ?), updated_at = ?
      WHERE id = ? AND EXISTS (SELECT 1 FROM shopping_lists WHERE id = shopping_list_id AND status != 'completed')`,
    item.purchased_quantity_milli ?? item.planned_quantity_milli, price,
    item.actual_unit_price_cents === null ? 0 : item.is_actual_price_confirmed, timestamp, timestamp, id);
    if (!result.changes) throw new Error('Esta compra já foi finalizada.');
    await startPurchase(db, id, timestamp);
  });
}

export async function deleteItem(db: SQLiteDatabase, id: string): Promise<void> {
  const result = await db.runAsync(`DELETE FROM shopping_list_items WHERE id = ? AND EXISTS
    (SELECT 1 FROM shopping_lists WHERE id = shopping_list_id AND status != 'completed')`, id);
  if (!result.changes) throw new Error('Este item não pode ser excluído.');
}

export async function confirmPrices(db: SQLiteDatabase, listId: string): Promise<void> {
  await db.runAsync(`UPDATE shopping_list_items SET is_actual_price_confirmed = 1, updated_at = ?
    WHERE shopping_list_id = ? AND is_purchased = 1 AND actual_unit_price_cents IS NOT NULL
    AND EXISTS (SELECT 1 FROM shopping_lists WHERE id = shopping_list_id AND status != 'completed')`, now(), listId);
}

export async function finalizeList(db: SQLiteDatabase, id: string, date = localDate()): Promise<void> {
  const parsed = new Date(`${date}T12:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || localDate(parsed) !== date) {
    throw new Error('Informe uma data de compra válida.');
  }
  await db.withTransactionAsync(async () => {
    const list = await getList(db, id);
    if (list.status === 'completed') throw new Error('Esta compra já foi finalizada.');
    const items = await getItems(db, id);
    if (!items.some((item) => item.is_purchased)) throw new Error('Marque ao menos um item antes de finalizar.');
    if (items.some((item) => item.is_purchased && !item.is_actual_price_confirmed)) {
      throw new Error('Revise os preços copiados antes de finalizar.');
    }
    const result = await db.runAsync(`UPDATE shopping_lists SET status = 'completed', purchase_date = ?,
      completed_at = ?, updated_at = ? WHERE id = ? AND status != 'completed'`, date, now(), now(), id);
    if (!result.changes) throw new Error('Não foi possível finalizar a compra.');
  });
}

export async function archivedListProducts(db: SQLiteDatabase, listId: string) {
  return db.getAllAsync<Product>(`SELECT p.* FROM products p JOIN shopping_list_items i ON i.product_id = p.id
    WHERE i.shopping_list_id = ? AND p.archived_at IS NOT NULL ORDER BY p.name, p.id`, listId);
}

// Mapping an archived ID to itself explicitly requests reactivation.
export async function duplicateList(db: SQLiteDatabase, id: string, choices: ReadonlyMap<string, string> = new Map()): Promise<string> {
  let newListId = '';
  await db.withTransactionAsync(async () => {
    const source = await getList(db, id);
    const items = await getItems(db, id);
    const targets = new Set<string>();
    const resolved: { item: ShoppingItem; product: Product }[] = [];
    for (const item of items) {
      const original = await getProduct(db, item.product_id);
      const target = choices.get(original.id);
      if (original.archived_at && !target) throw new Error(`Reative ${original.name} ou escolha um substituto.`);
      if (!original.archived_at && target) throw new Error('O catálogo mudou. Tente duplicar novamente.');
      const product = target && target !== original.id ? await getProduct(db, target) : original;
      if (product.archived_at && product.id !== original.id) throw new Error('O substituto está arquivado.');
      if (product.purchase_unit !== item.snapshot_purchase_unit) throw new Error('Escolha a mesma unidade de compra.');
      if (targets.has(product.id)) throw new Error('Esse produto já está na lista.');
      targets.add(product.id);
      resolved.push({ item, product });
    }
    for (const { product } of resolved) {
      if (product.archived_at) await reactivateProduct(db, product.id);
    }
    newListId = await createList(db, `${source.name} (cópia)`, source.description ?? '');
    for (const { item, product } of resolved) {
      const suggestion = await getLatestPrice(db, product.id);
      const timestamp = now();
      await db.runAsync(`INSERT INTO shopping_list_items
        (id, product_id, shopping_list_id, planned_quantity_milli, estimated_unit_price_cents,
          snapshot_name, snapshot_brand, snapshot_category, snapshot_purchase_unit,
          snapshot_package_size_milli, snapshot_package_unit, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, await newId(db), product.id, newListId,
      item.planned_quantity_milli, suggestion?.price ?? item.estimated_unit_price_cents,
      product.name, product.brand, product.category, product.purchase_unit,
      product.package_size_milli, product.package_unit, timestamp, timestamp);
    }
  });
  return newListId;
}
