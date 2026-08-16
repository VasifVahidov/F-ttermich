import { describe, expect, it } from 'vitest';
import { INGREDIENTS } from '@/data/ingredients';
import { ALLTAG_RECIPES } from '@/data/packs/alltag';
import {
  createManualShoppingItem,
  mergeShoppingItems,
  shoppingItemsForMissingRecipeIngredients,
  shoppingListSummary,
  toggleShoppingItem,
} from '@/domain/shopping/shoppingList';
import { MemoryAdapter } from '@/storage/memory';

const now = '2026-08-03T18:00:00.000Z';

describe('shopping list', () => {
  it('adds only missing required recipe ingredients', () => {
    const recipe = ALLTAG_RECIPES.find((item) => item.ingredients.length >= 2)!;
    const alreadyOwned = recipe.ingredients.find((item) => item.required)!;
    const items = shoppingItemsForMissingRecipeIngredients({
      recipe,
      pantry: [{
        id: 'pantry-one', ingredientId: alreadyOwned.ingredientId, source: 'manual',
        createdAt: now, updatedAt: now,
      }],
      ingredients: INGREDIENTS,
      lang: 'de',
      nowIso: now,
      idFactory: (() => { let i = 0; return () => `missing-${++i}`; })(),
    });

    expect(items.some((item) => item.ingredientId === alreadyOwned.ingredientId)).toBe(false);
    expect(items.every((item) => item.source === 'recipe')).toBe(true);
  });

  it('merges duplicate open rows and sums compatible quantities', () => {
    const a = createManualShoppingItem({ id: 'a', label: 'Karotte', ingredientId: 'carrot', quantity: 2, unit: 'Stück', nowIso: now });
    const b = createManualShoppingItem({ id: 'b', label: 'Möhre', ingredientId: 'carrot', quantity: 3, unit: 'stück', nowIso: now });
    const merged = mergeShoppingItems([a], [b], '2026-08-03T18:01:00.000Z');

    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ ingredientId: 'carrot', quantity: 5 });
  });

  it('keeps a new open row when the previous one was already checked', () => {
    const done = toggleShoppingItem(createManualShoppingItem({ id: 'done', label: 'Milch', ingredientId: 'milk', nowIso: now }), true, now);
    const again = createManualShoppingItem({ id: 'again', label: 'Milch', ingredientId: 'milk', nowIso: now });
    const merged = mergeShoppingItems([done], [again], now);

    expect(shoppingListSummary(merged)).toEqual({ total: 2, open: 1, checked: 1 });
  });

  it('persists, clears completed rows and includes them in snapshots', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    const open = createManualShoppingItem({ id: 'open', label: 'Reis', ingredientId: 'rice', nowIso: now });
    const done = toggleShoppingItem(createManualShoppingItem({ id: 'done', label: 'Seife', nowIso: now }), true, now);
    await storage.upsertShoppingItem(open);
    await storage.upsertShoppingItem(done);

    expect(await storage.listShoppingItems()).toHaveLength(2);
    const snapshot = await storage.exportSnapshot();
    expect(snapshot.shoppingList).toHaveLength(2);
    await storage.clearCheckedShoppingItems();
    expect(await storage.listShoppingItems()).toEqual([open]);
  });
});
