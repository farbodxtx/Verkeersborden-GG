# Verkeersborden: CDN, API, database, and app integration

Assets are served from a fixed folder layout on your platform CDN, for example:

- `https://platform-api.gelijkgeslaagd.com/Verkeersborden/images/{filename}`
- `https://platform-api.gelijkgeslaagd.com/Verkeersborden/metadata/{slug}.json`

Filenames and paths must match the `image` and `metadata` fields in `signs_index.json` (same names as in this repo after upload).

---

## Environment variable (backend and frontend)

| Variable | Example | Purpose |
|----------|---------|---------|
| `VERKEERSBORDEN_ASSET_BASE_URL` | `https://platform-api.gelijkgeslaagd.com/Verkeersborden` | Base URL **without** trailing slash. Used to build full URLs to images and metadata JSON. |

Copy `config/verkeersborden.env.example` into your service’s `.env` and set the value per environment (staging/production).

---

## URL helpers (use in code, do not hardcode the host)

- **TypeScript / Node:** `lib/verkeersborden-urls.ts` — `verkeersbordenAssetUrl(relativePath)`, `getVerkeersbordenAssetBaseUrl()`.
- **Python:** `lib/verkeersborden_urls.py` — same behaviour.

Example:

- Input relative path from API/JSON: `images/bm01.png`
- Resolved: `{VERKEERSBORDEN_ASSET_BASE_URL}/images/bm01.png`

If your CDN uses different filenames (e.g. `503.png` instead of `ob503.png`), add a mapping table in the backend (`slug → filename`) or rename uploads to match the `image` field in `signs_index.json`.

**Frontend (Vite / browser):** there is no `process.env` unless you inject it. Use e.g. `import.meta.env.VITE_VERKEERSBORDEN_ASSET_BASE_URL` and pass it into the same join logic, or resolve URLs only on the API and return absolute `imageUrl` strings.

---

## Data files in this repo

| File | Role |
|------|------|
| `signs_index.json` | Single catalog: `schema_version`, `count`, `signs[]` with `code`, `slug`, `category`, `node_id`, `image`, `explanation`, `metadata`, `tags`. |
| `metadata/{slug}.json` | Same fields per sign (for lazy loading). |
| `data/tag_definitions.json` | Human labels for tag slugs (`highway`, `street`, `square`, `exit`, `deadend`). |
| `data/tag_overrides.json` | Optional manual `by_slug` map to override heuristic tags from `scripts/assign_sign_tags.py`. |

Pipeline after updating from VVN: run `scrape_vvn_signs.py`, then `scripts/build_tags_and_situations.py` (tags, `tag_definitions.json`, and `plugin/data/situations.json`). The old `assign_sign_tags.py` calls the same build script.

---

## Backend responsibilities

1. **Config:** Read `VERKEERSBORDEN_ASSET_BASE_URL`; expose helpers that join base + relative paths from JSON.
2. **Database:** Apply `database/schema.sql` and `database/seed_tags.sql` (PostgreSQL-style; adjust types if you use MySQL/SQL Server).
3. **Sync:** Import `signs_index.json` into `verkeersborden_sign` (upsert by `slug`). Insert rows into `verkeersborden_sign_tag` from each sign’s `tags` array joined to `verkeersborden_tag.id` by `slug`.
4. **API (suggested):**
   - `GET /verkeersborden/signs` — list with pagination; optional filters `?tag=highway&category=...&q=...` (search explanation/code).
   - `GET /verkeersborden/signs/:slug` — one sign; include resolved `imageUrl` and `metadataUrl` **or** return relative paths and let the client resolve with the same env (either is fine if documented).
   - `GET /verkeersborden/tags` — from `verkeersborden_tag` + labels from `tag_definitions.json` or DB columns.
5. **Situations (later):** Use `verkeersborden_situation` + `verkeersborden_situation_sign` so “situations that contain these boards” are modeled in DB; query by situation → signs, or by tag → signs → situations.

---

## Frontend responsibilities (no app in this repo)

1. Read the same env (or receive absolute URLs from API).
2. Use `verkeersbordenAssetUrl(sign.image)` for `<img src>` when the API returns relative paths.
3. **Quiz / teach / search:** call list endpoint with `tag` and/or text search; show thumbnails using resolved image URLs.
4. **Tags:** render chips from `sign.tags` and/or global tag list; filter UI bound to backend query params.

---

## Tag quality

Tags on signs come from **VVN category defaults** plus **keyword** rules in `scripts/assign_sign_tags.py`, and optional **`data/tag_overrides.json`**. Refine in overrides or in your admin UI writing to `verkeersborden_sign_tag`. Rare tags (`square`, `deadend`, `exit`) mostly appear when the Dutch explanation contains matching words; otherwise rely on category defaults or manual overrides.

---

## Summary checklist

- [ ] Set `VERKEERSBORDEN_ASSET_BASE_URL` on API and (if needed) frontend build.
- [ ] Ensure uploaded paths match `image` / `metadata` in JSON.
- [ ] Run DB migrations + tag seed.
- [ ] Import signs and tag relations from `signs_index.json`.
- [ ] Implement list/detail/search API and wire UI to filters + CDN URLs.

## Bundled plugin (reference UI + API)

The folder `plugin/` contains a **ready-made Express API** (JavaScript) and a **React + TypeScript** SPA (Vite) for browse, situations, and quiz. See **`plugin/README.md`** for run commands and environment variables.
