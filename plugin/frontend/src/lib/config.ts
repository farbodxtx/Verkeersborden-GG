/**
 * API base: empty = same origin + Vite proxy (/api → plugin API in dev).
 * Production: set VITE_API_BASE_URL=https://your-api.example.com
 */
export function getApiBase(): string {
  const v = import.meta.env.VITE_API_BASE_URL;
  if (v && typeof v === "string") return v.replace(/\/+$/, "");
  return "";
}

export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBase()}${p}`;
}
