"""
Vorm en kleur volgens RVV/VVN-indeling (zelfde bordcodes als verkeersregels.vvn.nl).
Categorie blijft in `category`; dit vult vorm/kleur af op basis van code + categorie.
"""

from __future__ import annotations

import re
import unicodedata
from typing import TypedDict


class VormKleur(TypedDict):
    vorm: str
    vorm_nl: str
    kleur: str
    kleur_nl: str


VORM_LABELS: dict[str, str] = {
    "acht_hoeking": "8-hoeking",
    "driehoek": "Driehoek",
    "rechthoek": "Rechthoek",
    "rond": "Rond",
    "vierkant": "Vierkant",
}

KLEUR_LABELS: dict[str, str] = {
    "blauw": "Blauw",
    "geel": "Geel",
    "grijs": "Grijs",
    "groen": "Groen",
    "oranje": "Oranje",
    "rood": "Rood",
    "wit": "Wit",
    "zwart": "Zwart",
    "meerkleurig": "Meerkleurig",
}


def _vk(vorm: str, kleur: str) -> VormKleur:
    return {
        "vorm": vorm,
        "vorm_nl": VORM_LABELS[vorm],
        "kleur": kleur,
        "kleur_nl": KLEUR_LABELS[kleur],
    }


def _norm_code(code: str) -> str:
    raw = (code or "").strip()
    raw = unicodedata.normalize("NFKD", raw)
    raw = "".join(ch for ch in raw if not unicodedata.combining(ch))
    return re.sub(r"[^A-Z0-9]", "", raw.upper())


def infer_vorm_kleur(code: str, category: str) -> VormKleur:
    """
    Bordvorm en dominante kleur (RVV-achtig), afgestemd op VVN-categorieën.
    """
    c = _norm_code(code)
    cat = (category or "").strip()

    # --- Uitzonderingen op categorie (bv. matrixborden met code A… of F)
    if cat == "Elektronische matrixsignalering":
        return _vk("rechthoek", "zwart")

    # --- Lange prefixen vóór enkele letter B
    if c.startswith("BMW") or c.startswith("BM"):
        return _vk("rechthoek", "blauw")
    if c.startswith("BW"):
        return _vk("rechthoek", "blauw")
    if c.startswith("BEW"):
        return _vk("rechthoek", "blauw")
    if c.startswith("OB"):
        return _vk("rechthoek", "wit")
    if c.startswith("VKL"):
        return _vk("rechthoek", "zwart")
    if c.startswith("OVL") or c.startswith("OVE"):
        return _vk("rechthoek", "blauw")
    if c.startswith("OVB"):
        return _vk("vierkant", "oranje")
    if c.startswith("OV"):
        return _vk("rechthoek", "blauw")

    # --- Rijrichting (D-onderdelen)
    if c.startswith("D"):
        return _vk("rechthoek", "wit")

    # --- RVV B: voorrang / gebod / STOP
    if re.match(r"^B0[1-7]", c):
        if c.startswith("B07"):
            return _vk("acht_hoeking", "rood")
        if c.startswith("B01") or c.startswith("B02"):
            return _vk("vierkant", "oranje")
        if c.startswith("B06"):
            return _vk("driehoek", "wit")
        return _vk("rond", "blauw")

    # --- Waarschuwing
    if c.startswith("J") or cat == "Waarschuwing":
        return _vk("driehoek", "geel")

    # --- Snelheid
    if c.startswith("A") or cat == "Snelheid":
        return _vk("rond", "wit")

    # --- Gesloten-verklaring
    if c.startswith("C") or cat == "Gesloten-verklaring":
        return _vk("rond", "wit")

    # --- Verbod (F)
    if c.startswith("F"):
        return _vk("rond", "wit")

    # --- Parkeren (L- en P-borden)
    if c.startswith("L") or c.startswith("P") or cat == "Parkeren en stilstaan":
        return _vk("rechthoek", "blauw")

    # --- Informatie
    if c.startswith("E") or cat == "Informatie":
        return _vk("rechthoek", "blauw")

    # --- Onderborden (zonder OB prefix)
    if cat == "Onderborden":
        return _vk("rechthoek", "wit")

    # --- Bebouwde kom
    if c.startswith("H") or cat == "Bebouwde kom":
        return _vk("rond", "wit")

    # --- Bewegwijzering
    if cat == "Bewegwijzering":
        return _vk("rechthoek", "blauw")

    # --- Verkeersregels: einde G-borden; overige regels (zonder G-prefix)
    if c.startswith("G"):
        return _vk("rond", "grijs")
    if cat == "Verkeersregels":
        return _vk("rond", "wit")

    # --- Verkeersregelingen: R, route
    if c.startswith("R"):
        return _vk("rechthoek", "blauw")

    # --- Voorrang
    if cat == "Voorrang":
        return _vk("vierkant", "oranje")

    # --- Overige geboden en verboden
    if cat == "Overige geboden en verboden":
        return _vk("rond", "wit")

    # --- Fallback
    return _vk("rechthoek", "meerkleurig")
