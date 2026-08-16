import { describe, expect, it } from 'vitest';
import { ContentRepository } from '@/content/ContentRepository';
import { loadBundledCorePack } from '@/content/bundledPack';
import germanManifestRaw from '@/content/packs/development/german-everyday/manifest.json';
import germanContentsRaw from '@/content/packs/development/german-everyday/contents.json';
import { validateManifest, validatePayload } from '@/content/validatePack';
import { emptyTaste } from '@/domain/taste/taste';
import { searchOfflineBasic } from '@/search/BasicSearchEngine';
import { MemoryAdapter } from '@/storage/memory';

const core = loadBundledCorePack();
const manifest = validateManifest(germanManifestRaw);
const payload = validatePayload(germanContentsRaw, manifest);

describe('German and Central European content pack', () => {
  it('contains bilingual beginner-safe recipes and matching manifest counts', () => {
    expect(payload.recipes).toHaveLength(8);
    expect(payload.ingredients).toHaveLength(5);
    expect(payload.ingredientKnowledge).toHaveLength(3);
    expect(payload.tips).toHaveLength(2);
    expect(payload.searchConcepts).toHaveLength(6);
    expect(manifest.recipeCount).toBe(payload.recipes.length);
    expect(manifest.ingredientCount).toBe(payload.ingredients.length);

    for (const recipe of payload.recipes) {
      expect(recipe.title.de.length).toBeGreaterThan(0);
      expect(recipe.title.en.length).toBeGreaterThan(0);
      expect(recipe.steps.length).toBeGreaterThanOrEqual(3);
      expect(recipe.storage.de.length).toBeGreaterThan(0);
      expect(recipe.storage.en.length).toBeGreaterThan(0);
      expect(recipe.reheating.de.length).toBeGreaterThan(0);
      expect(recipe.reheating.en.length).toBeGreaterThan(0);
    }
  });

  it('installs through the same repository used by remote packs', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    const repository = new ContentRepository(storage);
    await repository.initialize();

    await repository.installPack(manifest, payload, 'downloaded');
    const content = await repository.loadEnabledContent();

    expect(content.manifests.map((item) => item.id)).toContain(manifest.id);
    expect(content.recipes.some((recipe) => recipe.id === 'german-cheese-spaetzle')).toBe(true);
    expect(content.ingredients.some((ingredient) => ingredient.id === 'sauerkraut')).toBe(true);
    expect(content.tips.some((tip) => tip.id === 'tip-altbrot-retten')).toBe(true);
  });

  it('makes cuisine-specific wording searchable without a cloud model', () => {
    const result = searchOfflineBasic({
      query: 'Ich möchte Käsespätzle mit Zwiebeln.',
      lang: 'de',
      ingredients: [...core.payload.ingredients, ...payload.ingredients],
      recipes: [...core.payload.recipes, ...payload.recipes],
      templates: core.payload.templates,
      searchConcepts: payload.searchConcepts,
      searchModels: [],
      pantry: [],
      settings: { allergens: [], dietTags: [] },
      taste: emptyTaste(),
      history: [],
      todayIso: '2026-08-03',
    });

    expect(result.recipeMatches[0]?.recipe.id).toBe('german-cheese-spaetzle');
    expect(result.semanticMatches.some((match) => match.conceptId === 'concept-german-cheese-spaetzle')).toBe(true);
  });
});
