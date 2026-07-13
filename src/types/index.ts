export type FiatCurrency = 'USD' | 'GBP' | 'EUR';

export interface PriceSnapshot {
  id: string;
  timestamp: number;
  price: number;
  currency: FiatCurrency;
}

export interface FlatAsset {
  key: string;
  symbol: string;
  name: string;
  address: string;
  blockchain: string;
}
