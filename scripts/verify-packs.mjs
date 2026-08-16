import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const roots = [
  path.join(root, 'src/content/packs/bundled'),
  path.join(root, 'src/content/packs/development'),
];

const fail = (message) => {
  console.error(`PACK ERROR: ${message}`);
  process.exitCode = 1;
};

const packDirs = roots.flatMap((directory) => {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(directory, entry.name));
});

const packs = [];
for (const packDir of packDirs) {
  const manifest = JSON.parse(fs.readFileSync(path.join(packDir, 'manifest.json'), 'utf8'));
  const contents = JSON.parse(fs.readFileSync(path.join(packDir, 'contents.json'), 'utf8'));
  verifyPack(manifest, contents);
  packs.push({ manifest, contents });
}


const registryPath = path.join(root, 'src/content/registry/developmentRegistry.json');
if (fs.existsSync(registryPath)) {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  if (registry.schemaVersion !== 1 || !Array.isArray(registry.packs)) {
    fail('development registry is invalid');
  } else {
    const byId = new Map(packs.map((pack) => [pack.manifest.id, pack]));
    for (const entry of registry.packs) {
      if (entry.status !== 'available') continue;
      const pack = byId.get(entry.id);
      if (!pack) {
        fail(`registry entry ${entry.id} has no local development pack`);
        continue;
      }
      if (entry.version !== pack.manifest.version) fail(`registry entry ${entry.id} has wrong version`);
      if (entry.recipeCount !== pack.manifest.recipeCount) fail(`registry entry ${entry.id} has wrong recipeCount`);
      if (entry.ingredientCount !== pack.manifest.ingredientCount) fail(`registry entry ${entry.id} has wrong ingredientCount`);
      if ((entry.templateCount ?? 0) !== (pack.manifest.templateCount ?? 0)) fail(`registry entry ${entry.id} has wrong templateCount`);
      if ((entry.ingredientKnowledgeCount ?? 0) !== (pack.manifest.ingredientKnowledgeCount ?? 0)) fail(`registry entry ${entry.id} has wrong ingredientKnowledgeCount`);
      if ((entry.tipCount ?? 0) !== (pack.manifest.tipCount ?? 0)) fail(`registry entry ${entry.id} has wrong tipCount`);
      if ((entry.searchConceptCount ?? 0) !== (pack.manifest.searchConceptCount ?? 0)) fail(`registry entry ${entry.id} has wrong searchConceptCount`);
      if ((entry.searchModelCount ?? 0) !== (pack.manifest.searchModelCount ?? 0)) fail(`registry entry ${entry.id} has wrong searchModelCount`);
      if ((entry.barcodeProductCount ?? 0) !== (pack.manifest.barcodeProductCount ?? 0)) fail(`registry entry ${entry.id} has wrong barcodeProductCount`);
    }
  }
}

