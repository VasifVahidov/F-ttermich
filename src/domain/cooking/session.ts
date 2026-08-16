import type {
  CookingSession,
  HistoryEntry,
  HistoryIngredientUsage,
  Recipe,
  RecipeFeedbackScore,
  RecipeRating,
} from '@/domain/types';

export interface RecipeHistorySummary {
  cookCount: number;
  averageScore?: number;
  ratedCount: number;
  latestCookedAt?: string;
  latestDurationSec?: number;
}

export function createCookingSession(recipe: Recipe, nowIso = new Date().toISOString()): CookingSession {
  return {
    id: `cook-${recipe.id}-${Date.parse(nowIso) || Date.now()}`,
    recipeId: recipe.id,
    startedAt: nowIso,
    updatedAt: nowIso,
    servings: recipe.baseServings,
    currentStepIndex: 0,
    remainingSec: recipe.steps[0]?.durationSec ?? null,
    timerRunning: false,
    completedStepIds: [],
  };
}

/** Apply elapsed wall-clock time to a running timer after backgrounding/reload. */
export function reconcileCookingSession(
  session: CookingSession,
  recipe: Recipe,
  nowIso = new Date().toISOString(),
): CookingSession {
  const maxIndex = Math.max(0, recipe.steps.length - 1);
  const currentStepIndex = clamp(session.currentStepIndex, 0, maxIndex);
  const stepDuration = recipe.steps[currentStepIndex]?.durationSec ?? null;
  let remainingSec = session.remainingSec;

  if (remainingSec == null && stepDuration != null) remainingSec = stepDuration;

  if (session.timerRunning && remainingSec != null && session.lastTickAt) {
    const elapsed = Math.max(0, Math.floor((Date.parse(nowIso) - Date.parse(session.lastTickAt)) / 1000));
    remainingSec = Math.max(0, remainingSec - elapsed);
  }

  const timerRunning = Boolean(session.timerRunning && remainingSec != null && remainingSec > 0);
  return {
    ...session,
    currentStepIndex,
    remainingSec,
    timerRunning,
    lastTickAt: timerRunning ? nowIso : undefined,
    updatedAt: nowIso,
    completedStepIds: unique(session.completedStepIds.filter((id) => recipe.steps.some((step) => step.id === id))),
  };
}

export function startCookingTimer(session: CookingSession, nowIso = new Date().toISOString()): CookingSession {
  if (session.remainingSec == null || session.remainingSec <= 0) return { ...session, timerRunning: false, updatedAt: nowIso };
  return { ...session, timerRunning: true, lastTickAt: nowIso, updatedAt: nowIso };
}

export function pauseCookingTimer(
  session: CookingSession,
  recipe: Recipe,
  nowIso = new Date().toISOString(),
): CookingSession {
  const reconciled = reconcileCookingSession(session, recipe, nowIso);
  return { ...reconciled, timerRunning: false, lastTickAt: undefined, updatedAt: nowIso };
}

export function setCookingStep(
  session: CookingSession,
  recipe: Recipe,
  nextIndex: number,
  nowIso = new Date().toISOString(),
): CookingSession {
  const current = recipe.steps[session.currentStepIndex];
  const clamped = clamp(nextIndex, 0, Math.max(0, recipe.steps.length - 1));
  const completed = clamped > session.currentStepIndex && current
    ? unique([...session.completedStepIds, current.id])
    : session.completedStepIds;
  return {
    ...session,
    currentStepIndex: clamped,
    remainingSec: recipe.steps[clamped]?.durationSec ?? null,
    timerRunning: false,
    lastTickAt: undefined,
    completedStepIds: completed,
    updatedAt: nowIso,
  };
}

export function setCookingTimerValue(
  session: CookingSession,
  remainingSec: number | null,
  running: boolean,
  nowIso = new Date().toISOString(),
): CookingSession {
  const safe = remainingSec == null ? null : Math.max(0, Math.round(remainingSec));
  const timerRunning = Boolean(running && safe != null && safe > 0);
  return {
    ...session,
    remainingSec: safe,
    timerRunning,
    lastTickAt: timerRunning ? nowIso : undefined,
    updatedAt: nowIso,
  };
}

export function completeCookingSession(
  session: CookingSession,
  recipe: Recipe,
  finishedAt = new Date().toISOString(),
): HistoryEntry {
  const startedMs = Date.parse(session.startedAt);
  const finishedMs = Date.parse(finishedAt);
  const durationSec = Number.isFinite(startedMs) && Number.isFinite(finishedMs)
    ? Math.max(0, Math.round((finishedMs - startedMs) / 1000))
    : undefined;
  const finalStep = recipe.steps[recipe.steps.length - 1]?.id;
  return {
    id: `history-${session.id}`,
    recipeId: recipe.id,
    cookedAt: finishedAt,
    startedAt: session.startedAt,
    finishedAt,
    durationSec,
    servings: session.servings,
    completedStepIds: unique([...session.completedStepIds, ...(finalStep ? [finalStep] : [])]),
    pantryAdjusted: false,
    ingredientUsage: [],
    recipeTitleSnapshot: { ...recipe.title },
    packId: recipe.packId,
  };
}

export function scoreToTasteRating(score: RecipeFeedbackScore): RecipeRating | undefined {
  if (score <= 2) return 'notMine';
  if (score >= 4) return 'good';
  return undefined;
}

export function summarizeRecipeHistory(entries: HistoryEntry[], recipeId: string): RecipeHistorySummary {
  const relevant = entries
    .filter((entry) => entry.recipeId === recipeId)
    .slice()
    .sort((a, b) => b.cookedAt.localeCompare(a.cookedAt));
  const scores = relevant
    .map((entry) => entry.feedbackScore)
    .filter((score): score is RecipeFeedbackScore => score != null);
  return {
    cookCount: relevant.length,
    ratedCount: scores.length,
    averageScore: scores.length ? round1(scores.reduce((sum, score) => sum + score, 0) / scores.length) : undefined,
    latestCookedAt: relevant[0]?.cookedAt,
    latestDurationSec: relevant[0]?.durationSec,
  };
}

export function historyUsageFromDeductions(
  deductions: Array<{ ingredientId: string; batchId?: string; take?: number; unit?: string; mode: 'auto' | 'ask' | 'remove' }>,
  applied: boolean | ((item: { ingredientId: string; batchId?: string; take?: number; unit?: string; mode: 'auto' | 'ask' | 'remove' }) => boolean),
): HistoryIngredientUsage[] {
  return deductions.map((item) => {
    const wasApplied = typeof applied === 'function' ? applied(item) : applied;
    return {
      ingredientId: item.ingredientId,
      batchId: item.batchId,
      quantity: item.take,
      unit: item.unit,
      mode: wasApplied ? item.mode : 'skipped',
    };
  });
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
