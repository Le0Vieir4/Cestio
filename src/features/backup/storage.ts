import type { SQLiteDatabase } from 'expo-sqlite';

import { initialSchema } from '../../db/migrations.ts';
import { BackupError, decodeBackup, encodeBackup, schemas, tables, type Backup } from './format.ts';

async function snapshot(db: SQLiteDatabase) {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (version?.user_version !== 2) throw new BackupError('Versão do banco incompatível com o backup.');
  const data: Backup = {
    format: 'cestio', version: 1, exportedAt: new Date().toISOString(),
    products: [], shopping_lists: [], shopping_list_items: [],
  };
  for (const table of tables) {
    data[table] = await db.getAllAsync(`SELECT * FROM ${table} ORDER BY id`);
  }
  // Earlier editor checks could leave a checked list in draft. Repair the export only.
  const started = new Map();
  for (const item of data.shopping_list_items) {
    if (item.purchased_at && (!started.has(item.shopping_list_id) || item.purchased_at < started.get(item.shopping_list_id))) {
      started.set(item.shopping_list_id, item.purchased_at);
    }
  }
  for (const list of data.shopping_lists) {
    if (list.status === 'draft' && started.has(list.id)) {
      list.status = 'in_progress';
      list.started_at = started.get(list.id);
    }
  }
  return encodeBackup(data);
}

export async function exportBackup(db: SQLiteDatabase) {
  let json = '';
  await db.withExclusiveTransactionAsync(async tx => { json = await snapshot(tx); });
  return json;
}

export async function restoreBackup(db: SQLiteDatabase, json: string, saveSafetyCopy: (text: string) => Promise<void>) {
  const data = decodeBackup(json);
  await db.withExclusiveTransactionAsync(async tx => {
    await saveSafetyCopy(await snapshot(tx));
    // Transactional DDL preserves the previous tables and triggers on any rollback.
    await tx.execAsync(`DROP TABLE shopping_list_items;
      DROP TABLE shopping_lists;
      DROP TABLE products;
      ${initialSchema}`);
    for (const table of tables) {
      const columns = Object.keys(schemas[table]);
      const sql = `INSERT INTO ${table} (${columns.join(',')}) VALUES (${columns.map(() => '?').join(',')})`;
      for (const row of data[table]) {
        const values = columns.map(key => key === 'status' && row.status === 'completed' ? 'in_progress' : row[key]);
        await tx.runAsync(sql, ...values);
      }
    }
    await tx.runAsync("UPDATE shopping_lists SET status = 'completed' WHERE completed_at IS NOT NULL");
    if (await tx.getFirstAsync('PRAGMA foreign_key_check')) throw new BackupError('Referências inválidas no backup.');
  });
}
