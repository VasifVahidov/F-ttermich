/**
 * Central app state. Kept intentionally small: everything the screens
 * need in one context, no external state library. All persistence goes
 * through the storage adapter (see src/storage), so state and disk
 * never drift silently.
 *
 * Ingredients and recipes are loaded through ContentRepository. The first
 * production pack is bundled JSON; later downloaded SQLite packs use the same
 * interface without changing screens. User data continues through storage.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  BarcodeProduct,
  CookingSession,
  CookingTemplate,
  HistoryEntry,
  Ingredient,
  IngredientKnowledge,
  Lang,
  MicroSearchModel,
  PantryBatch,
  PantryInputHistoryEntry,
  Recipe,
  RecipeRating,
  SearchConcept,
  Settings,
  ShoppingListItem,
  TasteProfile,
  TipContent,
  UserBarcodeMapping,
} from '@/domain/types';
import { getContentRepository, type ContentPackManifest } from '@/content';
import { emptyTaste, replaceRating } from '@/domain/taste/taste';
import { getStorage } from '@/storage';
import { getDeviceLocale, resolveInitialLang } from '@/i18n';
import { DEFAULT_SETTINGS, normalizeSettings } from '@/domain/settings/settings';
import { planExpiryNotifications } from '@/domain/reminders/expiryReminders';
import { mergeShoppingItems, sortShoppingItems } from '@/domain/shopping/shoppingList';
import { notificationService, type NotificationPermissionState } from '@/notifications';

interface Ctx {
  ready: boolean;
  lang: Lang;
  setLang: (l: Lang) => Promise<void>;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  reminderPermission: NotificationPermissionState;
  scheduledReminderCount: number;
  requestExpiryReminderPermission: () => Promise<NotificationPermissionState>;
  sendTestExpiryReminder: () => Promise<NotificationPermissionState>;
  syncExpiryReminders: () => Promise<void>;
  ingredients: Ingredient[];
  ingredientById: Map<string, Ingredient>;
  recipes: Recipe[];
  cookingTemplates: CookingTemplate[];
  ingredientKnowledge: IngredientKnowledge[];
  ingredientKnowledgeById: Map<string, IngredientKnowledge>;
  tips: TipContent[];
  searchConcepts: SearchConcept[];
  searchModels: MicroSearchModel[];
  barcodeProducts: BarcodeProduct[];
  contentPacks: ContentPackManifest[];
  reloadContent: () => Promise<void>;
  reloadUserData: () => Promise<void>;
  pantry: PantryBatch[];
  pantryInputHistory: PantryInputHistoryEntry[];
  recordPantryInput: (entry: PantryInputHistoryEntry) => Promise<void>;
  clearPantryInputHistory: () => Promise<void>;
  barcodeMappings: UserBarcodeMapping[];
  upsertBarcodeMapping: (mapping: UserBarcodeMapping) => Promise<void>;
  removeBarcodeMapping: (barcode: string) => Promise<void>;
  shoppingList: ShoppingListItem[];
  addShoppingItems: (items: ShoppingListItem[]) => Promise<void>;
  updateShoppingItem: (item: ShoppingListItem) => Promise<void>;
  removeShoppingItem: (id: string) => Promise<void>;
  clearCheckedShoppingItems: () => Promise<void>;
  addBatch: (b: PantryBatch) => Promise<void>;
  removeBatch: (id: string) => Promise<void>;
  taste: TasteProfile;
  rateRecipe: (recipe: Recipe, rating?: RecipeRating) => Promise<void>;
  resetTaste: () => Promise<void>;
  history: HistoryEntry[];
  recordCooked: (entry: HistoryEntry) => Promise<void>;
  cookingSessions: CookingSession[];
  upsertCookingSession: (session: CookingSession) => Promise<void>;
  removeCookingSession: (id: string) => Promise<void>;
  saved: Set<string>;
  toggleSaved: (id: string) => Promise<void>;
  eraseAll: () => Promise<void>;
}

const AppStateContext = createContext<Ctx | null>(null);

function resolveStoredSettings(input: Partial<Settings> | null | undefined): Settings {
  const normalized = normalizeSettings(input);
  const resolvedLang = resolveInitialLang({
    stored: normalized.languageMode === 'manual' ? normalized.lang : null,
    deviceLocale: getDeviceLocale(),
    autoDetectLocale: normalized.languageMode === 'auto',
  });
  return { ...normalized, lang: resolvedLang };
}


export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState<Lang>('de');
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [cookingTemplates, setCookingTemplates] = useState<CookingTemplate[]>([]);
  const [ingredientKnowledge, setIngredientKnowledge] = useState<IngredientKnowledge[]>([]);
  const [tips, setTips] = useState<TipContent[]>([]);
  const [searchConcepts, setSearchConcepts] = useState<SearchConcept[]>([]);
  const [searchModels, setSearchModels] = useState<MicroSearchModel[]>([]);
  const [barcodeProducts, setBarcodeProducts] = useState<BarcodeProduct[]>([]);
  const [contentPacks, setContentPacks] = useState<ContentPackManifest[]>([]);
  const [pantry, setPantry] = useState<PantryBatch[]>([]);
  const [pantryInputHistory, setPantryInputHistory] = useState<PantryInputHistoryEntry[]>([]);
  const [barcodeMappings, setBarcodeMappings] = useState<UserBarcodeMapping[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [taste, setTaste] = useState<TasteProfile>(emptyTaste());
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [cookingSessions, setCookingSessions] = useState<CookingSession[]>([]);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [reminderPermission, setReminderPermission] = useState<NotificationPermissionState>('undetermined');
  const [scheduledReminderCount, setScheduledReminderCount] = useState(0);

  // Load persisted state on mount.
  useEffect(() => {
    let alive = true;
    (async () => {
      const s = await getStorage();
      const contentRepository = getContentRepository(s);
      const [content, st, tp, pt, intakeHistory, storedBarcodeMappings, storedShoppingList, hs, storedCookingSessions, sv] = await Promise.all([
        contentRepository.loadEnabledContent(),
        s.getSettings(),
        s.getTaste(),
        s.listPantry(),
        s.listPantryInputHistory(20),
        s.listBarcodeMappings(),
        s.listShoppingItems(),
        s.listHistory(50),
        s.listCookingSessions(),
        s.listSaved(),
      ]);
      if (!alive) return;
      setIngredients(content.ingredients);
      setRecipes(content.recipes);
      setCookingTemplates(content.templates);
      setIngredientKnowledge(content.ingredientKnowledge);
      setTips(content.tips);
      setSearchConcepts(content.searchConcepts);
      setSearchModels(content.searchModels);
      setBarcodeProducts(content.barcodeProducts);
      setContentPacks(content.manifests);
      const resolvedSettings = resolveStoredSettings(st);
      setLangState(resolvedSettings.lang);
      setSettings(resolvedSettings);
      setTaste(tp ?? emptyTaste());
      setPantry(pt);
      setPantryInputHistory(intakeHistory);
      setBarcodeMappings(storedBarcodeMappings);
      setShoppingList(sortShoppingItems(storedShoppingList));
      setHistory(hs);
      setCookingSessions(storedCookingSessions);
      setSaved(new Set(sv));
      setReady(true);
    })().catch(() => setReady(true));
    return () => { alive = false; };
  }, []);

  const reloadUserData = useCallback(async () => {
    const storage = await getStorage();
    const [storedSettings, storedTaste, storedPantry, storedIntakeHistory, storedBarcodeMappings, storedShoppingList, storedHistory, storedCookingSessions, storedSaved] = await Promise.all([
      storage.getSettings(),
      storage.getTaste(),
      storage.listPantry(),
      storage.listPantryInputHistory(20),
      storage.listBarcodeMappings(),
      storage.listShoppingItems(),
      storage.listHistory(50),
      storage.listCookingSessions(),
      storage.listSaved(),
    ]);
    const resolvedSettings = resolveStoredSettings(storedSettings);
    setLangState(resolvedSettings.lang);
    setSettings(resolvedSettings);
    setTaste(storedTaste ?? emptyTaste());
    setPantry(storedPantry);
    setPantryInputHistory(storedIntakeHistory);
    setBarcodeMappings(storedBarcodeMappings);
    setShoppingList(sortShoppingItems(storedShoppingList));
    setHistory(storedHistory);
    setCookingSessions(storedCookingSessions);
    setSaved(new Set(storedSaved));
  }, []);

  const setLang = useCallback(async (l: Lang) => {
    setLangState(l);
    const next = normalizeSettings({ ...settings, lang: l, languageMode: 'manual' }, l);
    setSettings(next);
    const s = await getStorage();
    await s.saveSettings(next);
  }, [settings]);

  const updateSettings = useCallback(async (patch: Partial<Settings>) => {
    const languageMode = patch.languageMode ?? (patch.lang ? 'manual' : settings.languageMode);
    const merged = normalizeSettings({ ...settings, ...patch, languageMode }, patch.lang ?? lang);
    const resolvedLang = languageMode === 'auto'
      ? resolveInitialLang({ deviceLocale: getDeviceLocale(), autoDetectLocale: true })
      : merged.lang;
    const next = { ...merged, lang: resolvedLang };
    setSettings(next);
    setLangState(resolvedLang);
    const s = await getStorage();
    await s.saveSettings(next);
  }, [settings, lang]);

  const addBatch = useCallback(async (b: PantryBatch) => {
    setPantry((prev) => {
      const i = prev.findIndex((x) => x.id === b.id);
      if (i >= 0) { const copy = prev.slice(); copy[i] = b; return copy; }
      return [...prev, b];
    });
    const s = await getStorage();
    await s.upsertPantryBatch(b);
  }, []);

  const removeBatch = useCallback(async (id: string) => {
    setPantry((prev) => prev.filter((b) => b.id !== id));
    const s = await getStorage();
    await s.removePantryBatch(id);
  }, []);

  const recordPantryInput = useCallback(async (entry: PantryInputHistoryEntry) => {
    setPantryInputHistory((prev) => [entry, ...prev.filter((item) => item.id !== entry.id)].slice(0, 20));
    const storage = await getStorage();
    await storage.addPantryInputHistory(entry);
  }, []);

  const clearPantryInputHistory = useCallback(async () => {
    setPantryInputHistory([]);
    const storage = await getStorage();
    await storage.clearPantryInputHistory();
  }, []);

  const upsertBarcodeMapping = useCallback(async (mapping: UserBarcodeMapping) => {
    setBarcodeMappings((prev) => {
      const index = prev.findIndex((item) => item.barcode === mapping.barcode);
      if (index < 0) return [mapping, ...prev];
      const copy = prev.slice();
      copy[index] = mapping;
      return copy;
    });
    const storage = await getStorage();
    await storage.upsertBarcodeMapping(mapping);
  }, []);

  const removeBarcodeMapping = useCallback(async (barcode: string) => {
    setBarcodeMappings((prev) => prev.filter((item) => item.barcode !== barcode));
    const storage = await getStorage();
    await storage.removeBarcodeMapping(barcode);
  }, []);

  const addShoppingItems = useCallback(async (items: ShoppingListItem[]) => {
    if (!items.length) return;
    const nowIso = new Date().toISOString();
    const storage = await getStorage();
    const existing = await storage.listShoppingItems();
    const merged = mergeShoppingItems(existing, items, nowIso);
    setShoppingList(merged);
    // Persist the merged state so rows combined by canonical ingredient ID do
    // not leave stale duplicate records behind.
    const mergedIds = new Set(merged.map((item) => item.id));
    for (const old of existing) {
      if (!mergedIds.has(old.id)) await storage.removeShoppingItem(old.id);
    }
    for (const item of merged) await storage.upsertShoppingItem(item);
  }, []);

  const updateShoppingItem = useCallback(async (item: ShoppingListItem) => {
    const updated = { ...item, updatedAt: new Date().toISOString() };
    setShoppingList((prev) => sortShoppingItems(prev.map((row) => row.id === item.id ? updated : row)));
    const storage = await getStorage();
    await storage.upsertShoppingItem(updated);
  }, []);

  const removeShoppingItem = useCallback(async (id: string) => {
    setShoppingList((prev) => prev.filter((item) => item.id !== id));
    const storage = await getStorage();
    await storage.removeShoppingItem(id);
  }, []);

  const clearCheckedShoppingItems = useCallback(async () => {
    setShoppingList((prev) => prev.filter((item) => !item.checked));
    const storage = await getStorage();
    await storage.clearCheckedShoppingItems();
  }, []);

  const rateRecipe = useCallback(async (recipe: Recipe, rating?: RecipeRating) => {
    const next = replaceRating(taste, recipe, rating);
    setTaste(next);
    const s = await getStorage();
    await s.saveTaste(next);
  }, [taste]);

  const resetTaste = useCallback(async () => {
    const next = emptyTaste();
    setTaste(next);
    const s = await getStorage();
    await s.saveTaste(next);
  }, []);

  const recordCooked = useCallback(async (entry: HistoryEntry) => {
    setHistory((prev) => [entry, ...prev.filter((item) => item.id !== entry.id)]
      .sort((a, b) => b.cookedAt.localeCompare(a.cookedAt))
      .slice(0, 100));
    const s = await getStorage();
    await s.addHistory(entry);
  }, []);

  const upsertCookingSession = useCallback(async (session: CookingSession) => {
    setCookingSessions((prev) => [session, ...prev.filter((item) => item.id !== session.id)]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    const storage = await getStorage();
    await storage.upsertCookingSession(session);
  }, []);

  const removeCookingSession = useCallback(async (id: string) => {
    setCookingSessions((prev) => prev.filter((session) => session.id !== id));
    const storage = await getStorage();
    await storage.removeCookingSession(id);
  }, []);

  const toggleSavedFn = useCallback(async (id: string) => {
    const s = await getStorage();
    const nowSaved = await s.toggleSaved(id);
    setSaved((prev) => {
      const next = new Set(prev);
      if (nowSaved) next.add(id); else next.delete(id);
      return next;
    });
  }, []);

  const requestExpiryReminderPermission = useCallback(async () => {
    try {
      const permission = await notificationService.requestPermission();
      setReminderPermission(permission);
      return permission;
    } catch {
      setReminderPermission('unsupported');
      return 'unsupported';
    }
  }, []);

  const sendTestExpiryReminder = useCallback(async () => {
    try {
      const permission = await notificationService.sendTestNotification(lang);
      setReminderPermission(permission);
      return permission;
    } catch {
      setReminderPermission('unsupported');
      return 'unsupported';
    }
  }, [lang]);

  const syncExpiryReminders = useCallback(async () => {
    try {
      if (!settings.expiryReminders.enabled) {
        await notificationService.cancelExpiryNotifications();
        const permission = await notificationService.getPermissionStatus();
        setReminderPermission(permission);
        setScheduledReminderCount(0);
        return;
      }
      const permission = await notificationService.getPermissionStatus();
      setReminderPermission(permission);
      if (permission !== 'granted') {
        setScheduledReminderCount(0);
        return;
      }
      const ingredientMap = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
      const plans = planExpiryNotifications(
        pantry,
        (ingredientId) => ingredientMap.get(ingredientId),
        settings.expiryReminders,
        lang,
      );
      const result = await notificationService.replaceExpiryNotifications(plans);
      setReminderPermission(result.permission);
      setScheduledReminderCount(result.scheduledCount);
    } catch {
      setScheduledReminderCount(0);
    }
  }, [ingredients, pantry, settings.expiryReminders, lang]);

  useEffect(() => {
    if (!ready) return;
    void syncExpiryReminders();
  }, [ready, syncExpiryReminders]);

  const reloadContent = useCallback(async () => {
    const storage = await getStorage();
    const content = await getContentRepository(storage).loadEnabledContent();
    setIngredients(content.ingredients);
    setRecipes(content.recipes);
    setCookingTemplates(content.templates);
    setIngredientKnowledge(content.ingredientKnowledge);
    setTips(content.tips);
    setSearchConcepts(content.searchConcepts);
    setSearchModels(content.searchModels);
    setBarcodeProducts(content.barcodeProducts);
    setContentPacks(content.manifests);
  }, []);

  const eraseAll = useCallback(async () => {
    const s = await getStorage();
    await s.eraseAll();
    setPantry([]);
    setPantryInputHistory([]);
    setBarcodeMappings([]);
    setShoppingList([]);
    setTaste(emptyTaste());
    setHistory([]);
    setCookingSessions([]);
    setSaved(new Set());
    const resetSettings = resolveStoredSettings(DEFAULT_SETTINGS);
    setSettings(resetSettings);
    setLangState(resetSettings.lang);
    // Re-bootstrap the required bundled base pack after removing user data and
    // optional packs, so the app stays usable without requiring a restart.
    await reloadContent();
  }, [reloadContent]);

  const ingredientById = useMemo(() => {
    const m = new Map<string, Ingredient>();
    for (const i of ingredients) m.set(i.id, i);
    return m;
  }, [ingredients]);

  const ingredientKnowledgeById = useMemo(() => {
    const m = new Map<string, IngredientKnowledge>();
    for (const item of ingredientKnowledge) m.set(item.ingredientId, item);
    return m;
  }, [ingredientKnowledge]);

  const value: Ctx = {
    ready, lang, setLang, settings, updateSettings,
    reminderPermission, scheduledReminderCount, requestExpiryReminderPermission, sendTestExpiryReminder, syncExpiryReminders,
    ingredients, ingredientById,
    recipes, cookingTemplates, ingredientKnowledge, ingredientKnowledgeById, tips, searchConcepts, searchModels, barcodeProducts, contentPacks, reloadContent, reloadUserData,
    pantry, pantryInputHistory, barcodeMappings, shoppingList, addBatch, removeBatch, recordPantryInput, clearPantryInputHistory, upsertBarcodeMapping, removeBarcodeMapping, addShoppingItems, updateShoppingItem, removeShoppingItem, clearCheckedShoppingItems,
    taste, rateRecipe, resetTaste,
    history, recordCooked, cookingSessions, upsertCookingSession, removeCookingSession,
    saved, toggleSaved: toggleSavedFn,
    eraseAll,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): Ctx {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
