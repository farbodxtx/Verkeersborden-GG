/**
 * Resolve CDN URLs for Verkeersborden assets (images + metadata JSON).
 * Set VERKEERSBORDEN_ASSET_BASE_URL in your app env (see config/verkeersborden.env.example).
 */

const DEFAULT_BASE =
  "https://platform-api.gelijkgeslaagd.com/Verkeersborden";

function normalizeBase(url: string): string {
  return url.replace(/\/+$/, "");
}

/** Base URL from env or default (same folder layout as local `images/`, `metadata/`). */
export function getVerkeersbordenAssetBaseUrl(): string {
  const raw =
    typeof process !== "undefined" && process.env?.VERKEERSBORDEN_ASSET_BASE_URL
      ? process.env.VERKEERSBORDEN_ASSET_BASE_URL
      : DEFAULT_BASE;
  return normalizeBase(raw);
}

/**
 * @param relativePath - e.g. "images/bm01.png" or "metadata/bm01.json" (from signs_index / API)
 */
export function verkeersbordenAssetUrl(relativePath: string): string {
  const p = relativePath.replace(/^\/+/, "");
  return `${getVerkeersbordenAssetBaseUrl()}/${p}`;
}

export function verkeersbordenImageUrl(relativeImagePath: string): string {
  return verkeersbordenAssetUrl(relativeImagePath);
}

export function verkeersbordenMetadataJsonUrl(relativeMetadataPath: string): string {
  return verkeersbordenAssetUrl(relativeMetadataPath);
}
