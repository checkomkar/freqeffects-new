"""Builds every FreqEffects logo file as clean outlined vectors.

Needs: pip install skia-pathops fonttools
Run:   python brand/build_logo.py <instrument-sans-500.woff>

Geometry is drawn as centre-lines, expanded to exact lines and arcs, then
merged into single outlines, so the files are safe for print, vinyl cutting
and laser engraving (no strokes, no live text, no overlaps).
"""
import math
import sys
from pathlib import Path

import pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).parent / "logo"
OUT.mkdir(exist_ok=True)
K = 0.5522847498


def arc(pen, cx, cy, r, a0, a1):
    """Cubic approximation of a circular arc, in steps of at most 90 degrees."""
    n = max(1, math.ceil(abs(a1 - a0) / (math.pi / 2) - 1e-9))
    d = (a1 - a0) / n
    k = 4 / 3 * math.tan(d / 4)
    for i in range(n):
        s, e = a0 + i * d, a0 + (i + 1) * d
        x0, y0 = cx + r * math.cos(s), cy + r * math.sin(s)
        x1, y1 = cx + r * math.cos(e), cy + r * math.sin(e)
        pen.curveTo((x0 - k * r * math.sin(s), y0 + k * r * math.cos(s)),
                    (x1 + k * r * math.sin(e), y1 - k * r * math.cos(e)), (x1, y1))


def capsule(x0, y0, x1, y1, w, round_=True):
    """A straight stroke from p0 to p1 with round or square ends."""
    p = pathops.Path()
    pen = p.getPen()
    a = math.atan2(y1 - y0, x1 - x0)
    r, nx, ny = w / 2, -math.sin(a), math.cos(a)
    pen.moveTo((x0 - nx * r, y0 - ny * r))
    pen.lineTo((x1 - nx * r, y1 - ny * r))
    if round_:
        arc(pen, x1, y1, r, a - math.pi / 2, a + math.pi / 2)
    else:
        pen.lineTo((x1 + nx * r, y1 + ny * r))
    pen.lineTo((x0 + nx * r, y0 + ny * r))
    if round_:
        arc(pen, x0, y0, r, a + math.pi / 2, a + 3 * math.pi / 2)
    pen.closePath()
    return p


def bend(cx, cy, r, a0, a1, w):
    """A stroke that follows a circular corner."""
    p = pathops.Path()
    pen = p.getPen()
    o, i = r + w / 2, r - w / 2
    pen.moveTo((cx + o * math.cos(a0), cy + o * math.sin(a0)))
    arc(pen, cx, cy, o, a0, a1)
    pen.lineTo((cx + i * math.cos(a1), cy + i * math.sin(a1)))
    arc(pen, cx, cy, i, a1, a0)
    pen.closePath()
    return p


def union(*paths):
    out = pathops.Path()
    for p in paths:
        out = pathops.op(out, p, pathops.PathOp.UNION)
    return out


def minus(a, b):
    return pathops.op(a, b, pathops.PathOp.DIFFERENCE)


def poly(points, w, r=0, round_=True):
    """Stroke a polyline whose corners all share radius r."""
    parts, cur = [], points[0]
    for i in range(1, len(points)):
        p, end = points[i], points[i]
        if r and i < len(points) - 1:
            q = points[i + 1]
            a, b = math.atan2(p[1] - cur[1], p[0] - cur[0]), math.atan2(q[1] - p[1], q[0] - p[0])
            t = (b - a + math.pi) % (2 * math.pi) - math.pi
            cut = r * math.tan(abs(t) / 2)
            end = (p[0] - cut * math.cos(a), p[1] - cut * math.sin(a))
            nxt = (p[0] + cut * math.cos(b), p[1] + cut * math.sin(b))
            s = 1 if t > 0 else -1
            c = (end[0] - s * r * math.sin(a), end[1] + s * r * math.cos(a))
            parts.append(bend(*c, r, a - s * math.pi / 2, a - s * math.pi / 2 + t, w))
        parts.append(capsule(*cur, *end, w, round_))
        cur = nxt if (r and i < len(points) - 1) else p
    return union(*parts)


# ---------------------------------------------------------------- monogram
W = 10.0          # letter weight
T, B = -60, 60    # cap line and baseline (centre-lines)
GAP = 3.6         # the break where one line crosses another


