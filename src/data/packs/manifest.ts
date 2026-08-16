/**
 * Compatibility adapter for older scripts. The source of truth is the JSON
 * pack manifest and the live online registry, not this module.
 */
import rawManifest from '@/content/packs/bundled/alltag-grundlagen/manifest.json';

export interface PackManifest {
  id: string;
  title: Record<'de' | 'en', string>;
  version: string;
  language: string[];
  recipeCount: number;
  ingredientCount: number;
  templateCount: number;
  ingredientKnowledgeCount: number;
  tipCount: number;
  approxSizeKb: number;
  license: string;
  attribution: string;
  checksum: string;
  bundled: boolean;
}

export const INSTALLED_PACKS: PackManifest[] = [{
  id: rawManifest.id,
  title: rawManifest.title,
  version: rawManifest.version,
  language: rawManifest.languages,
  recipeCount: rawManifest.recipeCount,
  ingredientCount: rawManifest.ingredientCount,
  templateCount: rawManifest.templateCount ?? 0,
  ingredientKnowledgeCount: rawManifest.ingredientKnowledgeCount ?? 0,
  tipCount: rawManifest.tipCount ?? 0,
  approxSizeKb: 150,
  license: rawManifest.license,
  attribution: rawManifest.attribution,
  checksum: rawManifest.checksum,
  bundled: rawManifest.bundled,
}];

/** Planned content remains display-only until it appears in the real registry. */
export const PLANNED_PACKS: Array<{ id: string; title: Record<'de' | 'en', string> }> = [
  { id: 'pack.deutsch-mitteleuropa', title: { de: 'Deutsch / Mitteleuropäisch', en: 'German / Central European' } },
  { id: 'pack.italienisch', title: { de: 'Italienisch / Mediterran', en: 'Italian / Mediterranean' } },
  { id: 'pack.levantinisch', title: { de: 'Levantinisch', en: 'Levantine' } },
  { id: 'pack.ein-topf', title: { de: 'Ein Topf', en: 'One pot' } },
  { id: 'pack.scanner', title: { de: 'Scanner (lokale Erkennung)', en: 'Scanner (local recognition)' } },
  { id: 'pack.gespraech', title: { de: 'Gespräch (lokales Sprachmodell)', en: 'Conversation (local language model)' } },
];
