import type { BarcodeProduct, CookingTemplate, Ingredient, IngredientKnowledge, MicroSearchModel, Recipe, SearchConcept, TipContent } from '@/domain/types';

export type PackType = 'core' | 'cuisine' | 'recipe-collection' | 'ingredient-knowledge' | 'tips' | 'semantic-search' | 'barcode-index';

export interface ContentPackManifest {
  schemaVersion: 1;
  id: string;
  type: PackType;
  title: Record<'de' | 'en', string>;
  version: string;
  languages: Array<'de' | 'en'>;
  recipeCount: number;
  ingredientCount: number;
  templateCount?: number;
  ingredientKnowledgeCount?: number;
  tipCount?: number;
  searchConceptCount?: number;
  searchModelCount?: number;
  barcodeProductCount?: number;
  license: string;
  attribution: string;
  checksum: string;
  bundled: boolean;
  minimumAppVersion: string;
  dependencies?: Array<{ packId: string; minimumVersion?: string }>;
}

export interface ContentPackPayload {
  schemaVersion: 1;
  packId: string;
  version: string;
  ingredients: Ingredient[];
  recipes: Recipe[];
  templates: CookingTemplate[];
  ingredientKnowledge: IngredientKnowledge[];
  tips: TipContent[];
  searchConcepts: SearchConcept[];
  searchModels: MicroSearchModel[];
  barcodeProducts: BarcodeProduct[];
  substitutionRules: unknown[];
}

export interface LoadedContent {
  manifests: ContentPackManifest[];
  ingredients: Ingredient[];
  recipes: Recipe[];
  templates: CookingTemplate[];
  ingredientKnowledge: IngredientKnowledge[];
  tips: TipContent[];
  searchConcepts: SearchConcept[];
  searchModels: MicroSearchModel[];
  barcodeProducts: BarcodeProduct[];
}

export interface InstalledContentPack {
  manifest: ContentPackManifest;
  payload: ContentPackPayload;
  enabled: boolean;
  installedAt: string;
  source: 'bundled' | 'downloaded' | 'imported';
}