def letters(W=W, GAP=GAP):
    f1 = union(poly([(647, T), (611, T), (611, B)], W, 9), capsule(611, 0, 640, 0, W))
    # Q ring, broken where its tail leaves
    l, r, rad = 658, 700, 14
    ring = union(
        capsule(l + rad, T, r - rad, T, W), capsule(l + rad, B, r - rad, B, W),
        capsule(l, T + rad, l, B - rad, W), capsule(r, T + rad, r, B - rad, W),
        bend(l + rad, T + rad, rad, math.pi, 1.5 * math.pi, W),
        bend(r - rad, T + rad, rad, 1.5 * math.pi, 2 * math.pi, W),
        bend(r - rad, B - rad, rad, 0, .5 * math.pi, W),
        bend(l + rad, B - rad, rad, .5 * math.pi, math.pi, W))
    tail_pts = [(679, 8), (679, 45), (719, 85)]
    ring = minus(ring, poly(tail_pts, W + 2 * GAP, 6))
    # tail of the Q runs on, unbroken, into the stem of the second F
    link = union(poly(tail_pts, W, 6), poly([(719, 85), (719, T), (755, T)], W, 9),
                 capsule(719, 0, 748, 0, W))
    # X: one line passes over the other
    over = capsule(768, T, 804, B, W)
    under = minus(capsule(804, T, 768, B, W), capsule(768, T, 804, B, W + 2 * GAP))
    # keep the lower half joined, as in the original mark
    under = union(under, capsule(786, 0, 768, B, W))
    return union(f1, ring, link, over, under)


def small_letters(W=15, GAP=3):
    """The same letters for tiny sizes: heavier, shorter arms, wider gaps."""
    def f(x, foot):
        return union(poly([(x + 27, T), (x, T), (x, foot)], W, 9), capsule(x, 0, x + 22, 0, W))
    l, r, rad = 50, 90, 14
    ring = union(
        capsule(l + rad, T, r - rad, T, W), capsule(l + rad, B, r - rad, B, W),
        capsule(l, T + rad, l, B - rad, W), capsule(r, T + rad, r, B - rad, W),
        bend(l + rad, T + rad, rad, math.pi, 1.5 * math.pi, W),
        bend(r - rad, T + rad, rad, 1.5 * math.pi, 2 * math.pi, W),
        bend(r - rad, B - rad, rad, 0, .5 * math.pi, W),
        bend(l + rad, B - rad, rad, .5 * math.pi, math.pi, W))
    tail = (72, B - 22, 112, B + 22)
    ring = minus(ring, capsule(*tail, W + 2 * GAP))
    return union(f(0, B), ring, capsule(*tail, W), f(112, B + 22),
                 capsule(162, T, 200, B, W), capsule(200, T, 162, B, W))


HALF = [21, 30, 43, 52, 70, 43, 27, 14, 31, 15]  # bar half-heights, inside out
PITCH, BAR = 15.6, 8.6


def wave(edge, sign):
    parts = []
    x = edge + sign * (7 + BAR / 2)
    for h in HALF:
        parts.append(capsule(x, -h + BAR / 2, x, h - BAR / 2, BAR))
        x += sign * PITCH
    x += sign * 3.5
    parts += [capsule(x, -4.6, x, 4.6, BAR), capsule(x - 6.6, 0, x + 6.6, 0, 5)]
    x += sign * 27
    parts.append(capsule(x - 6, 0, x + 6, 0, 4.4))
    return union(*parts)


LETTERS = letters()
MARK = union(LETTERS, wave(606, -1), wave(809, 1))


# ---------------------------------------------------------------- wordmark
def word():
    w, h, s, r = 26.0, 23.0, 4.4, 6.0
    def c(points, rad=0): return poly(points, s, rad, False)
    a, b, t, m, d = s / 2, w - s / 2, s / 2, h / 2, h - s / 2
    g = {
        "F": [c([(w, t), (a, t), (a, h)], r), c([(a, m), (w - 2, m)])],
        "R": [c([(a, h), (a, t), (b, t), (b, 14), (a, 14)], 4.4), c([(13, 14), (w - 1.5, h - .4)])],
        "E": [c([(w, t), (a, t), (a, d), (w, d)], r), c([(a, m), (w - 1, m)])],
        "Q": [c([(13, t), (a, t), (a, d), (b, d), (b, t), (13, t)], r), c([(15, 15), (w, h + 2.4)])],
        "C": [c([(w, t), (a, t), (a, d), (w, d)], r)],
        "T": [c([(0, t), (w, t)]), c([(13, t), (13, h)])],
        "S": [c([(w, t), (a, t), (a, m), (b, m), (b, d), (0, d)], 4.4)],
    }
    out = pathops.Path()
    x, step = 0.0, 60.4
    for ch in "FREQEFFECTS":
        glyph = union(*g[ch])
        shifted = pathops.Path()
        glyph.draw(TransformPen(shifted.getPen(), (1, 0, 0, 1, x, 0)))
        out = union(out, shifted)
        x += step
    return out, x - step + w


