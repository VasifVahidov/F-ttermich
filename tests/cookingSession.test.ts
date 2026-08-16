import { describe, expect, it } from 'vitest';
import type { CookingSession, HistoryEntry, IngredientKnowledge, Recipe } from '@/domain/types';
import {
  completeCookingSession,
  createCookingSession,
  reconcileCookingSession,
  scoreToTasteRating,
  setCookingStep,
  startCookingTimer,
  summarizeRecipeHistory,
  historyUsageFromDeductions,
} from '@/domain/cooking/session';
import { calculateRecipeNutrition } from '@/domain/cooking/nutrition';

const RECIPE: Recipe = {
  id: 'test-recipe',
  title: { de: 'Test', en: 'Test' },
  description: { de: '', en: '' },
  ingredients: [
    { ingredientId: 'rice', required: true, amountPerServing: 80, unit: 'g' },
    { ingredientId: 'onion', required: true, amountPerServing: 0.5, unit: 'piece' },
  ],
  baseServings: 2,
  tools: ['pot'],
  prepMin: 5,
  cookMin: 10,
  difficulty: 'easy',
  dietTags: [],
  allergens: [],
  steps: [
    { id: 'one', order: 1, title: { de: 'Eins', en: 'One' }, text: { de: '', en: '' }, durationSec: 60 },
    { id: 'two', order: 2, title: { de: 'Zwei', en: 'Two' }, text: { de: '', en: '' }, durationSec: 120 },
  ],
  storage: { de: '', en: '' },
  reheating: { de: '', en: '' },
  packId: 'test',
  version: 1,
};

describe('cooking sessions', () => {
  it('reconciles a running timer after the app was inactive', () => {
    const base = createCookingSession(RECIPE, '2026-08-03T18:00:00.000Z');
    const running = startCookingTimer(base, '2026-08-03T18:00:00.000Z');
    const reconciled = reconcileCookingSession(running, RECIPE, '2026-08-03T18:00:15.000Z');
    expect(reconciled.remainingSec).toBe(45);
    expect(reconciled.timerRunning).toBe(true);
  });

  it('marks the previous step complete when advancing', () => {
    const base = createCookingSession(RECIPE, '2026-08-03T18:00:00.000Z');
    const next = setCookingStep(base, RECIPE, 1, '2026-08-03T18:01:00.000Z');
    expect(next.currentStepIndex).toBe(1);
    expect(next.completedStepIds).toContain('one');
    expect(next.remainingSec).toBe(120);
  });

  it('creates a history entry with actual elapsed time', () => {
    const session: CookingSession = {
      ...createCookingSession(RECIPE, '2026-08-03T18:00:00.000Z'),
      completedStepIds: ['one'],
    };
    const entry = completeCookingSession(session, RECIPE, '2026-08-03T18:10:00.000Z');
    expect(entry.durationSec).toBe(600);
    expect(entry.completedStepIds).toEqual(['one', 'two']);
  });

  it('keeps a neutral score from changing the binary taste profile', () => {
    expect(scoreToTasteRating(1)).toBe('notMine');
    expect(scoreToTasteRating(3)).toBeUndefined();
    expect(scoreToTasteRating(5)).toBe('good');
  });


  it('records ambiguous pantry deductions as skipped', () => {
    const usage = historyUsageFromDeductions([
      { ingredientId: 'rice', batchId: 'r', take: 80, unit: 'g', mode: 'auto' },
      { ingredientId: 'onion', batchId: 'o', mode: 'ask' },
    ], (item) => item.mode !== 'ask');
    expect(usage[0].mode).toBe('auto');
    expect(usage[1].mode).toBe('skipped');
  });

  it('summarizes only local ratings', () => {
    const entries: HistoryEntry[] = [
      { id: '1', recipeId: RECIPE.id, cookedAt: '2026-08-01', servings: 2, feedbackScore: 5 },
      { id: '2', recipeId: RECIPE.id, cookedAt: '2026-08-02', servings: 2, feedbackScore: 3 },
      { id: '3', recipeId: 'other', cookedAt: '2026-08-03', servings: 1, feedbackScore: 1 },
    ];
    expect(summarizeRecipeHistory(entries, RECIPE.id)).toMatchObject({ cookCount: 2, ratedCount: 2, averageScore: 4 });
  });
});

describe('recipe nutrition', () => {
  it('uses pack nutrition and does not invent piece weights', () => {
    const knowledge = new Map<string, IngredientKnowledge>([
      ['rice', {
        ingredientId: 'rice',
        nutritionPer100g: { energyKcal: 350, proteinG: 7 },
        packId: 'knowledge',
        version: 1,
      }],
    ]);
    const result = calculateRecipeNutrition(RECIPE, knowledge, 2);
    expect(result.energyKcal).toBe(280); // 160 g total / 2 servings
    expect(result.proteinG).toBe(5.6);
    expect(result.coverage).toBe(1); // onion is not eligible because piece weight is unknown
  });
});
