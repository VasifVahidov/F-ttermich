import type { IngredientKnowledge, Recipe } from '@/domain/types';

export interface RecipeNutritionEstimate {
  energyKcal?: number;
  proteinG?: number;
  fatG?: number;
  carbohydratesG?: number;
  fiberG?: number;
  coverage: number;
}

/**
 * Calculates nutrition only from pack-provided per-100g data and recipe amounts.
 * Unknown piece weights or missing amounts are skipped instead of invented.
 */
export function calculateRecipeNutrition(
  recipe: Recipe,
  knowledgeById: Map<string, IngredientKnowledge>,
  servings = recipe.baseServings,
): RecipeNutritionEstimate {
  const totals = { energyKcal: 0, proteinG: 0, fatG: 0, carbohydratesG: 0, fiberG: 0 };
  let eligible = 0;
  let covered = 0;

  for (const item of recipe.ingredients) {
    if (item.amountPerServing == null || !item.unit) continue;
    const gramsPerServing = amountToGrams(item.amountPerServing, item.unit);
    if (gramsPerServing == null) continue;
    eligible += 1;
    const nutrition = knowledgeById.get(item.ingredientId)?.nutritionPer100g;
    if (!nutrition) continue;
    covered += 1;
    const factor = (gramsPerServing * servings) / 100;
    totals.energyKcal += (nutrition.energyKcal ?? 0) * factor;
    totals.proteinG += (nutrition.proteinG ?? 0) * factor;
    totals.fatG += (nutrition.fatG ?? 0) * factor;
    totals.carbohydratesG += (nutrition.carbohydratesG ?? 0) * factor;
    totals.fiberG += (nutrition.fiberG ?? 0) * factor;
  }

  const divisor = Math.max(1, servings);
  return {
    energyKcal: covered ? round(totals.energyKcal / divisor, 0) : undefined,
    proteinG: covered ? round(totals.proteinG / divisor, 1) : undefined,
    fatG: covered ? round(totals.fatG / divisor, 1) : undefined,
    carbohydratesG: covered ? round(totals.carbohydratesG / divisor, 1) : undefined,
    fiberG: covered ? round(totals.fiberG / divisor, 1) : undefined,
    coverage: eligible ? covered / eligible : 0,
  };
}

function amountToGrams(amount: number, unit: string): number | null {
  const normalized = unit.trim().toLowerCase();
  if (['g', 'gramm', 'gram', 'grams'].includes(normalized)) return amount;
  if (['kg', 'kilogramm', 'kilogram'].includes(normalized)) return amount * 1000;
  // For ordinary kitchen liquids, 1 ml ≈ 1 g is an explicit approximation.
  if (['ml', 'milliliter', 'millilitre'].includes(normalized)) return amount;
  if (['l', 'liter', 'litre'].includes(normalized)) return amount * 1000;
  return null;
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
