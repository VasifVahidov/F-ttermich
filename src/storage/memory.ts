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


/**
 * Volatile in-memory store. Used by tests and as the fallback backend
 * when a real SQLite is unavailable (SSR, Jest, unsupported browser).
 */
export class MemoryAdapter implements StorageAdapter {
  private pantry: PantryBatch[] = [];
  private pantryInputHistory: PantryInputHistoryEntry[] = [];
  private barcodeMappings: UserBarcodeMapping[] = [];
  private shoppingList: ShoppingListItem[] = [];
  private settings: Settings = { ...DEFAULT_SETTINGS };
  private taste: TasteProfile = emptyTaste();
  private history: HistoryEntry[] = [];
  private cookingSessions: CookingSession[] = [];
  private saved = new Set<string>();
  private packs = new Set<string>();
  private contentPacks = new Map<string, InstalledContentPack>();

  async init(): Promise<void> {
    /* nothing to prepare */
  }

  async listPantry(): Promise<PantryBatch[]> {
    return this.pantry.slice();
  }

  async upsertPantryBatch(batch: PantryBatch): Promise<void> {
    const i = this.pantry.findIndex((b) => b.id === batch.id);
    if (i >= 0) this.pantry[i] = batch;
    else this.pantry.push(batch);
  }

  async removePantryBatch(id: string): Promise<void> {
    this.pantry = this.pantry.filter((b) => b.id !== id);
  }

  async listPantryInputHistory(limit = 20): Promise<PantryInputHistoryEntry[]> {
    return this.pantryInputHistory
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
      .map((entry) => ({ ...entry, ingredientIds: entry.ingredientIds.slice() }));
  }

  async addPantryInputHistory(entry: PantryInputHistoryEntry): Promise<void> {
    const next = { ...entry, ingredientIds: entry.ingredientIds.slice() };
    const existing = this.pantryInputHistory.findIndex((item) => item.id === entry.id);
    if (existing >= 0) this.pantryInputHistory[existing] = next;
    else this.pantryInputHistory.push(next);
  }

  async clearPantryInputHistory(): Promise<void> {
    this.pantryInputHistory = [];
  }

  async listBarcodeMappings(): Promise<UserBarcodeMapping[]> {
    return this.barcodeMappings.map((item) => ({ ...item }));
  }

  async upsertBarcodeMapping(mapping: UserBarcodeMapping): Promise<void> {
    const next = { ...mapping };
    const index = this.barcodeMappings.findIndex((item) => item.barcode === mapping.barcode);
    if (index >= 0) this.barcodeMappings[index] = next;
    else this.barcodeMappings.push(next);
  }

  async removeBarcodeMapping(barcode: string): Promise<void> {
    this.barcodeMappings = this.barcodeMappings.filter((item) => item.barcode !== barcode);
  }

  async listShoppingItems(): Promise<ShoppingListItem[]> {
    return this.shoppingList.map((item) => ({ ...item, sourceRecipeIds: [...(item.sourceRecipeIds ?? [])] }));
  }

  async upsertShoppingItem(item: ShoppingListItem): Promise<void> {
    const next = { ...item, sourceRecipeIds: [...(item.sourceRecipeIds ?? [])] };
    const index = this.shoppingList.findIndex((row) => row.id === item.id);
    if (index >= 0) this.shoppingList[index] = next;
    else this.shoppingList.push(next);
  }

  async removeShoppingItem(id: string): Promise<void> {
    this.shoppingList = this.shoppingList.filter((item) => item.id !== id);
  }

  async clearCheckedShoppingItems(): Promise<void> {
    this.shoppingList = this.shoppingList.filter((item) => !item.checked);
  }

  async getSettings(): Promise<Settings | null> {
    return normalizeSettings(this.settings);
  }

  async saveSettings(settings: Settings): Promise<void> {
    this.settings = normalizeSettings(settings);
  }

  async getTaste(): Promise<TasteProfile | null> {
    return {
      ingredientAffinity: { ...this.taste.ingredientAffinity },
      recipeRatings: { ...this.taste.recipeRatings },
      spiceTolerance: this.taste.spiceTolerance,
    };
  }

  async saveTaste(taste: TasteProfile): Promise<void> {
    this.taste = {
      ingredientAffinity: { ...taste.ingredientAffinity },
      recipeRatings: { ...taste.recipeRatings },
      spiceTolerance: taste.spiceTolerance,
    };
  }

  async listHistory(limit = 50): Promise<HistoryEntry[]> {
    return this.history
      .slice()
      .sort((a, b) => b.cookedAt.localeCompare(a.cookedAt))
      .slice(0, limit);
  }

