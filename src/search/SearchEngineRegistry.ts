import { BasicSearchEngine } from '@/search/BasicSearchEngine';
import { MicroModelSearchEngine } from '@/search/MicroModelSearchEngine';
import type { SearchEngine } from '@/search/types';

/**
 * Runtime seam for progressively stronger local search engines. The default
 * engine already runs the downloaded quantized micro model in Expo Go. A later
 * development/store build may still register a native ONNX engine without
 * changing screens or content repositories.
 */
let activeEngine: SearchEngine = new MicroModelSearchEngine();

export function getSearchEngine(): SearchEngine {
  return activeEngine;
}

export function registerSearchEngine(engine: SearchEngine): () => void {
  const previous = activeEngine;
  activeEngine = engine;
  return () => {
    if (activeEngine === engine) activeEngine = previous;
  };
}

export function resetSearchEngine(): void {
  activeEngine = new MicroModelSearchEngine();
}

/** Explicit basic-only engine for tests, diagnostics and emergency fallback. */
export function createBasicSearchEngine(): SearchEngine {
  return new BasicSearchEngine();
}
