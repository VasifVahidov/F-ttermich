import type {
  Constraints,
  CookingTemplate,
  CookingTemplateStep,
  HistoryEntry,
  Ingredient,
  Lang,
  MicroSearchModel,
  PantryBatch,
  ParseResult,
  Recipe,
  SearchConcept,
  SearchConceptKind,
  Settings,
  TasteProfile,
  Tool,
} from '@/domain/types';
import type { RecipeMatch } from '@/domain/matching/matcher';

export interface OfflineSearchRequest {
  query: string;
  lang: Lang;
  ingredients: Ingredient[];
  recipes: Recipe[];
  templates: CookingTemplate[];
  searchConcepts: SearchConcept[];
  searchModels: MicroSearchModel[];
  pantry: PantryBatch[];
  settings: Pick<Settings, 'allergens' | 'dietTags'>;
  taste: TasteProfile;
  history: HistoryEntry[];
  todayIso?: string;
}

export interface RenderedTemplateStep extends Omit<CookingTemplateStep, 'title' | 'text' | 'cue' | 'warning'> {
  title: string;
  text: string;
  cue?: string;
  warning?: string;
}

export interface TemplateSuggestion {
  id: string;
  templateId: string;
  title: string;
  description: string;
  ingredientIds: string[];
  ingredientLabels: string[];
  tools: Tool[];
  prepMin: number;
  cookMin: number;
  difficulty: 'easy' | 'medium';
  score: number;
  reason: string;
  steps: RenderedTemplateStep[];
  safety?: string;
}

export interface SemanticConceptMatch {
  conceptId: string;
  kind: SearchConceptKind;
  label: string;
  matchedPhrase: string;
  score: number;
  ingredientIds: string[];
  recipeIds: string[];
  templateIds: string[];
  constraints: Constraints;
}

export type SearchMode = 'basic' | 'semantic-pack' | 'micro-model' | 'native-model';

export interface OfflineSearchResult {
  parsed: ParseResult;
  availableIds: string[];
  queryIngredientIds: string[];
  recipeMatches: RecipeMatch[];
  templateSuggestions: TemplateSuggestion[];
  unresolvedTerms: string[];
  constraints: Constraints;
  semanticMatches: SemanticConceptMatch[];
  searchMode: SearchMode;
}

export interface SearchEngine {
  search(request: OfflineSearchRequest): Promise<OfflineSearchResult>;
}
