import type { PantryBatch, Recipe } from '@/domain/types';

export interface DeductionItem {
  ingredientId: string;
  batchId?: string;
  /** Proposed amount to subtract, in the batch's unit. */
  take?: number;
  unit?: string;
  /** 'auto' = amount & unit align; 'ask' = user should decide; 'remove' = whole batch likely used up. */
  mode: 'auto' | 'ask' | 'remove';
}

function sortByUseFirst(batches: PantryBatch[]): PantryBatch[] {
  const key = (b: PantryBatch) => b.useByDate ?? b.bestBeforeDate ?? b.purchaseDate ?? '9999-12-31';
  return [...batches].sort((a, b) => key(a).localeCompare(key(b)));
}

/**
 * Never silently assume exact consumption (spec §9). This proposes
 * deductions; the UI asks "Soll der verwendete Vorrat angepasst werden?"
 * and the user confirms, edits, or skips.
 * Batches are consumed oldest-expiry-first (FIFO by use-first date).
 */
export function proposeDeductions(recipe: Recipe, servings: number, pantry: PantryBatch[]): DeductionItem[] {
  const out: DeductionItem[] = [];
  const byIngredient = new Map<string, PantryBatch[]>();
  for (const b of pantry) {
    const arr = byIngredient.get(b.ingredientId) ?? [];
    arr.push(b);
    byIngredient.set(b.ingredientId, arr);
  }

  for (const ri of recipe.ingredients) {
    const batches = sortByUseFirst(byIngredient.get(ri.ingredientId) ?? []);
    if (batches.length === 0) continue;

    if (ri.amountPerServing == null) {
      // Spices, oil, etc.: don't invent numbers.
      out.push({ ingredientId: ri.ingredientId, batchId: batches[0].id, mode: 'ask' });
      continue;
    }

    let need = ri.amountPerServing * servings;
    for (const b of batches) {
      if (need <= 0) break;
      if (b.quantity == null || b.unit == null || ri.unit == null || b.unit.toLowerCase() !== ri.unit.toLowerCase()) {
        out.push({ ingredientId: ri.ingredientId, batchId: b.id, mode: 'ask' });
        need = 0;
        break;
      }
      const take = Math.min(b.quantity, need);
      need -= take;
      if (take >= b.quantity) out.push({ ingredientId: ri.ingredientId, batchId: b.id, take, unit: b.unit, mode: 'remove' });
      else out.push({ ingredientId: ri.ingredientId, batchId: b.id, take, unit: b.unit, mode: 'auto' });
    }
  }
  return out;
}
