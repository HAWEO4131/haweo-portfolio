"""Rebuild local WOFF2 assets after copy changes: python scripts/prepare-fonts.py.

Requires fonttools[woff]. Font sources are pinned to official Google Fonts
revisions and cached outside the repository; production never contacts Google.
"""

import json
import re
import shutil
import tempfile
from pathlib import Path
from urllib.request import urlopen

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "src/assets/fonts"
CACHE = Path(tempfile.gettempdir()) / "haweo-font-sources"
SOURCES = ["src/App.jsx", "src/ProjectMedia.jsx", "src/portfolio.js", "public/pricing/index.html", "public/pricing/pricing-data.js", "public/pricing/pricing.js", "public/longxiaogou/index.html"]
FAMILIES = [
    ("manrope", "Manrope", "b31870aff700ab7a1d74fa0c6887d95beb9e0037", 800),
    ("notosanssc", "NotoSansSC", "a85815a42757630ce188fdad368c2dfc444d4773", 600),
]


def fetch(url, destination):
    if not destination.exists():
        with urlopen(url, timeout=90) as response:
            destination.write_bytes(response.read())
    return destination


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    shared = ROOT / "public/assets/fonts"
    shared.mkdir(parents=True, exist_ok=True)
    licenses = ROOT / "public/font-licenses"
    licenses.mkdir(parents=True, exist_ok=True)
    copy = "".join((ROOT / path).read_text(encoding="utf-8") for path in SOURCES)
    chinese = sorted(set(re.findall(r"[\u2e80-\u9fff\uff00-\uffef]", copy)))
    for folder, name, revision, max_weight in FAMILIES:
        base = f"https://raw.githubusercontent.com/google/fonts/{revision}/ofl/{folder}"
        source = fetch(f"{base}/{name}%5Bwght%5D.ttf", CACHE / f"{name}-{revision}.ttf")
        license_path = fetch(f"{base}/OFL.txt", CACHE / f"{name}-{revision}-OFL.txt")
        (licenses / f"{name}-OFL.txt").write_bytes(license_path.read_bytes())
        font = TTFont(source, recalcTimestamp=False)
        options = subset.Options()
        options.layout_features = ["*"]
        subsetter = subset.Subsetter(options=options)
        points = [ord(char) for char in chinese] if folder == "notosanssc" else [*range(32, 256), *range(0x2000, 0x2070)]
        subsetter.populate(unicodes=points)
        subsetter.subset(font)
        instantiateVariableFont(font, {"wght": (400, max_weight)}, inplace=True)
        font.flavor = "woff2"
        target = OUTPUT / f"{name}-Portfolio.woff2"
        font.save(target)
        shutil.copyfile(target, shared / target.name)
        print(f"{target.name}: {target.stat().st_size:,} bytes")
    (OUTPUT / "coverage.json").write_text(
        json.dumps({"sources": SOURCES, "characters": "".join(chinese)}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Covered {len(chinese)} CJK glyphs. New characters retain the system fallback until rebuilt.")


if __name__ == "__main__":
    main()
