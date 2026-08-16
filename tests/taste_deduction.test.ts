import { describe, it, expect } from 'vitest';
import { applyRating, emptyTaste, replaceRating } from '@/domain/taste/taste';
import { proposeDeductions } from '@/domain/pantry/deduction';
import type { PantryBatch, Recipe } from '@/domain/types';

const RECIPE: Recipe = {
  id: 'r1',
  title: { en: '', de: '' },
  description: { en: '', de: '' },
  ingredients: [
    { ingredientId: 'rice', required: true, amountPerServing: 80, unit: 'g' },
    { ingredientId: 'onion', required: true, amountPerServing: 0.5, unit: 'piece' },
    { ingredientId: 'salt', required: false },
  ],
  baseServings: 2,
  tools: ['pot'],
  prepMin: 5,
  cookMin: 15,
  difficulty: 'easy',
  dietTags: [],
  allergens: [],
  steps: [],
  storage: { en: '', de: '' },
  reheating: { en: '', de: '' },
  packId: 'test',
  version: 1,
};

describe('applyRating', () => {
  it('nudges required ingredient affinity toward like or dislike, bounded to [-3, 3]', () => {
    let t = emptyTaste();
    for (let i = 0; i < 20; i++) t = applyRating(t, RECIPE, 'good');
    expect(t.ingredientAffinity.rice).toBeLessThanOrEqual(3);
    expect(t.ingredientAffinity.rice).toBeGreaterThan(0);
    for (let i = 0; i < 20; i++) t = applyRating(t, RECIPE, 'notMine');
    expect(t.ingredientAffinity.rice).toBeGreaterThanOrEqual(-3);
    expect(t.recipeRatings[RECIPE.id]).toBe('notMine');
  });

  it('only touches required ingredients', () => {
    const t = applyRating(emptyTaste(), RECIPE, 'good');
    expect(t.ingredientAffinity.salt).toBeUndefined();
  });


  it('replaces an existing rating without double-counting affinity', () => {
    const liked = replaceRating(emptyTaste(), RECIPE, 'good');
    const same = replaceRating(liked, RECIPE, 'good');
    expect(same.ingredientAffinity.rice).toBe(0.5);
    const disliked = replaceRating(same, RECIPE, 'notMine');
    expect(disliked.ingredientAffinity.rice).toBe(-0.5);
    const neutral = replaceRating(disliked, RECIPE, undefined);
    expect(neutral.ingredientAffinity.rice).toBeUndefined();
    expect(neutral.recipeRatings[RECIPE.id]).toBeUndefined();
  });

  it('does not mutate the input', () => {
    const t = emptyTaste();
    const before = JSON.stringify(t);
    applyRating(t, RECIPE, 'good');
    expect(JSON.stringify(t)).toBe(before);
  });
});

describe('proposeDeductions', () => {
  function batch(overrides: Partial<PantryBatch>): PantryBatch {
    return {
      id: 'b',
      ingredientId: 'rice',
      source: 'typed',
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01',
      ...overrides,
    };
  }

  it('never invents amounts for ingredients without amountPerServing', () => {
    const items = proposeDeductions(RECIPE, 2, [batch({ id: 'x', ingredientId: 'salt', quantity: 500, unit: 'g' })]);
    const saltItem = items.find((i) => i.ingredientId === 'salt');
    expect(saltItem?.mode).toBe('ask');
    expect(saltItem?.take).toBeUndefined();
  });

  it('proposes a full "remove" when the batch is depleted', () => {
    const items = proposeDeductions(RECIPE, 2, [batch({ id: 'r1', ingredientId: 'rice', quantity: 100, unit: 'g' })]);
    const rice = items.find((i) => i.ingredientId === 'rice');
    expect(rice?.mode).toBe('remove');
  });

  it('proposes an "auto" partial deduction when the batch is sufficient', () => {
    const items = proposeDeductions(RECIPE, 2, [batch({ id: 'r1', ingredientId: 'rice', quantity: 1000, unit: 'g' })]);
    const rice = items.find((i) => i.ingredientId === 'rice');
    expect(rice?.mode).toBe('auto');
    expect(rice?.take).toBe(160); // 80g * 2 servings
  });

  it('falls back to "ask" when units do not match', () => {
    const items = proposeDeductions(RECIPE, 2, [batch({ id: 'r1', ingredientId: 'rice', quantity: 1, unit: 'kg' })]);
    const rice = items.find((i) => i.ingredientId === 'rice');
    expect(rice?.mode).toBe('ask');
  });

  it('consumes oldest batch first (use-first ordering)', () => {
    const items = proposeDeductions(RECIPE, 2, [
      batch({ id: 'new', ingredientId: 'rice', quantity: 500, unit: 'g', bestBeforeDate: '2030-01-01' }),
      batch({ id: 'old', ingredientId: 'rice', quantity: 200, unit: 'g', bestBeforeDate: '2025-01-01' }),
    ]);
    const first = items.find((i) => i.ingredientId === 'rice');
    expect(first?.batchId).toBe('old');
  });
});
