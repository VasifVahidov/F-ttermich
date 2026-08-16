import { urgencyByIngredient } from '@/domain/expiry/expiry';
import { matchRecipes, type MatchContext } from '@/domain/matching/matcher';
import { levenshtein, normalize, parseInput } from '@/domain/parsing/parser';
import { resolveSearchConcepts } from '@/search/SemanticConceptResolver';
import type { CookingTemplate, Ingredient, Lang, Recipe, Tool } from '@/domain/types';
import type {
  OfflineSearchRequest,
  OfflineSearchResult,
  SearchEngine,
  SearchMode,
  SemanticConceptMatch,
  TemplateSuggestion,
} from '@/search/types';

const STOP_WORDS = new Set([
  'ich', 'habe', 'hab', 'möchte', 'brauche', 'damit', 'kochen', 'machen', 'etwas', 'was', 'kann',
  'i', 'have', 'got', 'want', 'need', 'cook', 'make', 'with', 'something', 'recipe', 'recipes',
  'rezept', 'rezepte', 'bitte', 'please', 'und', 'and', 'oder', 'or', 'für', 'for', 'the', 'die',
  'der', 'das', 'ein', 'eine', 'einen', 'schnell', 'quick', 'fast', 'min', 'minuten', 'minutes',
  'nur', 'only', 'one', 'pfanne', 'pan', 'topf', 'pot', 'ofen', 'oven', 'warme', 'warmes',
  'warm', 'heiss', 'hot', 'cremig', 'creamy', 'leicht', 'einfach', 'easy',
]);

const SEASONING_IDS = new Set([
  'salt', 'pepper', 'paprika-sweet', 'cumin', 'chili-flakes', 'curry-powder', 'soy-sauce',
  'mustard', 'vinegar', 'lemon', 'oil', 'olive-oil', 'garlic', 'onion', 'herb',
]);

const BASIC_TOOLS = new Set<Tool>(['knife', 'board', 'bowl']);

/**
 * Expo-Go-compatible smart search. It is intentionally deterministic and
 * explainable. A later native ONNX adapter can implement the same SearchEngine
 * interface without changing screens or content packs.
 */
export class BasicSearchEngine implements SearchEngine {
  async search(request: OfflineSearchRequest): Promise<OfflineSearchResult> {
    return searchOfflineBasic(request);
  }
}

export interface BasicSearchOptions {
  additionalSemanticMatches?: SemanticConceptMatch[];
  searchMode?: SearchMode;
}

export function searchOfflineBasic(request: OfflineSearchRequest, options: BasicSearchOptions = {}): OfflineSearchResult {
  const parsedBase = parseInput(request.query, request.ingredients);
  const semanticMatches = mergeSemanticMatches(
    resolveSearchConcepts(request.query, request.searchConcepts ?? [], request.lang),
    options.additionalSemanticMatches ?? [],
  );
  const ingredientById = new Map(request.ingredients.map((item) => [item.id, item]));
  const semanticIngredientIds = unique(semanticMatches.flatMap((match) => match.ingredientIds))
    .filter((id) => ingredientById.has(id));
  const parsedIngredientIds = parsedBase.ingredients.map((item) => item.ingredientId);
  const queryIngredientIds = unique([...parsedIngredientIds, ...semanticIngredientIds]);
  const constraints = mergeConstraints(
    semanticMatches.map((match) => match.constraints),
    parsedBase.constraints,
  );
  const parsed = {
    ...parsedBase,
    constraints,
    ingredients: [
      ...parsedBase.ingredients,
      ...semanticIngredientIds
        .filter((id) => !parsedIngredientIds.includes(id))
        .map((ingredientId) => ({
          ingredientId,
          raw: semanticMatches.find((match) => match.ingredientIds.includes(ingredientId))?.label ?? ingredientId,
          confidence: 'fuzzy' as const,
        })),
    ],
  };
  const pantryIds = request.pantry.map((item) => item.ingredientId);
  const availableIds = unique([...queryIngredientIds, ...pantryIds]);
  const availableSet = new Set(availableIds);
  const todayIso = request.todayIso ?? new Date().toISOString().slice(0, 10);

  const context: MatchContext = {
    availableIds: availableSet,
    urgency: urgencyByIngredient(request.pantry, (id) => ingredientById.get(id), todayIso),
    constraints,
    settings: request.settings,
    taste: request.taste,
    history: request.history,
  };

  const intentQuery = buildIntentQuery(request.query, queryIngredientIds, ingredientById, request.lang);
  const textBoostByRecipe = buildRecipeTextBoosts(
    intentQuery,
    request.recipes,
    ingredientById,
    request.lang,
  );
  applySemanticRecipeBoosts(textBoostByRecipe, semanticMatches);

  const recipeMatches = matchRecipes(request.recipes, context, { textBoostByRecipe });
  const semanticTemplateIds = new Set(semanticMatches.flatMap((match) => match.templateIds));
  const templateSuggestions = buildTemplateSuggestions({
    query: request.query,
    lang: request.lang,
    templates: request.templates,
    ingredientById,
    queryIngredientIds,
    availableIds,
    constraints,
    semanticTemplateIds,
  });

  return {
    parsed,
    availableIds,
    queryIngredientIds,
    recipeMatches,
    templateSuggestions,
    unresolvedTerms: filterUnresolvedTerms(
      parsedBase.unknown,
      request.recipes,
      request.templates,
      request.lang,
      semanticMatches,
    ),
    constraints,
    semanticMatches,
    searchMode: options.searchMode ?? (semanticMatches.length > 0 ? 'semantic-pack' : 'basic'),
  };
}

