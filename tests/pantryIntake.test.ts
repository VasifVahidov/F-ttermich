import { describe, expect, it } from 'vitest';
import { INGREDIENTS } from '@/data/ingredients';
import { createPantryBatchDraft, pantryBatchFromDraft } from '@/domain/pantry/batchDraft';
import { parsePantryIntake } from '@/domain/pantry/intake';
import { MemoryAdapter } from '@/storage/memory';

describe('parsePantryIntake', () => {
  it('parses quantities before and after the ingredient', () => {
    const result = parsePantryIntake('2 Karotten, Milch 1 Liter, 500 g Reis', INGREDIENTS);
    expect(result.unknown).toEqual([]);
    expect(result.items.find((item) => item.ingredientId === 'carrot')).toMatchObject({ quantity: 2, unit: 'Stück' });
    expect(result.items.find((item) => item.ingredientId === 'milk')).toMatchObject({ quantity: 1, unit: 'l' });
    expect(result.items.find((item) => item.ingredientId === 'rice')).toMatchObject({ quantity: 500, unit: 'g' });
  });

  it('keeps a decimal comma attached to the previous ingredient', () => {
    const result = parsePantryIntake('Milch, 0,5 Liter, Joghurt', INGREDIENTS);
    expect(result.items.find((item) => item.ingredientId === 'milk')).toMatchObject({ quantity: 0.5, unit: 'l' });
    expect(result.items.some((item) => item.ingredientId === 'yogurt')).toBe(true);
  });

  it('understands fractions written as words', () => {
    const result = parsePantryIntake('eine halbe Zwiebel und 1/4 Gurke', INGREDIENTS);
    expect(result.items.find((item) => item.ingredientId === 'onion')).toMatchObject({ quantity: 0.5, unit: 'Stück' });
    expect(result.items.find((item) => item.ingredientId === 'cucumber')).toMatchObject({ quantity: 0.25, unit: 'Stück' });
  });

  it('merges repeated compatible quantities', () => {
    const result = parsePantryIntake('2 Karotten und 3 Möhren', INGREDIENTS);
    expect(result.items.filter((item) => item.ingredientId === 'carrot')).toHaveLength(1);
    expect(result.items[0].quantity).toBe(5);
  });

  it('keeps unknown terms visible for review', () => {
    const result = parsePantryIntake('Reis und USB Kabel', INGREDIENTS);
    expect(result.items.some((item) => item.ingredientId === 'rice')).toBe(true);
    expect(result.unknown.length).toBeGreaterThan(0);
  });
});

describe('pantry draft conversion', () => {
  it('does not mutate the pantry until a draft is converted', () => {
    const ingredient = INGREDIENTS.find((item) => item.id === 'carrot')!;
    const draft = createPantryBatchDraft({
      ingredientId: 'carrot', raw: '2 Karotten', quantity: 2, unit: 'Stück', confidence: 'exact',
    }, ingredient, 0, '2026-08-03');
    const batch = pantryBatchFromDraft(draft, 'typed', '2026-08-03T12:00:00.000Z', 'test');
    expect(batch).toMatchObject({
      ingredientId: 'carrot', quantity: 2, unit: 'Stück', purchaseDate: '2026-08-03', source: 'typed',
    });
  });
});

describe('pantry input history', () => {
  it('stores and clears local intake history', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    await storage.addPantryInputHistory({
      id: 'one', raw: '2 Karotten', createdAt: '2026-08-03T12:00:00.000Z', ingredientIds: ['carrot'], source: 'typed',
    });
    expect(await storage.listPantryInputHistory()).toHaveLength(1);
    await storage.clearPantryInputHistory();
    expect(await storage.listPantryInputHistory()).toEqual([]);
  });
});