const enabledIngredientIds = new Set(packs.flatMap((pack) => pack.contents.ingredients.map((item) => item.id)));
const enabledTemplateIds = new Set();
const enabledRecipeIds = new Set(packs.flatMap((pack) => pack.contents.recipes.map((item) => item.id)));
const enabledBarcodeOwners = new Map();
const packVersions = new Map(packs.map((pack) => [pack.manifest.id, pack.manifest.version]));
for (const { manifest, contents } of packs) {
  for (const dependency of manifest.dependencies ?? []) {
    if (!packVersions.has(dependency.packId)) fail(`${manifest.id} requires missing ${dependency.packId}`);
  }
  for (const template of contents.templates ?? []) {
    if (enabledTemplateIds.has(template.id)) fail(`duplicate template id across packs: ${template.id}`);
    enabledTemplateIds.add(template.id);
    for (const ingredientId of template.requiredIngredientIds ?? []) {
      if (!enabledIngredientIds.has(ingredientId)) fail(`template ${template.id} references unavailable ingredient ${ingredientId}`);
    }
  }
  for (const recipe of contents.recipes) {
    for (const entry of recipe.ingredients ?? []) {
      if (!enabledIngredientIds.has(entry.ingredientId)) {
        fail(`recipe ${recipe.id} references unavailable ingredient ${entry.ingredientId}`);
      }
    }
  }
  for (const knowledge of contents.ingredientKnowledge ?? []) {
    if (!enabledIngredientIds.has(knowledge.ingredientId)) fail(`knowledge references unavailable ingredient ${knowledge.ingredientId}`);
    for (const pairingId of knowledge.pairingIngredientIds ?? []) {
      if (!enabledIngredientIds.has(pairingId)) fail(`knowledge ${knowledge.ingredientId} references unavailable pairing ${pairingId}`);
    }
  }
  for (const concept of contents.searchConcepts ?? []) {
    for (const ingredientId of concept.ingredientIds ?? []) {
      if (!enabledIngredientIds.has(ingredientId)) fail(`search concept ${concept.id} references unavailable ingredient ${ingredientId}`);
    }
    for (const recipeId of concept.recipeIds ?? []) {
      if (!enabledRecipeIds.has(recipeId)) fail(`search concept ${concept.id} references unavailable recipe ${recipeId}`);
    }
    for (const templateId of concept.templateIds ?? []) {
      if (!enabledTemplateIds.has(templateId)) fail(`search concept ${concept.id} references unavailable template ${templateId}`);
    }
  }
  const localConceptIds = new Set((contents.searchConcepts ?? []).map((concept) => concept.id));
  for (const model of contents.searchModels ?? []) {
    for (const label of model.labels ?? []) {
      if (label !== model.unknownLabel && !localConceptIds.has(label)) fail(`search model ${model.id} references unavailable concept ${label}`);
    }
  }
  for (const product of contents.barcodeProducts ?? []) {
    if (!enabledIngredientIds.has(product.ingredientId)) fail(`barcode product ${product.id} references unavailable ingredient ${product.ingredientId}`);
    for (const barcode of product.barcodes ?? []) {
      if (!validGtin(barcode)) fail(`barcode product ${product.id} contains invalid GTIN ${barcode}`);
      for (const lookupKey of barcodeLookupKeys(barcode)) {
        const owner = enabledBarcodeOwners.get(lookupKey);
        if (owner && owner !== product.id) fail(`equivalent barcode across packs: ${barcode} (${owner}, ${product.id})`);
        enabledBarcodeOwners.set(lookupKey, product.id);
      }
    }
  }
}

if (!process.exitCode) {
  for (const { manifest, contents } of packs) {
    console.log(`Pack OK: ${manifest.id} ${manifest.version} — ${contents.ingredients.length} ingredients, ${contents.recipes.length} recipes, ${(contents.templates ?? []).length} templates, ${(contents.ingredientKnowledge ?? []).length} knowledge profiles, ${(contents.tips ?? []).length} tips, ${(contents.searchConcepts ?? []).length} search concepts, ${(contents.searchModels ?? []).length} search models, ${(contents.barcodeProducts ?? []).length} barcode products`);
  }
  console.log(`Verified ${packs.length} content packs.`);
}

