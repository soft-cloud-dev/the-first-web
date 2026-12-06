#!/usr/bin/env python3
"""Stage static assets and wire motion/theme/nav behavior into built JB2 HTML."""

from __future__ import annotations

import os
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

STAGE_FILES = [
    "tokens.css",
    "assets/connectivity.svg",
    "assets/distributed-systems.svg",
    "assets/infrastructure.svg",
    "assets/inter.woff2",
    "assets/junction.svg",
    "assets/junction-still.svg",
    "assets/mark.svg",
    "assets/mark-motion.svg",
    "assets/networks-identity-kit.zip",
    "assets/protocol-manual.webp",
    "assets/routing-atlas.webp",
    "assets/signal-sequence.webp",
    "assets/static/motion.js",
]

# Default to dark theme on first visit unless user previously selected light,
# matching the original Routing Atlas theme.js behavior (and persist into
# localStorage so Remix's ThemeProvider hydrates with the same theme).
THEME_BLOCK_RE = re.compile(
    r'const savedTheme = (?:localStorage\.getItem\("myst:theme"\)|\(\(\)=>\{try\{return localStorage\.getItem\("myst:theme"\)\}catch\{return null\}\}\)\(\));\s*'
    r'const theme = window\.matchMedia\(["\']\(prefers-color-scheme: light\)["\']\)\.matches \? \'light\' : \'dark\';'
)
THEME_BLOCK_REPLACEMENT = (
    'try { if (!localStorage.getItem("myst:theme")) localStorage.setItem("myst:theme", "dark"); } catch {}\n'
    '  const savedTheme = (()=>{try{return localStorage.getItem("myst:theme")}catch{return null}})();\n'
    '  const theme = \'dark\';'
)


def _rewrite_urls(text: str, prefix: str) -> str:
    updated = text.replace('"/atlas"', f'"{prefix}/#atlas"').replace(
        '"/notes"', f'"{prefix}/#notes"'
    )
    if prefix:
        updated = updated.replace('"/assets/', f'"{prefix}/assets/').replace(
            '"/tokens.css"', f'"{prefix}/tokens.css"'
        )
    return updated


def stage(build_dir: Path, base_url: str) -> None:
    prefix = base_url.rstrip("/")
    for rel in STAGE_FILES:
        src = ROOT / rel
        if not src.is_file():
            raise SystemExit(f"Missing required asset: {src}")
        dst = build_dir / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)

    motion_tag = f'<script defer src="{prefix}/assets/static/motion.js"></script>'

    for html_path in sorted(build_dir.rglob("*.html")):
        text = html_path.read_text(encoding="utf-8")
        updated = THEME_BLOCK_RE.sub(THEME_BLOCK_REPLACEMENT, text)
        updated = _rewrite_urls(updated, prefix)
        if motion_tag not in updated and "</body>" in updated:
            updated = updated.replace("</body>", f"{motion_tag}</body>")
        if updated != text:
            html_path.write_text(updated, encoding="utf-8")

    for json_path in sorted(build_dir.rglob("*.json")):
        text = json_path.read_text(encoding="utf-8")
        updated = _rewrite_urls(text, prefix)
        if updated != text:
            json_path.write_text(updated, encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: stage_site.py <build_html_dir>")
    stage(Path(sys.argv[1]), os.environ.get("BASE_URL", ""))
