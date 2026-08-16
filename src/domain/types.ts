/** Core domain types. Versioned; see docs/ARCHITECTURE.md. */

export type Lang = 'en' | 'de';

export type IngredientCategory =
  | 'vegetable' | 'fruit' | 'herb' | 'protein' | 'dairy'
  | 'grain' | 'canned' | 'oil' | 'sauce' | 'spice' | 'baking' | 'other';

export type StorageLocation = 'fridge' | 'freezer' | 'pantry' | 'counter' | 'cellar';

export type Allergen =
  | 'gluten' | 'egg' | 'milk' | 'nuts' | 'peanut' | 'soy'
  | 'fish' | 'shellfish' | 'celery' | 'mustard' | 'sesame';

export type DietTag = 'vegan' | 'vegetarian' | 'glutenFree' | 'lactoseFree';

export interface LocalizedNames {
  /** Singular display name. */
  one: string;
  /** Plural display name. */
  other: string;
  /** Extra aliases: regional words, colloquialisms, common misspellings. Lowercase. */
  aliases?: string[];
}

/** Days of remaining freshness (inclusive range) per storage location. */
export type ShelfLife = Partial<Record<StorageLocation, [min: number, max: number]>>;

export interface Ingredient {
  id: string; // canonical, e.g. 'carrot'
  category: IngredientCategory;
  names: Record<Lang, LocalizedNames>;
  allergens?: Allergen[];
  /** true for animal products (used for conservative safety copy). */
  highRisk?: boolean;
  shelfLife?: ShelfLife;
  defaultLocation?: StorageLocation;
  illustrationId?: string;
  growable?: boolean;
  preservable?: string[]; // preservation method ids
  packId: string;
  version: number;
}

export type BatchSource = 'typed' | 'manual' | 'scanned' | 'photographed' | 'estimated' | 'harvested';

export interface PantryBatch {
  id: string;
  ingredientId: string;
  /** Snapshot for ingredients learned locally by the on-device model and not present in content packs. */
  customIngredient?: Ingredient;
  quantity?: number;
  unit?: string;
  purchaseDate?: string; // ISO date
  bestBeforeDate?: string; // Mindesthaltbarkeitsdatum
  useByDate?: string; // Verbrauchsdatum
  openedDate?: string;
  location?: StorageLocation;
  notes?: string;
  source: BatchSource;
  createdAt: string;
  updatedAt: string;
}

export type ExpiryStatus =
  | 'pastUseBy'   // Verbrauchsdatum exceeded — conservative: do not use
  | 'today'
  | 'soon'        // within a few days
  | 'checkFirst'  // MHD exceeded — sensory check
  | 'ok'
  | 'estimate'    // no date; range from shelf-life profile
  | 'unknown';

export interface ExpiryInfo {
  status: ExpiryStatus;
  /** 0..1, higher = use sooner. */
  urgency: number;
  daysLeft?: number;
  estimateRange?: [number, number];
}

export type Heat = 'off' | 'low' | 'medium' | 'mediumHigh' | 'high';
export type StoveScale = '1-6' | '1-9' | '1-10' | 'gas' | 'induction' | 'unknown';

export type Tool =
  | 'pan' | 'pot' | 'oven' | 'bakingTray' | 'knife' | 'board'
  | 'bowl' | 'grater' | 'blender' | 'kettle' | 'whisk';

export interface RecipeIngredient {
  ingredientId: string;
  /** Amount per base serving. Optional — recipes work without exact amounts. */
  amountPerServing?: number;
  unit?: string;
  required: boolean;
  /** Ingredient ids that can stand in for this one. */
  substitutes?: string[];
  noteKey?: string; // i18n key for a short note
}

export interface RecipeStep {
  id: string;
  order: number;
  title: Record<Lang, string>;
  text: Record<Lang, string>;
  heat?: Heat;
  durationSec?: number;
  cue?: Record<Lang, string>;      // what to look/smell for
  warning?: Record<Lang, string>;  // safety
}

export interface Recipe {
  id: string;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  /** e.g. 'Türkisch' — only when meaningful. */
  cuisine?: Record<Lang, string>;
  /** true => label as "Inspiriert von …" (spec §5). */
  inspiredBy?: boolean;
  ingredients: RecipeIngredient[];
  baseServings: number;
  tools: Tool[];
  prepMin: number;
  cookMin: number;
  difficulty: 'easy' | 'medium';
  dietTags: DietTag[];
  allergens: Allergen[];
  steps: RecipeStep[];
  storage: Record<Lang, string>;
  reheating: Record<Lang, string>;
  safety?: Record<Lang, string>;
  packId: string;
  version: number;
}


