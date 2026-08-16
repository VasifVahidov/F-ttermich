import { loadBundledCorePack } from '@/content/bundledPack';
import { barcodeLookupKeys } from '@/domain/barcode';
import type {
  ContentPackManifest,
  ContentPackPayload,
  InstalledContentPack,
  LoadedContent,
} from '@/content/types';
import { validateManifest, validatePayload } from '@/content/validatePack';
import type { BarcodeProduct, CookingTemplate, Ingredient, IngredientKnowledge, MicroSearchModel, Recipe, SearchConcept, TipContent } from '@/domain/types';
import type { StorageAdapter } from '@/storage/adapter';

/**
 * Local content repository.
 *
 * Part 2 stores complete packs in the local database. On a fresh install the
 * bundled core JSON is imported once, and from then on the application reads
 * the same database path that future downloaded packs will use.
 */
export class ContentRepository {
  constructor(private readonly storage: StorageAdapter) {}

  async initialize(): Promise<void> {
    await this.bootstrapBundledCorePack();
  }

  async loadEnabledContent(): Promise<LoadedContent> {
    await this.initialize();
    const installed = await this.storage.listContentPacks({ enabledOnly: true });
    const validated = installed.map(validateInstalledPack);
    return mergePacks(validated);
  }

  async listInstalledPacks(): Promise<InstalledContentPack[]> {
    await this.initialize();
    return this.storage.listContentPacks();
  }

  async installPack(
    manifestValue: unknown,
    payloadValue: unknown,
    source: InstalledContentPack['source'] = 'imported',
  ): Promise<void> {
    await this.initialize();
    const manifest = validateManifest(manifestValue);
    const payload = validatePayload(payloadValue, manifest);

    // Validate the complete would-be catalog before changing persistent state.
    // This catches duplicate recipe ids, unavailable ingredients and dependency
    // conflicts while the previously installed version is still untouched.
    const currentlyEnabled = await this.storage.listContentPacks({ enabledOnly: true });
    const candidate: InstalledContentPack = {
      manifest,
      payload,
      source,
      enabled: true,
      installedAt: new Date().toISOString(),
    };
    mergePacks([
      ...currentlyEnabled.filter((pack) => pack.manifest.id !== manifest.id),
      candidate,
    ].map(validateInstalledPack));

    await this.storage.installContentPack({ manifest, payload, source, enabled: true });
  }

  async setPackEnabled(packId: string, enabled: boolean): Promise<void> {
    const pack = await this.storage.getContentPack(packId);
    if (!pack) throw new Error(`Content pack not installed: ${packId}`);
    if (pack.manifest.bundled && !enabled) {
      throw new Error('The bundled core pack cannot be disabled.');
    }
    await this.storage.setContentPackEnabled(packId, enabled);
  }

  async removePack(packId: string): Promise<void> {
    const pack = await this.storage.getContentPack(packId);
    if (!pack) return;
    if (pack.manifest.bundled) {
      throw new Error('The bundled core pack cannot be removed.');
    }

    const enabled = await this.storage.listContentPacks({ enabledOnly: true });
    const dependent = enabled.find((candidate) =>
      candidate.manifest.id !== packId
      && (candidate.manifest.dependencies ?? []).some((dependency) => dependency.packId === packId),
    );
    if (dependent) {
      throw new Error(`${packId} cannot be removed because ${dependent.manifest.id} depends on it.`);
    }

    await this.storage.removeContentPack(packId);
  }

  private async bootstrapBundledCorePack(): Promise<void> {
    const bundled = loadBundledCorePack();
    const existing = await this.storage.getContentPack(bundled.manifest.id);

    if (
      existing
      && existing.manifest.version === bundled.manifest.version
      && existing.payload.version === bundled.payload.version
    ) {
      if (!existing.enabled) {
        await this.storage.setContentPackEnabled(bundled.manifest.id, true);
      }
      return;
    }

    await this.storage.installContentPack({
      manifest: bundled.manifest,
      payload: bundled.payload,
      source: 'bundled',
      enabled: true,
      installedAt: existing?.installedAt,
    });
  }
}