  async addHistory(entry: HistoryEntry): Promise<void> {
    const index = this.history.findIndex((item) => item.id === entry.id);
    if (index >= 0) this.history[index] = structuredCloneSafe(entry);
    else this.history.push(structuredCloneSafe(entry));
  }

  async listCookingSessions(): Promise<CookingSession[]> {
    return this.cookingSessions.map((session) => structuredCloneSafe(session));
  }

  async upsertCookingSession(session: CookingSession): Promise<void> {
    const index = this.cookingSessions.findIndex((item) => item.id === session.id);
    if (index >= 0) this.cookingSessions[index] = structuredCloneSafe(session);
    else this.cookingSessions.push(structuredCloneSafe(session));
  }

  async removeCookingSession(id: string): Promise<void> {
    this.cookingSessions = this.cookingSessions.filter((session) => session.id !== id);
  }

  async listSaved(): Promise<string[]> {
    return [...this.saved];
  }

  async toggleSaved(recipeId: string): Promise<boolean> {
    if (this.saved.has(recipeId)) {
      this.saved.delete(recipeId);
      return false;
    }
    this.saved.add(recipeId);
    return true;
  }

  async listInstalledPacks(): Promise<string[]> {
    return [...this.packs];
  }

  async markPackInstalled(packId: string): Promise<void> {
    this.packs.add(packId);
  }

  async markPackRemoved(packId: string): Promise<void> {
    this.packs.delete(packId);
  }

  async listContentPacks(options?: { enabledOnly?: boolean }): Promise<InstalledContentPack[]> {
    return [...this.contentPacks.values()]
      .filter((pack) => !options?.enabledOnly || pack.enabled)
      .map(cloneContentPack);
  }

  async getContentPack(packId: string): Promise<InstalledContentPack | null> {
    const pack = this.contentPacks.get(packId);
    return pack ? cloneContentPack(pack) : null;
  }

  async installContentPack(input: InstallContentPackInput): Promise<void> {
    this.contentPacks.set(input.manifest.id, {
      manifest: structuredCloneSafe(input.manifest),
      payload: structuredCloneSafe(input.payload),
      enabled: input.enabled ?? true,
      installedAt: input.installedAt ?? new Date().toISOString(),
      source: input.source,
    });
    this.packs.add(input.manifest.id);
  }

  async setContentPackEnabled(packId: string, enabled: boolean): Promise<void> {
    const pack = this.contentPacks.get(packId);
    if (!pack) throw new Error(`Content pack not installed: ${packId}`);
    this.contentPacks.set(packId, { ...pack, enabled });
  }

  async removeContentPack(packId: string): Promise<void> {
    this.contentPacks.delete(packId);
    this.packs.delete(packId);
  }

  async exportSnapshot(): Promise<Snapshot> {
    return {
      schemaVersion: SCHEMA_VERSION,
      pantry: this.pantry.slice(),
      taste: (await this.getTaste())!,
      history: this.history.slice(),
      settings: { ...this.settings },
      savedRecipeIds: [...this.saved],
      installedPackIds: [...this.packs],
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
    this.pantry = snap.pantry.slice();
    await this.saveTaste(snap.taste);
    this.history = snap.history.slice();
    this.settings = normalizeSettings(snap.settings);
    this.saved = new Set(snap.savedRecipeIds);
    this.packs = new Set(snap.installedPackIds);
    this.pantryInputHistory = (snap.pantryInputHistory ?? []).map((entry) => ({ ...entry, ingredientIds: entry.ingredientIds.slice() }));
    this.barcodeMappings = (snap.barcodeMappings ?? []).map((item) => ({ ...item }));
    this.shoppingList = (snap.shoppingList ?? []).map((item) => ({ ...item, sourceRecipeIds: [...(item.sourceRecipeIds ?? [])] }));
    this.cookingSessions = (snap.cookingSessions ?? []).map((session) => structuredCloneSafe(session));
  }

  async eraseAll(): Promise<void> {
    this.pantry = [];
    this.pantryInputHistory = [];
    this.barcodeMappings = [];
    this.shoppingList = [];
    this.taste = emptyTaste();
    this.history = [];
    this.cookingSessions = [];
    this.settings = { ...DEFAULT_SETTINGS };
    this.saved.clear();
    this.packs.clear();
    this.contentPacks.clear();
  }
}

function structuredCloneSafe<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function cloneContentPack(pack: InstalledContentPack): InstalledContentPack {
  return structuredCloneSafe(pack);
}

