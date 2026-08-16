import { describe, expect, it } from 'vitest';
import { ContentRepository } from '@/content/ContentRepository';
import { MemoryAdapter } from '@/storage/memory';
import type { ContentPackManifest, ContentPackPayload } from '@/content/types';

describe('ContentRepository', () => {
  it('bootstraps the bundled core pack into storage', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    const repository = new ContentRepository(storage);

    const content = await repository.loadEnabledContent();
    const packs = await storage.listContentPacks();

    expect(packs).toHaveLength(1);
    expect(packs[0].manifest.id).toBe('pack.alltag-grundlagen');
    expect(content.ingredients.length).toBeGreaterThan(0);
    expect(content.recipes.length).toBeGreaterThan(0);
    expect(content.templates.length).toBeGreaterThan(0);
    expect(content.ingredientKnowledge.length).toBeGreaterThan(0);
    expect(content.tips.length).toBeGreaterThan(0);
  });

  it('loads a second pack that references core ingredients', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    const repository = new ContentRepository(storage);
    await repository.initialize();

    const manifest: ContentPackManifest = {
      schemaVersion: 1,
      id: 'pack.test-cuisine',
      type: 'cuisine',
      title: { de: 'Testküche', en: 'Test cuisine' },
      version: '1.0.0',
      languages: ['de', 'en'],
      recipeCount: 1,
      ingredientCount: 0,
      templateCount: 0,
      license: 'CC0',
      attribution: 'Test',
      checksum: 'test',
      bundled: false,
      minimumAppVersion: '0.1.0',
      dependencies: [{ packId: 'pack.alltag-grundlagen', minimumVersion: '1.0.0' }],
    };
    const payload: ContentPackPayload = {
      schemaVersion: 1,
      packId: manifest.id,
      version: manifest.version,
      ingredients: [],
      recipes: [{
        id: 'test-rice',
        title: { de: 'Testreis', en: 'Test rice' },
        description: { de: 'Test', en: 'Test' },
        cuisine: { de: 'Test', en: 'Test' },
        dietTags: [],
        allergens: [],
        tools: ['pot'],
        prepMin: 1,
        cookMin: 10,
        baseServings: 1,
        difficulty: 'easy',
        ingredients: [{ ingredientId: 'rice', required: true, amountPerServing: 100, unit: 'g' }],
        steps: [{ id: 'one', order: 1, title: { de: 'Kochen', en: 'Cook' }, text: { de: 'Kochen.', en: 'Cook.' } }],
        storage: { de: 'Kühl lagern.', en: 'Keep chilled.' },
        reheating: { de: 'Gut erhitzen.', en: 'Heat thoroughly.' },
        packId: manifest.id,
        version: 1,
      }],
      templates: [],
      ingredientKnowledge: [],
      tips: [],
      searchConcepts: [],
      searchModels: [],
      barcodeProducts: [],
      substitutionRules: [],
    };

    await repository.installPack(manifest, payload, 'imported');
    const content = await repository.loadEnabledContent();

    expect(content.manifests.map((m) => m.id)).toContain(manifest.id);
    expect(content.recipes.some((r) => r.id === 'test-rice')).toBe(true);
  });
});
