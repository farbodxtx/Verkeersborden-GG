#!/usr/bin/env python3
"""
Assign full tag set to every sign (theme + context + keywords) and generate
situations so all signs link thematically. Writes:
  - data/tag_definitions.json
  - signs_index.json (schema_version 4: vorm/kleur)
  - metadata/*.json
  - plugin/data/situations.json

Run: python scripts/build_tags_and_situations.py
"""

from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from vvn_vorm_kleur import KLEUR_LABELS, VORM_LABELS, infer_vorm_kleur

# Broad VVN-category hints (context, not duplicate of theme_*)
CATEGORY_HINTS: dict[str, list[str]] = {
    "Bebakening": ["highway"],
    "Bebouwde kom": ["street"],
    "Bewegwijzering": ["highway"],
    "Elektronische matrixsignalering": ["highway"],
    "Gesloten-verklaring": ["street"],
    "Informatie": ["street"],
    "Onderborden": ["street"],
    "Overige geboden en verboden": ["street"],
    "Parkeren en stilstaan": ["parkeren"],
    "Rijrichting": ["eenrichting"],
    "Snelheid": ["highway"],
    "Verkeersregelingen": ["street"],
    "Verkeersregels": ["street"],
    "Voorrang": ["voorrang"],
    "Waarschuwing": ["street"],
}

# (tag_slug, regex on explanation)
KEYWORD_PATTERNS: list[tuple[str, str]] = [
    ("rotonde", r"rotonde"),
    ("kruispunt", r"kruispunt|kruising"),
    ("voorrang", r"voorrang|voor laten gaan|heeft voorrang"),
    ("parkeren", r"parkeren|standplaats|stilstaan(?!de)"),
    ("fietspad", r"fietspad|fietsstrook|snorfiets|fietsers"),
    ("openbaar_vervoer", r"\b(bus|tram|metro|halte|busban)\b"),
    ("spoorweg", r"spoorweg|overweg|spoor\b"),
    ("school", r"school|kinderen"),
    ("werkzaamheden", r"werkzaamheden|wegwerk"),
    ("tunnel", r"tunnel"),
    ("brug", r"\bbrug\b"),
    ("verkeerslicht", r"lichten|verkeerslicht|rood|groen|oranje"),
    ("eenrichting", r"eenrichting|éénrichting|een richting"),
    ("busban", r"busban|busbaan"),
    ("voetganger", r"voetganger|oversteek"),
]


def slugify_category(cat: str) -> str:
    s = cat.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "_", s)
    s = re.sub(r"_+", "_", s).strip("_")
    return f"theme_{s}"


def theme_label_nl(cat: str) -> str:
    return f"Thema: {cat}"


def infer_tags(explanation: str, category: str, code: str) -> list[str]:
    e = (explanation or "").lower()
    c = (category or "").lower()
    co = (code or "").upper()
    tags: set[str] = set()

    cat_stripped = (category or "").strip()
    if cat_stripped:
        tags.add(slugify_category(cat_stripped))

    if cat_stripped in CATEGORY_HINTS:
        tags.update(CATEGORY_HINTS[cat_stripped])

    if "afrit" in e or "uitrit" in e:
        tags.add("exit")
    if re.search(
        r"\b(autosnelweg|snelwegennet|autoweg|rijksweg|vluchtstrook|knooppunt|"
        r"invoegstrook|uitvoegstrook|noodvlucht|snelwegen)\b",
        e,
    ):
        tags.add("highway")
    if re.search(r"\b(snelweg)\b", e) and "snor" not in e:
        tags.add("highway")
    if co.startswith("BM") and "bebakening" in c:
        tags.add("highway")
    if "doodlopend" in e or "keerlus" in e:
        tags.add("deadend")
    if "plein" in e:
        tags.add("square")
    if (
        "straat" in e
        or "bebouwde kom" in c
        or "woonerf" in e
        or "binnen de plaats" in e
    ):
        tags.add("street")

    for slug, pattern in KEYWORD_PATTERNS:
        if re.search(pattern, e, re.I):
            tags.add(slug)

    return sorted(tags)


