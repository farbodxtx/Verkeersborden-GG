#!/usr/bin/env python3
"""
Download all traffic signs from verkeersregels.vvn.nl listing page.
Writes images/ and metadata/{slug}.json; signs_index.json is the full catalog (or load per-slug JSON).
"""

from __future__ import annotations

import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import quote, unquote, urljoin, urlparse

import requests
from bs4 import BeautifulSoup

BASE = "https://verkeersregels.vvn.nl"
LIST_URL = f"{BASE}/verkeersborden-en-tekens/"
USER_AGENT = "VVN-scraper/1.0 (+local; educational)"

SESSION = requests.Session()
SESSION.headers.update({"User-Agent": USER_AGENT})

WIN_INVALID = r'<>:"/\|?*'


def absolutize(url: str) -> str:
    return urljoin(BASE + "/", url)


def relative_file_path_from_styled_url(url: str) -> str:
    """
    .../styles/traffic_sign/public/BM01.png?itok=... -> BM01.png
    .../public/2019-12/OB20.png?itok=... -> 2019-12/OB20.png
    """
    path = urlparse(url).path
    marker = "/public/"
    if marker not in path:
        raise ValueError(f"Unexpected image path (no /public/): {url}")
    return path.split(marker, 1)[1]


def files_base_url(rel_path: str) -> str:
    """Encode each path segment for spaces etc. (HTML may already contain %XX)."""
    rel_path = unquote(rel_path)
    parts = rel_path.split("/")
    enc = "/".join(quote(p, safe="") for p in parts if p != "")
    return f"{BASE}/sites/default/files/{enc}"


def safe_code(raw: str, fallback_stem: str) -> str:
    code = (raw or "").strip()
    if not code:
        code = fallback_stem
    for ch in WIN_INVALID:
        code = code.replace(ch, "_")
    code = code.rstrip(". ")
    return code or "unknown"


def slug_from_alias(alias: str) -> str:
    """'/verkeersborden-en-tekens/g11-met-onderbord' -> 'g11-met-onderbord'"""
    a = alias.replace("/index.php", "").strip("/")
    return a.split("/")[-1] if a else "unknown"


def fetch_html(url: str) -> str:
    r = SESSION.get(url, timeout=120)
    r.raise_for_status()
    r.encoding = r.apparent_encoding or "utf-8"
    return r.text


def download_binary(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    r = SESSION.get(url, timeout=120, stream=True)
    if r.status_code == 404:
        r.close()
        raise FileNotFoundError(url)
    r.raise_for_status()
    tmp = dest.with_suffix(dest.suffix + ".part")
    with open(tmp, "wb") as f:
        for chunk in r.iter_content(chunk_size=65536):
            if chunk:
                f.write(chunk)
    tmp.replace(dest)


def parse_signs(html: str) -> list[dict]:
    soup = BeautifulSoup(html, "html.parser")
    view = soup.select_one(".view-traffic-signs-list .view-content")
    if not view:
        raise RuntimeError("Could not find .view-content for traffic_signs_list")

    category = ""
    signs: list[dict] = []

    for child in view.children:
        if getattr(child, "name", None) == "h3":
            category = child.get_text(strip=True)
            continue
        if getattr(child, "name", None) != "div":
            continue
        if "views-row" not in (child.get("class") or []):
            continue

        node = child.select_one(".node--type-traffic-sign")
        if not node:
            continue

        img = node.select_one(".field--field-image img")
        if not img:
            img = node.select_one(".field--dynamic-token-fieldnode-traffic-sign-search img")
        if not img or not (img.get("src") or ""):
            continue

        expl = node.select_one(".field--field-explanation")
        explanation = expl.get_text(" ", strip=True) if expl else ""

        src = img.get("src") or ""
        abs_src = absolutize(src)
        rel_path = relative_file_path_from_styled_url(abs_src)
        ext = Path(rel_path).suffix
        if not ext:
            ext = ".png"

        alt = (img.get("alt") or "").strip()
        fallback_stem = Path(rel_path).name
        if "." in fallback_stem:
            fallback_stem = fallback_stem.rsplit(".", 1)[0]
        code = safe_code(alt, fallback_stem)

        node_id = (node.get("data-node-id") or "").strip()
        alias = (node.get("data-node-alias") or "").strip()
        slug = slug_from_alias(alias)
        for ch in WIN_INVALID:
            slug = slug.replace(ch, "_")
        storage_base = slug + ext.lower()

        signs.append(
            {
                "code": code,
                "slug": slug,
                "category": category,
                "node_id": node_id,
                "path_alias": alias,
                "files_relative_path": rel_path,
                "storage_filename": storage_base,
                "styled_image_url": abs_src,
                "explanation": explanation,
            }
        )

    return signs


def main() -> int:
    root = Path(__file__).resolve().parent
    images_dir = root / "images"
    meta_dir = root / "metadata"
    images_dir.mkdir(parents=True, exist_ok=True)
    meta_dir.mkdir(parents=True, exist_ok=True)

    print("Fetching listing…", LIST_URL, flush=True)
    html = fetch_html(LIST_URL)
    signs = parse_signs(html)
    print(f"Parsed {len(signs)} signs.", flush=True)

    if len(signs) != 378:
        print(f"Warning: expected 378 signs, got {len(signs)}.", file=sys.stderr, flush=True)

    manifest: list[dict] = []
    errors: list[str] = []

    for i, s in enumerate(signs, start=1):
        code = s["code"]
        slug = s["slug"]
        rel = s["files_relative_path"]
        original_url = files_base_url(rel)
        storage_name = s["storage_filename"]
        img_path = images_dir / storage_name
        meta_path = meta_dir / f"{slug}.txt"

        if not img_path.exists():
            try:
                download_binary(original_url, img_path)
            except FileNotFoundError:
                try:
                    download_binary(s["styled_image_url"], img_path)
                except Exception as e:
                    errors.append(f"{code}: image failed ({e})")
                    continue
            except Exception as e:
                errors.append(f"{code}: image failed ({e})")
                continue
            time.sleep(0.05)

        expl_text = s["explanation"] if s["explanation"] else ""
        record = {
            "code": code,
            "slug": slug,
            "category": s["category"],
            "node_id": s["node_id"],
            "image": f"images/{storage_name}",
            "explanation": expl_text,
            "metadata": f"metadata/{slug}.json",
            "tags": [],
        }
        meta_json_path = meta_dir / f"{slug}.json"
        meta_json_path.write_text(
            json.dumps(
                {
                    "code": code,
                    "slug": slug,
                    "category": s["category"],
                    "node_id": s["node_id"],
                    "image": f"images/{storage_name}",
                    "explanation": expl_text,
                    "tags": [],
                },
                ensure_ascii=False,
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )

        manifest.append(record)

        if i % 50 == 0 or i == len(signs):
            print(f"  … {i}/{len(signs)}", flush=True)

    index_path = root / "signs_index.json"
    index_path.write_text(
        json.dumps(
            {
                "schema_version": 1,
                "count": len(manifest),
                "signs": manifest,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    if errors:
        print("\nErrors:", flush=True)
        for e in errors:
            print(" ", e, flush=True)
        return 1

    print(f"Done. Images: {images_dir}, metadata: {meta_dir}, index: {index_path}")
    print("Next: python scripts/build_tags_and_situations.py  (tags + situations)", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
