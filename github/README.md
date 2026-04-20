# Wat op GitHub zetten (CDN voor beeld + metadata)

De app verwacht dat **dezelfde relatieve paden** als in `signs_index.json` op je CDN staan, bv.  
`https://jouw-cdn…/Verkeersborden/images/bm01.png` en `…/metadata/bm01.json`.  
Lokaal hoeven die mappen **niet** in de repo te zitten als de CDN ze al serveert.

## Minimaal committen (aanbevolen)

| Pad | Waarom |
|-----|--------|
| `plugin/` | API (`plugin/api`) + frontend (`plugin/frontend`); `plugin/package.json`, `plugin/scripts/` voor free-port, enz. |
| `signs_index.json` | **Root van de repo** — API zoekt dit bestand daar (tenzij `VERKEERSBORDEN_DATA_DIR`). |
| `data/tag_definitions.json` | Tag-labels voor de UI. |
| `plugin/data/situations.json` | Situaties voor de app. |
| `.gitignore` | Zie `gitignore.example` of root-`.gitignore`. |

Optioneel nuttig (geen runtime-vereiste als je niets herbouwt):

| Pad | Waarom |
|-----|--------|
| `scripts/build_tags_and_situations.py` (+ `scripts/vvn_vorm_kleur.py`) | Opnieuw tags/situaties/index genereren. |
| `data/tag_overrides.json` | Alleen als je die gebruikt. |

## Wél **niet** nodig op GitHub (als CDN compleet is)

- `images/` — niet committen als alle PNG’s op de CDN staan met hetzelfde pad (`images/...`).
- `metadata/` — idem (`metadata/...` op CDN).

Zo blijft de repo klein. Lokaal ontwikkelen **zonder** CDN kan dan niet tenzij je die mappen alsnog hebt of alleen via CDN test.

## Runtime / deploy

- Zet **`VERKEERSBORDEN_ASSET_BASE_URL`** op je API naar de basis-URL van de map op de CDN (zonder slash aan het eind), bv. `https://platform-api.gelijkgeslaagd.com/Verkeersborden`.
- Frontend build: alleen **`VITE_API_BASE_URL`** nodig als de UI niet dezelfde origin als de API heeft (zie `plugin/README.md`).

## Samengevat

**GitHub = code + JSON-config (`signs_index`, `tag_definitions`, `situations`) + `plugin/`.**  
**Geen bulk `images/` of `metadata/`** zolang de CDN die bestanden op de paden uit de index aanbiedt.
