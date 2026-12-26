"""BIO-AUTHOR-1: line-art kit for the question figures of LazyTopper-authored Class 12 Biology rows (C12B-LT-...).

Same look as the Biology solution drawings (src/diagrams/registry/physicsFigures/draw.ts, biologyFigures/bio.ts): black on white, 420 units
wide, letters 13 units, every position computed from the data the caller gives. No random numbers, no dates, no external files, no
image model. authoredFigures.py holds the drawings; this file only the pen.
"""
import math
from xml.sax.saxutils import escape

BLACK, GREY, SHADE, LIGHT, MID, DARK, WHITE = "#111111", "#555555", "#e4e7eb", "#f3f5f7", "#c5ccd5", "#5b6572", "#ffffff"
FILLS = [DARK, SHADE, MID, WHITE]


def n(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


class Fig:
    def __init__(self, h, title, desc, w=420):
        self.w, self.h, self.title, self.desc, self.body, self.top = w, h, title, desc, [], []

    def line(self, x1, y1, x2, y2, w=1.5, dash=False, colour=BLACK):
        d = ' stroke-dasharray="5 4"' if dash else ""
        self.body.append(f'<line x1="{n(x1)}" y1="{n(y1)}" x2="{n(x2)}" y2="{n(y2)}" stroke="{colour}" stroke-width="{n(w)}"{d} stroke-linecap="round"/>')

    def head(self, x1, y1, x2, y2, size=8, colour=BLACK):
        a = math.atan2(y2 - y1, x2 - x1)
        p = [(x2, y2)] + [(x2 - size * math.cos(a + s), y2 - size * math.sin(a + s)) for s in (0.42, -0.42)]
        self.poly(p, fill=colour, w=0.6, edge=colour)

    def arrow(self, x1, y1, x2, y2, w=1.4, dash=False, colour=BLACK):
        self.line(x1, y1, x2, y2, w, dash, colour)
        self.head(x1, y1, x2, y2, colour=colour)

    def poly(self, pts, fill="none", w=1.4, edge=BLACK, close=True):
        d = "M " + " L ".join(f"{n(x)} {n(y)}" for x, y in pts) + (" Z" if close else "")
        self.body.append(f'<path d="{d}" fill="{fill}" stroke="{edge}" stroke-width="{n(w)}" stroke-linejoin="round"/>')

    def curve(self, pts, w=2, dash=False, colour=BLACK):
        d = "M " + " L ".join(f"{n(x)} {n(y)}" for x, y in pts)
        k = ' stroke-dasharray="6 4"' if dash else ""
        self.body.append(f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{n(w)}"{k} stroke-linejoin="round" stroke-linecap="round"/>')

    def path(self, d, fill="none", w=1.5, edge=BLACK):
        self.body.append(f'<path d="{d}" fill="{fill}" stroke="{edge}" stroke-width="{n(w)}" stroke-linejoin="round" stroke-linecap="round"/>')

    def rect(self, x, y, w, h, fill=WHITE, edge=BLACK, lw=1.3):
        self.body.append(f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" fill="{fill}" stroke="{edge}" stroke-width="{n(lw)}"/>')

    def circle(self, x, y, r, fill=WHITE, w=1.3, edge=BLACK):
        self.body.append(f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}" stroke="{edge}" stroke-width="{n(w)}"/>')

    def ell(self, x, y, rx, ry, fill=WHITE, w=1.5):
        self.body.append(f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}" fill="{fill}" stroke="{BLACK}" stroke-width="{n(w)}"/>')

    def t(self, x, y, s, a="start", size=13, bold=False, colour=BLACK):
        for i, part in enumerate(s.split("\n")):
            b = ' font-weight="700"' if bold else ""
            self.top.append(f'<text x="{n(x)}" y="{n(y + i * (size + 2))}" font-size="{n(size)}" text-anchor="{a}" fill="{colour}"{b} stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">{escape(part)}</text>')

    def vt(self, x, y, s, size=13):
        self.top.append(f'<text x="{n(x)}" y="{n(y)}" font-size="{n(size)}" text-anchor="middle" fill="{BLACK}" transform="rotate(-90 {n(x)} {n(y)})">{escape(s)}</text>')

    def svg(self):
        return "\n".join([
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{n(self.h)}" viewBox="0 0 {self.w} {n(self.h)}" role="img" font-family="Inter, \'Segoe UI\', Arial, sans-serif">',
            f"<title>{escape(self.title)}</title>", f"<desc>{escape(self.desc)}</desc>",
            f'<rect width="{self.w}" height="{n(self.h)}" fill="#ffffff"/>', *self.body, *self.top, "</svg>", ""])


class Axes:
    """Axes with ticks. x0, y0: the origin corner in view units; X, Y: world ranges."""

    def __init__(self, f, X, Y, xt, yt, xl, yl, x=62, y=24, w=330, h=196, grid=False, xlab=str, ylab=str):
        self.f, self.X, self.Y, self.x, self.y, self.w, self.h = f, X, Y, x, y, w, h
        for v in yt:
            _, py = self.p(X[0], v)
            if grid and v != Y[0]:
                f.line(x, py, x + w, py, 0.7, colour=MID)
            f.line(x - 4, py, x, py, 1.1)
            f.t(x - 7, py + 4.5, ylab(v), "end", 12)
        for v in xt:
            px, _ = self.p(v, Y[0])
            f.line(px, y + h, px, y + h + 4, 1.1)
            f.t(px, y + h + 17, xlab(v), "middle", 12)
        f.arrow(x, y + h, x + w + 14, y + h, 1.3)
        f.arrow(x, y + h, x, y - 14, 1.3)
        f.t(x + w / 2, y + h + 36, xl, "middle")
        f.vt(x - 44, y + h / 2, yl)

    def p(self, a, b):
        return (self.x + (a - self.X[0]) / (self.X[1] - self.X[0]) * self.w, self.y + self.h - (b - self.Y[0]) / (self.Y[1] - self.Y[0]) * self.h)

    def line(self, pts, w=2, dash=False, dots=False, colour=BLACK):
        q = [self.p(*z) for z in pts]
        self.f.curve(q, w, dash, colour)
        if dots:
            for a, b in q:
                self.f.circle(a, b, 3, BLACK)

    def fn(self, g, a, b, k=120, **o):
        self.line([(a + (b - a) * i / k, g(a + (b - a) * i / k)) for i in range(k + 1)], **o)

    def at(self, a, b, s, dx=6, dy=-6, anchor="start", bold=False, size=13):
        x, y = self.p(a, b)
        self.f.t(x + dx, y + dy, s, anchor, size, bold)


def spline(pts):
    """Monotone cubic (Fritsch-Carlson) through data points: passes through each and never overshoots."""
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    N = len(xs)
    d = [(ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]) for i in range(N - 1)]
    s = [d[0] if i == 0 else d[-1] if i == N - 1 else 0 if d[i - 1] * d[i] <= 0 else 2 / (1 / d[i - 1] + 1 / d[i]) for i in range(N)]

    def g(x):
        i = max(0, min(N - 2, sum(1 for v in xs[1:-1] if x > v)))
        h = xs[i + 1] - xs[i]
        t = (x - xs[i]) / h
        return ys[i] * (1 + 2 * t) * (1 - t) ** 2 + s[i] * h * t * (1 - t) ** 2 + ys[i + 1] * t * t * (3 - 2 * t) + s[i + 1] * h * t * t * (t - 1)
    return g


def bars(title, desc, cats, series, Y, yt, yl, xl="", names=None, h=196, values=True, w=330, ylab=str, size=12):
    """Grouped bar graph. cats: names (\\n allowed); series: one list of values per group member."""
    k = max(c.count("\n") for c in cats)
    top = 24 + (22 if names else 0)
    H = top + h + 24 + k * 14 + (22 if xl else 0) + 6
    f = Fig(H, title, desc)
    a = Axes(f, (0, len(cats)), (0, Y), [], yt, "", yl, x=62, y=top, w=w, h=h, grid=True, ylab=ylab)
    m = len(series)
    bw = min(46, w / len(cats) * (0.72 if m < 4 else 0.88) / m)
    for i, c in enumerate(cats):
        cx, y0 = a.p(i + 0.5, 0)
        for j, s in enumerate(series):
            x = cx - bw * m / 2 + j * bw
            _, y1 = a.p(0, s[i])
            if s[i] > 0:
                f.rect(x, y1, bw, y0 - y1, FILLS[j] if m > 1 else MID)
            if values:
                f.t(x + bw / 2, y1 - 4, n(s[i]), "middle", 12 if bw >= 20 else 11)
        f.t(cx, y0 + 17, c, "middle", size)
    if names:
        x = max(8, min(66, 414 - sum(30 + 6.3 * len(nm) for nm in names)))
        for j, nm in enumerate(names):
            f.rect(x, 6, 12, 12, FILLS[j], lw=1.1)
            f.t(x + 17, 16.5, nm, size=12)
            x += 30 + 6.3 * len(nm)
    if xl:
        f.t(62 + w / 2, H - 8, xl, "middle")
    return f


def gel(title, desc, lanes, sizes, unit="kb", lo=None, hi=None, h=210, w=300, x0=72, note=None):
    """A stained gel or autoradiogram: lanes = [(name, [band sizes])], drawn on a log scale; `sizes` are ticked on the left."""
    k = max(nm.count("\n") for nm, _ in lanes)
    top = 26 + k * 14
    f = Fig(top + h + (26 if note else 12), title, desc)
    allv = [v for _, b in lanes for v in b] + list(sizes)
    lo, hi = lo or min(allv), hi or max(allv)
    pos = lambda v: top + 14 + (h - 28) * (math.log(hi) - math.log(v)) / (math.log(hi) - math.log(lo))
    for v in sizes:
        f.line(x0 - 5, pos(v), x0, pos(v), 1.1)
        f.t(x0 - 8, pos(v) + 4.5, n(v), "end", 12)
    f.t(x0 - 8, top - 6, unit, "end", 12)
    step = w / len(lanes)
    for i, (nm, b) in enumerate(lanes):
        x = x0 + i * step + step * 0.09
        f.rect(x, top, step * 0.82, h, LIGHT, lw=1)
        f.t(x + step * 0.41, top - 8 - k * 14 + (k - nm.count("\n")) * 14, nm, "middle", 12, True)
        for v in b:
            f.rect(x + step * 0.08, pos(v) - 3, step * 0.66, 6, BLACK, lw=0.5)
    f.arrow(x0 + w + 14, top + 12, x0 + w + 14, top + h - 12, 1.2)
    f.vt(x0 + w + 32, top + h / 2, "DNA moves", 12)
    if note:
        f.t(x0 + w / 2, top + h + 18, note, "middle", 12)
    return f