function validateInstalledPack(pack: InstalledContentPack): InstalledContentPack {
  const manifest = validateManifest(pack.manifest);
  const payload = validatePayload(pack.payload, manifest);
  return { ...pack, manifest, payload };
}

function mergePacks(packs: InstalledContentPack[]): LoadedContent {
  const ingredients = new Map<string, Ingredient>();
  const recipes = new Map<string, Recipe>();
  const templates = new Map<string, CookingTemplate>();
  const ingredientKnowledge = new Map<string, IngredientKnowledge>();
  const tips = new Map<string, TipContent>();
  const searchConcepts = new Map<string, SearchConcept>();
  const searchModels = new Map<string, MicroSearchModel>();
  const barcodeProducts = new Map<string, BarcodeProduct>();
  const barcodeOwners = new Map<string, string>();
  const manifests: ContentPackManifest[] = [];

  for (const pack of packs) {
    manifests.push(pack.manifest);
    mergeIngredients(ingredients, pack.payload.ingredients, pack.manifest);
    mergeRecipes(recipes, pack.payload.recipes, pack.manifest);
    mergeTemplates(templates, pack.payload.templates, pack.manifest);
    mergeIngredientKnowledge(ingredientKnowledge, pack.payload.ingredientKnowledge, pack.manifest);
    mergeTips(tips, pack.payload.tips, pack.manifest);
    mergeSearchConcepts(searchConcepts, pack.payload.searchConcepts ?? [], pack.manifest);
    mergeSearchModels(searchModels, pack.payload.searchModels ?? [], pack.manifest);
    mergeBarcodeProducts(barcodeProducts, barcodeOwners, pack.payload.barcodeProducts ?? [], pack.manifest);
  }

  validateDependencies(packs);
  validateMergedReferences(ingredients, recipes, templates, ingredientKnowledge, searchConcepts, searchModels, barcodeProducts);

  return {
    manifests,
    ingredients: [...ingredients.values()],
    recipes: [...recipes.values()],
    templates: [...templates.values()],
    ingredientKnowledge: [...ingredientKnowledge.values()],
    tips: [...tips.values()],
    searchConcepts: [...searchConcepts.values()],
    searchModels: [...searchModels.values()],
    barcodeProducts: [...barcodeProducts.values()],
  };
}


function validateDependencies(packs: InstalledContentPack[]): void {
  const byId = new Map(packs.map((pack) => [pack.manifest.id, pack.manifest]));
  for (const pack of packs) {
    for (const dependency of pack.manifest.dependencies ?? []) {
      const installed = byId.get(dependency.packId);
      if (!installed) {
        throw new Error(`Pack ${pack.manifest.id} requires ${dependency.packId}`);
      }
      if (dependency.minimumVersion && compareSemver(installed.version, dependency.minimumVersion) < 0) {
        throw new Error(
          `Pack ${pack.manifest.id} requires ${dependency.packId} >= ${dependency.minimumVersion}; installed ${installed.version}`,
        );
      }
    }
  }
}

