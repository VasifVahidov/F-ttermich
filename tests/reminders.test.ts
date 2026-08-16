import { describe, expect, it } from 'vitest';
import type { Ingredient, PantryBatch } from '@/domain/types';
import { planExpiryNotifications } from '@/domain/reminders/expiryReminders';

const onion: Ingredient = {
  id: 'onion',
  category: 'vegetable',
  names: { de: { one: 'Zwiebel', other: 'Zwiebeln' }, en: { one: 'Onion', other: 'Onions' } },
  shelfLife: { pantry: [21, 45] },
  defaultLocation: 'pantry',
  packId: 'test',
  version: 1,
};

function batch(id: string, patch: Partial<PantryBatch>): PantryBatch {
  return {
    id,
    ingredientId: 'onion',
    source: 'typed',
    createdAt: '2026-08-01T10:00:00.000Z',
    updatedAt: '2026-08-01T10:00:00.000Z',
    ...patch,
  };
}

const settings = {
  enabled: true,
  hour: 9,
  minute: 0,
  leadDays: [3, 1, 0],
  includeEstimated: false,
};

describe('expiry reminder planner', () => {
  it('plans reminders before a printed date', () => {
    const plans = planExpiryNotifications(
      [batch('a', { useByDate: '2026-08-10' })],
      () => onion,
      settings,
      'de',
      { now: new Date('2026-08-03T06:00:00.000Z') },
    );
    expect(plans).toHaveLength(3);
    expect(plans.map((plan) => plan.leadDays)).toEqual([3, 1, 0]);
    expect(plans[0].body).toContain('Verbrauchsdatum');
  });

  it('groups items scheduled for the same moment', () => {
    const plans = planExpiryNotifications(
      [batch('a', { bestBeforeDate: '2026-08-10' }), batch('b', { bestBeforeDate: '2026-08-10' })],
      () => onion,
      { ...settings, leadDays: [1] },
      'en',
      { now: new Date('2026-08-03T06:00:00.000Z') },
    );
    expect(plans).toHaveLength(1);
    expect(plans[0].batchIds).toEqual(['a', 'b']);
  });

  it('keeps estimates opt-in', () => {
    const item = batch('a', { purchaseDate: '2026-08-01', location: 'pantry' });
    const off = planExpiryNotifications([item], () => onion, settings, 'de', { now: new Date('2026-08-03T06:00:00.000Z') });
    const on = planExpiryNotifications([item], () => onion, { ...settings, includeEstimated: true }, 'de', { now: new Date('2026-08-03T06:00:00.000Z') });
    expect(off).toHaveLength(0);
    expect(on.length).toBeGreaterThan(0);
    expect(on[0].kind).toBe('estimated');
  });

  it('schedules only one calm reminder for an overdue item', () => {
    const plans = planExpiryNotifications(
      [batch('a', { useByDate: '2026-08-01' })],
      () => onion,
      settings,
      'de',
      { now: new Date('2026-08-03T12:00:00.000Z') },
    );
    expect(plans).toHaveLength(1);
    expect(plans[0].leadDays).toBe(-1);
    expect(plans[0].body).toContain('überschritten');
  });

  it('returns no plans when disabled', () => {
    expect(planExpiryNotifications([], () => onion, { ...settings, enabled: false }, 'de')).toEqual([]);
  });
});
