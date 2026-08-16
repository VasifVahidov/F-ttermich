import { describe, expect, it } from 'vitest';
import { loadBundledCorePack } from '@/content/bundledPack';
import smartManifestRaw from '@/content/packs/development/smart-search-starter/manifest.json';
import smartContentsRaw from '@/content/packs/development/smart-search-starter/contents.json';
import { validateManifest, validatePayload } from '@/content/validatePack';
import { emptyTaste } from '@/domain/taste/taste';
import { searchOfflineBasic } from '@/search/BasicSearchEngine';

const core = loadBundledCorePack();
const smartManifest = validateManifest(smartManifestRaw);
const smart = validatePayload(smartContentsRaw, smartManifest);

const baseRequest = {
  lang: 'de' as const,
  ingredients: core.payload.ingredients,
  recipes: core.payload.recipes,
  templates: core.payload.templates,
  searchConcepts: smart.searchConcepts,
  searchModels: smart.searchModels,
  pantry: [],
  settings: { allergens: [], dietTags: [] },
  taste: emptyTaste(),
  history: [],
  todayIso: '2026-08-03',
};

describe('downloadable semantic search vocabulary', () => {
  it('maps a natural description to a canonical ingredient offline', () => {
    const result = searchOfflineBasic({
      ...baseRequest,
      query: 'Ich habe weiße Würfel aus Soja und nur eine Pfanne.',
    });

    expect(result.queryIngredientIds).toContain('tofu');
    expect(result.constraints.onePan).toBe(true);
    expect(result.searchMode).toBe('semantic-pack');
    expect(result.semanticMatches.some((match) => match.conceptId === 'concept-tofu-description')).toBe(true);
  });

  it('boosts a described dish without pretending its ingredients are owned', () => {
    const result = searchOfflineBasic({
      ...baseRequest,
      query: 'Ich möchte ein warmes cremiges Frühstück.',
    });

    expect(result.recipeMatches[0]?.recipe.id).toBe('haferbrei');
    expect(result.queryIngredientIds).toHaveLength(0);
  });

  it('does not map unrelated non-food text', () => {
    const result = searchOfflineBasic({ ...baseRequest, query: 'USB Kabel und Monitor' });

    expect(result.semanticMatches).toHaveLength(0);
    expect(result.queryIngredientIds).toHaveLength(0);
    expect(result.unresolvedTerms.length).toBeGreaterThan(0);
  });
});