export interface CookingTemplateStep {
  id: string;
  order: number;
  title: Record<Lang, string>;
  /** Supports {main}, {ingredients} and {seasoning} placeholders. */
  text: Record<Lang, string>;
  durationSec?: number;
  heat?: Heat;
  cue?: Record<Lang, string>;
  warning?: Record<Lang, string>;
}

/**
 * JSON-driven fallback idea used when no exact recipe fits. Templates are not
 * free-form AI output: they contain reviewed steps and only substitute known
 * local ingredients into safe cooking structures.
 */
export interface CookingTemplate {
  id: string;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  keywords: Record<Lang, string[]>;
  acceptedCategories: IngredientCategory[];
  requiredIngredientIds?: string[];
  minimumIngredients: number;
  maximumIngredients: number;
  tools: Tool[];
  prepMin: number;
  cookMin: number;
  difficulty: 'easy' | 'medium';
  steps: CookingTemplateStep[];
  safety?: Record<Lang, string>;
  packId: string;
  version: number;
}


export interface NutritionPer100g {
  energyKcal?: number;
  proteinG?: number;
  fatG?: number;
  carbohydratesG?: number;
  fiberG?: number;
  waterPercent?: number;
}

export type IngredientStorageTipIcon =
  | 'cool-dark' | 'fridge' | 'airflow' | 'container' | 'freezer' | 'counter';

export interface IngredientStorageTip {
  id: string;
  title: Record<Lang, string>;
  text: Record<Lang, string>;
  icon: IngredientStorageTipIcon;
}

export interface IngredientSeason {
  region: string;
  label: Record<Lang, string>;
  /** Zero-based month indexes, January = 0. */
  activeMonths: number[];
}

export interface IngredientRescueAdvice {
  title: Record<Lang, string>;
  text: Record<Lang, string>;
  actionLabel?: Record<Lang, string>;
  methodId?: string;
}

/**
 * Downloadable ingredient facts. Kept separate from the canonical Ingredient
 * so a knowledge pack can enrich an existing ingredient without replacing its
 * parser aliases or recipe identity.
 */
export interface IngredientKnowledge {
  ingredientId: string;
  latinName?: string;
  tags?: Record<Lang, string[]>;
  nutritionPer100g?: NutritionPer100g;
  storageTips?: IngredientStorageTip[];
  pairingIngredientIds?: string[];
  season?: IngredientSeason;
  rescue?: IngredientRescueAdvice;
  sourceNote?: Record<Lang, string>;
  packId: string;
  version: number;
}

export type TipCategory = 'shelf' | 'cook' | 'store' | 'waste' | 'earth';
export type TipContentKind = 'tip' | 'article';

/** JSON-driven cards and articles used by the Tips screen. */
export interface TipContent {
  id: string;
  kind: TipContentKind;
  category: TipCategory;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  label?: Record<Lang, string>;
  scene: string;
  readingMinutes?: number;
  featured?: boolean;
  body?: Record<Lang, string[]>;
  packId: string;
  version: number;
}

export interface Constraints {
  maxMinutes?: number;
  servings?: number;
  onePan?: boolean;
  onePot?: boolean;
  noOven?: boolean;
  fewDishes?: boolean;
  cheap?: boolean;
  spicy?: boolean;
  vegetarian?: boolean;
  vegan?: boolean;
  highProtein?: boolean;
  stoveScale?: StoveScale;
}

export type SearchConceptKind = 'ingredient' | 'recipe' | 'template' | 'constraint' | 'style';

/**
 * Small, downloadable semantic vocabulary record. It maps natural descriptions
 * to canonical local content without generating text or bypassing safety rules.
 * A future on-device embedding model can emit the same targets.
 */
export interface SearchConcept {
  id: string;
  kind: SearchConceptKind;
  label: Record<Lang, string>;
  phrases: Record<Lang, string[]>;
  ingredientIds?: string[];
  recipeIds?: string[];
  templateIds?: string[];
  constraints?: Partial<Constraints>;
  /** Optional stricter match threshold in the inclusive range 0..1. */
  minimumScore?: number;
  packId: string;
  version: number;
}

/**
 * Tiny quantized classifier used by the Expo-Go-compatible smart-search
 * runtime. The feature hashing algorithm is versioned and implemented locally;
 * weights are flattened class-major int8 values stored in a JSON pack.
 */
export interface MicroSearchModel {
  id: string;
  kind: 'hashed-linear-v1';
  languages: Lang[];
  featureVersion: 1;
  featureBuckets: number;
  labels: string[];
  weights: number[];
  weightScale: number;
  bias: number[];
  confidenceThreshold: number;
  unknownLabel: string;
  trainingExamples?: number;
  packId: string;
  version: number;
}

