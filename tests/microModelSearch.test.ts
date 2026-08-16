import { describe, expect, it } from 'vitest';
import { loadBundledCorePack } from '@/content/bundledPack';
import smartManifestRaw from '@/content/packs/development/smart-search-starter/manifest.json';
import smartContentsRaw from '@/content/packs/development/smart-search-starter/contents.json';
import { validateManifest, validatePayload } from '@/content/validatePack';
import { emptyTaste } from '@/domain/taste/taste';
import { MicroModelSearchEngine } from '@/search/MicroModelSearchEngine';
import { predictWithModel } from '@/search/MicroModelRuntime';

const core = loadBundledCorePack();
const smart = validatePayload(smartContentsRaw, validateManifest(smartManifestRaw));
const model = smart.searchModels[0]!;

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

describe('quantized micro search model', () => {
  it('recognizes a paraphrase not copied from the concept phrase list', () => {
    const prediction = predictWithModel('weißes soja ding in würfeln', model);
    expect(prediction?.conceptId).toBe('concept-tofu-description');
    expect(prediction?.score).toBeGreaterThan(0.45);
  });

  it('rejects unrelated device text', () => {
    expect(predictWithModel('Laptop kaufen und Bildschirm anschließen', model)).toBeNull();
  });

  it('feeds model targets back through deterministic recipe matching', async () => {
    const result = await new MicroModelSearchEngine().search({
      ...baseRequest,
      query: 'gelbe gebogene frucht für etwas schnelles',
    });

    expect(result.queryIngredientIds).toContain('banana');
    expect(result.searchMode).toBe('micro-model');
    expect(result.semanticMatches.some((match) => match.conceptId === 'concept-banana-description')).toBe(true);
  });
});
