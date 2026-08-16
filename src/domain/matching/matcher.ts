import type {
  Constraints, HistoryEntry, Recipe, Settings, TasteProfile, Tool,
} from '@/domain/types';

export interface MatchReason {
  key:
    | 'allMainIngredients' | 'coverage' | 'missing' | 'missingWithSub'
    | 'usesExpiring' | 'onePan' | 'onePot' | 'quick' | 'fewDishes'
    | 'likedSimilar' | 'dislikedBefore' | 'recentlyCooked' | 'likedIngredients'
    | 'textMatch';
  params?: Record<string, string | number>;
}

export interface RecipeMatch {
  recipe: Recipe;
  score: number;
  /** 0..1 share of required ingredients available (substitutions count). */
  requiredCoverage: number;
  missingRequired: string[]; // ingredient ids
  missingButSubstitutable: string[];
  missingOptional: string[];
  usedExpiring: string[]; // ingredient ids with urgency > 0.3 used by this recipe
  reasons: MatchReason[];
}

export interface MatchContext {
  availableIds: Set<string>;
  urgency: Map<string, number>; // ingredientId -> 0..1
  constraints: Constraints;
  settings: Pick<Settings, 'allergens' | 'dietTags'>;
  taste: TasteProfile;
  history: HistoryEntry[];
}


export interface MatchOptions {
  /** Optional offline semantic/text relevance score per recipe (0..60). */
  textBoostByRecipe?: ReadonlyMap<string, number>;
  /** Default ingredient coverage floor when there is no strong text match. */
  minimumCoverage?: number;
}

const BASIC_TOOLS: ReadonlySet<Tool> = new Set(['knife', 'board', 'bowl']);

function violatesDiet(recipe: Recipe, ctx: MatchContext): boolean {
  const wanted = new Set<string>(ctx.settings.dietTags);
  if (ctx.constraints.vegan) wanted.add('vegan');
  if (ctx.constraints.vegetarian) wanted.add('vegetarian');
  for (const tag of wanted) {
    if (tag === 'vegan' && !recipe.dietTags.includes('vegan')) return true;
    if (tag === 'vegetarian' && !recipe.dietTags.includes('vegetarian') && !recipe.dietTags.includes('vegan')) return true;
    if (tag === 'glutenFree' && recipe.allergens.includes('gluten')) return true;
    if (tag === 'lactoseFree' && recipe.allergens.includes('milk')) return true;
  }
  return false;
}

/**
 * Deterministic, explainable scoring (spec §20). Every point has a reason;
 * the UI renders reasons under "Why does this fit?". Never returns padded
 * results: recipes below the coverage floor are dropped entirely.
 */
