import type { PackType } from '@/content/types';

export type RegistryPackStatus = 'available' | 'planned';

export interface PackRegistryEntry {
  id: string;
  type: PackType;
  version: string;
  title: Record<'de' | 'en', string>;
  description: Record<'de' | 'en', string>;
  recipeCount: number;
  ingredientCount: number;
  templateCount?: number;
  ingredientKnowledgeCount?: number;
  tipCount?: number;
  searchConceptCount?: number;
  searchModelCount?: number;
  barcodeProductCount?: number;
  approxSizeKb: number;
  minimumAppVersion: string;
  manifestUrl: string;
  contentsUrl: string;
  status: RegistryPackStatus;
  emoji?: string;
  scene?: 'herbs' | 'summer' | 'quick' | 'potato' | 'soup' | 'baking' | 'vegan';
  tags?: string[];
}

export interface PackRegistry {
  schemaVersion: 1;
  updatedAt: string;
  packs: PackRegistryEntry[];
}

export interface LoadedPackRegistry {
  registry: PackRegistry;
  source: 'remote' | 'bundled-fallback';
  warning?: string;
}
