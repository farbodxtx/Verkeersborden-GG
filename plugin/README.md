# Verkeersborden plugin (API + UI)

Flexible module for **learning**, **search**, **situation-based browsing**, and **quiz** (code recognition).  
**API:** JavaScript (Express). **Frontend:** TypeScript + React + Vite.

## Prerequisites

- Node.js 18+
- Data at repo root: `signs_index.json`, `data/tag_definitions.json`, and `plugin/data/situations.json`

## Environment (API)

| Variable | Description |
|----------|-------------|
| `PORT` | Default `3001` |
| `VERKEERSBORDEN_ASSET_BASE_URL` | CDN base for images (see repo `config/verkeersborden.env.example`) |
| `VERKEERSBORDEN_DATA_DIR` | Optional absolute path to repo root if CWD differs |
| `CORS_ORIGIN` | Optional; default allows all |
| `PLUGIN_ADMIN_SECRET` | If set, `POST /api/admin/reload` requires header `x-admin-secret` |

## Run API + frontend together (recommended)

From **`plugin/`** (this folder):

```bash
npm install
npm run install:all
npm run dev
```

This starts the API on **3001** and Vite on **5173** with `/api` proxied. Open **http://localhost:5173**.

## Run API only

```bash
cd plugin/api
npm install
npm run dev
# → http://localhost:3001/api/health
```

## Run frontend only (API must already run)

```bash
cd plugin/frontend
npm install
npm run dev
# → http://localhost:5173  (proxies /api to :3001)
```

If the quiz or situaties stay empty, the API is usually not running — use `npm run dev` from **`plugin/`** above.

Copy `frontend/.env.example` to `frontend/.env` if you need a non-proxy API URL in production builds.

## UI (frontend)

- Responsive layout (telefoon tot desktop); navigatie met uitklapmenu op smalle schermen.
- **Zoeken:** tik op een bord opent een **modal** met uitleg; `/sign/:slug` blijft werken voor directe links.
- Zie repo `github/README.md` voor wat je naar GitHub kunt uploaden en een voorbeeld-`.gitignore`.

## Build frontend (production)

```bash
cd plugin/frontend
npm run build
# static output: plugin/frontend/dist
```

Serve `dist` behind your host; set `VITE_API_BASE_URL` at **build time** to your public API origin if the UI is not same-origin.

## API overview

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/health` | Status + counts |
| GET | `/api/tags` | Tag definitions |
| GET | `/api/signs/categories` | Category list |
| GET | `/api/signs` | List/filter/paginate (`tags`, `category`, `q`, `page`, `limit`) |
| GET | `/api/signs/:slug` | One sign (+ `imageUrl`) |
| GET | `/api/situations` | Situations (`situation_tags`, `tags`, `q`) |
| GET | `/api/situations/:slug` | One situation with resolved signs |
| GET | `/api/quiz/question` | `tags`, `mode`: `image_to_explanation`, `explanation_to_image`, or `random` |
| POST | `/api/quiz/check` | Body: `{ correctChoiceId, selectedChoiceId, signSlug }` |
| POST | `/api/admin/reload` | Reload JSON from disk |

## Managing situations

Edit `plugin/data/situations.json`: `sign_slugs` must match slugs in `signs_index.json`. Reload API or call `POST /api/admin/reload` (with secret if configured).

## Integration

See repo root `INTEGRATION.md` for database and platform embedding.
