import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const checkOnly = process.argv.includes('--check');
const requested = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const packRoots = [
  path.join(root, 'src/content/packs/bundled'),
  path.join(root, 'src/content/packs/development'),
];

const directories = requested.length
  ? requested.map((entry) => path.resolve(root, entry))
  : packRoots.flatMap(listDirectories);

if (!directories.length) {
  console.error('No pack directories found.');
  process.exit(1);
}

let changed = 0;
let failed = false;
for (const directory of directories) {
  try {
    const result = buildPack(directory, checkOnly);
    if (result.changed) changed += 1;
    console.log(`${checkOnly ? 'Checked' : 'Built'} ${result.id} ${result.version} — ${result.summary}${result.changed ? ' (updated)' : ''}`);
  } catch (error) {
    failed = true;
    console.error(`PACK BUILD ERROR (${path.relative(root, directory)}): ${messageOf(error)}`);
  }
}

if (failed) process.exit(1);
if (checkOnly && changed) {
  console.error(`${changed} pack manifest${changed === 1 ? '' : 's'} need rebuilding. Run npm run build:packs.`);
  process.exit(1);
}

function buildPack(directory, check) {
  const manifestPath = path.join(directory, 'manifest.json');
  const contentsPath = path.join(directory, 'contents.json');
  if (!fs.existsSync(manifestPath) || !fs.existsSync(contentsPath)) {
    throw new Error('manifest.json and contents.json are required');
  }

  const manifest = readJson(manifestPath);
  const rawContents = readJson(contentsPath);
  const contents = normalizeContents(rawContents);
  assertBaseIdentity(manifest, contents);

  const nextManifest = {
    ...manifest,
    recipeCount: contents.recipes.length,
    ingredientCount: contents.ingredients.length,
    checksum: manifest.bundled ? 'bundled' : `sha256:${sha256(canonicalJson(rawContents))}`,
  };
  syncOptionalCount(nextManifest, manifest, contents, 'templateCount', 'templates');
  syncOptionalCount(nextManifest, manifest, contents, 'ingredientKnowledgeCount', 'ingredientKnowledge');
  syncOptionalCount(nextManifest, manifest, contents, 'tipCount', 'tips');
  syncOptionalCount(nextManifest, manifest, contents, 'searchConceptCount', 'searchConcepts');
  syncOptionalCount(nextManifest, manifest, contents, 'searchModelCount', 'searchModels');
  syncOptionalCount(nextManifest, manifest, contents, 'barcodeProductCount', 'barcodeProducts');

  const nextManifestText = pretty(nextManifest);
  const oldManifestText = fs.readFileSync(manifestPath, 'utf8');
  const changed = oldManifestText !== nextManifestText;

  if (changed && !check) fs.writeFileSync(manifestPath, nextManifestText);

  return {
    id: nextManifest.id,
    version: nextManifest.version,
    changed,
    summary: [
      `${contents.recipes.length} recipes`,
      `${contents.ingredients.length} ingredients`,
      `${contents.ingredientKnowledge.length} knowledge profiles`,
      `${contents.tips.length} tips`,
      `${contents.searchConcepts.length} search concepts`,
    ].join(', '),
  };
}

function syncOptionalCount(target, originalManifest, contents, manifestKey, contentKey) {
  const count = contents[contentKey].length;
  if (originalManifest[manifestKey] !== undefined || count > 0) target[manifestKey] = count;
  else delete target[manifestKey];
}

function normalizeContents(contents) {
  if (!contents || typeof contents !== 'object') throw new Error('contents.json must be an object');
  const arrays = ['ingredients', 'recipes', 'templates', 'ingredientKnowledge', 'tips', 'searchConcepts', 'searchModels', 'barcodeProducts', 'substitutionRules'];
  const normalized = { ...contents };
  for (const key of arrays) {
    if (normalized[key] === undefined) normalized[key] = [];
    if (!Array.isArray(normalized[key])) throw new Error(`${key} must be an array`);
  }
  return normalized;
}

function assertBaseIdentity(manifest, contents) {
  if (manifest.schemaVersion !== 1 || contents.schemaVersion !== 1) throw new Error('Only schemaVersion 1 is supported');
  if (!manifest.id || manifest.id !== contents.packId) throw new Error('manifest id must match contents packId');
  if (!manifest.version || manifest.version !== contents.version) throw new Error('manifest version must match contents version');
  if (!manifest.title?.de || !manifest.title?.en) throw new Error('manifest title needs de and en');
  for (const item of contents.ingredients) assertOwned(item, manifest.id, 'ingredient');
  for (const item of contents.recipes) assertOwned(item, manifest.id, 'recipe');
  for (const item of contents.templates) assertOwned(item, manifest.id, 'template');
  for (const item of contents.ingredientKnowledge) assertOwned(item, manifest.id, 'ingredient knowledge');
  for (const item of contents.tips) assertOwned(item, manifest.id, 'tip');
  for (const item of contents.searchConcepts) assertOwned(item, manifest.id, 'search concept');
  for (const item of contents.searchModels) assertOwned(item, manifest.id, 'search model');
  for (const item of contents.barcodeProducts) assertOwned(item, manifest.id, 'barcode product');
}

function assertOwned(item, packId, label) {
  if (!item || typeof item !== 'object') throw new Error(`${label} must be an object`);
  if (item.packId !== packId) throw new Error(`${label} ${item.id ?? item.ingredientId ?? '?'} has packId ${item.packId ?? 'missing'}`);
}

function listDirectories(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(directory, entry.name));
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    throw new Error(`Cannot read ${path.basename(filePath)}: ${messageOf(error)}`);
  }
}

function pretty(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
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

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}
