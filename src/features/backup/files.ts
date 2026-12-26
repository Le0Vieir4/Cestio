import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import type { SQLiteDatabase } from 'expo-sqlite';

import { BackupError, checkSize, decodeBackup } from './format';
import { exportBackup, restoreBackup } from './storage';

function safetyFiles() {
  return Paths.document.list().filter((entry): entry is File =>
    entry instanceof File && /^cestio-safety-\d+\.json$/.test(entry.name))
    .sort((a, b) => b.name.localeCompare(a.name));
}

export async function shareBackup(db: SQLiteDatabase) {
  if (!await isAvailableAsync()) throw new BackupError('Compartilhamento indisponível neste aparelho.');
  const json = await exportBackup(db);
  const file = new File(Paths.cache, `cestio-backup-${Date.now()}.json`);
  await file.write(json);
  if (await file.text() !== json) throw new BackupError('Não foi possível verificar o arquivo exportado.');
  await shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Salvar backup do Cestio' });
}

export async function previewBackup(safety: boolean) {
  let file: File;
  if (safety) {
    file = safetyFiles()[0];
    if (!file) throw new BackupError('Ainda não há uma cópia de segurança neste aparelho.');
  } else {
    const result = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
    if (result.canceled) return null;
    file = new File(result.assets[0].uri);
  }
  try {
    checkSize(file.size);
    const json = await file.text();
    const data = decodeBackup(json);
    return {
      json, date: new Date(data.exportedAt).toLocaleString('pt-BR'),
      products: data.products.length, lists: data.shopping_lists.length,
      purchases: data.shopping_lists.filter(list => list.status === 'completed').length,
      items: data.shopping_list_items.length,
    };
  } finally {
    // Only remove the picker's temporary copy, never the user's source.
    if (!safety && file.uri.startsWith(`${Paths.cache.uri.replace(/\/$/, '')}/DocumentPicker/`)) file.delete();
  }
}

export async function replaceFromBackup(db: SQLiteDatabase, json: string) {
  const previous = safetyFiles();
  const file = new File(Paths.document, `cestio-safety-${Date.now()}.json`);
  let created = false;
  try {
    await restoreBackup(db, json, async text => {
      file.create();
      created = true;
      await file.write(text);
      if (await file.text() !== text) throw new BackupError('Não foi possível verificar a cópia de segurança.');
    });
  } catch (error) {
    if (created && file.exists) file.delete();
    throw error;
  }
  for (const old of previous) {
    try { old.delete(); } catch { /* Cleanup cannot undo an already committed restore. */ }
  }
}
