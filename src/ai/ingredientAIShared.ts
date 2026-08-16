import type { Ingredient, PantryIntakeItem } from '@/domain/types';

export function customIngredientFromAI(value: {
  canonicalName: string;
  germanName?: string;
  englishName?: string;
  category?: Ingredient['category'];
  defaultLocation?: Ingredient['defaultLocation'];
  location?: Ingredient['defaultLocation'];
  highRisk?: boolean;
}): Ingredient {
  const canonical = value.canonicalName.trim() || value.englishName?.trim() || value.germanName?.trim() || 'ingredient';
  const slug = canonical.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64) || 'ingredient';
  const en = value.englishName?.trim() || canonical;
  const de = value.germanName?.trim() || canonical;
  return {
    id: `custom:${slug}`,
    category: value.category ?? 'other',
    names: {
      en: { one: en, other: en },
      de: { one: de, other: de },
    },
    highRisk: value.highRisk,
    defaultLocation: value.defaultLocation ?? value.location ?? 'pantry',
    packId: 'local-ai-custom',
    version: 1,
  };
}

export function withCustomIngredient(item: PantryIntakeItem, ingredient: Ingredient): PantryIntakeItem {
  return { ...item, ingredientId: ingredient.id, customIngredient: ingredient };
}