WORD, WORD_W = word()


def moved(path, dx=0.0, dy=0.0, k=1.0):
    out = pathops.Path()
    path.draw(TransformPen(out.getPen(), (k, 0, 0, k, dx, dy)))
    return out


def tagline(font_file, size, track):
    font = TTFont(font_file)
    gs, cmap, k = font.getGlyphSet(), font.getBestCmap(), size / font["head"].unitsPerEm
    out, x = pathops.Path(), 0.0
    for ch in "PRECISION. PERFORMANCE. PURE SOUND.":
        n = cmap[ord(ch)]
        gs[n].draw(TransformPen(out.getPen(), (k, 0, 0, -k, x, 0)))
        x += gs[n].width * k + track
    return pathops.simplify(out), x - track


# ---------------------------------------------------------------- output
def d(path):
    pen = SVGPathPen(None, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    path.draw(pen)
    return pen.getCommands()


RED, BLACK, WHITE = "#D3101A", "#000000", "#FFFFFF"


def save(name, layers, pad=12, bg=None, box=None, radius=0):
    if box is None:
        bs = [p.bounds for p, _ in layers]
        x0, y0 = min(b[0] for b in bs) - pad, min(b[1] for b in bs) - pad
        x1, y1 = max(b[2] for b in bs) + pad, max(b[3] for b in bs) + pad
        box = (x0, y0, x1 - x0, y1 - y0)
    layers = [(moved(p, -box[0], -box[1]), c) for p, c in layers]
    rect = f'<rect width="{box[2]:.1f}" height="{box[3]:.1f}" rx="{radius}" fill="{bg}"/>' if bg else ""
    body = "".join(f'<path fill="{c}" d="{d(p)}"/>' for p, c in layers)
    (OUT / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {box[2]:.1f} {box[3]:.1f}" role="img" '
        f'aria-label="FreqEffects">{rect}{body}</svg>\n', encoding="utf-8")


def main():
    cx = (MARK.bounds[0] + MARK.bounds[2]) / 2
    mark = moved(MARK, -cx)
    mw = mark.bounds[2] - mark.bounds[0]
    k = mw / WORD_W
    wordmark = moved(WORD, -mw / 2, 112, k)
    tag, tw = tagline(sys.argv[1], 18.5, 3.0)
    ty = 112 + 26 * k + 34
    tag = moved(tag, -tw / 2, ty)
    rule = (mw - tw) / 2 - 16
    rules = union(capsule(-mw / 2, ty - 6.5, -mw / 2 + rule, ty - 6.5, 1.8, False),
                  capsule(mw / 2 - rule, ty - 6.5, mw / 2, ty - 6.5, 1.8, False))
    low = union(tag, rules)

    for name, a, b in (("red-on-dark", "#FF3B40", WHITE), ("red-on-light", RED, BLACK),
                       ("black", BLACK, BLACK), ("white", WHITE, WHITE)):
        save(f"fqfx-primary-{name}", [(mark, a), (wordmark, b), (low, a)])
        save(f"fqfx-mark-{name}", [(mark, a)])
    save("freqeffects-wordmark-black", [(WORD, BLACK)], pad=2)
    save("freqeffects-wordmark-white", [(WORD, WHITE)], pad=2)

    # square icon: letters only, so it still reads at small sizes
    b = LETTERS.bounds
    icon = moved(LETTERS, 256 - (b[0] + b[2]) / 2 * 1.86, 256 - (b[1] + b[3]) / 2 * 1.86, 1.86)
    save("fqfx-icon", [(icon, WHITE)], bg=RED, box=(0, 0, 512, 512))
    save("fqfx-icon-black", [(icon, BLACK)], box=(0, 0, 512, 512))

    # favicon: all four letters, redrawn bolder for browser tabs
    fav = small_letters()
    b = fav.bounds
    fk = 460 / (b[2] - b[0])
    fav = moved(fav, 256 - (b[0] + b[2]) / 2 * fk, 256 - (b[1] + b[3]) / 2 * fk, fk)
    save("favicon", [(fav, WHITE)], bg=RED, box=(0, 0, 512, 512), radius=96)


main()
