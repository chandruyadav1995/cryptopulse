import type { FiatCurrency } from '../../types';

interface CoinbaseSpotResponse {
  data: {
    base: string;
    currency: string;
    amount: string;
  };
}

export async function fetchBtcSpotPrice(currency: FiatCurrency): Promise<number> {
  const response = await fetch(`https://api.coinbase.com/v2/prices/BTC-${currency}/spot`);
  if (!response.ok) {
    throw new Error(`Coinbase request failed with status ${response.status}`);
  }
  const json: CoinbaseSpotResponse = await response.json();
  return Number.parseFloat(json.data.amount);
}
