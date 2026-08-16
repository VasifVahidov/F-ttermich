import type { Heat, StoveScale } from '@/domain/types';

/**
 * Normalized heat -> the user's stove (spec §5).
 * Returned as a number for numeric scales, or null for gas/unknown,
 * where the UI falls back to the descriptive label alone.
 */
const NUMERIC: Record<'1-6' | '1-9' | '1-10', Record<Exclude<Heat, 'off'>, number>> = {
  '1-6': { low: 2, medium: 3, mediumHigh: 4, high: 5 },
  '1-9': { low: 3, medium: 5, mediumHigh: 6, high: 8 },
  '1-10': { low: 3, medium: 5, mediumHigh: 7, high: 9 },
};

export function heatStep(heat: Heat, scale: StoveScale): { step: number; max: number } | null {
  if (heat === 'off') return null;
  if (scale === '1-6') return { step: NUMERIC['1-6'][heat], max: 6 };
  if (scale === '1-9' || scale === 'induction') return { step: NUMERIC['1-9'][heat], max: 9 };
  if (scale === '1-10') return { step: NUMERIC['1-10'][heat], max: 10 };
  return null; // gas / unknown -> descriptive only
}