function validateMergedReferences(
  ingredients: Map<string, Ingredient>,
  recipes: Map<string, Recipe>,
  templates: Map<string, CookingTemplate>,
  ingredientKnowledge: Map<string, IngredientKnowledge>,
  searchConcepts: Map<string, SearchConcept>,
  searchModels: Map<string, MicroSearchModel>,
  barcodeProducts: Map<string, BarcodeProduct>,
): void {
  for (const recipe of recipes.values()) {
    for (const recipeIngredient of recipe.ingredients) {
      if (!ingredients.has(recipeIngredient.ingredientId)) {
        throw new Error(
          `Recipe ${recipe.id} references unavailable ingredient ${recipeIngredient.ingredientId}`,
        );
      }
    }
  }
  for (const template of templates.values()) {
    for (const ingredientId of template.requiredIngredientIds ?? []) {
      if (!ingredients.has(ingredientId)) {
        throw new Error(`Template ${template.id} references unavailable ingredient ${ingredientId}`);
      }
    }
  }
  for (const knowledge of ingredientKnowledge.values()) {
    if (!ingredients.has(knowledge.ingredientId)) {
      throw new Error(`Ingredient knowledge references unavailable ingredient ${knowledge.ingredientId}`);
    }
    for (const ingredientId of knowledge.pairingIngredientIds ?? []) {
      if (!ingredients.has(ingredientId)) {
        throw new Error(`Ingredient knowledge ${knowledge.ingredientId} references unavailable pairing ${ingredientId}`);
      }
    }
  }
  for (const concept of searchConcepts.values()) {
    for (const ingredientId of concept.ingredientIds ?? []) {
      if (!ingredients.has(ingredientId)) {
        throw new Error(`Search concept ${concept.id} references unavailable ingredient ${ingredientId}`);
      }
    }
    for (const recipeId of concept.recipeIds ?? []) {
      if (!recipes.has(recipeId)) {
        throw new Error(`Search concept ${concept.id} references unavailable recipe ${recipeId}`);
      }
    }
    for (const templateId of concept.templateIds ?? []) {
      if (!templates.has(templateId)) {
        throw new Error(`Search concept ${concept.id} references unavailable template ${templateId}`);
      }
    }
  }
  for (const model of searchModels.values()) {
    for (const label of model.labels) {
      if (label !== model.unknownLabel && !searchConcepts.has(label)) {
        throw new Error(`Search model ${model.id} references unavailable concept ${label}`);
      }
    }
  }
  for (const product of barcodeProducts.values()) {
    if (!ingredients.has(product.ingredientId)) {
      throw new Error(`Barcode product ${product.id} references unavailable ingredient ${product.ingredientId}`);
    }
  }
}

