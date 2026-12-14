"""Build the optional webfont from the official ChenYuluoyan 2.0 Thin file."""
from pathlib import Path
import sys

import yaml
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
text = "翻閱手札"
for path in (root / "docs/blog/posts").rglob("*.md"):
    meta = yaml.safe_load(path.read_text(encoding="utf-8").split("---", 2)[1])
    text += meta.get("subtitle") or ""

font = TTFont(sys.argv[1], recalcTimestamp=False)
missing = set(text) - set(map(chr, font.getBestCmap()))
if missing:
    print("Fallback glyphs:", "".join(sorted(missing)))

options = subset.Options()
options.name_IDs = ["*"]
subsetter = subset.Subsetter(options=options)
subsetter.populate(text=text)
subsetter.subset(font)
# The OFL reserves the upstream names. Retain the licence and author records.
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16, 18, 21):
        record.string = "WalnutInk".encode(record.getEncoding())
font.flavor = "woff"
font.save(root / "docs/assets/walnut/fonts/walnut-ink.woff")
