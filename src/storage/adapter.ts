/**
 * Storage adapter interface.
 *
 * User data and installed content use the same local database transaction
 * boundary, but remain separate concepts. No network calls belong here.
 */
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
import type { ContentPackManifest, ContentPackPayload, InstalledContentPack } from '@/content/types';

export interface Snapshot {
  schemaVersion: number;
  pantry: PantryBatch[];
  taste: TasteProfile;
  history: HistoryEntry[];
  settings: Settings;
  savedRecipeIds: string[];
  installedPackIds: string[];
  pantryInputHistory?: PantryInputHistoryEntry[];
  barcodeMappings?: UserBarcodeMapping[];
  shoppingList?: ShoppingListItem[];
  cookingSessions?: CookingSession[];
  exportedAt: string;
}

export interface InstallContentPackInput {
  manifest: ContentPackManifest;
  payload: ContentPackPayload;
  source: InstalledContentPack['source'];
  enabled?: boolean;
  installedAt?: string;
}

export interface StorageAdapter {
  init(): Promise<void>;

  listPantry(): Promise<PantryBatch[]>;
  upsertPantryBatch(batch: PantryBatch): Promise<void>;
  removePantryBatch(id: string): Promise<void>;

  listPantryInputHistory(limit?: number): Promise<PantryInputHistoryEntry[]>;
  addPantryInputHistory(entry: PantryInputHistoryEntry): Promise<void>;
  clearPantryInputHistory(): Promise<void>;

  listBarcodeMappings(): Promise<UserBarcodeMapping[]>;
  upsertBarcodeMapping(mapping: UserBarcodeMapping): Promise<void>;
  removeBarcodeMapping(barcode: string): Promise<void>;

  listShoppingItems(): Promise<ShoppingListItem[]>;
  upsertShoppingItem(item: ShoppingListItem): Promise<void>;
  removeShoppingItem(id: string): Promise<void>;
  clearCheckedShoppingItems(): Promise<void>;

  getSettings(): Promise<Settings | null>;
  saveSettings(settings: Settings): Promise<void>;

  getTaste(): Promise<TasteProfile | null>;
  saveTaste(taste: TasteProfile): Promise<void>;

  listHistory(limit?: number): Promise<HistoryEntry[]>;
  addHistory(entry: HistoryEntry): Promise<void>;

  listCookingSessions(): Promise<CookingSession[]>;
  upsertCookingSession(session: CookingSession): Promise<void>;
  removeCookingSession(id: string): Promise<void>;

  listSaved(): Promise<string[]>;
  toggleSaved(recipeId: string): Promise<boolean>;

  // Legacy pack flags retained for snapshot compatibility.
  listInstalledPacks(): Promise<string[]>;
  markPackInstalled(packId: string): Promise<void>;
  markPackRemoved(packId: string): Promise<void>;

  // Real content packs.
  listContentPacks(options?: { enabledOnly?: boolean }): Promise<InstalledContentPack[]>;
  getContentPack(packId: string): Promise<InstalledContentPack | null>;
  installContentPack(input: InstallContentPackInput): Promise<void>;
  setContentPackEnabled(packId: string, enabled: boolean): Promise<void>;
  removeContentPack(packId: string): Promise<void>;

  exportSnapshot(): Promise<Snapshot>;
  importSnapshot(snap: Snapshot): Promise<void>;
  eraseAll(): Promise<void>;
}

export const SCHEMA_VERSION = 7;