function compareSemver(a: string, b: string): number {
  const av = a.split('.').map(Number);
  const bv = b.split('.').map(Number);
  for (let i = 0; i < 3; i += 1) {
    const diff = (av[i] ?? 0) - (bv[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function mergeIngredients(
  target: Map<string, Ingredient>,
  incoming: Ingredient[],
  manifest: ContentPackManifest,
): void {
  for (const ingredient of incoming) {
    const existing = target.get(ingredient.id);
    if (!existing) {
      target.set(ingredient.id, ingredient);
      continue;
    }

    // Ingredient-knowledge packs may extend an existing canonical ingredient.
    // Cuisine and recipe packs may not silently replace core definitions.
    if (manifest.type !== 'ingredient-knowledge') {
      throw new Error(`Duplicate ingredient id across enabled packs: ${ingredient.id}`);
    }

    target.set(ingredient.id, mergeIngredient(existing, ingredient));
  }
}

function mergeRecipes(
  target: Map<string, Recipe>,
  incoming: Recipe[],
  manifest: ContentPackManifest,
): void {
  for (const recipe of incoming) {
    if (target.has(recipe.id)) {
      throw new Error(`Duplicate recipe id across enabled packs: ${recipe.id} (${manifest.id})`);
    }
    target.set(recipe.id, recipe);
  }
}


function mergeTemplates(
  target: Map<string, CookingTemplate>,
  incoming: CookingTemplate[],
  manifest: ContentPackManifest,
): void {
  for (const template of incoming) {
    if (target.has(template.id)) {
      throw new Error(`Duplicate cooking template id across enabled packs: ${template.id} (${manifest.id})`);
    }
    target.set(template.id, template);
  }
}

function mergeIngredientKnowledge(
  target: Map<string, IngredientKnowledge>,
  incoming: IngredientKnowledge[],
  manifest: ContentPackManifest,
): void {
  for (const knowledge of incoming) {
    const existing = target.get(knowledge.ingredientId);
    if (!existing) {
      target.set(knowledge.ingredientId, knowledge);
      continue;
    }
    if (manifest.type !== 'ingredient-knowledge') {
      throw new Error(`Duplicate ingredient knowledge across enabled packs: ${knowledge.ingredientId}`);
    }
    target.set(knowledge.ingredientId, mergeKnowledge(existing, knowledge));
  }
}

function mergeTips(
  target: Map<string, TipContent>,
  incoming: TipContent[],
  manifest: ContentPackManifest,
): void {
  for (const tip of incoming) {
    if (target.has(tip.id)) {
      throw new Error(`Duplicate tip id across enabled packs: ${tip.id} (${manifest.id})`);
    }
    target.set(tip.id, tip);
  }
}

function mergeSearchConcepts(
  target: Map<string, SearchConcept>,
  incoming: SearchConcept[],
  manifest: ContentPackManifest,
): void {
  for (const concept of incoming) {
    if (target.has(concept.id)) {
      throw new Error(`Duplicate search concept id across enabled packs: ${concept.id} (${manifest.id})`);
    }
    target.set(concept.id, concept);
  }
}

function mergeSearchModels(
  target: Map<string, MicroSearchModel>,
  incoming: MicroSearchModel[],
  manifest: ContentPackManifest,
): void {
  for (const model of incoming) {
    if (target.has(model.id)) {
      throw new Error(`Duplicate search model id across enabled packs: ${model.id} (${manifest.id})`);
    }
    target.set(model.id, model);
  }
}


function mergeBarcodeProducts(
  target: Map<string, BarcodeProduct>,
  barcodeOwners: Map<string, string>,
  incoming: BarcodeProduct[],
  manifest: ContentPackManifest,
): void {
  for (const product of incoming) {
    if (target.has(product.id)) {
      throw new Error(`Duplicate barcode product id across enabled packs: ${product.id} (${manifest.id})`);
    }
    for (const barcode of product.barcodes) {
      for (const lookupKey of barcodeLookupKeys(barcode)) {
        const owner = barcodeOwners.get(lookupKey);
        if (owner && owner !== product.id) {
          throw new Error(`Equivalent barcode across enabled packs: ${barcode} (${owner}, ${product.id})`);
        }
        barcodeOwners.set(lookupKey, product.id);
      }
    }
    target.set(product.id, product);
  }
}

function mergeKnowledge(base: IngredientKnowledge, extension: IngredientKnowledge): IngredientKnowledge {
  return {
    ...base,
    ...extension,
    tags: extension.tags ?? base.tags,
    nutritionPer100g: { ...base.nutritionPer100g, ...extension.nutritionPer100g },
    storageTips: extension.storageTips ?? base.storageTips,
    pairingIngredientIds: extension.pairingIngredientIds ?? base.pairingIngredientIds,
    season: extension.season ?? base.season,
    rescue: extension.rescue ?? base.rescue,
  };
}

function mergeIngredient(base: Ingredient, extension: Ingredient): Ingredient {
  return {
    ...base,
    ...extension,
    names: {
      de: mergeNames(base.names.de, extension.names.de),
      en: mergeNames(base.names.en, extension.names.en),
    },
    shelfLife: { ...base.shelfLife, ...extension.shelfLife },
  };
}

function mergeNames<T extends { aliases?: string[] }>(base: T, extension: T): T {
  return {
    ...base,
    ...extension,
    aliases: Array.from(new Set([...(base.aliases ?? []), ...(extension.aliases ?? [])])),
  } as T;
}

const repositories = new WeakMap<StorageAdapter, ContentRepository>();

export function getContentRepository(storage: StorageAdapter): ContentRepository {
  const existing = repositories.get(storage);
  if (existing) return existing;
  const repository = new ContentRepository(storage);
  repositories.set(storage, repository);
  return repository;
}
