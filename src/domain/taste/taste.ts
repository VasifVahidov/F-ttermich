import type { Recipe, RecipeRating, TasteProfile } from '@/domain/types';

export const emptyTaste = (): TasteProfile => ({ ingredientAffinity: {}, recipeRatings: {} });

/**
 * Quiet local taste learning (spec §1). A rating nudges the affinity of
 * the recipe's ingredients a little. Bounded to [-3, 3]. Fully
 * inspectable, resettable and exportable — no black box.
 */
export function applyRating(profile: TasteProfile, recipe: Recipe, rating: RecipeRating): TasteProfile {
  const delta = rating === 'good' ? 0.5 : -0.5;
  const affinity = { ...profile.ingredientAffinity };
  for (const ri of recipe.ingredients) {
    if (!ri.required) continue;
    const next = (affinity[ri.ingredientId] ?? 0) + delta;
    affinity[ri.ingredientId] = Math.max(-3, Math.min(3, Math.round(next * 10) / 10));
  }
  return {
    ...profile,
    ingredientAffinity: affinity,
    recipeRatings: { ...profile.recipeRatings, [recipe.id]: rating },
  };
}


/**
 * Replaces the latest rating for a recipe without double-counting affinity.
 * This is used when a user changes feedback on the finished screen.
 */
export function replaceRating(
  profile: TasteProfile,
  recipe: Recipe,
  rating?: RecipeRating,
): TasteProfile {
  const previous = profile.recipeRatings[recipe.id];
  if (previous === rating) return profile;

  const netDelta = ratingDelta(rating) - ratingDelta(previous);
  const affinity = { ...profile.ingredientAffinity };
  if (netDelta !== 0) {
    for (const ingredient of recipe.ingredients) {
      if (!ingredient.required) continue;
      const next = Math.max(-3, Math.min(3, Math.round(((affinity[ingredient.ingredientId] ?? 0) + netDelta) * 10) / 10));
      if (Math.abs(next) < 0.001) delete affinity[ingredient.ingredientId];
      else affinity[ingredient.ingredientId] = next;
    }
  }

  const recipeRatings = { ...profile.recipeRatings };
  if (rating) recipeRatings[recipe.id] = rating;
  else delete recipeRatings[recipe.id];

  return { ...profile, ingredientAffinity: affinity, recipeRatings };
}

function ratingDelta(rating?: RecipeRating): number {
  if (rating === 'good') return 0.5;
  if (rating === 'notMine') return -0.5;
  return 0;
}