function mergeSemanticMatches(
  base: SemanticConceptMatch[],
  additional: SemanticConceptMatch[],
): SemanticConceptMatch[] {
  const byId = new Map<string, SemanticConceptMatch>();
  for (const match of [...base, ...additional]) {
    const existing = byId.get(match.conceptId);
    if (!existing || match.score > existing.score) byId.set(match.conceptId, match);
  }
  return [...byId.values()].sort((a, b) => b.score - a.score);
}

function mergeConstraints(
  semantic: Array<OfflineSearchResult['constraints']>,
  parsed: OfflineSearchResult['constraints'],
): OfflineSearchResult['constraints'] {
  return Object.assign({}, ...semantic, parsed);
}

function applySemanticRecipeBoosts(
  boosts: Map<string, number>,
  matches: OfflineSearchResult['semanticMatches'],
): void {
  for (const match of matches) {
    for (const recipeId of match.recipeIds) {
      const semanticBoost = Math.round(42 + match.score * 18);
      boosts.set(recipeId, Math.max(boosts.get(recipeId) ?? 0, semanticBoost));
    }
  }
}

function buildIntentQuery(
  query: string,
  queryIngredientIds: string[],
  ingredientById: Map<string, Ingredient>,
  lang: Lang,
): string {
  const ingredientTokens = new Set<string>();
  for (const id of queryIngredientIds) {
    const ingredient = ingredientById.get(id);
    if (!ingredient) continue;
    const names = ingredient.names[lang];
    for (const value of [names.one, names.other, ...(names.aliases ?? [])]) {
      for (const token of rawTokens(value)) ingredientTokens.add(token);
    }
  }
  return searchTokens(query).filter((token) => !ingredientTokens.has(token)).join(' ');
}

function filterUnresolvedTerms(
  unknown: string[],
  recipes: Recipe[],
  templates: CookingTemplate[],
  lang: Lang,
  semanticMatches: OfflineSearchResult['semanticMatches'],
): string[] {
  const intentVocabulary = new Set<string>();
  for (const recipe of recipes) {
    for (const token of searchTokens([recipe.title[lang], recipe.description[lang], recipe.cuisine?.[lang] ?? ''].join(' '))) {
      intentVocabulary.add(token);
    }
  }
  for (const template of templates) {
    for (const token of searchTokens([template.title[lang], template.description[lang], ...template.keywords[lang]].join(' '))) {
      intentVocabulary.add(token);
    }
  }
  const coveredTokens = new Set(semanticMatches.flatMap((match) => rawTokens(match.matchedPhrase)));
  return unknown.filter((phrase) => {
    const raw = rawTokens(phrase);
    if (raw.length > 0 && raw.every((token) => coveredTokens.has(token))) return false;
    const tokens = searchTokens(phrase);
    return tokens.some((token) => !intentVocabulary.has(token) && !coveredTokens.has(token));
  });
}

