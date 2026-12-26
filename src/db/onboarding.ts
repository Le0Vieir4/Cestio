import type { SQLiteDatabase } from 'expo-sqlite';

export async function needsOnboarding(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ dismissed: number }>('SELECT dismissed FROM onboarding WHERE id = 1');
  return row?.dismissed === 0;
}

export async function dismissOnboarding(db: SQLiteDatabase) {
  await db.execAsync('UPDATE onboarding SET dismissed = 1 WHERE id = 1');
}
