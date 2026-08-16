/**
 * SQLite-backed storage adapter for iOS, Android and web.
 *
 * expo-sqlite ships a WASM-based web build behind the same async API,
 * so this one implementation covers all three platforms. All operations
 * are local to the device; nothing crosses the network (spec §2).
 *
 * Schema is intentionally boring: one row per "thing", JSON-encoded
 * where a record is small enough that per-column normalization would
 * cost more than it gains. If a future feature needs SQL-side filters
 * (e.g. FTS5 for pantry search), split those tables out then; don't
 * pre-optimize.
 */
import * as SQLite from 'expo-sqlite';
import type {
  CookingSession,
  HistoryEntry,
  PantryBatch,
  PantryInputHistoryEntry,
  Settings,
  ShoppingListItem,
  TasteProfile,
  UserBarcodeMapping,
} from '@/domain/types';
import { emptyTaste } from '@/domain/taste/taste';
import { DEFAULT_SETTINGS, normalizeSettings } from '@/domain/settings/settings';
import type { InstalledContentPack } from '@/content/types';
import { SCHEMA_VERSION, type InstallContentPackInput, type Snapshot, type StorageAdapter } from './adapter';


const DB_NAME = 'fuettermich.db';

export class SqliteAdapter implements StorageAdapter {
  private db!: SQLite.SQLiteDatabase;