export function buildRecipeTextBoosts(
  query: string,
  recipes: Recipe[],
  ingredientById: Map<string, Ingredient>,
  lang: Lang,
): Map<string, number> {
  const normalizedQuery = normalizeForSearch(query);
  const tokens = searchTokens(query);
  const result = new Map<string, number>();
  if (!normalizedQuery || tokens.length === 0) return result;

  for (const recipe of recipes) {
    const ingredientWords = recipe.ingredients.flatMap((entry) => {
      const ingredient = ingredientById.get(entry.ingredientId);
      if (!ingredient) return [entry.ingredientId];
      const names = ingredient.names[lang];
      return [names.one, names.other, ...(names.aliases ?? [])];
    });
    const corpusParts = [
      recipe.title[lang],
      recipe.description[lang],
      recipe.cuisine?.[lang] ?? '',
      ...recipe.dietTags,
      ...recipe.tools,
      ...ingredientWords,
    ];
    const corpus = normalizeForSearch(corpusParts.join(' '));
    const corpusTokens = new Set(searchTokens(corpus));
    let score = 0;

    if (normalizedQuery.length >= 4 && corpus.includes(normalizedQuery)) score += 48;
    for (const token of tokens) {
      if (corpusTokens.has(token)) {
        score += 12;
        continue;
      }
      if (token.length >= 5 && hasCloseToken(token, corpusTokens)) score += 5;
    }
    const title = normalizeForSearch(recipe.title[lang]);
    if (tokens.some((token) => title.includes(token))) score += 12;
    const cuisine = normalizeForSearch(recipe.cuisine?.[lang] ?? '');
    if (cuisine && tokens.some((token) => cuisine.includes(token))) score += 14;

    score = Math.min(60, score);
    if (score >= 12) result.set(recipe.id, score);
  }
  return result;
}

function buildTemplateSuggestions(args: {
  query: string;
  lang: Lang;
  templates: CookingTemplate[];
  ingredientById: Map<string, Ingredient>;
  queryIngredientIds: string[];
  availableIds: string[];
  constraints: OfflineSearchResult['constraints'];
  semanticTemplateIds: Set<string>;
}): TemplateSuggestion[] {
  const queryTokens = new Set(searchTokens(args.query));
  const querySet = new Set(args.queryIngredientIds);
  const available = args.availableIds
    .map((id) => args.ingredientById.get(id))
    .filter((item): item is Ingredient => Boolean(item));

  const suggestions: TemplateSuggestion[] = [];
  for (const template of args.templates) {
    if (!templateFitsConstraints(template, args.constraints)) continue;
    const required = template.requiredIngredientIds ?? [];
    if (required.some((id) => !args.availableIds.includes(id))) continue;

    const requiredSet = new Set(required);
    const accepted = available.filter((ingredient) => requiredSet.has(ingredient.id) || template.acceptedCategories.includes(ingredient.category));
    if (args.queryIngredientIds.length > 0 && !accepted.some((ingredient) => querySet.has(ingredient.id))) continue;

    const selected = selectTemplateIngredients(template, accepted, querySet);
    if (selected.length < template.minimumIngredients) continue;

    const keywordHits = template.keywords[args.lang]
      .flatMap(searchTokens)
      .filter((keyword) => queryTokens.has(keyword)).length;
    const queryHits = selected.filter((ingredient) => querySet.has(ingredient.id)).length;
    let score = selected.length * 7 + queryHits * 14 + Math.min(36, keywordHits * 12);
    if (required.length > 0) score += 8;
    if (args.constraints.onePan && template.tools.includes('pan')) score += 12;
    if (args.constraints.onePot && template.tools.includes('pot')) score += 12;
    if (args.constraints.maxMinutes && template.prepMin + template.cookMin <= args.constraints.maxMinutes) score += 8;
    if (args.constraints.fewDishes && nonBasicToolCount(template.tools) <= 1) score += 6;
    if (args.semanticTemplateIds.has(template.id)) score += 42;

    const labels = selected.map((ingredient) => ingredient.names[args.lang].one);
    const seasoning = available
      .filter((ingredient) => SEASONING_IDS.has(ingredient.id))
      .slice(0, 3)
      .map((ingredient) => ingredient.names[args.lang].one);
    const variables = {
      main: labels[0] ?? (args.lang === 'de' ? 'die Hauptzutat' : 'the main ingredient'),
      ingredients: joinNatural(labels, args.lang),
      seasoning: seasoning.length > 0
        ? joinNatural(seasoning, args.lang)
        : (args.lang === 'de' ? 'Salz, Pfeffer und passenden Gewürzen' : 'salt, pepper and suitable spices'),
    };

    suggestions.push({
      id: template.id,
      templateId: template.id,
      title: template.title[args.lang],
      description: fill(template.description[args.lang], variables),
      ingredientIds: selected.map((ingredient) => ingredient.id),
      ingredientLabels: labels,
      tools: template.tools,
      prepMin: template.prepMin,
      cookMin: template.cookMin,
      difficulty: template.difficulty,
      score,
      reason: reasonForTemplate(queryHits, selected.length, args.lang),
      steps: [...template.steps]
        .sort((a, b) => a.order - b.order)
        .map((step) => ({
          ...step,
          title: fill(step.title[args.lang], variables),
          text: fill(step.text[args.lang], variables),
          cue: step.cue ? fill(step.cue[args.lang], variables) : undefined,
          warning: step.warning ? fill(step.warning[args.lang], variables) : undefined,
        })),
      safety: template.safety?.[args.lang],
    });
  }

  return suggestions.sort((a, b) => b.score - a.score).slice(0, 4);
}