export function matchRecipes(recipes: Recipe[], ctx: MatchContext, options: MatchOptions = {}): RecipeMatch[] {
  const out: RecipeMatch[] = [];
  const recentIds = new Set(ctx.history.slice(0, 5).map((h) => h.recipeId));

  for (const recipe of recipes) {
    // ── Hard filters: allergy (conservative), diet, oven, hard time cap ──
    if (recipe.allergens.some((a) => ctx.settings.allergens.includes(a))) continue;
    if (violatesDiet(recipe, ctx)) continue;
    if (ctx.constraints.noOven && recipe.tools.includes('oven')) continue;
    const total = recipe.prepMin + recipe.cookMin;
    if (ctx.constraints.maxMinutes && total > ctx.constraints.maxMinutes * 1.3) continue;

    const reasons: MatchReason[] = [];
    let score = 0;

    // ── Required coverage ──
    const required = recipe.ingredients.filter((i) => i.required);
    const missingRequired: string[] = [];
    const missingButSubstitutable: string[] = [];
    let covered = 0;
    for (const ri of required) {
      if (ctx.availableIds.has(ri.ingredientId)) { covered++; continue; }
      const sub = ri.substitutes?.find((s) => ctx.availableIds.has(s));
      if (sub) { covered++; missingButSubstitutable.push(ri.ingredientId); continue; }
      missingRequired.push(ri.ingredientId);
    }
    const requiredCoverage = required.length === 0 ? 1 : covered / required.length;
    const textBoost = Math.max(0, options.textBoostByRecipe?.get(recipe.id) ?? 0);

    // A strong direct title/description/cuisine match may be shown even when
    // the user searched for a dish rather than listing owned ingredients.
    const coverageFloor = textBoost >= 18 ? 0 : (options.minimumCoverage ?? 0.6);
    if (requiredCoverage < coverageFloor) continue;

    score += requiredCoverage * 50;
    if (textBoost > 0) {
      score += textBoost;
      reasons.push({ key: 'textMatch' });
    }
    if (missingRequired.length === 0 && missingButSubstitutable.length === 0) {
      reasons.push({ key: 'allMainIngredients' });
    } else {
      reasons.push({ key: 'coverage', params: { pct: Math.round(requiredCoverage * 100) } });
    }
    score -= missingRequired.length * (textBoost >= 18 ? 4 : 12);
    if (missingRequired.length > 0) reasons.push({ key: 'missing', params: { count: missingRequired.length } });
    if (missingButSubstitutable.length > 0) {
      score -= missingButSubstitutable.length * 3;
      reasons.push({ key: 'missingWithSub', params: { count: missingButSubstitutable.length } });
    }

    // ── Optional coverage ──
    const optional = recipe.ingredients.filter((i) => !i.required);
    const missingOptional = optional.filter((i) => !ctx.availableIds.has(i.ingredientId)).map((i) => i.ingredientId);
    score += (optional.length - missingOptional.length) * 1.5;

    // ── Expiry urgency: the app's main purpose ──
    const usedExpiring: string[] = [];
    let expiryBoost = 0;
    for (const ri of recipe.ingredients) {
      const u = ctx.urgency.get(ri.ingredientId) ?? 0;
      if (u > 0.3 && ctx.availableIds.has(ri.ingredientId)) {
        usedExpiring.push(ri.ingredientId);
        expiryBoost += u * 15;
      }
    }
    expiryBoost = Math.min(expiryBoost, 25);
    if (expiryBoost > 0) {
      score += expiryBoost;
      reasons.push({ key: 'usesExpiring', params: { count: usedExpiring.length } });
    }

    // ── Equipment & effort ──
    const nonBasic = recipe.tools.filter((t) => !BASIC_TOOLS.has(t));
    if (ctx.constraints.onePan && nonBasic.every((t) => t === 'pan')) { score += 8; reasons.push({ key: 'onePan' }); }
    if (ctx.constraints.onePot && nonBasic.every((t) => t === 'pot')) { score += 8; reasons.push({ key: 'onePot' }); }
    if ((ctx.constraints.fewDishes) && nonBasic.length <= 1) { score += 5; reasons.push({ key: 'fewDishes' }); }

    // ── Time fit ──
    if (ctx.constraints.maxMinutes) {
      if (total <= ctx.constraints.maxMinutes) { score += 6; reasons.push({ key: 'quick', params: { min: total } }); }
      else score -= 6; // within 130% cap but over
    }

    // ── Local taste (spec §1: quietly learned, inspectable) ──
    const rating = ctx.taste.recipeRatings[recipe.id];
    if (rating === 'good') { score += 8; reasons.push({ key: 'likedSimilar' }); }
    if (rating === 'notMine') { score -= 15; reasons.push({ key: 'dislikedBefore' }); }
    let affinity = 0;
    for (const ri of recipe.ingredients) affinity += ctx.taste.ingredientAffinity[ri.ingredientId] ?? 0;
    if (affinity !== 0) {
      score += Math.max(-8, Math.min(8, affinity * 2));
      if (affinity > 1) reasons.push({ key: 'likedIngredients' });
    }

    // ── Repetition penalty ──
    if (recentIds.has(recipe.id)) { score -= 10; reasons.push({ key: 'recentlyCooked' }); }

    out.push({ recipe, score, requiredCoverage, missingRequired, missingButSubstitutable, missingOptional, usedExpiring, reasons });
  }

  out.sort((a, b) => b.score - a.score);
  return out;
}
