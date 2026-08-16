import type { ExpiryInfo, Ingredient, PantryBatch, StorageLocation } from '@/domain/types';

const DAY = 86_400_000;

export function daysBetween(fromIso: string, toIso: string): number {
  const a = new Date(fromIso + 'T00:00:00Z').getTime();
  const b = new Date(toIso + 'T00:00:00Z').getTime();
  return Math.round((b - a) / DAY);
}

function urgencyFromDays(daysLeft: number): number {
  if (daysLeft <= 0) return 1;
  if (daysLeft >= 7) return 0;
  return (7 - daysLeft) / 7;
}

/**
 * German food-date semantics (spec §7):
 * - Verbrauchsdatum (use-by): a safety limit. Past it → 'pastUseBy',
 *   conservative advice: do not use.
 * - Mindesthaltbarkeitsdatum (best-before): a quality date, NOT
 *   "dangerous after this day". Past it → 'checkFirst' with sensory
 *   guidance — except for high-risk products, which stay conservative.
 * - No date → estimate a remaining range from the shelf-life profile
 *   and say so honestly ("Geschätzt: noch etwa 2–4 Tage").
 */
export function expiryInfo(batch: PantryBatch, ingredient: Ingredient | undefined, todayIso: string): ExpiryInfo {
  if (batch.useByDate) {
    const d = daysBetween(todayIso, batch.useByDate);
    if (d < 0) return { status: 'pastUseBy', urgency: 1, daysLeft: d };
    if (d === 0) return { status: 'today', urgency: 1, daysLeft: 0 };
    if (d <= 3) return { status: 'soon', urgency: urgencyFromDays(d), daysLeft: d };
    return { status: 'ok', urgency: urgencyFromDays(d), daysLeft: d };
  }

  if (batch.bestBeforeDate) {
    const d = daysBetween(todayIso, batch.bestBeforeDate);
    if (d < 0) {
      // Past MHD: quality date. High-risk products stay conservative.
      if (ingredient?.highRisk) return { status: 'pastUseBy', urgency: 1, daysLeft: d };
      return { status: 'checkFirst', urgency: 0.9, daysLeft: d };
    }
    if (d === 0) return { status: 'today', urgency: 1, daysLeft: 0 };
    if (d <= 3) return { status: 'soon', urgency: urgencyFromDays(d), daysLeft: d };
    return { status: 'ok', urgency: urgencyFromDays(d), daysLeft: d };
  }

  // No printed date: estimate from shelf-life profile + purchase date.
  const loc: StorageLocation = batch.location ?? ingredient?.defaultLocation ?? 'pantry';
  const profile = ingredient?.shelfLife?.[loc] ?? ingredient?.shelfLife?.pantry;
  if (profile && batch.purchaseDate) {
    const elapsed = daysBetween(batch.purchaseDate, todayIso);
    const min = Math.max(0, profile[0] - elapsed);
    const max = Math.max(0, profile[1] - elapsed);
    if (max <= 0) {
      return ingredient?.highRisk
        ? { status: 'pastUseBy', urgency: 1, estimateRange: [0, 0] }
        : { status: 'checkFirst', urgency: 0.9, estimateRange: [0, 0] };
    }
    const mid = (min + max) / 2;
    const status = mid <= 0.5 ? 'today' : mid <= 3 ? 'soon' : 'estimate';
    return { status, urgency: urgencyFromDays(mid), estimateRange: [min, max] };
  }

  return { status: 'unknown', urgency: 0 };
}

/** Per-ingredient urgency across all batches (max wins). Skips pastUseBy — that food should not be cooked. */
export function urgencyByIngredient(
  batches: PantryBatch[],
  getIngredient: (id: string) => Ingredient | undefined,
  todayIso: string,
): Map<string, number> {
  const map = new Map<string, number>();
  for (const b of batches) {
    const info = expiryInfo(b, getIngredient(b.ingredientId), todayIso);
    if (info.status === 'pastUseBy') continue;
    const cur = map.get(b.ingredientId) ?? 0;
    if (info.urgency > cur) map.set(b.ingredientId, info.urgency);
  }
  return map;
}
