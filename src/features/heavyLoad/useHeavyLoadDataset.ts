import { useEffect, useState } from 'react';

import type { FlatAsset } from '../../types';
import { fetchQuotedAssets } from './diaDataApi';
import { buildStressTestDataset } from './transform';

interface HeavyLoadState {
  assets: FlatAsset[];
  isLoading: boolean;
  error: string | null;
}

const EMPTY_STATE: HeavyLoadState = { assets: [], isLoading: false, error: null };

export function useHeavyLoadDataset(enabled: boolean): HeavyLoadState {
  const [state, setState] = useState<HeavyLoadState>(EMPTY_STATE);

  useEffect(() => {
    if (!enabled) {
      setState(EMPTY_STATE);
      return;
    }

    let cancelled = false;
    setState({ assets: [], isLoading: true, error: null });

    void fetchQuotedAssets()
      .then((raw) => {
        if (cancelled) return;
        setState({ assets: buildStressTestDataset(raw), isLoading: false, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({ assets: [], isLoading: false, error: err instanceof Error ? err.message : 'Unknown error' });
      });

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return state;
}
