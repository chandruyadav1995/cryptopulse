import { useEffect } from 'react';

import { useAppDispatch } from '../../app/hooks';
import type { FiatCurrency } from '../../types';
import { subscriptionStarted, subscriptionStopped } from './livePriceSlice';

/**
 * Owns the polling lifecycle for one currency at a time. Switching currency or
 * unmounting the consuming component tears the previous subscription down
 * cleanly (see livePricePolling.ts) so no interval keeps running in the background.
 */
export function useLivePricePolling(currency: FiatCurrency): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(subscriptionStarted(currency));
    return () => {
      dispatch(subscriptionStopped());
    };
  }, [currency, dispatch]);
}
