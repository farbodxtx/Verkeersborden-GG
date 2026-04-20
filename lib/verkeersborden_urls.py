"""
Resolve CDN URLs for Verkeersborden assets. Use env VERKEERSBORDEN_ASSET_BASE_URL
or override DEFAULT_BASE for local tests.
"""

from __future__ import annotations

import os
from urllib.parse import urljoin

DEFAULT_BASE = "https://platform-api.gelijkgeslaagd.com/Verkeersborden"


def get_verkeersborden_asset_base_url() -> str:
    base = os.environ.get("VERKEERSBORDEN_ASSET_BASE_URL", DEFAULT_BASE).rstrip("/")
    return base


def verkeersborden_asset_url(relative_path: str) -> str:
    """relative_path e.g. images/bm01.png or metadata/bm01.json"""
    p = relative_path.lstrip("/")
    return f"{get_verkeersborden_asset_base_url()}/{p}"


def verkeersborden_image_url(relative_image_path: str) -> str:
    return verkeersborden_asset_url(relative_image_path)


def verkeersborden_metadata_json_url(relative_metadata_path: str) -> str:
    return verkeersborden_asset_url(relative_metadata_path)