  async init(): Promise<void> {
    this.db = await SQLite.openDatabaseAsync(DB_NAME);
    await this.db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS pantry (
        id TEXT PRIMARY KEY,
        ingredient_id TEXT NOT NULL,
        data TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS pantry_by_ingredient ON pantry(ingredient_id);
      CREATE TABLE IF NOT EXISTS pantry_input_history (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        data TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS pantry_input_history_by_date ON pantry_input_history(created_at DESC);
      CREATE TABLE IF NOT EXISTS barcode_mappings (
        barcode TEXT PRIMARY KEY,
        updated_at TEXT NOT NULL,
        data TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS barcode_mappings_by_date ON barcode_mappings(updated_at DESC);
      CREATE TABLE IF NOT EXISTS shopping_list (
        id TEXT PRIMARY KEY,
        checked INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL,
        data TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS shopping_list_by_state ON shopping_list(checked, updated_at ASC);
      CREATE TABLE IF NOT EXISTS history (
        id TEXT PRIMARY KEY,
        cooked_at TEXT NOT NULL,
        data TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS history_by_date ON history(cooked_at DESC);
      CREATE TABLE IF NOT EXISTS cooking_sessions (
        id TEXT PRIMARY KEY,
        recipe_id TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        data TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS cooking_sessions_by_recipe ON cooking_sessions(recipe_id, updated_at DESC);
      CREATE TABLE IF NOT EXISTS saved (recipe_id TEXT PRIMARY KEY);
      CREATE TABLE IF NOT EXISTS packs (pack_id TEXT PRIMARY KEY);
      CREATE TABLE IF NOT EXISTS content_packs (
        pack_id TEXT PRIMARY KEY,
        version TEXT NOT NULL,
        type TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        source TEXT NOT NULL,
        installed_at TEXT NOT NULL,
        manifest_json TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS content_packs_enabled ON content_packs(enabled);
    `);
    // Record schema version so future migrations know where to start.
    await this.setMeta('schemaVersion', String(SCHEMA_VERSION));
  }

  // ── meta helpers ────────────────────────────────────────────
  private async getMeta<T>(key: string, fallback: T): Promise<T> {
    const row = await this.db.getFirstAsync<{ value: string }>(
      'SELECT value FROM meta WHERE key = ?',
      [key],
    );
    if (!row) return fallback;
    try { return JSON.parse(row.value) as T; } catch { return fallback; }
  }

  private async setMeta(key: string, value: string): Promise<void> {
    await this.db.runAsync(
      'INSERT OR REPLACE INTO meta(key, value) VALUES (?, ?)',
      [key, value],
    );
  }

  // ── pantry ──────────────────────────────────────────────────
  async listPantry(): Promise<PantryBatch[]> {
    const rows = await this.db.getAllAsync<{ data: string }>('SELECT data FROM pantry');
    return rows.map((r) => JSON.parse(r.data) as PantryBatch);
  }

  async upsertPantryBatch(batch: PantryBatch): Promise<void> {
    await this.db.runAsync(
      'INSERT OR REPLACE INTO pantry(id, ingredient_id, data) VALUES (?, ?, ?)',
      [batch.id, batch.ingredientId, JSON.stringify(batch)],
    );
  }

  async removePantryBatch(id: string): Promise<void> {
    await this.db.runAsync('DELETE FROM pantry WHERE id = ?', [id]);
  }

  async listPantryInputHistory(limit = 20): Promise<PantryInputHistoryEntry[]> {
    const rows = await this.db.getAllAsync<{ data: string }>(
      'SELECT data FROM pantry_input_history ORDER BY created_at DESC LIMIT ?',
      [limit],
    );
    return rows.map((row) => JSON.parse(row.data) as PantryInputHistoryEntry);
  }

  async addPantryInputHistory(entry: PantryInputHistoryEntry): Promise<void> {
    await this.db.runAsync(
      'INSERT OR REPLACE INTO pantry_input_history(id, created_at, data) VALUES (?, ?, ?)',
      [entry.id, entry.createdAt, JSON.stringify(entry)],
    );
  }

  async clearPantryInputHistory(): Promise<void> {
    await this.db.runAsync('DELETE FROM pantry_input_history');
  }

  async listBarcodeMappings(): Promise<UserBarcodeMapping[]> {
    const rows = await this.db.getAllAsync<{ data: string }>(
      'SELECT data FROM barcode_mappings ORDER BY updated_at DESC',
    );
    return rows.map((row) => JSON.parse(row.data) as UserBarcodeMapping);
  }

  async upsertBarcodeMapping(mapping: UserBarcodeMapping): Promise<void> {
    await this.db.runAsync(
      'INSERT OR REPLACE INTO barcode_mappings(barcode, updated_at, data) VALUES (?, ?, ?)',
      [mapping.barcode, mapping.updatedAt, JSON.stringify(mapping)],
    );
  }

  async removeBarcodeMapping(barcode: string): Promise<void> {
    await this.db.runAsync('DELETE FROM barcode_mappings WHERE barcode = ?', [barcode]);
  }

  // ── shopping list ─────────────────────────────────────────
  async listShoppingItems(): Promise<ShoppingListItem[]> {
    const rows = await this.db.getAllAsync<{ data: string }>(
      'SELECT data FROM shopping_list ORDER BY checked ASC, updated_at ASC',
    );
    return rows.map((row) => JSON.parse(row.data) as ShoppingListItem);
  }

  async upsertShoppingItem(item: ShoppingListItem): Promise<void> {
    await this.db.runAsync(
      'INSERT OR REPLACE INTO shopping_list(id, checked, updated_at, data) VALUES (?, ?, ?, ?)',
      [item.id, item.checked ? 1 : 0, item.updatedAt, JSON.stringify(item)],
    );
  }

  async removeShoppingItem(id: string): Promise<void> {
    await this.db.runAsync('DELETE FROM shopping_list WHERE id = ?', [id]);
  }

  async clearCheckedShoppingItems(): Promise<void> {
    await this.db.runAsync('DELETE FROM shopping_list WHERE checked = 1');
  }

  // ── settings ────────────────────────────────────────────────
  async getSettings(): Promise<Settings | null> {
    const stored = await this.getMeta<Partial<Settings>>('settings', { ...DEFAULT_SETTINGS });
    return normalizeSettings(stored);
  }

  async saveSettings(settings: Settings): Promise<void> {
    await this.setMeta('settings', JSON.stringify(normalizeSettings(settings)));
  }

  // ── taste ───────────────────────────────────────────────────
  async getTaste(): Promise<TasteProfile | null> {
    return this.getMeta<TasteProfile>('taste', emptyTaste());
  }

  async saveTaste(taste: TasteProfile): Promise<void> {
    await this.setMeta('taste', JSON.stringify(taste));
  }

  // ── history ─────────────────────────────────────────────────
  async listHistory(limit = 50): Promise<HistoryEntry[]> {
    const rows = await this.db.getAllAsync<{ data: string }>(
      'SELECT data FROM history ORDER BY cooked_at DESC LIMIT ?',
      [limit],
    );
    return rows.map((r) => JSON.parse(r.data) as HistoryEntry);
  }

  async addHistory(entry: HistoryEntry): Promise<void> {
    await this.db.runAsync(
      'INSERT OR REPLACE INTO history(id, cooked_at, data) VALUES (?, ?, ?)',
      [entry.id, entry.cookedAt, JSON.stringify(entry)],
    );
  }

  // ── active cooking sessions ─────────────────────────────────
  async listCookingSessions(): Promise<CookingSession[]> {
    const rows = await this.db.getAllAsync<{ data: string }>(
      'SELECT data FROM cooking_sessions ORDER BY updated_at DESC',
    );
    return rows.map((row) => JSON.parse(row.data) as CookingSession);
  }

  async upsertCookingSession(session: CookingSession): Promise<void> {
    await this.db.runAsync(
      'INSERT OR REPLACE INTO cooking_sessions(id, recipe_id, updated_at, data) VALUES (?, ?, ?, ?)',
      [session.id, session.recipeId, session.updatedAt, JSON.stringify(session)],
    );
  }

  async removeCookingSession(id: string): Promise<void> {
    await this.db.runAsync('DELETE FROM cooking_sessions WHERE id = ?', [id]);
  }

  // ── saved ───────────────────────────────────────────────────
  async listSaved(): Promise<string[]> {
    const rows = await this.db.getAllAsync<{ recipe_id: string }>('SELECT recipe_id FROM saved');
    return rows.map((r) => r.recipe_id);
  }

  async toggleSaved(recipeId: string): Promise<boolean> {
    const existing = await this.db.getFirstAsync(
      'SELECT recipe_id FROM saved WHERE recipe_id = ?',
      [recipeId],
    );
    if (existing) {
      await this.db.runAsync('DELETE FROM saved WHERE recipe_id = ?', [recipeId]);
      return false;
    }
    await this.db.runAsync('INSERT INTO saved(recipe_id) VALUES (?)', [recipeId]);
    return true;
  }

  // ── packs ───────────────────────────────────────────────────
  async listInstalledPacks(): Promise<string[]> {
    const rows = await this.db.getAllAsync<{ pack_id: string }>('SELECT pack_id FROM packs');
    return rows.map((r) => r.pack_id);
  }

  async markPackInstalled(packId: string): Promise<void> {
    await this.db.runAsync('INSERT OR REPLACE INTO packs(pack_id) VALUES (?)', [packId]);
  }

  async markPackRemoved(packId: string): Promise<void> {
    await this.db.runAsync('DELETE FROM packs WHERE pack_id = ?', [packId]);
  }

  // ── installed content packs ─────────────────────────────────
  async listContentPacks(options?: { enabledOnly?: boolean }): Promise<InstalledContentPack[]> {
    const where = options?.enabledOnly ? 'WHERE enabled = 1' : '';
    const rows = await this.db.getAllAsync<ContentPackRow>(
      `SELECT pack_id, version, type, enabled, source, installed_at, manifest_json, payload_json FROM content_packs ${where} ORDER BY installed_at ASC`,
    );
    return rows.map(rowToContentPack);
  }

  async getContentPack(packId: string): Promise<InstalledContentPack | null> {
    const row = await this.db.getFirstAsync<ContentPackRow>(
      'SELECT pack_id, version, type, enabled, source, installed_at, manifest_json, payload_json FROM content_packs WHERE pack_id = ?',
      [packId],
    );
    return row ? rowToContentPack(row) : null;
  }

  async installContentPack(input: InstallContentPackInput): Promise<void> {
    const installedAt = input.installedAt ?? new Date().toISOString();
    const enabled = input.enabled ?? true;
    await this.db.withTransactionAsync(async () => {
      await this.db.runAsync(
        `INSERT OR REPLACE INTO content_packs(
          pack_id, version, type, enabled, source, installed_at, manifest_json, payload_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          input.manifest.id, input.manifest.version, input.manifest.type, enabled ? 1 : 0,
          input.source, installedAt, JSON.stringify(input.manifest), JSON.stringify(input.payload),
        ],
      );
      await this.db.runAsync('INSERT OR REPLACE INTO packs(pack_id) VALUES (?)', [input.manifest.id]);
    });
  }

  async setContentPackEnabled(packId: string, enabled: boolean): Promise<void> {
    const result = await this.db.runAsync(
      'UPDATE content_packs SET enabled = ? WHERE pack_id = ?',
      [enabled ? 1 : 0, packId],
    );
    if (result.changes === 0) throw new Error(`Content pack not installed: ${packId}`);
  }

  async removeContentPack(packId: string): Promise<void> {
    await this.db.withTransactionAsync(async () => {
      await this.db.runAsync('DELETE FROM content_packs WHERE pack_id = ?', [packId]);
      await this.db.runAsync('DELETE FROM packs WHERE pack_id = ?', [packId]);
    });
  }

  // ── export / import / erase ─────────────────────────────────
  async exportSnapshot(): Promise<Snapshot> {
    return {
      schemaVersion: SCHEMA_VERSION,
      pantry: await this.listPantry(),
      taste: (await this.getTaste())!,
      history: await this.listHistory(1_000_000),
      settings: (await this.getSettings())!,
      savedRecipeIds: await this.listSaved(),
      installedPackIds: await this.listInstalledPacks(),
      pantryInputHistory: await this.listPantryInputHistory(1_000),
      barcodeMappings: await this.listBarcodeMappings(),
      shoppingList: await this.listShoppingItems(),
      cookingSessions: await this.listCookingSessions(),
      exportedAt: new Date().toISOString(),
    };
  }

  async importSnapshot(snap: Snapshot): Promise<void> {
    if (![2, 3, 4, 5, 6, SCHEMA_VERSION].includes(snap.schemaVersion)) {
      throw new Error(`Unsupported snapshot schema version ${snap.schemaVersion}`);
    }
    await this.db.withTransactionAsync(async () => {
      await this.db.execAsync('DELETE FROM pantry; DELETE FROM pantry_input_history; DELETE FROM barcode_mappings; DELETE FROM shopping_list; DELETE FROM history; DELETE FROM cooking_sessions; DELETE FROM saved; DELETE FROM packs;');
      for (const b of snap.pantry) await this.upsertPantryBatch(b);
      for (const h of snap.history) await this.addHistory(h);
      for (const session of snap.cookingSessions ?? []) await this.upsertCookingSession(session);
      for (const entry of snap.pantryInputHistory ?? []) await this.addPantryInputHistory(entry);
      for (const mapping of snap.barcodeMappings ?? []) await this.upsertBarcodeMapping(mapping);
      for (const item of snap.shoppingList ?? []) await this.upsertShoppingItem(item);
      for (const recipeId of snap.savedRecipeIds) {
        await this.db.runAsync('INSERT OR REPLACE INTO saved(recipe_id) VALUES (?)', [recipeId]);
      }
      for (const p of snap.installedPackIds) await this.markPackInstalled(p);
      await this.saveSettings(snap.settings);
      await this.saveTaste(snap.taste);
    });
  }

  async eraseAll(): Promise<void> {
    await this.db.withTransactionAsync(async () => {
      await this.db.execAsync(
        'DELETE FROM pantry; DELETE FROM pantry_input_history; DELETE FROM barcode_mappings; DELETE FROM shopping_list; DELETE FROM history; DELETE FROM cooking_sessions; DELETE FROM saved; DELETE FROM packs; DELETE FROM content_packs; DELETE FROM meta;',
      );
    });
  }
}

interface ContentPackRow {
  pack_id: string;
  version: string;
  type: string;
  enabled: number;
  source: InstalledContentPack['source'];
  installed_at: string;
  manifest_json: string;
  payload_json: string;
}

function rowToContentPack(row: ContentPackRow): InstalledContentPack {
  return {
    manifest: JSON.parse(row.manifest_json),
    payload: JSON.parse(row.payload_json),
    enabled: row.enabled === 1,
    source: row.source,
    installedAt: row.installed_at,
  } as InstalledContentPack;
}