export interface DetectedIngredient {
  ingredientId: string;
  raw: string;
  quantity?: number;
  unit?: string;
  confidence: 'exact' | 'fuzzy';
}

export interface AmbiguousToken {
  raw: string;
  candidates: string[]; // ingredient ids
}

export interface ParseResult {
  ingredients: DetectedIngredient[];
  ambiguous: AmbiguousToken[];
  unknown: string[];
  constraints: Constraints;
}


export type PantryIntakeSource = 'typed' | 'selected' | 'manual' | 'scanned' | 'photographed';

/** One canonical pantry item resolved from a free-form intake message. */
export interface PantryIntakeItem {
  ingredientId: string;
  /** Present when local AI recognized a real ingredient outside the packaged catalog. */
  customIngredient?: Ingredient;
  raw: string;
  quantity?: number;
  unit?: string;
  confidence: 'exact' | 'fuzzy';
}

/** Reviewable result before anything mutates the pantry. */
export interface PantryIntakeDraft {
  raw: string;
  items: PantryIntakeItem[];
  ambiguous: AmbiguousToken[];
  unknown: string[];
}

/** Local-only audit trail shown on the add-ingredient screen. */
export interface PantryInputHistoryEntry {
  id: string;
  raw: string;
  createdAt: string;
  ingredientIds: string[];
  source: PantryIntakeSource;
}

/** One packaged product supplied by a downloadable offline barcode index. */
export interface BarcodeProduct {
  id: string;
  barcodes: string[];
  name: Record<Lang, string>;
  brand?: string;
  ingredientId: string;
  quantity?: number;
  unit?: string;
  location?: StorageLocation;
  notes?: Record<Lang, string>;
  packId: string;
  version: number;
}

/** User-confirmed local override for a barcode missing or wrong in a pack. */
export interface UserBarcodeMapping {
  barcode: string;
  ingredientId: string;
  productName?: string;
  brand?: string;
  quantity?: number;
  unit?: string;
  location?: StorageLocation;
  createdAt: string;
  updatedAt: string;
}


export type ShoppingListItemSource = 'manual' | 'recipe' | 'mixed';

/** One local, offline shopping-list row. */
export interface ShoppingListItem {
  id: string;
  /** Canonical ID when the row maps to an installed ingredient. */
  ingredientId?: string;
  /** Stable display label retained even if a content pack is later removed. */
  label: string;
  quantity?: number;
  unit?: string;
  checked: boolean;
  source: ShoppingListItemSource;
  sourceRecipeIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export type RecipeRating = 'good' | 'notMine';
export type RecipeFeedbackScore = 1 | 2 | 3 | 4 | 5;

export interface HistoryIngredientUsage {
  ingredientId: string;
  batchId?: string;
  quantity?: number;
  unit?: string;
  mode: 'auto' | 'remove' | 'ask' | 'skipped';
}

/**
 * Persisted in-progress cooking state. Timers are reconciled from lastTickAt
 * after the app returns from the background, so a reload does not lose the
 * current step.
 */
export interface CookingSession {
  id: string;
  recipeId: string;
  startedAt: string;
  updatedAt: string;
  servings: number;
  currentStepIndex: number;
  remainingSec: number | null;
  timerRunning: boolean;
  lastTickAt?: string;
  completedStepIds: string[];
}

export interface TasteProfile {
  /** ingredientId -> affinity (-3..3). */
  ingredientAffinity: Record<string, number>;
  recipeRatings: Record<string, RecipeRating>;
  spiceTolerance?: 'mild' | 'medium' | 'hot';
}

export interface ExpiryReminderSettings {
  /** Local notifications only. No account or server token is required. */
  enabled: boolean;
  /** Local device time, 0..23. */
  hour: number;
  /** Local device time, 0..59. */
  minute: number;
  /** Notify this many days before a printed date. Includes 0 for the date itself. */
  leadDays: number[];
  /** Estimates are softer than printed dates and are off by default. */
  includeEstimated: boolean;
}

export type LanguageMode = 'auto' | 'manual';

export interface Settings {
  lang: Lang;
  languageMode: LanguageMode;
  stoveScale: StoveScale;
  allergens: Allergen[];
  dietTags: DietTag[];
  spice: 'mild' | 'medium' | 'hot';
  expiryReminders: ExpiryReminderSettings;
}

export interface HistoryEntry {
  id: string;
  recipeId: string;
  cookedAt: string;
  servings: number;
  rating?: RecipeRating;
  feedbackScore?: RecipeFeedbackScore;
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
  completedStepIds?: string[];
  pantryAdjusted?: boolean;
  ingredientUsage?: HistoryIngredientUsage[];
  notes?: string;
  recipeTitleSnapshot?: Partial<Record<Lang, string>>;
  packId?: string;
}
