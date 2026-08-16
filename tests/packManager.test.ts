import { describe, expect, it } from 'vitest';
import rawManifest from '@/content/packs/development/turkish-alltag/manifest.json';
import rawContents from '@/content/packs/development/turkish-alltag/contents.json';
import rawRegistry from '@/content/registry/developmentRegistry.json';
import knowledgeManifest from '@/content/packs/development/food-knowledge-starter/manifest.json';
import knowledgeContents from '@/content/packs/development/food-knowledge-starter/contents.json';
import smartSearchManifest from '@/content/packs/development/smart-search-starter/manifest.json';
import smartSearchContents from '@/content/packs/development/smart-search-starter/contents.json';
import { ContentRepository } from '@/content/ContentRepository';
import { PackManager } from '@/content/registry/PackManager';
import type { PackTransport } from '@/content/registry/PackTransport';
import { validateRegistry } from '@/content/registry/validateRegistry';
import { MemoryAdapter } from '@/storage/memory';

class MapTransport implements PackTransport {
  constructor(private readonly documents: Record<string, string>) {}

  async fetchText(url: string): Promise<string> {
    const value = this.documents[url];
    if (value === undefined) throw new Error(`Missing test document ${url}`);
    return value;
  }
}

describe('PackManager', () => {
  it('downloads, validates and installs a cuisine pack into the offline repository', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    const repository = new ContentRepository(storage);
    await repository.initialize();
    const registry = validateRegistry(rawRegistry);
    const entry = registry.packs.find((pack) => pack.id === rawManifest.id)!;
    const transport = new MapTransport({
      [entry.manifestUrl]: JSON.stringify(rawManifest),
      [entry.contentsUrl]: JSON.stringify(rawContents),
    });
    const expectedHash = rawManifest.checksum.replace('sha256:', '');
    const manager = new PackManager(storage, repository, transport, async () => expectedHash, '1.0.0');

    await manager.install(entry);
    const loaded = await repository.loadEnabledContent();

    expect(loaded.manifests.some((manifest) => manifest.id === rawManifest.id)).toBe(true);
    expect(loaded.recipes.some((recipe) => recipe.id === 'menemen-simple')).toBe(true);
    expect(loaded.ingredients.some((ingredient) => ingredient.id === 'bulgur')).toBe(true);
  });

  it('installs a knowledge pack that enriches existing ingredients and adds tips', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    const repository = new ContentRepository(storage);
    await repository.initialize();
    const registry = validateRegistry(rawRegistry);
    const entry = registry.packs.find((pack) => pack.id === knowledgeManifest.id)!;
    const transport = new MapTransport({
      [entry.manifestUrl]: JSON.stringify(knowledgeManifest),
      [entry.contentsUrl]: JSON.stringify(knowledgeContents),
    });
    const expectedHash = knowledgeManifest.checksum.replace('sha256:', '');
    const manager = new PackManager(storage, repository, transport, async () => expectedHash, '1.0.0');

    await manager.install(entry);
    const loaded = await repository.loadEnabledContent();

    expect(loaded.ingredientKnowledge.some((item) => item.ingredientId === 'banana')).toBe(true);
    expect(loaded.tips.some((item) => item.id === 'bread-freeze-portions')).toBe(true);
  });

  it('installs a semantic-search pack and exposes its offline concepts', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    const repository = new ContentRepository(storage);
    await repository.initialize();
    const registry = validateRegistry(rawRegistry);
    const entry = registry.packs.find((pack) => pack.id === smartSearchManifest.id)!;
    const transport = new MapTransport({
      [entry.manifestUrl]: JSON.stringify(smartSearchManifest),
      [entry.contentsUrl]: JSON.stringify(smartSearchContents),
    });
    const expectedHash = smartSearchManifest.checksum.replace('sha256:', '');
    const manager = new PackManager(storage, repository, transport, async () => expectedHash, '1.0.0');

    await manager.install(entry);
    const loaded = await repository.loadEnabledContent();

    expect(loaded.searchConcepts.length).toBe(smartSearchManifest.searchConceptCount);
    expect(loaded.searchConcepts.some((item) => item.id === 'concept-tofu-description')).toBe(true);
    expect(loaded.searchModels.length).toBe(smartSearchManifest.searchModelCount);
    expect(loaded.searchModels[0]?.kind).toBe('hashed-linear-v1');
  });

  it('rejects a checksum mismatch without storing a partial pack', async () => {
    const storage = new MemoryAdapter();
    await storage.init();
    const repository = new ContentRepository(storage);
    await repository.initialize();
    const registry = validateRegistry(rawRegistry);
    const entry = registry.packs.find((pack) => pack.id === rawManifest.id)!;
    const transport = new MapTransport({
      [entry.manifestUrl]: JSON.stringify(rawManifest),
      [entry.contentsUrl]: JSON.stringify(rawContents),
    });
    const manager = new PackManager(storage, repository, transport, async () => 'not-the-real-hash', '1.0.0');

    await expect(manager.install(entry)).rejects.toThrow(/Checksum/);
    expect(await storage.getContentPack(rawManifest.id)).toBeNull();
  });
});
