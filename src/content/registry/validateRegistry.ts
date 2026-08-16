import type { PackRegistry, PackRegistryEntry } from '@/content/registry/types';
import type { PackType } from '@/content/types';

export class RegistryValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RegistryValidationError';
  }
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new RegistryValidationError(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function localized(value: unknown, path: string): asserts value is Record<'de' | 'en', string> {
  assert(isRecord(value), `${path} must be an object`);
  assert(typeof value.de === 'string' && value.de.trim().length > 0, `${path}.de is required`);
  assert(typeof value.en === 'string' && value.en.trim().length > 0, `${path}.en is required`);
}

const PACK_TYPES: PackType[] = ['core', 'cuisine', 'recipe-collection', 'ingredient-knowledge', 'tips', 'semantic-search', 'barcode-index'];

export function validateRegistry(value: unknown): PackRegistry {
  assert(isRecord(value), 'registry must be an object');
  assert(value.schemaVersion === 1, 'unsupported registry schemaVersion');
  assert(typeof value.updatedAt === 'string' && !Number.isNaN(Date.parse(value.updatedAt)), 'registry.updatedAt is invalid');
  assert(Array.isArray(value.packs), 'registry.packs must be an array');

  const ids = new Set<string>();
  const packs = value.packs.map((raw, index) => validateEntry(raw, index));
  for (const pack of packs) {
    assert(!ids.has(pack.id), `duplicate registry pack id: ${pack.id}`);
    ids.add(pack.id);
  }

  return { schemaVersion: 1, updatedAt: value.updatedAt, packs };
}

function validateEntry(value: unknown, index: number): PackRegistryEntry {
  const path = `registry.packs[${index}]`;
  assert(isRecord(value), `${path} must be an object`);
  assert(typeof value.id === 'string' && value.id.startsWith('pack.'), `${path}.id is invalid`);
  assert(PACK_TYPES.includes(value.type as PackType), `${path}.type is invalid`);
  assert(typeof value.version === 'string' && /^\d+\.\d+\.\d+$/.test(value.version), `${path}.version must use semver`);
  localized(value.title, `${path}.title`);
  localized(value.description, `${path}.description`);
  assert(Number.isInteger(value.recipeCount) && Number(value.recipeCount) >= 0, `${path}.recipeCount is invalid`);
  assert(Number.isInteger(value.ingredientCount) && Number(value.ingredientCount) >= 0, `${path}.ingredientCount is invalid`);
  assert(value.templateCount === undefined || (Number.isInteger(value.templateCount) && Number(value.templateCount) >= 0), `${path}.templateCount is invalid`);
  assert(value.ingredientKnowledgeCount === undefined || (Number.isInteger(value.ingredientKnowledgeCount) && Number(value.ingredientKnowledgeCount) >= 0), `${path}.ingredientKnowledgeCount is invalid`);
  assert(value.tipCount === undefined || (Number.isInteger(value.tipCount) && Number(value.tipCount) >= 0), `${path}.tipCount is invalid`);
  assert(value.searchConceptCount === undefined || (Number.isInteger(value.searchConceptCount) && Number(value.searchConceptCount) >= 0), `${path}.searchConceptCount is invalid`);
  assert(value.searchModelCount === undefined || (Number.isInteger(value.searchModelCount) && Number(value.searchModelCount) >= 0), `${path}.searchModelCount is invalid`);
  assert(value.barcodeProductCount === undefined || (Number.isInteger(value.barcodeProductCount) && Number(value.barcodeProductCount) >= 0), `${path}.barcodeProductCount is invalid`);
  assert(Number.isInteger(value.approxSizeKb) && Number(value.approxSizeKb) >= 0, `${path}.approxSizeKb is invalid`);
  assert(typeof value.minimumAppVersion === 'string', `${path}.minimumAppVersion is required`);
  assert(typeof value.manifestUrl === 'string', `${path}.manifestUrl is required`);
  assert(typeof value.contentsUrl === 'string', `${path}.contentsUrl is required`);
  assert(value.status === 'available' || value.status === 'planned', `${path}.status is invalid`);
  assert(value.emoji === undefined || typeof value.emoji === 'string', `${path}.emoji is invalid`);
  assert(value.scene === undefined || ['herbs', 'summer', 'quick', 'potato', 'soup', 'baking', 'vegan'].includes(String(value.scene)), `${path}.scene is invalid`);
  assert(value.tags === undefined || (Array.isArray(value.tags) && value.tags.every((tag) => typeof tag === 'string')), `${path}.tags is invalid`);
  return value as unknown as PackRegistryEntry;
}
