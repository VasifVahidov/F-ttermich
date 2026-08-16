import type { Ingredient, Lang, PantryBatch, Recipe, ShoppingListItem } from '@/domain/types';

export interface MissingRecipeItemOptions {
  recipe: Recipe;
  pantry: PantryBatch[];
  ingredients: Ingredient[];
  lang: Lang;
  servings?: number;
  nowIso?: string;
  idFactory?: () => string;
}

/**
 * Builds reviewable shopping-list rows only for required recipe ingredients
 * that are not currently covered by the pantry or by an allowed substitute.
 */
export function shoppingItemsForMissingRecipeIngredients({
  recipe,
  pantry,
  ingredients,
  lang,
  servings = recipe.baseServings,
  nowIso = new Date().toISOString(),
  idFactory = defaultIdFactory,
}: MissingRecipeItemOptions): ShoppingListItem[] {
  const available = new Set(pantry.map((batch) => batch.ingredientId));
  const ingredientById = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
  return recipe.ingredients
    .filter((line) => line.required)
    .filter((line) => {
      if (available.has(line.ingredientId)) return false;
      return !(line.substitutes ?? []).some((id) => available.has(id));
    })
    .map((line) => {
      const ingredient = ingredientById.get(line.ingredientId);
      const label = ingredient?.names[lang]?.one ?? ingredient?.names.de.one ?? line.ingredientId;
      const quantity = line.amountPerServing != null
        ? roundShoppingQuantity(line.amountPerServing * servings)
        : undefined;
      return {
        id: idFactory(),
        ingredientId: line.ingredientId,
        label,
        quantity,
        unit: line.unit,
        checked: false,
        source: 'recipe',
        sourceRecipeIds: [recipe.id],
        createdAt: nowIso,
        updatedAt: nowIso,
      } satisfies ShoppingListItem;
    });
}

export function createManualShoppingItem(input: {
  label: string;
  ingredientId?: string;
  quantity?: number;
  unit?: string;
  nowIso?: string;
  id?: string;
}): ShoppingListItem {
  const nowIso = input.nowIso ?? new Date().toISOString();
  const label = input.label.replace(/\s+/g, ' ').trim();
  if (!label) throw new Error('Shopping-list label must not be empty.');
  return {
    id: input.id ?? defaultIdFactory(),
    ingredientId: input.ingredientId,
    label,
    quantity: normalizeQuantity(input.quantity),
    unit: normalizeUnit(input.unit),
    checked: false,
    source: 'manual',
    sourceRecipeIds: [],
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

/**
 * Merges additions into the current list without creating duplicate unchecked
 * rows. Quantities are added only when both rows use the same normalized unit.
 */
export function mergeShoppingItems(
  current: ShoppingListItem[],
  additions: ShoppingListItem[],
  nowIso = new Date().toISOString(),
): ShoppingListItem[] {
  const next = current.map(cloneItem);

  for (const additionRaw of additions) {
    const addition = cloneItem(additionRaw);
    const existingIndex = next.findIndex((item) =>
      !item.checked
      && sameShoppingIdentity(item, addition)
      && normalizeUnit(item.unit) === normalizeUnit(addition.unit),
    );

    if (existingIndex < 0) {
      next.push({ ...addition, updatedAt: nowIso });
      continue;
    }

    const existing = next[existingIndex];
    const quantity = mergeQuantity(existing.quantity, addition.quantity);
    const sourceRecipeIds = [...new Set([
      ...(existing.sourceRecipeIds ?? []),
      ...(addition.sourceRecipeIds ?? []),
    ])];

    next[existingIndex] = {
      ...existing,
      label: existing.label || addition.label,
      ingredientId: existing.ingredientId ?? addition.ingredientId,
      quantity,
      unit: existing.unit ?? addition.unit,
      source: existing.source === addition.source ? existing.source : 'mixed',
      sourceRecipeIds,
      updatedAt: nowIso,
    };
  }

  return sortShoppingItems(next);
}

export function toggleShoppingItem(item: ShoppingListItem, checked: boolean, nowIso = new Date().toISOString()): ShoppingListItem {
  return { ...item, checked, updatedAt: nowIso };
}

export function sortShoppingItems(items: ShoppingListItem[]): ShoppingListItem[] {
  return items.slice().sort((a, b) => {
    if (a.checked !== b.checked) return a.checked ? 1 : -1;
    if (a.checked) return b.updatedAt.localeCompare(a.updatedAt);
    return a.createdAt.localeCompare(b.createdAt);
  });
}

export function shoppingListSummary(items: ShoppingListItem[]) {
  const open = items.filter((item) => !item.checked).length;
  const checked = items.length - open;
  return { total: items.length, open, checked };
}

export function formatShoppingAmount(item: ShoppingListItem): string {
  if (item.quantity == null) return item.unit ?? '';
  const quantity = Number.isInteger(item.quantity)
    ? String(item.quantity)
    : item.quantity.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  return [quantity, item.unit].filter(Boolean).join(' ');
}

function sameShoppingIdentity(a: ShoppingListItem, b: ShoppingListItem): boolean {
  if (a.ingredientId && b.ingredientId) return a.ingredientId === b.ingredientId;
  return normalizeLabel(a.label) === normalizeLabel(b.label);
}

function normalizeLabel(value: string): string {
  return value.toLocaleLowerCase('de-DE').replace(/\s+/g, ' ').trim();
}

function normalizeUnit(value?: string): string | undefined {
  const unit = value?.toLocaleLowerCase('de-DE').replace(/\.$/, '').trim();
  return unit || undefined;
}

function normalizeQuantity(value?: number): number | undefined {
  if (value == null || !Number.isFinite(value) || value <= 0) return undefined;
  return roundShoppingQuantity(value);
}

function mergeQuantity(a?: number, b?: number): number | undefined {
  if (a == null) return b;
  if (b == null) return a;
  return roundShoppingQuantity(a + b);
}

function roundShoppingQuantity(value: number): number {
  return Math.round(value * 100) / 100;
}

function cloneItem(item: ShoppingListItem): ShoppingListItem {
  return { ...item, sourceRecipeIds: [...(item.sourceRecipeIds ?? [])] };
}

function defaultIdFactory(): string {
  return `shopping-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
