export const maxBackupBytes = 25 * 1024 * 1024;
type Row = Record<string, string | number | null>;
type Rule = (value: unknown) => boolean;
const optional = (rule: Rule): Rule => value => value === null || rule(value);
const text: Rule = v => typeof v === 'string' && !v.includes('\0');
const name: Rule = v => text(v) && String(v).trim().length > 0;
const id: Rule = v => typeof v === 'string' && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(v);
const instant: Rule = v => typeof v === 'string' && v.length === 24 &&
  Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v;
const day: Rule = v => typeof v === 'string' && v.length === 10 && instant(`${v}T00:00:00.000Z`);
const quantity: Rule = v => typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= 9999999;
const flag: Rule = v => v === 0 || v === 1;
const unit: Rule = v => v === 'un' || v === 'pct' || v === 'kg' || v === 'L';
const price = optional(v => v === 0 || quantity(v));
const size = optional(v => typeof v === 'number' && Number.isSafeInteger(v) && v > 0);
const pack = optional(v => v === 'un' || v === 'kg' || v === 'g' || v === 'ml' || v === 'L');
const common = { id, created_at: instant, updated_at: instant };

// Only these application-owned keys may become SQL column names.
export const schemas = {
  products: {
    ...common, name, brand: optional(text), category: optional(text), purchase_unit: unit,
    package_size_milli: size, package_unit: pack, archived_at: optional(instant),
  },
  shopping_lists: {
    ...common, name, description: optional(text),
    status: v => v === 'draft' || v === 'in_progress' || v === 'completed',
    purchase_date: optional(day), started_at: optional(instant), completed_at: optional(instant),
  },
  shopping_list_items: {
    ...common, product_id: id, shopping_list_id: id, planned_quantity_milli: quantity,
    purchased_quantity_milli: optional(quantity), estimated_unit_price_cents: price,
    actual_unit_price_cents: price, is_purchased: flag, is_actual_price_confirmed: flag,
    purchased_at: optional(instant), snapshot_name: name, snapshot_brand: optional(text),
    snapshot_category: optional(text), snapshot_purchase_unit: unit, snapshot_package_size_milli: size,
    snapshot_package_unit: pack,
  },
} satisfies Record<string, Record<string, Rule>>;

export type Table = keyof typeof schemas;
export type Backup = { format: 'cestio'; version: 1; exportedAt: string } & Record<Table, Row[]>;
export const tables = Object.keys(schemas) as Table[];

export class BackupError extends Error {}

function requireValid(condition: unknown): asserts condition {
  if (!condition) throw new BackupError('Backup inválido ou incompleto. Escolha outro arquivo.');
}

function validate(value: unknown): asserts value is Backup {
  requireValid(value && typeof value === 'object' && !Array.isArray(value));
  const data = value as Backup;
  requireValid(data.format === 'cestio' && instant(data.exportedAt) && Object.keys(data).length === 6);
  if (data.version !== 1) throw new BackupError('Versão de backup incompatível.');

  for (const table of tables) {
    const rules = Object.entries(schemas[table]);
    const ids = new Set();
    requireValid(Array.isArray(data[table]));
    for (const row of data[table]) {
      requireValid(row && typeof row === 'object' && Object.keys(row).length === rules.length);
      for (const [field, rule] of rules) requireValid(rule(row[field]));
      requireValid(!ids.has(row.id));
      ids.add(row.id);
    }
  }
  const products = new Map(data.products.map(p => [p.id, p]));
  for (const p of data.products) requireValid((p.package_size_milli === null) === (p.package_unit === null));
  const lists = new Map(data.shopping_lists.map(list => [list.id, {
    list, products: new Set(), checked: 0,
  }]));
  for (const item of data.shopping_list_items) {
    const group = lists.get(item.shopping_list_id);
    const product = products.get(item.product_id);
    requireValid(group && product && product.purchase_unit === item.snapshot_purchase_unit);
    requireValid(group.products.size < 1000 && !group.products.has(item.product_id));
    group.products.add(item.product_id);
    requireValid((item.snapshot_package_size_milli === null) === (item.snapshot_package_unit === null));
    if (item.snapshot_purchase_unit === 'un' || item.snapshot_purchase_unit === 'pct') {
      requireValid(Number(item.planned_quantity_milli) % 1000 === 0 && Number(item.purchased_quantity_milli) % 1000 === 0);
    }
    if (item.is_actual_price_confirmed) requireValid(item.actual_unit_price_cents !== null);
    if (item.is_purchased) {
      requireValid(item.purchased_at && item.purchased_quantity_milli && item.actual_unit_price_cents !== null);
      requireValid(group.list.status !== 'draft');
      if (group.list.status === 'completed') requireValid(item.is_actual_price_confirmed);
      group.checked++;
    }
  }
  for (const { list, checked } of lists.values()) {
    if (list.status === 'completed') requireValid(list.purchase_date && list.completed_at && checked > 0);
    else requireValid(list.purchase_date === null && list.completed_at === null);
    if (list.status === 'draft') requireValid(list.started_at === null);
    if (list.status === 'in_progress') requireValid(list.started_at);
  }
}

export function checkSize(bytes: number) {
  if (bytes > maxBackupBytes) throw new BackupError('O backup ultrapassa o limite de 25 MiB.');
}

export function encodeBackup(data: Backup) {
  validate(data);
  const json = JSON.stringify(data);
  checkSize(new TextEncoder().encode(json).length);
  return json;
}

export function decodeBackup(json: string) {
  checkSize(json.length);
  checkSize(new TextEncoder().encode(json).length);
  let data: unknown;
  try { data = JSON.parse(json); }
  catch { throw new BackupError('Não foi possível ler o backup. Verifique o arquivo.'); }
  validate(data);
  return data;
}
