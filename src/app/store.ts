import { configureStore } from '@reduxjs/toolkit';

import { livePriceListenerMiddleware } from '../features/livePrice/livePricePolling';
import livePriceReducer from '../features/livePrice/livePriceSlice';

export const store = configureStore({
  reducer: {
    livePrice: livePriceReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(livePriceListenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
