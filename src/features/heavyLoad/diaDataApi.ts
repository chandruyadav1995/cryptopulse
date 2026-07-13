interface DiaQuotedAsset {
  Symbol?: string;
  Name?: string;
  Address?: string;
  Blockchain?: string;
}

export async function fetchQuotedAssets(): Promise<DiaQuotedAsset[]> {
  const response = await fetch('https://api.diadata.org/v1/quotedAssets');
  if (!response.ok) {
    throw new Error(`DIA request failed with status ${response.status}`);
  }
  const json = await response.json();
  return Array.isArray(json) ? json : [];
}
