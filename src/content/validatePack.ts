import type { ContentPackManifest, ContentPackPayload } from '@/content/types';
import { barcodeLookupKeys, isValidGtin, normalizeBarcode } from '@/domain/barcode';

export class PackValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PackValidationError';
  }
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new PackValidationError(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertLocalizedText(value: unknown, path: string): void {
  assert(isRecord(value), `${path} must be an object`);
  assert(typeof value.de === 'string' && value.de.trim().length > 0, `${path}.de is required`);
  assert(typeof value.en === 'string' && value.en.trim().length > 0, `${path}.en is required`);
}

function assertLocalizedNames(value: unknown, path: string): void {
  assert(isRecord(value), `${path} must be an object`);
  for (const lang of ['de', 'en'] as const) {
    const names = value[lang];
    assert(isRecord(names), `${path}.${lang} must be an object`);
    assert(typeof names.one === 'string' && names.one.trim().length > 0, `${path}.${lang}.one is required`);
    assert(typeof names.other === 'string' && names.other.trim().length > 0, `${path}.${lang}.other is required`);
    assert(names.aliases === undefined || (Array.isArray(names.aliases) && names.aliases.every((alias) => typeof alias === 'string')), `${path}.${lang}.aliases is invalid`);
  }
}

export function validateManifest(value: unknown): ContentPackManifest {
  assert(isRecord(value), 'manifest must be an object');
  assert(value.schemaVersion === 1, 'unsupported manifest schemaVersion');
  assert(typeof value.id === 'string' && value.id.startsWith('pack.'), 'manifest.id must start with pack.');
  assert(['core', 'cuisine', 'recipe-collection', 'ingredient-knowledge', 'tips', 'semantic-search', 'barcode-index'].includes(String(value.type)), 'manifest.type is invalid');
  assertLocalizedText(value.title, 'manifest.title');
  assert(typeof value.version === 'string' && /^\d+\.\d+\.\d+$/.test(value.version), 'manifest.version must use semver');
  assert(Array.isArray(value.languages) && value.languages.length > 0, 'manifest.languages must not be empty');
  assert(value.languages.every((x) => x === 'de' || x === 'en'), 'manifest.languages contains an unsupported language');
  assert(Number.isInteger(value.recipeCount) && Number(value.recipeCount) >= 0, 'manifest.recipeCount is invalid');
  assert(Number.isInteger(value.ingredientCount) && Number(value.ingredientCount) >= 0, 'manifest.ingredientCount is invalid');
  assert(value.templateCount === undefined || (Number.isInteger(value.templateCount) && Number(value.templateCount) >= 0), 'manifest.templateCount is invalid');
  assert(value.ingredientKnowledgeCount === undefined || (Number.isInteger(value.ingredientKnowledgeCount) && Number(value.ingredientKnowledgeCount) >= 0), 'manifest.ingredientKnowledgeCount is invalid');
  assert(value.tipCount === undefined || (Number.isInteger(value.tipCount) && Number(value.tipCount) >= 0), 'manifest.tipCount is invalid');
  assert(value.searchConceptCount === undefined || (Number.isInteger(value.searchConceptCount) && Number(value.searchConceptCount) >= 0), 'manifest.searchConceptCount is invalid');
  assert(value.searchModelCount === undefined || (Number.isInteger(value.searchModelCount) && Number(value.searchModelCount) >= 0), 'manifest.searchModelCount is invalid');
  assert(value.barcodeProductCount === undefined || (Number.isInteger(value.barcodeProductCount) && Number(value.barcodeProductCount) >= 0), 'manifest.barcodeProductCount is invalid');
  assert(typeof value.license === 'string', 'manifest.license is required');
  assert(typeof value.attribution === 'string', 'manifest.attribution is required');
  assert(typeof value.checksum === 'string', 'manifest.checksum is required');
  assert(typeof value.bundled === 'boolean', 'manifest.bundled is required');
  assert(typeof value.minimumAppVersion === 'string', 'manifest.minimumAppVersion is required');
  assert(value.dependencies === undefined || Array.isArray(value.dependencies), 'manifest.dependencies must be an array');
  if (Array.isArray(value.dependencies)) {
    for (const [index, dependency] of value.dependencies.entries()) {
      assert(isRecord(dependency), `manifest.dependencies[${index}] must be an object`);
      assert(typeof dependency.packId === 'string' && dependency.packId.startsWith('pack.'), `manifest.dependencies[${index}].packId is invalid`);
      assert(dependency.minimumVersion === undefined || typeof dependency.minimumVersion === 'string', `manifest.dependencies[${index}].minimumVersion is invalid`);
    }
  }
  return value as unknown as ContentPackManifest;
}

export function validatePayload(value: unknown, manifest: ContentPackManifest): ContentPackPayload {
  assert(isRecord(value), 'contents must be an object');
  assert(value.schemaVersion === 1, 'unsupported contents schemaVersion');
  assert(value.packId === manifest.id, `contents.packId does not match ${manifest.id}`);
  assert(value.version === manifest.version, `contents.version does not match ${manifest.version}`);
  assert(Array.isArray(value.ingredients), 'contents.ingredients must be an array');
  assert(Array.isArray(value.recipes), 'contents.recipes must be an array');
  const templates = value.templates ?? [];
  const ingredientKnowledge = value.ingredientKnowledge ?? [];
  const tips = value.tips ?? [];
  const searchConcepts = value.searchConcepts ?? [];
  const searchModels = value.searchModels ?? [];
  const barcodeProducts = value.barcodeProducts ?? [];
  assert(Array.isArray(templates), 'contents.templates must be an array');
  assert(Array.isArray(ingredientKnowledge), 'contents.ingredientKnowledge must be an array');
  assert(Array.isArray(tips), 'contents.tips must be an array');
  assert(Array.isArray(searchConcepts), 'contents.searchConcepts must be an array');
  assert(Array.isArray(searchModels), 'contents.searchModels must be an array');
  assert(Array.isArray(barcodeProducts), 'contents.barcodeProducts must be an array');
  assert(Array.isArray(value.substitutionRules), 'contents.substitutionRules must be an array');
  assert(value.ingredients.length === manifest.ingredientCount, 'manifest ingredientCount does not match contents');
  assert(value.recipes.length === manifest.recipeCount, 'manifest recipeCount does not match contents');
  assert(templates.length === (manifest.templateCount ?? 0), 'manifest templateCount does not match contents');
  assert(ingredientKnowledge.length === (manifest.ingredientKnowledgeCount ?? 0), 'manifest ingredientKnowledgeCount does not match contents');
  assert(tips.length === (manifest.tipCount ?? 0), 'manifest tipCount does not match contents');
  assert(searchConcepts.length === (manifest.searchConceptCount ?? 0), 'manifest searchConceptCount does not match contents');
  assert(searchModels.length === (manifest.searchModelCount ?? 0), 'manifest searchModelCount does not match contents');
  assert(barcodeProducts.length === (manifest.barcodeProductCount ?? 0), 'manifest barcodeProductCount does not match contents');

  const ingredientIds = new Set<string>();
  for (const [index, raw] of value.ingredients.entries()) {
    assert(isRecord(raw), `ingredients[${index}] must be an object`);
    assert(typeof raw.id === 'string' && raw.id.length > 0, `ingredients[${index}].id is required`);
    assert(!ingredientIds.has(raw.id), `duplicate ingredient id: ${raw.id}`);
    ingredientIds.add(raw.id);
    assert(raw.packId === manifest.id, `ingredient ${raw.id} has the wrong packId`);
    assertLocalizedNames(raw.names, `ingredient ${raw.id}.names`);
  }

  const recipeIds = new Set<string>();
  for (const [index, raw] of value.recipes.entries()) {
    assert(isRecord(raw), `recipes[${index}] must be an object`);
    assert(typeof raw.id === 'string' && raw.id.length > 0, `recipes[${index}].id is required`);
    assert(!recipeIds.has(raw.id), `duplicate recipe id: ${raw.id}`);
    recipeIds.add(raw.id);
    assert(raw.packId === manifest.id, `recipe ${raw.id} has the wrong packId`);
    assertLocalizedText(raw.title, `recipe ${raw.id}.title`);
    assert(Array.isArray(raw.ingredients), `recipe ${raw.id}.ingredients must be an array`);
    assert(Array.isArray(raw.steps) && raw.steps.length > 0, `recipe ${raw.id}.steps must not be empty`);
    for (const recipeIngredient of raw.ingredients) {
      assert(isRecord(recipeIngredient), `recipe ${raw.id} contains an invalid ingredient entry`);
      assert(typeof recipeIngredient.ingredientId === 'string', `recipe ${raw.id} ingredientId is required`);
      // The ingredient may come from a declared dependency (for example a cuisine
      // pack using the bundled core catalog). Cross-pack references are checked
      // after all enabled packs are merged by ContentRepository.
    }
  }


  const searchConceptIds = new Set<string>();
  for (const [index, raw] of searchConcepts.entries()) {
    assert(isRecord(raw), `searchConcepts[${index}] must be an object`);
    assert(typeof raw.id === 'string' && raw.id.length > 0, `searchConcepts[${index}].id is required`);
    assert(!searchConceptIds.has(raw.id), `duplicate search concept id: ${raw.id}`);
    searchConceptIds.add(raw.id);
    assert(raw.packId === manifest.id, `search concept ${raw.id} has the wrong packId`);
    assert(['ingredient', 'recipe', 'template', 'constraint', 'style'].includes(String(raw.kind)), `search concept ${raw.id}.kind is invalid`);
    assertLocalizedText(raw.label, `search concept ${raw.id}.label`);
    assert(isRecord(raw.phrases), `search concept ${raw.id}.phrases must be an object`);
    assert(Array.isArray(raw.phrases.de) && raw.phrases.de.length > 0 && raw.phrases.de.every((x) => typeof x === 'string' && x.trim().length > 0), `search concept ${raw.id}.phrases.de is invalid`);
    assert(Array.isArray(raw.phrases.en) && raw.phrases.en.length > 0 && raw.phrases.en.every((x) => typeof x === 'string' && x.trim().length > 0), `search concept ${raw.id}.phrases.en is invalid`);
    for (const field of ['ingredientIds', 'recipeIds', 'templateIds'] as const) {
      const list = raw[field];
      assert(list === undefined || (Array.isArray(list) && list.every((x) => typeof x === 'string' && x.length > 0)), `search concept ${raw.id}.${field} is invalid`);
    }
    assert(raw.constraints === undefined || isRecord(raw.constraints), `search concept ${raw.id}.constraints is invalid`);
    assert(raw.minimumScore === undefined || (typeof raw.minimumScore === 'number' && raw.minimumScore >= 0 && raw.minimumScore <= 1), `search concept ${raw.id}.minimumScore is invalid`);
    const targetCount = (Array.isArray(raw.ingredientIds) ? raw.ingredientIds.length : 0)
      + (Array.isArray(raw.recipeIds) ? raw.recipeIds.length : 0)
      + (Array.isArray(raw.templateIds) ? raw.templateIds.length : 0)
      + (raw.constraints ? 1 : 0);
    assert(targetCount > 0, `search concept ${raw.id} has no target`);
  }

  const searchModelIds = new Set<string>();
  for (const [index, raw] of searchModels.entries()) {
    assert(isRecord(raw), `searchModels[${index}] must be an object`);
    assert(typeof raw.id === 'string' && raw.id.length > 0, `searchModels[${index}].id is required`);
    assert(!searchModelIds.has(raw.id), `duplicate search model id: ${raw.id}`);
    searchModelIds.add(raw.id);
    assert(raw.kind === 'hashed-linear-v1', `search model ${raw.id}.kind is invalid`);
    assert(raw.packId === manifest.id, `search model ${raw.id} has the wrong packId`);
    assert(Array.isArray(raw.languages) && raw.languages.length > 0 && raw.languages.every((x) => x === 'de' || x === 'en'), `search model ${raw.id}.languages is invalid`);
    assert(raw.featureVersion === 1, `search model ${raw.id}.featureVersion is unsupported`);
    assert(Number.isInteger(raw.featureBuckets) && Number(raw.featureBuckets) >= 32 && Number(raw.featureBuckets) <= 4096, `search model ${raw.id}.featureBuckets is invalid`);
    assert(Array.isArray(raw.labels) && raw.labels.length >= 2 && raw.labels.every((x) => typeof x === 'string' && x.length > 0), `search model ${raw.id}.labels is invalid`);
    assert(new Set(raw.labels as string[]).size === raw.labels.length, `search model ${raw.id}.labels contains duplicates`);
    assert(Array.isArray(raw.weights) && raw.weights.length === Number(raw.featureBuckets) * raw.labels.length, `search model ${raw.id}.weights has the wrong size`);
    assert(raw.weights.every((x) => Number.isInteger(x) && Number(x) >= -127 && Number(x) <= 127), `search model ${raw.id}.weights must contain int8 values`);
    assert(typeof raw.weightScale === 'number' && Number.isFinite(raw.weightScale) && raw.weightScale > 0, `search model ${raw.id}.weightScale is invalid`);
    assert(Array.isArray(raw.bias) && raw.bias.length === raw.labels.length && raw.bias.every((x) => typeof x === 'number' && Number.isFinite(x)), `search model ${raw.id}.bias is invalid`);
    assert(typeof raw.confidenceThreshold === 'number' && raw.confidenceThreshold >= 0 && raw.confidenceThreshold <= 1, `search model ${raw.id}.confidenceThreshold is invalid`);
    assert(typeof raw.unknownLabel === 'string' && raw.labels.includes(raw.unknownLabel), `search model ${raw.id}.unknownLabel is invalid`);
    assert(raw.trainingExamples === undefined || (Number.isInteger(raw.trainingExamples) && Number(raw.trainingExamples) > 0), `search model ${raw.id}.trainingExamples is invalid`);
    for (const label of raw.labels as string[]) {
      assert(label === raw.unknownLabel || searchConceptIds.has(label), `search model ${raw.id} references unknown concept ${label}`);
    }
  }


  const barcodeProductIds = new Set<string>();
  const barcodeOwners = new Map<string, string>();
  for (const [index, raw] of barcodeProducts.entries()) {
    assert(isRecord(raw), `barcodeProducts[${index}] must be an object`);
    assert(typeof raw.id === 'string' && raw.id.length > 0, `barcodeProducts[${index}].id is required`);
    assert(!barcodeProductIds.has(raw.id), `duplicate barcode product id: ${raw.id}`);
    barcodeProductIds.add(raw.id);
    assert(raw.packId === manifest.id, `barcode product ${raw.id} has the wrong packId`);
    assertLocalizedText(raw.name, `barcode product ${raw.id}.name`);
    assert(raw.brand === undefined || typeof raw.brand === 'string', `barcode product ${raw.id}.brand is invalid`);
    assert(typeof raw.ingredientId === 'string' && raw.ingredientId.length > 0, `barcode product ${raw.id}.ingredientId is required`);
    assert(Array.isArray(raw.barcodes) && raw.barcodes.length > 0, `barcode product ${raw.id}.barcodes must not be empty`);
    const productBarcodes = new Set<string>();
    for (const candidate of raw.barcodes) {
      assert(typeof candidate === 'string', `barcode product ${raw.id} contains a non-string barcode`);
      const barcode = normalizeBarcode(candidate);
      assert(isValidGtin(barcode), `barcode product ${raw.id} contains invalid GTIN ${candidate}`);
      assert(!productBarcodes.has(barcode), `barcode product ${raw.id} repeats GTIN ${barcode}`);
      productBarcodes.add(barcode);
      for (const lookupKey of barcodeLookupKeys(barcode)) {
        const owner = barcodeOwners.get(lookupKey);
        assert(!owner || owner === raw.id, `equivalent barcode is assigned to multiple products: ${barcode} (${owner}, ${raw.id})`);
        barcodeOwners.set(lookupKey, raw.id);
      }
    }
    assert(raw.quantity === undefined || (typeof raw.quantity === 'number' && Number.isFinite(raw.quantity) && raw.quantity > 0), `barcode product ${raw.id}.quantity is invalid`);
    assert(raw.unit === undefined || typeof raw.unit === 'string', `barcode product ${raw.id}.unit is invalid`);
    assert(raw.location === undefined || ['fridge', 'freezer', 'pantry', 'counter', 'cellar'].includes(String(raw.location)), `barcode product ${raw.id}.location is invalid`);
    if (raw.notes !== undefined) assertLocalizedText(raw.notes, `barcode product ${raw.id}.notes`);
  }

  const knowledgeIds = new Set<string>();
  for (const [index, raw] of ingredientKnowledge.entries()) {
    assert(isRecord(raw), `ingredientKnowledge[${index}] must be an object`);
    assert(typeof raw.ingredientId === 'string' && raw.ingredientId.length > 0, `ingredientKnowledge[${index}].ingredientId is required`);
    assert(!knowledgeIds.has(raw.ingredientId), `duplicate ingredient knowledge id: ${raw.ingredientId}`);
    knowledgeIds.add(raw.ingredientId);
    assert(raw.packId === manifest.id, `ingredient knowledge ${raw.ingredientId} has the wrong packId`);
    assert(raw.latinName === undefined || typeof raw.latinName === 'string', `ingredient knowledge ${raw.ingredientId}.latinName is invalid`);
    if (raw.tags !== undefined) {
      assert(isRecord(raw.tags), `ingredient knowledge ${raw.ingredientId}.tags must be an object`);
      assert(Array.isArray(raw.tags.de) && raw.tags.de.every((x) => typeof x === 'string'), `ingredient knowledge ${raw.ingredientId}.tags.de is invalid`);
      assert(Array.isArray(raw.tags.en) && raw.tags.en.every((x) => typeof x === 'string'), `ingredient knowledge ${raw.ingredientId}.tags.en is invalid`);
    }
    if (raw.nutritionPer100g !== undefined) {
      assert(isRecord(raw.nutritionPer100g), `ingredient knowledge ${raw.ingredientId}.nutritionPer100g must be an object`);
      for (const [key, numberValue] of Object.entries(raw.nutritionPer100g)) {
        assert(typeof numberValue === 'number' && Number.isFinite(numberValue) && numberValue >= 0, `ingredient knowledge ${raw.ingredientId}.nutritionPer100g.${key} is invalid`);
      }
    }
    if (raw.storageTips !== undefined) {
      assert(Array.isArray(raw.storageTips), `ingredient knowledge ${raw.ingredientId}.storageTips must be an array`);
      for (const [tipIndex, tip] of raw.storageTips.entries()) {
        assert(isRecord(tip), `ingredient knowledge ${raw.ingredientId}.storageTips[${tipIndex}] must be an object`);
        assert(typeof tip.id === 'string' && tip.id.length > 0, `ingredient knowledge ${raw.ingredientId}.storageTips[${tipIndex}].id is required`);
        assertLocalizedText(tip.title, `ingredient knowledge ${raw.ingredientId}.storageTips[${tipIndex}].title`);
        assertLocalizedText(tip.text, `ingredient knowledge ${raw.ingredientId}.storageTips[${tipIndex}].text`);
        assert(['cool-dark', 'fridge', 'airflow', 'container', 'freezer', 'counter'].includes(String(tip.icon)), `ingredient knowledge ${raw.ingredientId}.storageTips[${tipIndex}].icon is invalid`);
      }
    }
    if (raw.pairingIngredientIds !== undefined) {
      assert(Array.isArray(raw.pairingIngredientIds) && raw.pairingIngredientIds.every((x) => typeof x === 'string'), `ingredient knowledge ${raw.ingredientId}.pairingIngredientIds is invalid`);
    }
    if (raw.season !== undefined) {
      assert(isRecord(raw.season), `ingredient knowledge ${raw.ingredientId}.season must be an object`);
      assert(typeof raw.season.region === 'string' && raw.season.region.length > 0, `ingredient knowledge ${raw.ingredientId}.season.region is required`);
      assertLocalizedText(raw.season.label, `ingredient knowledge ${raw.ingredientId}.season.label`);
      assert(Array.isArray(raw.season.activeMonths) && raw.season.activeMonths.every((x) => Number.isInteger(x) && Number(x) >= 0 && Number(x) <= 11), `ingredient knowledge ${raw.ingredientId}.season.activeMonths is invalid`);
    }
    if (raw.rescue !== undefined) {
      assert(isRecord(raw.rescue), `ingredient knowledge ${raw.ingredientId}.rescue must be an object`);
      assertLocalizedText(raw.rescue.title, `ingredient knowledge ${raw.ingredientId}.rescue.title`);
      assertLocalizedText(raw.rescue.text, `ingredient knowledge ${raw.ingredientId}.rescue.text`);
      if (raw.rescue.actionLabel !== undefined) assertLocalizedText(raw.rescue.actionLabel, `ingredient knowledge ${raw.ingredientId}.rescue.actionLabel`);
    }
  }

  const tipIds = new Set<string>();
  for (const [index, raw] of tips.entries()) {
    assert(isRecord(raw), `tips[${index}] must be an object`);
    assert(typeof raw.id === 'string' && raw.id.length > 0, `tips[${index}].id is required`);
    assert(!tipIds.has(raw.id), `duplicate tip id: ${raw.id}`);
    tipIds.add(raw.id);
    assert(raw.packId === manifest.id, `tip ${raw.id} has the wrong packId`);
    assert(raw.kind === 'tip' || raw.kind === 'article', `tip ${raw.id}.kind is invalid`);
    assert(['shelf', 'cook', 'store', 'waste', 'earth'].includes(String(raw.category)), `tip ${raw.id}.category is invalid`);
    assertLocalizedText(raw.title, `tip ${raw.id}.title`);
    assertLocalizedText(raw.summary, `tip ${raw.id}.summary`);
    if (raw.label !== undefined) assertLocalizedText(raw.label, `tip ${raw.id}.label`);
    assert(typeof raw.scene === 'string' && raw.scene.length > 0, `tip ${raw.id}.scene is required`);
    assert(raw.readingMinutes === undefined || (Number.isInteger(raw.readingMinutes) && Number(raw.readingMinutes) > 0), `tip ${raw.id}.readingMinutes is invalid`);
    assert(raw.featured === undefined || typeof raw.featured === 'boolean', `tip ${raw.id}.featured is invalid`);
    if (raw.body !== undefined) {
      assert(isRecord(raw.body), `tip ${raw.id}.body must be an object`);
      assert(Array.isArray(raw.body.de) && raw.body.de.every((x) => typeof x === 'string'), `tip ${raw.id}.body.de is invalid`);
      assert(Array.isArray(raw.body.en) && raw.body.en.every((x) => typeof x === 'string'), `tip ${raw.id}.body.en is invalid`);
    }
  }

  const templateIds = new Set<string>();
  for (const [index, raw] of templates.entries()) {
    assert(isRecord(raw), `templates[${index}] must be an object`);
    assert(typeof raw.id === 'string' && raw.id.length > 0, `templates[${index}].id is required`);
    assert(!templateIds.has(raw.id), `duplicate template id: ${raw.id}`);
    templateIds.add(raw.id);
    assert(raw.packId === manifest.id, `template ${raw.id} has the wrong packId`);
    assertLocalizedText(raw.title, `template ${raw.id}.title`);
    assertLocalizedText(raw.description, `template ${raw.id}.description`);
    assert(isRecord(raw.keywords), `template ${raw.id}.keywords must be an object`);
    assert(Array.isArray(raw.keywords.de) && raw.keywords.de.every((x) => typeof x === 'string'), `template ${raw.id}.keywords.de is invalid`);
    assert(Array.isArray(raw.keywords.en) && raw.keywords.en.every((x) => typeof x === 'string'), `template ${raw.id}.keywords.en is invalid`);
    assert(Array.isArray(raw.acceptedCategories) && raw.acceptedCategories.length > 0, `template ${raw.id}.acceptedCategories is invalid`);
    assert(Number.isInteger(raw.minimumIngredients) && Number(raw.minimumIngredients) >= 1, `template ${raw.id}.minimumIngredients is invalid`);
    assert(Number.isInteger(raw.maximumIngredients) && Number(raw.maximumIngredients) >= Number(raw.minimumIngredients), `template ${raw.id}.maximumIngredients is invalid`);
    assert(Array.isArray(raw.tools), `template ${raw.id}.tools must be an array`);
    assert(Array.isArray(raw.steps) && raw.steps.length > 0, `template ${raw.id}.steps must not be empty`);
    assert(raw.requiredIngredientIds === undefined || (Array.isArray(raw.requiredIngredientIds) && raw.requiredIngredientIds.every((x) => typeof x === 'string')), `template ${raw.id}.requiredIngredientIds is invalid`);
    for (const [stepIndex, step] of raw.steps.entries()) {
      assert(isRecord(step), `template ${raw.id}.steps[${stepIndex}] must be an object`);
      assertLocalizedText(step.title, `template ${raw.id}.steps[${stepIndex}].title`);
      assertLocalizedText(step.text, `template ${raw.id}.steps[${stepIndex}].text`);
    }
  }

  return { ...value, templates, ingredientKnowledge, tips, searchConcepts, searchModels, barcodeProducts } as unknown as ContentPackPayload;
}
