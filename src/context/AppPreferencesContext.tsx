import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type { FiatCurrency } from '../types';

export const ACCENT_COLORS = ['#F7931A', '#00D1B2', '#7C5CFC', '#FF4D6D'] as const;
export type AccentColor = (typeof ACCENT_COLORS)[number];

interface AccentContextValue {
  accent: AccentColor;
  cycleAccent: () => void;
}

interface FiatCurrencyContextValue {
  currency: FiatCurrency;
  setCurrency: (currency: FiatCurrency) => void;
}

// Kept as two independent contexts (rather than one combined value) on purpose:
// components that only care about currency (e.g. the polling controller) never
// re-render when the accent color changes, and vice versa. Collapsing these into
// a single provider value would couple every consumer to both concerns.
const AccentColorContext = createContext<AccentContextValue | undefined>(undefined);
const FiatCurrencyContext = createContext<FiatCurrencyContextValue | undefined>(undefined);

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [accent, setAccent] = useState<AccentColor>(ACCENT_COLORS[0]);
  const [currency, setCurrency] = useState<FiatCurrency>('USD');

  const cycleAccent = useCallback(() => {
    setAccent((current) => {
      const nextIndex = (ACCENT_COLORS.indexOf(current) + 1) % ACCENT_COLORS.length;
      return ACCENT_COLORS[nextIndex];
    });
  }, []);

  const accentValue = useMemo<AccentContextValue>(() => ({ accent, cycleAccent }), [accent, cycleAccent]);
  const currencyValue = useMemo<FiatCurrencyContextValue>(
    () => ({ currency, setCurrency }),
    [currency]
  );

  return (
    <FiatCurrencyContext.Provider value={currencyValue}>
      <AccentColorContext.Provider value={accentValue}>{children}</AccentColorContext.Provider>
    </FiatCurrencyContext.Provider>
  );
}

export function useAccentColor(): AccentContextValue {
  const context = useContext(AccentColorContext);
  if (!context) {
    throw new Error('useAccentColor must be used within an AppPreferencesProvider');
  }
  return context;
}

export function useFiatCurrency(): FiatCurrencyContextValue {
  const context = useContext(FiatCurrencyContext);
  if (!context) {
    throw new Error('useFiatCurrency must be used within an AppPreferencesProvider');
  }
  return context;
}
