import * as SQLite from 'expo-sqlite';
import { HistoryEntry, SavedPlace, VetoReason } from '@/types';

const DB_NAME = 'food_dice.db';

let dbRef: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<void> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (dbRef) return dbRef;
  dbRef = await SQLite.openDatabaseAsync(DB_NAME);
  return dbRef;
}

async function init(): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const db = await getDb();
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        place_id TEXT NOT NULL,
        name TEXT NOT NULL,
        rolled_at INTEGER NOT NULL,
        cravings TEXT NOT NULL,
        opened INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_history_rolled_at ON history(rolled_at);

      CREATE TABLE IF NOT EXISTS favorites (
        place_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        formatted_address TEXT NOT NULL,
        rating REAL,
        photo_name TEXT,
        saved_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS vetoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        place_id TEXT NOT NULL,
        reason TEXT NOT NULL,
        timestamp INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_vetoes_place_id ON vetoes(place_id);

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  })();
  return initPromise;
}

export async function saveRoll(entry: Omit<HistoryEntry, 'opened'> & { opened?: boolean }): Promise<void> {
  await init();
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO history (place_id, name, rolled_at, cravings, opened) VALUES (?, ?, ?, ?, ?)',
    entry.placeId,
    entry.name,
    entry.rolledAt,
    JSON.stringify(entry.cravings),
    entry.opened ? 1 : 0
  );
}

export async function markRollOpened(placeId: string, rolledAt: number): Promise<void> {
  await init();
  const db = await getDb();
  await db.runAsync(
    'UPDATE history SET opened = 1 WHERE place_id = ? AND rolled_at = ?',
    placeId,
    rolledAt
  );
}

export async function getHistory(limit = 30): Promise<HistoryEntry[]> {
  await init();
  const db = await getDb();
  const rows = await db.getAllAsync<{
    place_id: string;
    name: string;
    rolled_at: number;
    cravings: string;
    opened: number;
  }>(`SELECT place_id, name, rolled_at, cravings, opened FROM history ORDER BY rolled_at DESC LIMIT ?`, limit);
  return rows.map((r) => ({
    placeId: r.place_id,
    name: r.name,
    rolledAt: r.rolled_at,
    cravings: safeParseArray(r.cravings),
    opened: r.opened === 1,
  }));
}

export async function clearHistory(): Promise<void> {
  await init();
  const db = await getDb();
  await db.runAsync('DELETE FROM history');
}

export async function saveFavorite(p: SavedPlace): Promise<void> {
  await init();
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO favorites (place_id, name, formatted_address, rating, photo_name, saved_at) VALUES (?, ?, ?, ?, ?, ?)',
    p.placeId,
    p.name,
    p.formattedAddress,
    p.rating ?? null,
    p.photoName ?? null,
    p.savedAt
  );
}

export async function removeFavorite(placeId: string): Promise<void> {
  await init();
  const db = await getDb();
  await db.runAsync('DELETE FROM favorites WHERE place_id = ?', placeId);
}

export async function getFavorites(): Promise<SavedPlace[]> {
  await init();
  const db = await getDb();
  const rows = await db.getAllAsync<{
    place_id: string;
    name: string;
    formatted_address: string;
    rating: number | null;
    photo_name: string | null;
    saved_at: number;
  }>('SELECT place_id, name, formatted_address, rating, photo_name, saved_at FROM favorites ORDER BY saved_at DESC');
  return rows.map((r) => ({
    placeId: r.place_id,
    name: r.name,
    formattedAddress: r.formatted_address,
    rating: r.rating ?? undefined,
    photoName: r.photo_name ?? undefined,
    savedAt: r.saved_at,
  }));
}

export async function isFavorite(placeId: string): Promise<boolean> {
  await init();
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM favorites WHERE place_id = ?',
    placeId
  );
  return (row?.count ?? 0) > 0;
}

export async function recordVeto(placeId: string, reason: VetoReason): Promise<void> {
  await init();
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO vetoes (place_id, reason, timestamp) VALUES (?, ?, ?)',
    placeId,
    reason,
    Date.now()
  );
}

/**
 * Returns a place_id -> multiplier map representing how likely a place is to
 * appear in the next roll. Multipliers below 1 demote, 0 excludes. Decays
 * gracefully so the app forgets old vetoes over time.
 *
 * Rules:
 * - "just_ate_there" within last 14 days excludes the place entirely (0).
 * - "too_pricey" / "wrong_vibe" / "too_far" each cut weight to 0.4 per veto,
 *   capped at 0.05, and decay back toward 1 over 30 days.
 */
export async function getVetoWeights(): Promise<Map<string, number>> {
  await init();
  const db = await getDb();
  const now = Date.now();
  const rows = await db.getAllAsync<{
    place_id: string;
    reason: string;
    timestamp: number;
  }>('SELECT place_id, reason, timestamp FROM vetoes');

  const weights = new Map<string, number>();
  for (const r of rows) {
    const ageDays = (now - r.timestamp) / (1000 * 60 * 60 * 24);
    if (r.reason === 'just_ate_there') {
      if (ageDays < 14) {
        weights.set(r.place_id, 0);
      }
      continue;
    }
    if (ageDays > 30) continue;
    const decay = 1 - ageDays / 30;
    const penalty = 0.4 * decay;
    const current = weights.get(r.place_id) ?? 1;
    if (current === 0) continue;
    weights.set(r.place_id, Math.max(0.05, current * (1 - penalty)));
  }
  return weights;
}

export async function uniquePlacesThisMonth(): Promise<number> {
  await init();
  const db = await getDb();
  const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(DISTINCT place_id) as count FROM history WHERE rolled_at >= ?`,
    monthAgo
  );
  return row?.count ?? 0;
}

function safeParseArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
  } catch {
    // fall through
  }
  return [];
}
