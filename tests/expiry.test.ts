import { describe, it, expect } from 'vitest';
import type { Ingredient, PantryBatch } from '@/domain/types';
import { expiryInfo, daysBetween, urgencyByIngredient } from '@/domain/expiry/expiry';

const HIGH_RISK_INGREDIENT: Ingredient = {
  id: 'raw-chicken',
  category: 'protein',
  names: { en: { one: 'Chicken', other: 'Chicken' }, de: { one: 'Hähnchen', other: 'Hähnchen' } },
  highRisk: true,
  shelfLife: { fridge: [1, 2] },
  defaultLocation: 'fridge',
  packId: 'test',
  version: 1,
};

const LOW_RISK_INGREDIENT: Ingredient = {
  id: 'carrot',
  category: 'vegetable',
  names: { en: { one: 'Carrot', other: 'Carrots' }, de: { one: 'Karotte', other: 'Karotten' } },
  shelfLife: { fridge: [14, 28] },
  defaultLocation: 'fridge',
  packId: 'test',
  version: 1,
};

function batch(overrides: Partial<PantryBatch>): PantryBatch {
  return {
    id: 'b1',
    ingredientId: 'carrot',
    source: 'typed',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
    ...overrides,
  };
}

const TODAY = '2025-06-15';

describe('expiryInfo', () => {
  it('flags pastUseBy when Verbrauchsdatum has passed', () => {
    const info = expiryInfo(batch({ useByDate: '2025-06-14' }), LOW_RISK_INGREDIENT, TODAY);
    expect(info.status).toBe('pastUseBy');
    expect(info.urgency).toBe(1);
  });

  it('flags today when Verbrauchsdatum is today', () => {
    const info = expiryInfo(batch({ useByDate: TODAY }), LOW_RISK_INGREDIENT, TODAY);
    expect(info.status).toBe('today');
  });

  it('treats past MHD as checkFirst for low-risk foods', () => {
    const info = expiryInfo(batch({ bestBeforeDate: '2025-06-10' }), LOW_RISK_INGREDIENT, TODAY);
    expect(info.status).toBe('checkFirst');
  });

  it('treats past MHD as pastUseBy for high-risk foods', () => {
    const info = expiryInfo(
      batch({ ingredientId: 'raw-chicken', bestBeforeDate: '2025-06-10' }),
      HIGH_RISK_INGREDIENT,
      TODAY,
    );
    expect(info.status).toBe('pastUseBy');
  });

  it('produces an estimated range when there is no printed date', () => {
    const info = expiryInfo(
      batch({ purchaseDate: '2025-06-01', location: 'fridge' }),
      LOW_RISK_INGREDIENT,
      TODAY,
    );
    expect(['estimate', 'soon', 'today', 'checkFirst']).toContain(info.status);
    if (info.estimateRange) {
      const [min, max] = info.estimateRange;
      expect(min).toBeGreaterThanOrEqual(0);
      expect(max).toBeGreaterThanOrEqual(min);
    }
  });

  it('returns unknown when there is neither date nor shelf-life', () => {
    const info = expiryInfo(batch({}), undefined, TODAY);
    expect(info.status).toBe('unknown');
    expect(info.urgency).toBe(0);
  });
});

describe('daysBetween', () => {
  it('is symmetric in absolute value and signed by direction', () => {
    expect(daysBetween('2025-06-01', '2025-06-05')).toBe(4);
    expect(daysBetween('2025-06-05', '2025-06-01')).toBe(-4);
  });
});

describe('urgencyByIngredient', () => {
  it('keeps the highest urgency across batches and skips pastUseBy', () => {
    const batches: PantryBatch[] = [
      batch({ id: 'a', ingredientId: 'carrot', useByDate: '2025-06-14' }), // pastUseBy — skipped
      batch({ id: 'b', ingredientId: 'carrot', useByDate: '2025-06-17' }), // soon
      batch({ id: 'c', ingredientId: 'carrot', useByDate: '2025-06-25' }), // ok
    ];
    const map = urgencyByIngredient(batches, () => LOW_RISK_INGREDIENT, TODAY);
    const urgency = map.get('carrot')!;
    expect(urgency).toBeGreaterThan(0);
    expect(urgency).toBeLessThan(1); // pastUseBy (which would be 1) was skipped
  });
});
