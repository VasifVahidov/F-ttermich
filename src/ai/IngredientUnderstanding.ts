import type { Ingredient, Lang, PantryIntakeDraft, PantryIntakeItem } from '@/domain/types';
import { parsePantryIntake } from '@/domain/pantry/intake';

export type IngredientAIStatus = 'unavailable' | 'ready' | 'running' | 'error';

export type IngredientUnderstandingResult = {
  draft: PantryIntakeDraft;
  usedAI: boolean;
  modelLabel?: string;
};

export async function understandPantryInput(
  input: string,
  ingredients: Ingredient[],
  lang: Lang,
): Promise<IngredientUnderstandingResult> {
  // Web/Expo Go-compatible fallback. Metro resolves the .native implementation
  // in development/store builds where llama.rn is linked.
  return { draft: parsePantryIntake(input, ingredients), usedAI: false };
}


export { customIngredientFromAI, withCustomIngredient } from './ingredientAIShared';
