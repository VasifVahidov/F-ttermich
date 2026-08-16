import { normalize } from '@/domain/parsing/parser';
import type { Lang, SearchConcept } from '@/domain/types';
import type { SemanticConceptMatch } from '@/search/types';

const DEFAULT_THRESHOLD = 0.64;
const MAX_MATCHES = 5;

/**
 * Resolve descriptive wording against a small downloaded vocabulary pack.
 * This is deterministic and Expo-Go-compatible. It deliberately returns
 * canonical ids only; recipe matching and food-safety rules remain authoritative.
 */
export function resolveSearchConcepts(
  query: string,
  concepts: SearchConcept[],
  lang: Lang,
): SemanticConceptMatch[] {
  const normalizedQuery = normalizeForConcept(query);
  if (normalizedQuery.length < 3 || concepts.length === 0) return [];

  const queryTokens = tokens(normalizedQuery);
  const scored: SemanticConceptMatch[] = [];

  for (const concept of concepts) {
    let bestScore = 0;
    let bestPhrase = '';
    const phraseCandidates = unique([
      ...(concept.phrases[lang] ?? []),
      ...(concept.phrases[lang === 'de' ? 'en' : 'de'] ?? []),
      concept.label[lang],
    ]);

    for (const phrase of phraseCandidates) {
      const normalizedPhrase = normalizeForConcept(phrase);
      if (!normalizedPhrase) continue;
      const score = conceptSimilarity(normalizedQuery, queryTokens, normalizedPhrase);
      if (score > bestScore) {
        bestScore = score;
        bestPhrase = phrase;
      }
    }

    const threshold = concept.minimumScore ?? DEFAULT_THRESHOLD;
    if (bestScore < threshold) continue;

    scored.push({
      conceptId: concept.id,
      kind: concept.kind,
      label: concept.label[lang],
      matchedPhrase: bestPhrase,
      score: round(bestScore),
      ingredientIds: concept.ingredientIds ?? [],
      recipeIds: concept.recipeIds ?? [],
      templateIds: concept.templateIds ?? [],
      constraints: concept.constraints ?? {},
    });
  }

  // Keep the strongest concept for identical targets to avoid repeated badges.
  const deduped = new Map<string, SemanticConceptMatch>();
  for (const match of scored.sort((a, b) => b.score - a.score)) {
    const targetKey = [
      match.kind,
      ...match.ingredientIds,
      ...match.recipeIds,
      ...match.templateIds,
      ...Object.keys(match.constraints).sort(),
    ].join('|');
    if (!deduped.has(targetKey)) deduped.set(targetKey, match);
  }

  return [...deduped.values()].slice(0, MAX_MATCHES);
}

function conceptSimilarity(query: string, queryTokens: string[], phrase: string): number {
  if (query === phrase) return 1;
  if (query.includes(phrase)) {
    const coverage = phrase.length / Math.max(phrase.length, query.length);
    return Math.min(0.99, 0.9 + coverage * 0.09);
  }
  if (phrase.includes(query) && query.length >= 6) {
    const coverage = query.length / phrase.length;
    return 0.72 + coverage * 0.18;
  }

  const phraseTokens = tokens(phrase);
  if (phraseTokens.length === 0 || queryTokens.length === 0) return 0;

  const querySet = new Set(queryTokens);
  const phraseSet = new Set(phraseTokens);
  const overlap = [...phraseSet].filter((token) => querySet.has(token)).length;
  const recall = overlap / phraseSet.size;
  const precision = overlap / querySet.size;
  const union = new Set([...querySet, ...phraseSet]).size;
  const jaccard = union === 0 ? 0 : overlap / union;
  const trigram = diceCoefficient(characterNgrams(query, 3), characterNgrams(phrase, 3));
  const closeWord = fuzzyTokenCoverage(queryTokens, phraseTokens);

  // Phrase recall matters most: extra conversational words in the query should
  // not hurt a good semantic phrase match too much.
  return Math.min(1, recall * 0.5 + precision * 0.12 + jaccard * 0.08 + trigram * 0.2 + closeWord * 0.1);
}

function fuzzyTokenCoverage(queryTokens: string[], phraseTokens: string[]): number {
  let covered = 0;
  for (const phraseToken of phraseTokens) {
    if (queryTokens.some((queryToken) => tokenClose(queryToken, phraseToken))) covered += 1;
  }
  return covered / Math.max(1, phraseTokens.length);
}

function tokenClose(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length < 5 || b.length < 5) return false;
  if (a.startsWith(b) || b.startsWith(a)) return true;
  return editDistanceAtMostOne(a, b);
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (a.length > b.length) i += 1;
    else if (b.length > a.length) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  if (i < a.length || j < b.length) edits += 1;
  return edits <= 1;
}

function characterNgrams(value: string, size: number): Set<string> {
  const compact = ` ${value.replace(/\s+/g, ' ')} `;
  const result = new Set<string>();
  for (let index = 0; index <= compact.length - size; index += 1) {
    result.add(compact.slice(index, index + size));
  }
  return result;
}

function diceCoefficient(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let overlap = 0;
  for (const item of a) if (b.has(item)) overlap += 1;
  return (2 * overlap) / (a.size + b.size);
}

function tokens(value: string): string[] {
  return value.split(' ').filter((token) => token.length >= 2);
}

function normalizeForConcept(value: string): string {
  return normalize(value)
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
