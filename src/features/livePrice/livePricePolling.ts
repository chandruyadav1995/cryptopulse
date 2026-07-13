import { createListenerMiddleware } from '@reduxjs/toolkit';

import { fetchBtcPrice, subscriptionStarted, subscriptionStopped } from './livePriceSlice';

export const POLL_INTERVAL_MS = 10_000;

export const livePriceListenerMiddleware = createListenerMiddleware();

livePriceListenerMiddleware.startListening({
  actionCreator: subscriptionStarted,
  effect: async (action, listenerApi) => {
    const currency = action.payload;
    listenerApi.dispatch(fetchBtcPrice(currency));

    // Poll every 10s until this subscription is superseded (currency switch) or
    // explicitly stopped (screen/app teardown). Racing `take` against a timeout is
    // the cancellation-safe way to build an interval loop with RTK's listener
    // middleware — no raw setInterval handle to leak or forget to clear.
    while (true) {
      const result = await listenerApi.take(
        (a) => subscriptionStarted.match(a) || subscriptionStopped.match(a),
        POLL_INTERVAL_MS
      );

      if (result === null) {
        listenerApi.dispatch(fetchBtcPrice(currency));
        continue;
      }

      return;
    }
  },
});
