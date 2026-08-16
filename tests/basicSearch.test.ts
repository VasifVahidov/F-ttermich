import { describe, expect, it } from 'vitest';
import { loadBundledCorePack } from '@/content/bundledPack';
import { emptyTaste } from '@/domain/taste/taste';
import { searchOfflineBasic } from '@/search/BasicSearchEngine';

const { payload } = loadBundledCorePack();
const baseRequest = {
  lang: 'de' as const,
  ingredients: payload.ingredients,
  recipes: payload.recipes,
  templates: payload.templates,
  searchConcepts: payload.searchConcepts,
  searchModels: payload.searchModels,
  pantry: [],
  settings: { allergens: [], dietTags: [] },
  taste: emptyTaste(),
  history: [],
  todayIso: '2026-08-03',
};

describe('BasicSearchEngine', () => {
  it('uses fuzzy ingredient parsing and proposes a JSON cooking template', () => {
    const result = searchOfflineBasic({ ...baseRequest, query: 'tofu und zucini, schnell' });

    expect(result.queryIngredientIds).toContain('tofu');
    expect(result.queryIngredientIds).toContain('zucchini');
    expect(result.templateSuggestions[0]?.templateId).toBe('template-flexible-pan');
    expect(result.templateSuggestions[0]?.steps.length).toBeGreaterThan(0);
  });

  it('finds recipes from a dish-intent search without pretending ingredients are owned', () => {
    const result = searchOfflineBasic({ ...baseRequest, query: 'eine warme Suppe' });

    expect(result.recipeMatches.some((match) => match.recipe.id.includes('suppe'))).toBe(true);
    expect(result.queryIngredientIds).toHaveLength(0);
  });

  it('honours one-pot constraints for generated fallback ideas', () => {
    const result = searchOfflineBasic({ ...baseRequest, query: 'tofu zucchini, nur ein Topf' });

    expect(result.constraints.onePot).toBe(true);
    expect(result.templateSuggestions.length).toBeGreaterThan(0);
    expect(result.templateSuggestions.every((item) => item.tools.includes('pot'))).toBe(true);
  });

  it('does not silently treat unknown non-food text as an ingredient', () => {
    const result = searchOfflineBasic({ ...baseRequest, query: 'USB Kabel' });

    expect(result.unresolvedTerms).toContain('usb kabel');
    expect(result.queryIngredientIds).toHaveLength(0);
    expect(result.templateSuggestions).toHaveLength(0);
  });
});
