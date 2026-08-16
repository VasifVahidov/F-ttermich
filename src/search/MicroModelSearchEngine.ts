import { searchOfflineBasic } from '@/search/BasicSearchEngine';
import { predictMicroSearchConcepts } from '@/search/MicroModelRuntime';
import type { OfflineSearchRequest, OfflineSearchResult, SearchEngine } from '@/search/types';

/**
 * Expo-Go-compatible on-device ML engine. It augments the deterministic parser
 * with a downloaded quantized classifier, then routes all predicted targets
 * back through the same authoritative recipe matcher and safety rules.
 */
export class MicroModelSearchEngine implements SearchEngine {
  async search(request: OfflineSearchRequest): Promise<OfflineSearchResult> {
    const modelMatches = predictMicroSearchConcepts(
      request.query,
      request.lang,
      request.searchModels ?? [],
      request.searchConcepts ?? [],
    );
    if (modelMatches.length === 0) return searchOfflineBasic(request);
    return searchOfflineBasic(request, {
      additionalSemanticMatches: modelMatches,
      searchMode: 'micro-model',
    });
  }
}