function selectTemplateIngredients(
  template: CookingTemplate,
  accepted: Ingredient[],
  querySet: Set<string>,
): Ingredient[] {
  const requiredSet = new Set(template.requiredIngredientIds ?? []);
  return [...accepted]
    .sort((a, b) => priority(b) - priority(a))
    .filter((ingredient, index, list) => list.findIndex((item) => item.id === ingredient.id) === index)
    .slice(0, template.maximumIngredients);

  function priority(ingredient: Ingredient): number {
    if (requiredSet.has(ingredient.id)) return 100;
    if (querySet.has(ingredient.id)) return 80;
    if (SEASONING_IDS.has(ingredient.id)) return 10;
    return 40;
  }
}

function templateFitsConstraints(template: CookingTemplate, constraints: OfflineSearchResult['constraints']): boolean {
  const total = template.prepMin + template.cookMin;
  if (constraints.noOven && template.tools.includes('oven')) return false;
  if (constraints.maxMinutes && total > constraints.maxMinutes * 1.25) return false;
  const nonBasic = template.tools.filter((tool) => !BASIC_TOOLS.has(tool));
  if (constraints.onePan && (!template.tools.includes('pan') || !nonBasic.every((tool) => tool === 'pan'))) return false;
  if (constraints.onePot && (!template.tools.includes('pot') || !nonBasic.every((tool) => tool === 'pot'))) return false;
  return true;
}

function nonBasicToolCount(tools: Tool[]): number {
  return tools.filter((tool) => !BASIC_TOOLS.has(tool)).length;
}

function reasonForTemplate(queryHits: number, selectedCount: number, lang: Lang): string {
  if (lang === 'de') {
    if (queryHits > 0) return `Nutzt ${queryHits} deiner eingegebenen Zutaten und ${selectedCount} passende Zutaten insgesamt.`;
    return `Flexible Idee mit ${selectedCount} Zutaten aus deinem Vorrat.`;
  }
  if (queryHits > 0) return `Uses ${queryHits} entered ingredients and ${selectedCount} suitable ingredients in total.`;
  return `Flexible idea using ${selectedCount} pantry ingredients.`;
}

function fill(text: string, variables: Record<string, string>): string {
  return text.replace(/\{(main|ingredients|seasoning)\}/g, (_, key: string) => variables[key] ?? '');
}

function joinNatural(values: string[], lang: Lang): string {
  const uniqueValues = unique(values.filter(Boolean));
  if (uniqueValues.length === 0) return lang === 'de' ? 'deine Zutaten' : 'your ingredients';
  if (uniqueValues.length === 1) return uniqueValues[0];
  const conjunction = lang === 'de' ? ' und ' : ' and ';
  return `${uniqueValues.slice(0, -1).join(', ')}${conjunction}${uniqueValues.at(-1)}`;
}

function rawTokens(value: string): string[] {
  return normalizeForSearch(value).split(' ').filter((token) => token.length >= 2);
}

function searchTokens(value: string): string[] {
  return normalizeForSearch(value)
    .split(' ')
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
}

function normalizeForSearch(value: string): string {
  return normalize(value)
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasCloseToken(token: string, corpusTokens: Set<string>): boolean {
  for (const candidate of corpusTokens) {
    if (Math.abs(token.length - candidate.length) > 1) continue;
    if (levenshtein(token, candidate) <= 1) return true;
  }
  return false;
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}
