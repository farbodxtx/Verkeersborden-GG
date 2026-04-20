/**
 * Resolve CDN URLs (same contract as lib/verkeersborden_urls.py).
 */
const DEFAULT_BASE = "https://platform-api.gelijkgeslaagd.com/Verkeersborden";

export function getAssetBaseUrl() {
  const raw = process.env.VERKEERSBORDEN_ASSET_BASE_URL || DEFAULT_BASE;
  return raw.replace(/\/+$/, "");
}

export function assetUrl(relativePath) {
  const p = String(relativePath || "").replace(/^\/+/, "");
  return `${getAssetBaseUrl()}/${p}`;
}

export function enrichSign(sign) {
  if (!sign || typeof sign !== "object") return sign;
  return {
    ...sign,
    imageUrl: assetUrl(sign.image),
    metadataUrl: assetUrl(sign.metadata),
  };
}