def build_tag_definitions(categories: list[str], used_tags: set[str]) -> dict:
    tags_out: list[dict] = []

    for cat in sorted(set(categories)):
        slug = slugify_category(cat)
        if slug in used_tags:
            tags_out.append(
                {
                    "slug": slug,
                    "label_nl": theme_label_nl(cat),
                    "label_en": f"Theme: {cat}",
                    "kind": "theme",
                }
            )

    # Fixed contextual + keyword labels
    LABELS: dict[str, tuple[str, str]] = {
        "highway": ("Snelweg / hoofdwegen", "Highway / main roads"),
        "street": ("Stad / straat", "Urban / street"),
        "square": ("Plein", "Square"),
        "exit": ("Afrit / uitrit", "Exit / junction"),
        "deadend": ("Doodlopende weg", "Dead end"),
        "rotonde": ("Rotonde", "Roundabout"),
        "kruispunt": ("Kruispunt", "Intersection"),
        "voorrang": ("Voorrang", "Right of way"),
        "parkeren": ("Parkeren / stilstaan", "Parking / stopping"),
        "fietspad": ("Fiets / snorfiets", "Cycle / moped path"),
        "openbaar_vervoer": ("Openbaar vervoer", "Public transport"),
        "spoorweg": ("Spoorweg", "Railway"),
        "school": ("School / kinderen", "School / children"),
        "werkzaamheden": ("Werkzaamheden", "Road works"),
        "tunnel": ("Tunnel", "Tunnel"),
        "brug": ("Brug", "Bridge"),
        "verkeerslicht": ("Verkeerslichten", "Traffic lights"),
        "eenrichting": ("Eenrichting", "One-way"),
        "busban": ("Busban", "Bus lane"),
        "voetganger": ("Voetgangers", "Pedestrians"),
    }

    for slug, (nl, en) in sorted(LABELS.items()):
        if slug in used_tags:
            tags_out.append(
                {"slug": slug, "label_nl": nl, "label_en": en, "kind": "context"}
            )

    for v, nl in VORM_LABELS.items():
        slug = f"vorm_{v}"
        if slug in used_tags:
            tags_out.append(
                {
                    "slug": slug,
                    "label_nl": f"Vorm: {nl}",
                    "label_en": f"Shape: {nl}",
                    "kind": "facet",
                }
            )
    for k, nl in KLEUR_LABELS.items():
        slug = f"kleur_{k}"
        if slug in used_tags:
            tags_out.append(
                {
                    "slug": slug,
                    "label_nl": f"Kleur: {nl}",
                    "label_en": f"Color: {nl}",
                    "kind": "facet",
                }
            )

    # Sort: themes first, facets, then context
    kind_order = {"theme": 0, "facet": 1, "context": 2}
    tags_out.sort(
        key=lambda x: (kind_order.get(x.get("kind", ""), 9), x["label_nl"])
    )

    return {"tags": tags_out}


def _is_theme_tag(t: str) -> bool:
    return t.startswith("theme_") or t == "alle_borden_categorie"


def _is_facet_tag(t: str) -> bool:
    """Vorm/kleur zijn filters, geen aparte «situatie»-clusters."""
    return t.startswith("vorm_") or t.startswith("kleur_")


