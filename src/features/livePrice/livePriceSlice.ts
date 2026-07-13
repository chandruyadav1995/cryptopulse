import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { FiatCurrency, PriceSnapshot } from '../../types';
import { fetchBtcSpotPrice } from './livePriceApi';

export const MAX_HISTORY_LENGTH = 50;

export type PollingStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface LivePriceState {
  currency: FiatCurrency;
  currentPrice: number | null;
  status: PollingStatus;
  error: string | null;
  lastUpdated: number | null;
  history: PriceSnapshot[];
}

const initialState: LivePriceState = {
  currency: 'USD',
  currentPrice: null,
  status: 'idle',
  error: null,
  lastUpdated: null,
  history: [],
};

export const fetchBtcPrice = createAsyncThunk<
  { price: number; currency: FiatCurrency; timestamp: number },
  FiatCurrency
>('livePrice/fetch', async (currency) => {
  const price = await fetchBtcSpotPrice(currency);
  return { price, currency, timestamp: Date.now() };
});

const livePriceSlice = createSlice({
  name: 'livePrice',
  initialState,
  reducers: {
    subscriptionStarted: (state, action: PayloadAction<FiatCurrency>) => {
      state.currency = action.payload;
    },
    subscriptionStopped: () => {},
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBtcPrice.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchBtcPrice.fulfilled, (state, action) => {
        const { price, currency, timestamp } = action.payload;
        // A stale response for a currency the user has since switched away from must be dropped.
        if (currency !== state.currency) return;

        state.status = 'succeeded';
        state.error = null;
        state.currentPrice = price;
        state.lastUpdated = timestamp;

        state.history.push({ id: `${timestamp}-${currency}`, timestamp, price, currency });
        if (state.history.length > MAX_HISTORY_LENGTH) {
          state.history.shift();
        }
      })
      .addCase(fetchBtcPrice.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Failed to fetch BTC price';
      });
  },
});

export const { subscriptionStarted, subscriptionStopped } = livePriceSlice.actions;
export default livePriceSlice.reducer;
