import { useEffect, useMemo, useState } from 'react';
import { searchOfflineBasic } from '@/search/BasicSearchEngine';
import { getSearchEngine } from '@/search/SearchEngineRegistry';
import type { OfflineSearchRequest, OfflineSearchResult } from '@/search/types';

export interface OfflineSearchState {
  result: OfflineSearchResult;
  loading: boolean;
  error?: string;
}

/**
 * Model-ready search hook. It always has an immediate deterministic result, so
 * the app stays useful when a native model is missing, still loading or fails.
 */
export function useOfflineSearch(request: OfflineSearchRequest): OfflineSearchState {
  const fallback = useMemo(() => searchOfflineBasic(request), [request]);
  const [state, setState] = useState<OfflineSearchState>({ result: fallback, loading: false });

  useEffect(() => {
    let cancelled = false;
    const engine = getSearchEngine();
    setState({ result: fallback, loading: true });

    engine.search(request)
      .then((result) => {
        if (!cancelled) setState({ result, loading: false });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          result: fallback,
          loading: false,
          error: error instanceof Error ? error.message : 'Smart Search konnte nicht geladen werden.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [fallback, request]);

  return state;
}
