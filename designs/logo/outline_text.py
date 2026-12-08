"""Turns the PropLinka wordmark into SVG paths, so logo.svg needs no font.
Run from this folder: python outline_text.py  (writes logo-outlined.svg)"""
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
    return "\n".join(out)

svg = open("logo.svg", encoding="utf-8").read()
m = re.search(r'<text x="([\d.]+)" y="([\d.]+)".*?font-size="([\d.]+)" letter-spacing="(-?[\d.]+)">.*?</text>', svg, re.S)
x, y, size, tracking = map(float, m.groups())
paths = word_paths([("Prop", "#0f2d5c"), ("Linka", "#16a34a")], x, y, size, tracking)
open("logo-outlined.svg", "w", encoding="utf-8").write(svg.replace(m.group(0), paths))
print("ok")
