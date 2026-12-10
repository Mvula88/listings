"""Turns the wordmark in logo.svg into SVG paths, so the logo needs no font, and
crops the result to the artwork. Run from this folder: python outline_text.py
(writes logo-outlined.svg). The words and colours come from the <tspan>s in
logo.svg, e.g. "Prop" in navy + "zuri" in green."""
import re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

font = TTFont("Poppins-Bold.ttf")
gs = font.getGlyphSet()
cmap = font.getBestCmap()
upm = font["head"].unitsPerEm
hmtx = font["hmtx"]


def word_paths(parts, x, baseline, size, tracking):
    """Returns (svg paths, x where the last letter ends)."""
    scale = size / upm
    out = []
    for text, color in parts:
        d = []
        for ch in text:
            name = cmap[ord(ch)]
            pen = SVGPathPen(gs)
            # flip y: font units go up, SVG goes down
            gs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, baseline)))
            d.append(pen.getCommands())
            x += hmtx[name][0] * scale + tracking
        out.append(f'<path fill="{color}" d="{" ".join(d)}"/>')
    return "\n".join(out), x - tracking


svg = open("logo.svg", encoding="utf-8").read()
m = re.search(r'<text x="([\d.]+)" y="([\d.]+)".*?font-size="([\d.]+)" letter-spacing="(-?[\d.]+)">.*?</text>', svg, re.S)
x, y, size, tracking = map(float, m.groups())
parts = [(text, color) for color, text in re.findall(r'<tspan fill="([^"]+)">([^<]+)</tspan>', m.group(0))]
paths, end_x = word_paths(parts, x, y, size, tracking)
out = svg.replace(m.group(0), paths)
# Crop: from the icon's left edge (28) to the end of the text, plus a little room
out = re.sub(r'viewBox="[^"]+"', f'viewBox="28 12 {round(end_x + 6 - 28)} 222"', out, count=1)
open("logo-outlined.svg", "w", encoding="utf-8").write(out)
print("ok", "".join(t for t, _ in parts), "width", round(end_x + 6 - 28))
