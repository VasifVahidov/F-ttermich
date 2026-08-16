/**
 * Compatibility adapter for scripts that still import the old module path.
 * The source of truth is now the bundled JSON content pack.
 */
import rawContents from '@/content/packs/bundled/alltag-grundlagen/contents.json';
import type { Ingredient } from '@/domain/types';

export const INGREDIENTS = rawContents.ingredients as unknown as Ingredient[];

/** Terms that map to more than one ingredient and need a follow-up question. */
export const AMBIGUOUS_TERMS: Record<string, string[]> = {
  paprika: ['bell-pepper-red', 'paprika-sweet'],
};

const byId = new Map(INGREDIENTS.map((ingredient) => [ingredient.id, ingredient]));
export const getIngredient = (id: string): Ingredient | undefined => byId.get(id);
