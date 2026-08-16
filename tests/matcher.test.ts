import { describe, it, expect } from 'vitest';
import type { Recipe } from '@/domain/types';
import { matchRecipes, type MatchContext } from '@/domain/matching/matcher';
import { emptyTaste } from '@/domain/taste/taste';

function recipe(overrides: Partial<Recipe> = {}): Recipe {
  return {
    id: 'r1',
    title: { en: 'Test', de: 'Test' },
    description: { en: '', de: '' },
    ingredients: [
      { ingredientId: 'rice', required: true },
      { ingredientId: 'onion', required: true },
      { ingredientId: 'carrot', required: true },
      { ingredientId: 'salt', required: false },
    ],
    baseServings: 2,
    tools: ['pan', 'knife', 'board'],
    prepMin: 5,
    cookMin: 15,
    difficulty: 'easy',
    dietTags: ['vegan', 'vegetarian'],
    allergens: [],
    steps: [],
    storage: { en: '', de: '' },
    reheating: { en: '', de: '' },
    packId: 'test',
    version: 1,
    ...overrides,
  };
}

function ctx(overrides: Partial<MatchContext> = {}): MatchContext {
  return {
    availableIds: new Set<string>(),
    urgency: new Map(),
    constraints: {},
    settings: { allergens: [], dietTags: [] },
    taste: emptyTaste(),
    history: [],
    ...overrides,
  };
}

describe('matchRecipes', () => {
  it('drops recipes below the coverage floor rather than padding results', () => {
    const results = matchRecipes(
      [recipe()],
      ctx({ availableIds: new Set(['rice']) }), // 1/3 required = 0.33 < 0.6 floor
    );
    expect(results).toHaveLength(0);
  });

  it('marks a fully-covered recipe with allMainIngredients', () => {
    const results = matchRecipes(
      [recipe()],
      ctx({ availableIds: new Set(['rice', 'onion', 'carrot', 'salt']) }),
    );
    expect(results).toHaveLength(1);
    expect(results[0].requiredCoverage).toBe(1);
    expect(results[0].reasons.some((r) => r.key === 'allMainIngredients')).toBe(true);
    expect(results[0].missingRequired).toEqual([]);
  });

  it('counts substitutes toward coverage but tracks them separately', () => {
    const r = recipe({
      ingredients: [
        { ingredientId: 'rice', required: true, substitutes: ['basmati-rice', 'jasmine-rice'] },
        { ingredientId: 'onion', required: true },
      ],
    });
    const results = matchRecipes([r], ctx({ availableIds: new Set(['basmati-rice', 'onion']) }));
    expect(results).toHaveLength(1);
    expect(results[0].requiredCoverage).toBe(1);
    expect(results[0].missingButSubstitutable).toContain('rice');
  });

  it('boosts recipes that use expiring ingredients', () => {
    const withoutBoost = matchRecipes(
      [recipe()],
      ctx({ availableIds: new Set(['rice', 'onion', 'carrot']) }),
    );
    const withBoost = matchRecipes(
      [recipe()],
      ctx({
        availableIds: new Set(['rice', 'onion', 'carrot']),
        urgency: new Map([['carrot', 0.9]]),
      }),
    );
    expect(withBoost[0].score).toBeGreaterThan(withoutBoost[0].score);
    expect(withBoost[0].usedExpiring).toContain('carrot');
    expect(withBoost[0].reasons.some((r) => r.key === 'usesExpiring')).toBe(true);
  });

  it('excludes recipes containing a user-flagged allergen', () => {
    const r = recipe({ allergens: ['gluten'] });
    const results = matchRecipes(
      [r],
      ctx({
        availableIds: new Set(['rice', 'onion', 'carrot']),
        settings: { allergens: ['gluten'], dietTags: [] },
      }),
    );
    expect(results).toHaveLength(0);
  });

  it('rejects recipes that need an oven when noOven is set', () => {
    const r = recipe({ tools: ['oven'] });
    const results = matchRecipes(
      [r],
      ctx({
        availableIds: new Set(['rice', 'onion', 'carrot']),
        constraints: { noOven: true },
      }),
    );
    expect(results).toHaveLength(0);
  });

  it('rewards one-pan match when the recipe only needs a pan', () => {
    const results = matchRecipes(
      [recipe({ tools: ['pan', 'knife', 'board'] })],
      ctx({
        availableIds: new Set(['rice', 'onion', 'carrot']),
        constraints: { onePan: true },
      }),
    );
    expect(results[0].reasons.some((r) => r.key === 'onePan')).toBe(true);
  });

  it('penalizes recipes cooked recently', () => {
    const rec = recipe();
    const now = new Date().toISOString();
    const fresh = matchRecipes([rec], ctx({ availableIds: new Set(['rice', 'onion', 'carrot']) }));
    const stale = matchRecipes(
      [rec],
      ctx({
        availableIds: new Set(['rice', 'onion', 'carrot']),
        history: [{ id: 'h1', recipeId: rec.id, cookedAt: now, servings: 2 }],
      }),
    );
    expect(stale[0].score).toBeLessThan(fresh[0].score);
    expect(stale[0].reasons.some((r) => r.key === 'recentlyCooked')).toBe(true);
  });

  it('ranks by score, highest first', () => {
    const a = recipe({ id: 'a' });
    const b = recipe({ id: 'b', prepMin: 1, cookMin: 4 });
    const results = matchRecipes(
      [a, b],
      ctx({
        availableIds: new Set(['rice', 'onion', 'carrot']),
        constraints: { maxMinutes: 10 },
      }),
    );
    expect(results[0].recipe.id).toBe('b'); // fits time bonus
  });
});
