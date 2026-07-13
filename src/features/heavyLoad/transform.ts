import type { FlatAsset } from '../../types';

interface DiaQuotedAsset {
  Symbol?: string;
  Name?: string;
  Address?: string;
  Blockchain?: string;
}

export const MIN_STRESS_TEST_ROWS = 500;

function flattenAsset(asset: DiaQuotedAsset, index: number): FlatAsset {
  const address = asset.Address ?? 'unknown';
  const blockchain = asset.Blockchain ?? 'unknown';
  return {
    key: `${blockchain}-${address}-${index}`,
    symbol: asset.Symbol ?? '?',
    name: asset.Name ?? 'Unknown asset',
    address,
    blockchain,
  };
}

/**
 * Flattens the raw DIA payload and duplicates it (with unique keys) until the
 * dataset clears MIN_STRESS_TEST_ROWS, so the ledger list has enough rows to
 * meaningfully stress-test scroll performance even when the source directory
 * returns fewer than 500 live entries.
 */
export function buildStressTestDataset(rawAssets: DiaQuotedAsset[]): FlatAsset[] {
  if (rawAssets.length === 0) return [];

  const flattened = rawAssets.map(flattenAsset);
  const dataset: FlatAsset[] = [];
  let copyIndex = 0;

  while (dataset.length < MIN_STRESS_TEST_ROWS) {
    for (const asset of flattened) {
      dataset.push({ ...asset, key: `${asset.key}-copy${copyIndex}` });
      if (dataset.length >= MIN_STRESS_TEST_ROWS) break;
    }
    copyIndex += 1;
  }

  return dataset;
}
