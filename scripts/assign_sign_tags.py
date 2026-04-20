#!/usr/bin/env python3
"""
Backward-compatible entry: delegates to build_tags_and_situations.py
(theme tags, context tags, situations). Prefer running that script directly.
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

if __name__ == "__main__":
    script = ROOT / "scripts" / "build_tags_and_situations.py"
    raise SystemExit(subprocess.call([sys.executable, str(script)]))
