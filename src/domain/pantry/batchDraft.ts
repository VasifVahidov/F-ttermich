import type {
  BatchSource,
  Ingredient,
  PantryBatch,
  PantryIntakeItem,
  StorageLocation,
} from '@/domain/types';

export interface PantryBatchDraft {
  key: string;
  ingredientId: string;
  customIngredient?: Ingredient;
  raw: string;
  quantityText: string;
  unit: string;
  location: StorageLocation;
  purchaseDate: string;
  bestBeforeDate: string;
  useByDate: string;
  notes: string;
  confidence: 'exact' | 'fuzzy';
}

export function createPantryBatchDraft(
  item: PantryIntakeItem,
  ingredient: Ingredient,
  index = 0,
  todayIso = new Date().toISOString().slice(0, 10),
): PantryBatchDraft {
  return {
    key: `${item.ingredientId}-${index}-${Math.random().toString(36).slice(2, 8)}`,
    ingredientId: item.ingredientId,
    customIngredient: item.customIngredient,
    raw: item.raw,
    quantityText: item.quantity == null ? '' : formatQuantity(item.quantity),
    unit: item.unit ?? defaultUnitForIngredient(ingredient),
    location: ingredient.defaultLocation ?? 'pantry',
    purchaseDate: todayIso,
    bestBeforeDate: '',
    useByDate: '',
    notes: '',
    confidence: item.confidence,
  };
}

export function pantryBatchFromDraft(
  draft: PantryBatchDraft,
  source: BatchSource,
  nowIso = new Date().toISOString(),
  idSuffix = Math.random().toString(36).slice(2, 10),
): PantryBatch {
  const quantity = parseQuantityText(draft.quantityText);
  return {
    id: `${draft.ingredientId}-${Date.now()}-${idSuffix}`,
    ingredientId: draft.ingredientId,
    customIngredient: draft.customIngredient,
    quantity,
    unit: draft.unit.trim() || undefined,
    purchaseDate: validIsoDateOrUndefined(draft.purchaseDate),
    bestBeforeDate: validIsoDateOrUndefined(draft.bestBeforeDate),
    useByDate: validIsoDateOrUndefined(draft.useByDate),
    location: draft.location,
    notes: draft.notes.trim() || undefined,
    source,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function parseQuantityText(value: string): number | undefined {
  const normalized = value.trim().replace(',', '.');
  if (!normalized) return undefined;
  const number = Number(normalized);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

export function defaultUnitForIngredient(ingredient: Ingredient): string {
  if (['milk', 'oil', 'olive-oil', 'soy-sauce', 'vinegar'].includes(ingredient.id)) return 'ml';
  if (['egg'].includes(ingredient.id)) return 'Stück';
  if (ingredient.category === 'grain' || ingredient.category === 'spice' || ingredient.category === 'baking') return 'g';
  if (ingredient.category === 'oil' || ingredient.category === 'sauce') return 'ml';
  return 'Stück';
}

function formatQuantity(value: number): string {
  return Number.isInteger(value) ? String(value) : String(value).replace('.', ',');
}

function validIsoDateOrUndefined(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : undefined;
}