function verifyPack(manifest, contents) {
  if (manifest.schemaVersion !== 1) fail(`${manifest.id ?? 'unknown'} has unsupported manifest schemaVersion`);
  if (contents.schemaVersion !== 1) fail(`${manifest.id} has unsupported contents schemaVersion`);
  if (manifest.id !== contents.packId) fail(`${manifest.id} manifest id and contents packId differ`);
  if (manifest.version !== contents.version) fail(`${manifest.id} manifest and contents versions differ`);
  if (manifest.ingredientCount !== contents.ingredients.length) fail(`${manifest.id} ingredientCount is incorrect`);
  if (manifest.recipeCount !== contents.recipes.length) fail(`${manifest.id} recipeCount is incorrect`);
  if (!Array.isArray(contents.templates)) fail(`${manifest.id} templates must be an array`);
  if ((manifest.templateCount ?? 0) !== (contents.templates ?? []).length) fail(`${manifest.id} templateCount is incorrect`);
  if ((manifest.ingredientKnowledgeCount ?? 0) !== (contents.ingredientKnowledge ?? []).length) fail(`${manifest.id} ingredientKnowledgeCount is incorrect`);
  if ((manifest.tipCount ?? 0) !== (contents.tips ?? []).length) fail(`${manifest.id} tipCount is incorrect`);
  if ((manifest.searchConceptCount ?? 0) !== (contents.searchConcepts ?? []).length) fail(`${manifest.id} searchConceptCount is incorrect`);
  if ((manifest.searchModelCount ?? 0) !== (contents.searchModels ?? []).length) fail(`${manifest.id} searchModelCount is incorrect`);
  if ((manifest.barcodeProductCount ?? 0) !== (contents.barcodeProducts ?? []).length) fail(`${manifest.id} barcodeProductCount is incorrect`);

  if (!manifest.bundled) {
    const expected = String(manifest.checksum).replace(/^sha256:/, '');
    const actual = crypto.createHash('sha256').update(canonicalJson(contents)).digest('hex');
    if (expected !== actual) fail(`${manifest.id} checksum mismatch: expected ${expected}, got ${actual}`);
  }

  const ingredientIds = new Set();
  for (const ingredient of contents.ingredients) {
    if (!ingredient.id) fail(`${manifest.id} contains an ingredient without id`);
    if (ingredientIds.has(ingredient.id)) fail(`${manifest.id} duplicate ingredient id ${ingredient.id}`);
    ingredientIds.add(ingredient.id);
    if (ingredient.packId !== manifest.id) fail(`ingredient ${ingredient.id} has wrong packId`);
    for (const lang of ['de', 'en']) {
      if (!ingredient.names?.[lang]?.one || !ingredient.names?.[lang]?.other) fail(`ingredient ${ingredient.id} lacks ${lang} names`);
    }
  }

  const knowledgeIds = new Set();
  for (const knowledge of contents.ingredientKnowledge ?? []) {
    if (!knowledge.ingredientId) fail(`${manifest.id} contains ingredient knowledge without ingredientId`);
    if (knowledgeIds.has(knowledge.ingredientId)) fail(`${manifest.id} duplicate ingredient knowledge ${knowledge.ingredientId}`);
    knowledgeIds.add(knowledge.ingredientId);
    if (knowledge.packId !== manifest.id) fail(`ingredient knowledge ${knowledge.ingredientId} has wrong packId`);
    for (const tip of knowledge.storageTips ?? []) {
      for (const lang of ['de', 'en']) {
        if (!tip.title?.[lang] || !tip.text?.[lang]) fail(`ingredient knowledge ${knowledge.ingredientId} storage tip lacks ${lang}`);
      }
    }
  }

  const tipIds = new Set();
  for (const tip of contents.tips ?? []) {
    if (!tip.id) fail(`${manifest.id} contains a tip without id`);
    if (tipIds.has(tip.id)) fail(`${manifest.id} duplicate tip id ${tip.id}`);
    tipIds.add(tip.id);
    if (tip.packId !== manifest.id) fail(`tip ${tip.id} has wrong packId`);
    if (!['tip', 'article'].includes(tip.kind)) fail(`tip ${tip.id} has invalid kind`);
    for (const lang of ['de', 'en']) {
      if (!tip.title?.[lang] || !tip.summary?.[lang]) fail(`tip ${tip.id} lacks ${lang} content`);
    }
  }

  const conceptIds = new Set();
  for (const concept of contents.searchConcepts ?? []) {
    if (!concept.id) fail(`${manifest.id} contains a search concept without id`);
    if (conceptIds.has(concept.id)) fail(`${manifest.id} duplicate search concept id ${concept.id}`);
    conceptIds.add(concept.id);
    if (concept.packId !== manifest.id) fail(`search concept ${concept.id} has wrong packId`);
    if (!['ingredient', 'recipe', 'template', 'constraint', 'style'].includes(concept.kind)) fail(`search concept ${concept.id} has invalid kind`);
    for (const lang of ['de', 'en']) {
      if (!concept.label?.[lang]) fail(`search concept ${concept.id} lacks ${lang} label`);
      if (!Array.isArray(concept.phrases?.[lang]) || concept.phrases[lang].length === 0) fail(`search concept ${concept.id} lacks ${lang} phrases`);
    }
  }

  const modelIds = new Set();
  for (const model of contents.searchModels ?? []) {
    if (!model.id) fail(`${manifest.id} contains a search model without id`);
    if (modelIds.has(model.id)) fail(`${manifest.id} duplicate search model id ${model.id}`);
    modelIds.add(model.id);
    if (model.packId !== manifest.id) fail(`search model ${model.id} has wrong packId`);
    if (model.kind !== 'hashed-linear-v1') fail(`search model ${model.id} has invalid kind`);
    if (!Number.isInteger(model.featureBuckets) || model.featureBuckets < 32) fail(`search model ${model.id} has invalid featureBuckets`);
    if (!Array.isArray(model.labels) || model.labels.length < 2) fail(`search model ${model.id} has invalid labels`);
    if (!Array.isArray(model.weights) || model.weights.length !== model.labels.length * model.featureBuckets) fail(`search model ${model.id} has wrong weight count`);
    if (!Array.isArray(model.bias) || model.bias.length !== model.labels.length) fail(`search model ${model.id} has wrong bias count`);
    if (!model.labels.includes(model.unknownLabel)) fail(`search model ${model.id} has invalid unknownLabel`);
  }


  const barcodeProductIds = new Set();
  const barcodeOwners = new Map();
  for (const product of contents.barcodeProducts ?? []) {
    if (!product.id) fail(`${manifest.id} contains a barcode product without id`);
    if (barcodeProductIds.has(product.id)) fail(`${manifest.id} duplicate barcode product id ${product.id}`);
    barcodeProductIds.add(product.id);
    if (product.packId !== manifest.id) fail(`barcode product ${product.id} has wrong packId`);
    if (!product.name?.de || !product.name?.en) fail(`barcode product ${product.id} lacks localized name`);
    if (!Array.isArray(product.barcodes) || product.barcodes.length === 0) fail(`barcode product ${product.id} has no barcodes`);
    const productBarcodes = new Set();
    for (const barcode of product.barcodes ?? []) {
      const normalized = String(barcode).replace(/\D/g, '');
      if (!validGtin(normalized)) fail(`barcode product ${product.id} contains invalid GTIN ${barcode}`);
      if (productBarcodes.has(normalized)) fail(`${manifest.id} product ${product.id} repeats barcode ${normalized}`);
      productBarcodes.add(normalized);
      for (const lookupKey of barcodeLookupKeys(normalized)) {
        const owner = barcodeOwners.get(lookupKey);
        if (owner && owner !== product.id) fail(`${manifest.id} equivalent barcode assigned to multiple products: ${normalized} (${owner}, ${product.id})`);
        barcodeOwners.set(lookupKey, product.id);
      }
    }
  }

  const templateIds = new Set();
  for (const template of contents.templates ?? []) {
    if (!template.id) fail(`${manifest.id} contains a template without id`);
    if (templateIds.has(template.id)) fail(`${manifest.id} duplicate template id ${template.id}`);
    templateIds.add(template.id);
    if (template.packId !== manifest.id) fail(`template ${template.id} has wrong packId`);
    if (!Array.isArray(template.steps) || template.steps.length === 0) fail(`template ${template.id} has no steps`);
    if (!Array.isArray(template.acceptedCategories) || template.acceptedCategories.length === 0) fail(`template ${template.id} has no acceptedCategories`);
    for (const lang of ['de', 'en']) {
      if (!template.title?.[lang] || !template.description?.[lang]) fail(`template ${template.id} lacks ${lang} content`);
      if (!Array.isArray(template.keywords?.[lang])) fail(`template ${template.id} lacks ${lang} keywords`);
    }
  }

  const recipeIds = new Set();
  for (const recipe of contents.recipes) {
    if (!recipe.id) fail(`${manifest.id} contains a recipe without id`);
    if (recipeIds.has(recipe.id)) fail(`${manifest.id} duplicate recipe id ${recipe.id}`);
    recipeIds.add(recipe.id);
    if (recipe.packId !== manifest.id) fail(`recipe ${recipe.id} has wrong packId`);
    if (!Array.isArray(recipe.steps) || recipe.steps.length === 0) fail(`recipe ${recipe.id} has no steps`);
    for (const lang of ['de', 'en']) {
      if (!recipe.title?.[lang]) fail(`recipe ${recipe.id} lacks ${lang} title`);
    }
  }
}



function barcodeLookupKeys(value) {
  const normalized = String(value).replace(/\D/g, '');
  if (!normalized) return [];
  const keys = new Set([normalized]);
  let compact = normalized;
  while (compact.length > 12 && compact.startsWith('0')) {
    compact = compact.slice(1);
    keys.add(compact);
  }
  if (normalized.length === 12) {
    keys.add(`0${normalized}`);
    keys.add(`00${normalized}`);
  } else if (normalized.length === 13 && normalized.startsWith('0')) {
    keys.add(`0${normalized}`);
  }
  return [...keys];
}

function validGtin(value) {
  const digits = String(value).replace(/\D/g, '');
  if (![8, 12, 13, 14].includes(digits.length)) return false;
  const body = digits.slice(0, -1);
  let sum = 0;
  for (let index = body.length - 1, position = 0; index >= 0; index -= 1, position += 1) {
    sum += Number(body[index]) * (position % 2 === 0 ? 3 : 1);
  }
  return Number(digits.at(-1)) === (10 - (sum % 10)) % 10;
}

function canonicalJson(value) {
  return JSON.stringify(sortJson(value));
}

function sortJson(value) {
  if (Array.isArray(value)) return value.map(sortJson);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortJson(value[key])]));
  }
  return value;
}