def _tag_slug(t: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
    return s or "tag"


def _intersection_slugs(
    tag_to_slugs: dict[str, set[str]], tags: list[str]
) -> list[str]:
    sets = [tag_to_slugs.get(t) for t in tags]
    if not all(sets):
        return []
    inter = set.intersection(*sets)
    return sorted(inter)


def build_situations(signs: list[dict]) -> list[dict]:
    by_cat: dict[str, list[str]] = defaultdict(list)
    tag_to_slugs: dict[str, set[str]] = defaultdict(set)

    for s in signs:
        slug = s["slug"]
        by_cat[s["category"]].append(slug)
        for t in s.get("tags", []):
            tag_to_slugs[t].add(slug)

    situations: list[dict] = []

    # 1) Eén situatie per VVN-categorie (alle borden van dat thema samen).
    for cat in sorted(by_cat.keys()):
        slugs = sorted(by_cat[cat])
        cat_slug = re.sub(r"[^a-z0-9]+", "-", cat.lower()).strip("-")
        th = slugify_category(cat)
        n = len(slugs)
        situations.append(
            {
                "slug": f"thema-{cat_slug}",
                "title_nl": f"Thema: {cat}",
                "body_nl": (
                    f"Alle {n} borden uit de categorie «{cat}». "
                    "Gebruik dit overzicht om het thema te bestuderen; tags verbinden dit met andere situaties."
                ),
                "situation_tags": [th, "alle_borden_categorie"],
                "sign_slugs": slugs,
            }
        )

    # 2) Situations per niet-thema tag (overlap / onderlinge koppeling).
    for t in sorted(tag_to_slugs.keys()):
        if _is_theme_tag(t) or _is_facet_tag(t):
            continue
        slugs = sorted(tag_to_slugs.get(t, []))
        if len(slugs) < 2:
            continue
        ts = _tag_slug(t)
        situations.append(
            {
                "slug": f"verband-tag-{ts}",
                "title_nl": f"Verband: {t.replace('_', ' ')}",
                "body_nl": (
                    f"Alle borden die met tag «{t}» zijn gemarkeerd ({len(slugs)} stuks). "
                    "Zie overlap met thema-situaties via gedeelde borden."
                ),
                "situation_tags": [t, "tag_cluster"],
                "sign_slugs": slugs,
            }
        )

    # 3) Combinaties (snijpunten van tags) — extra leersituaties.
    combo_defs: list[tuple[str, str, str, list[str]]] = [
        (
            "combinatie-snelweg-afrit",
            "Combinatie: snelweg en afrit",
            "Borden die zowel bij snelweg als bij afrit/uitrit horen — typisch rond knooppunten en afritten.",
            ["highway", "exit"],
        ),
        (
            "combinatie-stad-rotonde",
            "Combinatie: stad en rotonde",
            "Borden rond rotondes in stedelijk gebied.",
            ["street", "rotonde"],
        ),
        (
            "combinatie-stad-parkeren",
            "Combinatie: stad en parkeren",
            "Parkeren en stilstaan in stedelijke context.",
            ["street", "parkeren"],
        ),
        (
            "combinatie-stad-fietspad",
            "Combinatie: stad en fietspad",
            "Fiets en stedelijke wegen.",
            ["street", "fietspad"],
        ),
        (
            "combinatie-stad-voorrang",
            "Combinatie: stad en voorrang",
            "Voorrang in stedelijk gebied.",
            ["street", "voorrang"],
        ),
        (
            "combinatie-snelweg-tunnel",
            "Combinatie: snelweg en tunnel",
            "Tunnels en autosnelwegen.",
            ["highway", "tunnel"],
        ),
        (
            "combinatie-stad-school",
            "Combinatie: stad en school",
            "Schoolomgeving en bebouwde kom.",
            ["street", "school"],
        ),
        (
            "combinatie-stad-werkzaamheden",
            "Combinatie: stad en werkzaamheden",
            "Werkzaamheden in stedelijke omgeving.",
            ["street", "werkzaamheden"],
        ),
        (
            "combinatie-rotonde-voorrang",
            "Combinatie: rotonde en voorrang",
            "Voorrang op of rond rotondes.",
            ["rotonde", "voorrang"],
        ),
    ]
    seen_combo_slugs: set[str] = set()
    for slug, title, body, tags in combo_defs:
        combo_slugs = _intersection_slugs(tag_to_slugs, tags)
        if len(combo_slugs) < 2:
            continue
        if slug in seen_combo_slugs:
            continue
        seen_combo_slugs.add(slug)
        situations.append(
            {
                "slug": slug,
                "title_nl": title,
                "body_nl": body,
                "situation_tags": [*tags, "combinatie"],
                "sign_slugs": combo_slugs,
            }
        )

    return situations


def main() -> int:
    index_path = ROOT / "signs_index.json"
    data = json.loads(index_path.read_text(encoding="utf-8"))
    signs = data.get("signs", [])
    categories = list({s["category"] for s in signs if s.get("category")})

    overrides_path = ROOT / "data" / "tag_overrides.json"
    overrides: dict[str, list[str]] = {}
    if overrides_path.exists():
        raw = json.loads(overrides_path.read_text(encoding="utf-8"))
        overrides = {
            k: v
            for k, v in raw.get("by_slug", {}).items()
            if not str(k).startswith("_")
        }

    used: set[str] = set()
    for s in signs:
        slug = s["slug"]
        if slug in overrides:
            tags = sorted(set(overrides[slug]))
        else:
            tags = infer_tags(
                s.get("explanation", ""),
                s.get("category", ""),
                s.get("code", ""),
            )
        vk = infer_vorm_kleur(s.get("code", ""), s.get("category", ""))
        s["vorm"] = vk["vorm"]
        s["vorm_nl"] = vk["vorm_nl"]
        s["kleur"] = vk["kleur"]
        s["kleur_nl"] = vk["kleur_nl"]
        tags = sorted(
            set(tags) | {f"vorm_{vk['vorm']}", f"kleur_{vk['kleur']}"}
        )
        s["tags"] = tags
        used.update(tags)

        meta_file = ROOT / s["metadata"]
        if meta_file.exists():
            meta = json.loads(meta_file.read_text(encoding="utf-8"))
            meta["tags"] = tags
            meta["vorm"] = vk["vorm"]
            meta["vorm_nl"] = vk["vorm_nl"]
            meta["kleur"] = vk["kleur"]
            meta["kleur_nl"] = vk["kleur_nl"]
            meta_file.write_text(
                json.dumps(meta, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )

    tag_defs = build_tag_definitions(categories, used)
    (ROOT / "data" / "tag_definitions.json").write_text(
        json.dumps(tag_defs, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    situations = build_situations(signs)
    sit_slugs = [s["slug"] for s in situations]
    if len(sit_slugs) != len(set(sit_slugs)):
        c = Counter(sit_slugs)
        dups = [k for k, v in c.items() if v > 1]
        raise SystemExit(f"Duplicate situation slugs: {dups[:20]}")

    sit_path = ROOT / "plugin" / "data" / "situations.json"
    sit_path.parent.mkdir(parents=True, exist_ok=True)
    sit_path.write_text(
        json.dumps({"situations": situations}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # Coverage check: every sign in at least one situation (category situations cover all)
    all_slugs = {s["slug"] for s in signs}
    covered = set()
    for sit in situations:
        for sl in sit.get("sign_slugs", []):
            covered.add(sl)
    if covered != all_slugs:
        missing = all_slugs - covered
        raise SystemExit(f"Coverage failed, missing: {len(missing)} signs")

    data["schema_version"] = 4
    data["count"] = len(signs)
    index_path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(
        f"OK: {len(signs)} signs, {len(used)} unique tags, {len(situations)} situations."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
