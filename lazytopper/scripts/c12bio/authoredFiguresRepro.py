#!/usr/bin/env python3
"""BIO-AUTHOR-2: draws the question figures of the Human Reproduction (HRP) and Reproductive Health (RHL) authored rows from their data.

  python3 lazytopper/scripts/c12bio/authoredFiguresRepro.py <out folder> [question ...]      writes <out>/C12B-LT-<question>.svg

A case question (two rows of one passage, A and B) is drawn once here; the rows builder gives each row its copy. Same pen and same rules
as authoredFigures.py: the numbers in a drawing are the numbers of its question, and a drawing never shows the answer.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from authoredFigureKit import BLACK, DARK, GREY, LIGHT, MID, SHADE, WHITE, Axes, Fig, bars, gel, n, spline  # noqa: E402

FIGS = {}


def fig(row):
    def add(fn):
        FIGS["C12B-LT-" + row] = fn
        return fn
    return add


def key(f, items, y=12, x=66, gap=16):
    """A line key above a graph: items = [(name, dict(w, dash, colour, dots))]."""
    for nm, o in items:
        o = dict(o)
        dots = o.pop("dots", False)
        f.line(x, y, x + 26, y, **o)
        if dots:
            f.circle(x + 13, y, 3, BLACK)
        f.t(x + 32, y + 4.5, nm, size=12)
        x += 32 + 6.4 * len(nm) + gap


# ── Shared drawings ──
def tract(f, dy=0, left=None, right=None, cavity=WHITE):
    """Front view of uterus, oviducts and ovaries; left / right: shade of the inside of that oviduct (left of the page)."""
    for s, shade in ((-1, left), (1, right)):
        X = lambda v: 210 + s * v
        tube = f"M {X(46)} {dy + 62} C {X(80)} {dy + 28} {X(130)} {dy + 24} {X(152)} {dy + 62}"
        f.path(tube, w=17)
        f.path(tube, w=14, edge=SHADE)
        f.path(tube, w=7, edge=shade or WHITE)
        # funnel with finger-like ends
        f.path(f"M {X(143.5)} {dy + 60} C {X(142)} {dy + 74} {X(134)} {dy + 84} {X(126)} {dy + 90} L {X(133)} {dy + 92} L {X(133)} {dy + 99} L {X(141)} {dy + 95} L {X(145)} {dy + 103} L {X(151)} {dy + 96} L {X(158)} {dy + 102} L {X(161)} {dy + 94} L {X(169)} {dy + 97} L {X(168)} {dy + 88} C {X(164)} {dy + 80} {X(161)} {dy + 72} {X(160.5)} {dy + 60} Z", fill=SHADE, w=1.5)
        f.path(f"M {X(106)} {dy + 118} Q {X(74)} {dy + 112} {X(42)} {dy + 92}", w=4.5)
        f.path(f"M {X(106)} {dy + 118} Q {X(74)} {dy + 112} {X(42)} {dy + 92}", w=2, edge=SHADE)
        f.ell(X(126), dy + 121, 25, 15, LIGHT)
    f.path(f"M 156 {dy + 56} Q 210 {dy + 32} 264 {dy + 56} C 268 {dy + 100} 238 {dy + 128} 231 {dy + 156} L 231 {dy + 180} L 236 {dy + 222} H 184 L 189 {dy + 180} L 189 {dy + 156} C 182 {dy + 128} 152 {dy + 100} 156 {dy + 56} Z", fill=SHADE, w=1.7)
    f.path(f"M 172 {dy + 66} Q 210 {dy + 58} 248 {dy + 66} C 244 {dy + 96} 220 {dy + 122} 215 {dy + 152} L 215 {dy + 178} L 226 {dy + 222} H 194 L 205 {dy + 178} L 205 {dy + 152} C 200 {dy + 122} 176 {dy + 96} 172 {dy + 66} Z", fill=cavity, w=1.3)


def blastocyst(f, cx, cy, r=62, k=26):
    f.circle(cx, cy, r + 9, WHITE, 0.01, WHITE)
    for i in range(k):
        a = 2 * math.pi * i / k
        f.ell(cx + r * math.cos(a), cy + r * math.sin(a), 7.6, 7.6, LIGHT, 1.2)
    for x, y in [(-22, -42), (-8, -46), (8, -46), (22, -42), (-15, -31), (0, -33), (15, -31), (-6, -20), (8, -20)]:
        f.circle(cx + x, cy + y, 7.6, MID, 1.2)


def fn_graph(H, title, desc, X, Y, xt, yt, xl, yl, y=30, grid=True, **o):
    f = Fig(H, title, desc)
    return f, Axes(f, X, Y, xt, yt, xl, yl, y=y, grid=grid, **o)


# ── Human Reproduction ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
@fig("HRP-001")
def _():
    f, a = fn_graph(278, "Sperms formed at different temperatures of the testes", "Line graph of the number of sperms formed in a day, in per cent of the highest number, against the temperature of the testes: 94 at 33 degrees, 100 at 34, 97 at 35, 68 at 36, 20 at 37 and 3 at 38.",
                    (33, 38), (0, 110), [33, 34, 35, 36, 37, 38], [0, 25, 50, 75, 100], "Temperature of the testes (°C)", "Sperms formed per day (%)", y=26)
    d = [(33, 94), (34, 100), (35, 97), (36, 68), (37, 20), (38, 3)]
    a.fn(spline(d), 33, 38)
    for p in d:
        f.circle(*a.p(*p), 3, BLACK)
    return f


@fig("HRP-002")
def _():
    f = Fig(262, "Path of a dye in the uterus and oviducts", "Front view of the uterus with two oviducts and two ovaries. The cavity of the uterus and the whole of oviduct 1 are dark with dye, and drops of dye lie near its open end. In oviduct 2 the dye stops close to the uterus.")
    tract(f, 14, left=DARK, cavity=DARK)
    f.path("M 256 76 C 268 63 278 56 290 51", w=7, edge=DARK)
    for x, y in [(60, 128), (50, 138), (66, 142)]:
        f.ell(x, y, 3, 4.2, DARK, 0.8)
    f.t(92, 20, "oviduct 1", "middle", 12.5)
    f.t(330, 20, "oviduct 2", "middle", 12.5)
    f.t(84, 170, "ovary 1", "middle", 12.5)
    f.t(336, 170, "ovary 2", "middle", 12.5)
    f.t(276, 196, "dark: dye", size=12.5)
    f.rect(258, 185, 13, 13, DARK)
    return f


CELLS = ["Spermato-\ngonia", "Primary\nsperma-\ntocytes", "Secondary\nsperma-\ntocytes", "Sper-\nmatids", "Sperms"]


@fig("HRP-003")
def _():
    return bars("Germ cells in one section of a tubule", "Bar graph of the number of cells in a section of a seminiferous tubule: spermatogonia 38, primary spermatocytes 41, secondary spermatocytes 0, spermatids 0, sperms 0.",
                CELLS, [[38, 41, 0, 0, 0]], 50, [0, 10, 20, 30, 40, 50], "Number of cells", size=11.5)


@fig("HRP-004")
def _():
    f, a = fn_graph(262, "Amount of DNA in the cells of a testis", "Graph with three peaks. Peak P at 1 unit of DNA per cell, peak Q at 2 units and peak R at 4 units.", (0, 5), (0, 100), [0, 1, 2, 3, 4, 5], [], "Amount of DNA in a cell (units)", "Number of cells", y=22, h=184)
    g = lambda x: 82 * math.exp(-((x - 1) / 0.13) ** 2) + 46 * math.exp(-((x - 2) / 0.15) ** 2) + 30 * math.exp(-((x - 4) / 0.17) ** 2) + 2
    a.fn(g, 0, 5, 400)
    for x, y, s in [(1, 84, "P"), (2, 48, "Q"), (4, 32, "R")]:
        a.at(x, y, s, 0, -6, "middle", True, 14)
    return f


@fig("HRP-007")
def _():
    f = Fig(250, "DNA in one egg cell over the years", "Step graph of the DNA in the nucleus of one egg cell. It is 4 units from before birth up to the day before ovulation, then 2 units, then 1 unit just after event X. The time axis is not to scale.")
    a = Axes(f, (0, 10), (0, 5), [], [0, 1, 2, 3, 4], "", "DNA in the nucleus (units)", y=22, h=170, grid=True)
    a.line([(0, 4), (6.4, 4), (6.4, 2), (8.2, 2), (8.2, 1), (9.6, 1)], w=2.4)
    for x, s in [(1.2, "birth"), (3.8, "puberty"), (6.9, "ovulation")]:
        px, py = a.p(x, 0)
        f.line(px, py, px, py + 5, 1.1)
        f.t(px, py + 18, s, "middle", 12)
    px, py = a.p(8.2, 2)
    f.arrow(px, py - 44, px, py - 5)
    f.t(px, py - 50, "event X", "middle", bold=True)
    f.t(227, 240, "Time (not to scale)", "middle")
    return f


@fig("HRP-011")
def _():
    T = [36.4, 36.3, 36.4, 36.3, 36.2, 36.3, 36.4, 36.3, 36.3, 36.2, 36.3, 36.2, 36.3, 36.2, 36.2, 36.1, 36.5, 36.6, 36.7, 36.7, 36.8, 36.7, 36.8, 36.7, 36.8, 36.7, 36.7, 36.6, 36.6, 36.4]
    f, a = fn_graph(278, "Body temperature of a woman on waking", "Line graph of the temperature on waking on days 1 to 30 of a cycle. It stays between 36.1 and 36.4 degrees up to day 16, is 36.5 on day 17 and stays between 36.6 and 36.8 up to day 29.", (0, 30), (36, 37), [1, 4, 7, 10, 13, 16, 19, 22, 25, 28], [36, 36.2, 36.4, 36.6, 36.8, 37], "Day of the menstrual cycle", "Temperature on waking (°C)", y=26, x=66, w=326)
    a.line([(i + 1, t) for i, t in enumerate(T)], w=1.5, dots=True)
    return f


@fig("HRP-016")
def _():
    f = Fig(232, "A human embryo five days after fertilisation", "Drawing of a hollow ball of cells. P: the outer single layer of cells. Q: the group of cells inside, attached to one side. R: the fluid-filled space. S: the thin coat outside the ball.")
    blastocyst(f, 200, 118)
    f.body.insert(0, f'<circle cx="200" cy="118" r="84" fill="{WHITE}" stroke="{GREY}" stroke-width="5"/>')
    for x1, y1, x2, y2, s in [(262, 126, 330, 130, "P"), (214, 82, 330, 60, "Q"), (190, 140, 78, 166, "R"), (117, 106, 78, 92, "S")]:
        f.line(x1, y1, x2, y2, 1.1)
        f.t(x2 + (6 if x2 > 200 else -6), y2 + 5, s, "start" if x2 > 200 else "end", 14, True)
    return f


@fig("HRP-020")
def _():
    f = Fig(238, "Two blood vessels of the umbilical cord", "The placenta on the left and the foetus on the right are joined by two vessels. Vessel P: oxygen 80, urea 20. Vessel Q: oxygen 45, urea 32. All in units.")
    f.path("M 14 40 Q 4 119 14 198 H 92 Q 104 119 92 40 Z", fill=MID)
    f.t(54, 123, "placenta", "middle", 13)
    f.ell(366, 119, 46, 74, LIGHT)
    f.t(366, 123, "foetus", "middle", 13)
    for y, s, o, u in [(78, "P", 80, 20), (160, "Q", 45, 32)]:
        f.rect(97, y - 11, 226, 22, WHITE)
        f.t(210, y + 5, f"vessel {s}", "middle", bold=True)
        f.t(210, y - 34 if s == "P" else y + 28, f"oxygen {o} units", "middle", 12.5)
        f.t(210, y - 18 if s == "P" else y + 44, f"urea {u} units", "middle", 12.5)
    return f


@fig("HRP-022")
def _():
    return bars("Antibodies in the milk of a mother", "Bar graph of antibodies in milk, in grams per litre, by day after birth: day 1, 17; day 2, 10; day 3, 5; day 5, 2.5; day 10, 1.4; day 30, 1.",
                ["1", "2", "3", "5", "10", "30"], [[17, 10, 5, 2.5, 1.4, 1]], 20, [0, 5, 10, 15, 20], "Antibodies in milk (g/L)", "Day after the birth of the baby")


@fig("HRP-024")
def _():
    f = Fig(196, "Four structures seen in sections of an ovary", "P: a small oocyte with one layer of cells around it. Q: a follicle with many layers of cells and a small cavity at one side. R: a large follicle with a big cavity and the oocyte on a stalk of cells. S: a large solid body of big cells with folded edge and no oocyte.")
    f.circle(48, 92, 21, SHADE)
    for i in range(12):
        a = math.pi * i / 6
        f.circle(48 + 16.5 * math.cos(a), 92 + 16.5 * math.sin(a), 4, WHITE, 0.9)
    f.circle(48, 92, 11, WHITE)
    f.circle(48, 92, 3.5, DARK, 0.6)
    f.circle(134, 92, 36, WHITE, 1.8)
    f.circle(134, 92, 31, SHADE, 1)
    f.path("M 142 70 C 160 74 164 96 150 112 C 146 102 146 86 142 70 Z", fill=WHITE, w=1.1)
    f.circle(124, 95, 12, WHITE)
    f.circle(124, 95, 3.8, DARK, 0.6)
    f.circle(240, 92, 50, WHITE, 1.8)
    f.circle(240, 92, 45, SHADE, 1)
    f.circle(243, 88, 36, WHITE, 1.1)
    f.path("M 214 128 C 212 112 216 104 226 102 C 240 100 246 112 240 124 Z", fill=SHADE, w=1.1)
    f.circle(228, 114, 10.5, WHITE)
    f.circle(228, 114, 3.6, DARK, 0.6)
    pts = [(356 + (47 + 5 * math.cos(9 * t)) * math.cos(t), 92 + (44 + 5 * math.cos(9 * t)) * math.sin(t)) for t in [2 * math.pi * i / 180 for i in range(180)]]
    f.poly(pts, MID, 1.8)
    for r, k in ((36, 14), (24, 9), (12, 5)):
        for i in range(k):
            a = 2 * math.pi * i / k + r
            f.circle(356 + r * math.cos(a), 92 + r * 0.95 * math.sin(a), 6, WHITE, 1)
            f.circle(356 + r * math.cos(a), 92 + r * 0.95 * math.sin(a), 1.8, DARK, 0.4)
    for x, s in [(48, "P"), (134, "Q"), (240, "R"), (356, "S")]:
        f.t(x, 180, s, "middle", 14, True)
    return f


@fig("HRP-031")
def _():
    return bars("Germ cells in the tubules of two men", "Grouped bar graph of cells in one section of a tubule. Man P: spermatogonia 40, primary spermatocytes 42, secondary spermatocytes 20, spermatids 120, sperms 0. Man Q: 6, 0, 0, 0, 0.",
                CELLS, [[40, 42, 20, 120, 0], [6, 0, 0, 0, 0]], 140, [0, 20, 40, 60, 80, 100, 120, 140], "Number of cells", names=["Man P", "Man Q"], size=11.5)


@fig("HRP-035")
def _():
    f = Fig(150, "Days 9 to 17 of a menstrual cycle", "A line of days from day 9 to day 17. Ovulation is marked on day 14. Three days are marked: P on day 10, Q on day 12 and R on day 16.")
    x = lambda d: 40 + (d - 9) * 42
    f.line(28, 88, 392, 88, 1.8)
    for d in range(9, 18):
        f.line(x(d), 82, x(d), 94, 1.4)
        f.t(x(d), 111, str(d), "middle", 12.5)
    f.arrow(x(14), 44, x(14), 80, 2)
    f.t(x(14), 36, "ovulation", "middle", 13, True)
    for d, s in [(10, "P"), (12, "Q"), (16, "R")]:
        f.circle(x(d), 64, 11, WHITE, 1.5)
        f.t(x(d), 68.5, s, "middle", 13, True)
    f.t(210, 138, "Day of the menstrual cycle", "middle")
    return f


@fig("HRP-036")
def _():
    f = Fig(258, "An embryo attached at an unusual place", "Front view of the uterus, oviducts and ovaries. An embryo, marked E, is attached inside the tube on the right, about half way along it. The cavity of the uterus is empty.")
    tract(f, 14)
    f.circle(312, 51, 14, WHITE, 1.6)
    f.circle(312, 51, 9, MID, 1.2)
    f.line(322, 41, 346, 20, 1.1)
    f.t(352, 20, "E", bold=True, size=14)
    f.t(84, 170, "ovary", "middle", 12.5)
    f.line(214, 108, 292, 200, 1.1)
    f.t(296, 208, "cavity of uterus", size=12.5)
    return f


PLAC = [(300, 1.7), (350, 2.0), (390, 2.3), (430, 2.5), (470, 2.8), (510, 3.0), (550, 3.2), (600, 3.5), (650, 3.7)]


@fig("HRP-038")
def _():
    f, a = fn_graph(278, "Mass of the placenta and mass of the baby", "Scatter graph of the mass of the baby at birth against the mass of the placenta for ten births. Nine points rise together from 300 grams and 1.7 kilograms to 650 grams and 3.7 kilograms. Point Z is at 580 grams and 2.2 kilograms.", (250, 700), (0, 4), [300, 400, 500, 600, 700], [0, 1, 2, 3, 4], "Mass of the placenta (g)", "Mass of the baby (kg)", y=26)
    for p in PLAC + [(580, 2.2)]:
        f.circle(*a.p(*p), 4, BLACK)
    a.at(580, 2.2, "Z", 8, 5, bold=True)
    return f


@fig("HRP-039")
def _():
    f, a = fn_graph(282, "Oxytocin in the blood of a mother", "Line graph of oxytocin against time in hours. It is 2 units at 0, 4 at 2, 9 at 4, 20 at 6, 44 at 8 and 80 at 9.5 hours, when the baby is born. It falls to 12 at 11 hours and 4 at 13 hours.", (0, 14), (0, 100), [0, 2, 4, 6, 8, 10, 12, 14], [0, 20, 40, 60, 80, 100], "Time after the first contraction (hours)", "Oxytocin in blood (units)", y=30)
    a.fn(spline([(0, 2), (2, 4), (4, 9), (6, 20), (8, 44), (9.5, 80), (11, 12), (13, 4), (14, 3)]), 0, 14)
    px, py = a.p(9.5, 80)
    f.arrow(px + 34, py - 8, px + 5, py - 2)
    f.t(px + 38, py - 6, "baby born", size=12)
    return f


@fig("HRP-041")
def _():
    f = Fig(186, "Path of the sperms on one side", "Boxes joined by arrows: testis, epididymis, vas deferens, ejaculatory duct, urethra. The duct of the seminal vesicle joins between the vas deferens and the ejaculatory duct. Points 1, 2, 3 and 4 lie between testis and epididymis, in the vas deferens, in the ejaculatory duct and in the urethra.")
    B = [("testis", 6, 60), ("epididymis", 84, 74), ("vas\ndeferens", 176, 66), ("ejaculatory\nduct", 266, 76), ("urethra", 358, 56)]
    for s, x, w in B:
        f.rect(x, 96, w, 40, LIGHT)
        k = s.count("\n")
        f.t(x + w / 2, 120 - 7 * k, s, "middle", 12.5)
    for (s, x, w), (_, x2, _) in zip(B, B[1:]):
        f.arrow(x + w, 116, x2 - 1, 116)
    f.rect(206, 10, 96, 40, MID)
    f.t(254, 27, "seminal\nvesicle", "middle", 12.5)
    f.arrow(254, 50, 254, 112)
    for x, s in [(75, "1"), (209, "2"), (304, "3"), (386, "4")]:
        f.circle(x, 160, 10, WHITE, 1.4)
        f.t(x, 164.5, s, "middle", 12.5, True)
        f.line(x, 150, x, 138 if s != "1" else 120, 1.1)
    return f


@fig("HRP-043")
def _():
    f = Fig(236, "Sections of two seminiferous tubules", "Tubule P has a ring of one kind of germ cells at its wall and a few tall cells, with nothing in the middle. Tubule Q has several layers of cells that get smaller towards the middle, and cells with long tails at the centre.")
    for cx, full in ((106, False), (314, True)):
        f.circle(cx, 104, 92 if full else 74, WHITE, 2.2)
        R = 92 if full else 74
        k = 24 if full else 20
        for i in range(k):
            a = 2 * math.pi * i / k
            if i % (6 if full else 5) == 0:
                c, s = math.cos(a), math.sin(a)
                L = 48 if full else 24
                q = [(R - 2, -7), (R - 2, 7), (R - L, 2), (R - L, -2)]
                f.poly([(cx + r * c - t * s, 104 + r * s + t * c) for r, t in q], MID, 1)
                continue
            f.circle(cx + (R - 10) * math.cos(a), 104 + (R - 10) * math.sin(a), 7.5, SHADE, 1.1)
            f.circle(cx + (R - 10) * math.cos(a), 104 + (R - 10) * math.sin(a), 2.6, DARK, 0.4)
        if full:
            for r, m, z in ((64, 20, 7), (50, 18, 5), (39, 20, 3.4)):
                for i in range(m):
                    a = 2 * math.pi * (i + 0.5) / m
                    if min(abs(((a - b + math.pi) % (2 * math.pi)) - math.pi) for b in [j * math.pi / 2 for j in range(4)]) < 0.17:
                        continue
                    f.circle(cx + r * math.cos(a), 104 + r * math.sin(a), z, WHITE, 1)
                    f.circle(cx + r * math.cos(a), 104 + r * math.sin(a), z * 0.35, DARK, 0.3)
            for i in range(16):
                a = 2 * math.pi * (i + 0.5) / 16
                f.ell(cx + 29 * math.cos(a), 104 + 29 * math.sin(a), 2.4, 2.4, BLACK, 0.4)
                f.curve([(cx + (28 - 5 * j) * math.cos(a + 0.09 * (j % 2)), 104 + (28 - 5 * j) * math.sin(a + 0.09 * (j % 2))) for j in range(5)], 0.9)
        f.t(cx, 226, "Tubule Q" if full else "Tubule P", "middle", 13.5, True)
    return f


@fig("HRP-048")
def _():
    return bars("Thickness of the endometrium in four groups of monkeys", "Bar graph of the thickness of the endometrium in millimetres: group 1, no hormone, 1; group 2, estrogen, 5; group 3, estrogen followed by progesterone, 8; group 4, as group 3 and then both stopped for four days, 2.",
                ["Group 1:\nno hormone", "Group 2:\nestrogen", "Group 3:\nestrogen, then\nprogesterone", "Group 4: as 3,\nthen both\nstopped"], [[1, 5, 8, 2]], 10, [0, 2, 4, 6, 8, 10], "Endometrium (mm)", size=11.5)


@fig("HRP-050")
def _():
    f = Fig(300, "Cells and mass of a human embryo in the first ten days", "Upper graph: number of cells 1, 2, 4, 8, 16, 60, 120, 200 on days 0 to 7 and rising to 900 on day 10. Lower graph: mass of the embryo stays at 1 unit from day 0 to day 6, is 1.2 on day 7 and rises to 9 on day 10.")
    a = Axes(f, (0, 10), (0, 1000), [], [0, 500, 1000], "", "Cells", y=20, h=96, grid=True)
    a.fn(spline([(0, 1), (3, 8), (4, 16), (5, 60), (6, 120), (7, 200), (8, 380), (9, 620), (10, 900)]), 0, 10)
    b = Axes(f, (0, 10), (0, 10), list(range(11)), [0, 5, 10], "Days after fertilisation", "Mass (units)", y=156, h=96, grid=True)
    b.fn(spline([(0, 1), (6, 1), (7, 1.2), (8, 2.8), (9, 5.4), (10, 9)]), 0, 10)
    return f


@fig("HRP-051")
def _():
    f, a = fn_graph(292, "Two sources of progesterone in pregnancy", "Line graph of progesterone made by two sources against weeks of pregnancy. Source P is high, about 20 units, up to week 7 and falls to 3 by week 14. Source Q is 0 up to week 5, equals P at about week 9 and rises to 90 at week 30.", (0, 30), (0, 100), [0, 5, 10, 15, 20, 25, 30], [0, 20, 40, 60, 80, 100], "Weeks of pregnancy", "Progesterone made per day (units)", y=40)
    key(f, [("source P", dict(w=2, dash=True)), ("source Q", dict(w=2.2))])
    a.fn(spline([(0, 6), (3, 17), (6, 21), (9, 14), (12, 5), (14, 3), (30, 2)]), 0, 30, dash=True)
    a.fn(spline([(5, 0), (9, 14), (14, 34), (20, 58), (30, 90)]), 5, 30, w=2.2)
    return f


@fig("HRP-053")
def _():
    f = Fig(236, "When some parts of the body are formed", "Bars on a scale of 38 weeks. Heart: weeks 3 to 8. Limbs and digits: weeks 4 to 8. External genital organs: weeks 7 to 12. Growth in length and mass: weeks 9 to 38.")
    x0, k = 150, 6.7
    for w in (0, 4, 8, 12, 16, 20, 24, 28, 32, 36):
        f.line(x0 + w * k, 14, x0 + w * k, 176, 0.7, colour=MID)
        f.t(x0 + w * k, 194, str(w), "middle", 12)
    for i, (s, a, b) in enumerate([("Heart", 3, 8), ("Limbs and digits", 4, 8), ("External genital\norgans", 7, 12), ("Growth in length\nand mass", 9, 38)]):
        y = 22 + i * 39
        f.rect(x0 + a * k, y, (b - a) * k, 22, MID)
        f.t(x0 - 8, y + 15.5 - 7 * s.count("\n"), s, "end", 12.5)
    f.line(x0, 14, x0, 176, 1.4)
    f.t(x0 + 18 * k, 218, "Weeks after fertilisation", "middle")
    return f


@fig("HRP-055")
def _():
    return bars("Seminal vesicles in three groups of rats", "Bar graph of the mass of the seminal vesicles in milligrams: group 1, testes present, 1000; group 2, testes removed, 180; group 3, testes removed and androgen injected, 940.",
                ["Group 1:\ntestes present", "Group 2:\ntestes removed", "Group 3: testes\nremoved, androgen\ninjected"], [[1000, 180, 940]], 1200, [0, 300, 600, 900, 1200], "Seminal vesicles (mg)", size=11.5)


@fig("HRP-056")
def _():
    f, a = fn_graph(290, "Two hormones in one cycle of a woman", "Line graph against day of the cycle, 1 to 32. Hormone LH is about 6 units with a sharp peak of 62 on day 17. Progesterone is near 1 unit up to day 18, rises to 36 on day 25 and falls to 2 on day 32.", (1, 32), (0, 70), [1, 5, 10, 15, 20, 25, 30], [0, 10, 20, 30, 40, 50, 60, 70], "Day of the cycle", "Level in blood (units)", y=38)
    key(f, [("LH", dict(w=2.2)), ("progesterone", dict(w=1.8, dash=True))], x=110)
    a.fn(spline([(1, 6), (10, 7), (14, 10), (15.5, 26), (17, 62), (18.5, 20), (20, 8), (32, 5)]), 1, 32, w=2.2)
    a.fn(spline([(1, 1), (16, 1), (18, 2.5), (21, 20), (25, 36), (28, 24), (30, 9), (32, 2)]), 1, 32, w=1.8, dash=True)
    return f


@fig("HRP-057")
def _():
    f, a = fn_graph(278, "Sperm count after a change of work", "Line graph of sperm count against weeks after leaving the furnace: 18 at week 0, 19 at 4, 24 at 8, 60 at 12, 88 at 16 and 92 at 20.", (0, 20), (0, 100), [0, 4, 8, 12, 16, 20], [0, 20, 40, 60, 80, 100], "Weeks after he left the furnace", "Sperm count (million per mL)", y=26)
    d = [(0, 18), (4, 19), (8, 24), (12, 60), (16, 88), (20, 92)]
    a.fn(spline(d), 0, 20)
    for p in d:
        f.circle(*a.p(*p), 3, BLACK)
    return f


@fig("HRP-058")
def _():
    f = Fig(250, "Division of an egg cell and its polar bodies", "Cell 1, the primary oocyte, gives a small body P1 and a large cell 2. Cell 2 gives a small body P2 and a large cell 3 when a sperm has entered.")
    for x, r, s in [(62, 40, "1"), (210, 39, "2"), (352, 38, "3")]:
        f.circle(x, 150, r, LIGHT, 1.7)
        f.t(x, 156, s, "middle", 16, True)
    for x1, x2 in ((104, 168), (251, 311)):
        f.arrow(x1, 150, x2, 150)
    for x, s, x0 in [(168, "P1", 118), (310, "P2", 262)]:
        f.arrow(x0, 144, x - 14, 74)
        f.circle(x, 60, 14, MID, 1.5)
        f.t(x + 20, 65, s, bold=True, size=14)
    f.t(62, 212, "primary oocyte", "middle", 12.5)
    f.t(136, 232, "first division", "middle", 12.5)
    f.line(136, 218, 136, 156, 0.9, colour=GREY)
    f.t(281, 232, "second division", "middle", 12.5)
    f.line(281, 218, 281, 156, 0.9, colour=GREY)
    return f


@fig("HRP-059")
def _():
    f, a = fn_graph(292, "Progesterone in two groups of monkeys", "Line graph of progesterone against day of the cycle. Both groups rise after day 14 to 20 units on day 21. Group 1 falls to 2 on day 28. Group 2, given hCG every day from day 21, stays at about 24 up to day 34.", (10, 34), (0, 30), [10, 14, 18, 22, 26, 30, 34], [0, 10, 20, 30], "Day of the cycle", "Progesterone in blood (units)", y=40)
    key(f, [("group 1: salt water", dict(w=1.8, dash=True)), ("group 2: hCG", dict(w=2.2))], x=70)
    u = [(10, 1), (14, 1.5), (17, 9), (21, 20)]
    a.fn(spline(u + [(24, 14), (28, 2), (34, 1)]), 10, 34, w=1.8, dash=True)
    a.fn(spline(u + [(24, 23), (28, 24.5), (34, 24)]), 10, 34, w=2.2)
    px, py = a.p(21, 4)
    f.arrow(px, py, px, a.p(21, 0)[1] - 2, 1.4)
    f.t(px - 4, py - 6, "injections begin", "middle", 12)
    return f


@fig("HRP-060")
def _():
    f, a = fn_graph(278, "Thickness of the endometrium and implantation", "Line graph of the percentage of embryos that became implanted against the thickness of the endometrium: 4 at 4 millimetres, 12 at 6, 30 at 8, 41 at 10, 42 at 12.", (4, 12), (0, 50), [4, 6, 8, 10, 12], [0, 10, 20, 30, 40, 50], "Thickness of the endometrium (mm)", "Embryos implanted (%)", y=26)
    d = [(4, 4), (6, 12), (8, 30), (10, 41), (12, 42)]
    a.fn(spline(d), 4, 12)
    for p in d:
        f.circle(*a.p(*p), 3, BLACK)
    return f


@fig("HRP-061")
def _():
    f, a = fn_graph(278, "Haemoglobin of mothers and mass of their babies", "Line graph of the average mass of babies at birth against the haemoglobin of the mother in grams per 100 millilitres: 2.1 at 6, 2.3 at 7, 2.5 at 8, 2.7 at 9, 2.9 at 10, 3.0 at 11, 3.05 at 12.", (6, 12), (1.5, 3.5), [6, 7, 8, 9, 10, 11, 12], [1.5, 2, 2.5, 3, 3.5], "Haemoglobin of the mother (g per 100 mL)", "Mass of baby at birth (kg)", y=26)
    a.line([(6, 2.1), (7, 2.3), (8, 2.5), (9, 2.7), (10, 2.9), (11, 3.0), (12, 3.05)], dots=True)
    return f


@fig("HRP-063")
def _():
    return bars("Antibodies in the blood of calves", "Bar graph of antibodies in the blood of two-day-old calves, in grams per litre, by the hour of the first feed of colostrum: never fed 0, fed at 2 hours 22, at 6 hours 17, at 12 hours 9, at 24 hours 2.",
                ["not fed\ncolostrum", "2 h", "6 h", "12 h", "24 h"], [[0, 22, 17, 9, 2]], 25, [0, 5, 10, 15, 20, 25], "Antibodies in blood (g/L)", "Hours after birth of the first feed of colostrum")


@fig("HRP-064")
def _():
    f, a = fn_graph(292, "LH and sperm count of an athlete", "Line graph against weeks. Injections are taken from week 0 to week 16. LH, in per cent of the first value, falls from 100 to 6 by week 6 and returns to 90 by week 32. Sperm count falls from 100 to 5 by week 16 and returns to 80 by week 40.", (0, 40), (0, 110), [0, 8, 16, 24, 32, 40], [0, 25, 50, 75, 100], "Weeks", "Per cent of the first value", y=40)
    key(f, [("LH", dict(w=1.8, dash=True)), ("sperm count", dict(w=2.2))], x=110)
    a.fn(spline([(0, 100), (3, 30), (6, 6), (16, 5), (20, 32), (26, 72), (32, 90), (40, 96)]), 0, 40, w=1.8, dash=True)
    a.fn(spline([(0, 100), (4, 86), (8, 48), (12, 14), (16, 5), (22, 7), (28, 30), (34, 62), (40, 80)]), 0, 40, w=2.2)
    x0, y0 = a.p(0, 108)
    x1, _ = a.p(16, 0)
    f.rect(x0, y0 - 3, x1 - x0, 6, DARK, lw=0.5)
    f.t(x1 + 7, y0 + 4.5, "weeks of steroid injections", size=12)
    return f


@fig("HRP-065")
def _():
    return bars("Sperms that swim, by the place they were taken from", "Bar graph of the percentage of sperms that swim forward: from the seminiferous tubules 0, from the beginning of the epididymis 6, from the end of the epididymis 52, from semen 70.",
                ["Seminiferous\ntubules", "Epididymis,\nbeginning", "Epididymis,\nend", "Semen"], [[0, 6, 52, 70]], 100, [0, 25, 50, 75, 100], "Sperms that swim (%)", "Place from which the sperms were taken")


@fig("HRP-066")
def _():
    f = Fig(292, "Size of the follicles in two women", "Woman P: five follicles of 4 to 6 millimetres on day 5; one grows to 21 millimetres on day 14 and is not seen on day 15; the others stop at 8 and shrink. Woman Q: four follicles grow to 18 to 21 millimetres on day 14.")
    for x, nm, big in ((62, "Woman P", [(4.8, 21)]), (258, "Woman Q", [(4.2, 18), (4.8, 19.2), (5.4, 20.2), (6, 21)])):
        a = Axes(f, (5, 16), (0, 24), [5, 8, 11, 14], [0, 6, 12, 18, 24], "Day of the cycle", "Diameter of follicle (mm)" if x == 62 else "", x=x, y=44, w=140, h=184, grid=True)
        f.t(x + 70, 24, nm, "middle", 13.5, True)
        for s, e in big:
            a.fn(spline([(5, s), (8, s + (e - s) * 0.3), (11, s + (e - s) * 0.66), (14, e)]), 5, 14)
            f.circle(*a.p(14, e), 3, BLACK)
        if x == 62:
            for s, e in [(4, 6.4), (4.4, 7.2), (5.4, 8), (6, 8.8)]:
                a.fn(spline([(5, s), (8, e), (11, e - 1.8), (14, e - 4)]), 5, 14, w=1.2, dash=True)
    return f


@fig("HRP-071")
def _():
    f = Fig(268, "Five places in the female reproductive system", "Front view of uterus, oviducts and ovaries with numbered places. 1: the finger-like ends of an oviduct near the ovary. 2: the narrow part of the oviduct next to the uterus. 3: the inner lining of the uterus. 4: the thick middle layer of the wall of the uterus. 5: the narrow neck of the uterus.")
    tract(f, 14)
    f.path("M 172 80 Q 210 72 248 80 C 244 110 220 136 215 166", w=4.5, edge=DARK)
    f.path("M 172 80 C 176 110 200 136 205 166", w=4.5, edge=DARK)
    for x1, y1, x2, y2, s in [(60, 112, 26, 132, "1"), (150, 60, 132, 18, "2"), (243, 97, 300, 146, "3"), (177, 126, 124, 200, "4"), (211, 186, 286, 206, "5")]:
        f.line(x1, y1, x2, y2, 1.1)
        f.circle(x2, y2, 11, WHITE, 1.4)
        f.t(x2, y2 + 4.5, s, "middle", 13, True)
    f.t(84, 170, "ovary", "middle", 12.5)
    return f


@fig("HRP-074")
def _():
    f, a = fn_graph(298, "Length and mass of a foetus", "Two lines against the end of each month of pregnancy. Length in centimetres: 1, 4, 9, 16, 25, 30, 35, 40, 45 for months 1 to 9. Mass in kilograms: 0, 0, 0.03, 0.15, 0.4, 0.8, 1.4, 2.2, 3.2.", (1, 9), (0, 50), list(range(1, 10)), [0, 10, 20, 30, 40, 50], "End of month of pregnancy", "Length (cm)", y=40, x=62, w=292)
    key(f, [("length", dict(w=2.2, dots=True)), ("mass", dict(w=1.8, dash=True, dots=True))], x=120)
    a.line(list(zip(range(1, 10), [1, 4, 9, 16, 25, 30, 35, 40, 45])), w=2.2, dots=True)
    a.line(list(zip(range(1, 10), [0, 0, 0.4, 1.9, 5, 10, 17.5, 27.5, 40])), w=1.8, dash=True, dots=True)
    x0 = 354
    f.line(x0, 40, x0, 236, 1.2)
    for v in (0, 1, 2, 3, 4):
        y = a.p(1, v * 12.5)[1]
        f.line(x0, y, x0 + 4, y, 1.1)
        f.t(x0 + 7, y + 4.5, str(v), size=12)
    f.vt(388, 138, "Mass (kg)")
    return f


# ── Reproductive Health ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
@fig("RHL-004")
def _():
    f, a = fn_graph(286, "LH in the blood of two women", "Line graph of LH against day of the cycle for women P and Q. P stays between 6 and 10 units and has a sharp peak of 64 on day 14. Q stays between 4 and 6 units on all days.", (1, 28), (0, 80), [1, 4, 7, 10, 13, 16, 19, 22, 25, 28], [0, 20, 40, 60, 80], "Day of the cycle", "LH in blood (units)", y=38)
    key(f, [("Woman P", dict(w=2.2)), ("Woman Q", dict(w=1.8, dash=True))], x=100)
    a.fn(spline([(1, 6), (8, 8), (11.5, 11), (14, 64), (16, 12), (18, 7), (28, 6)]), 1, 28, w=2.2)
    a.fn(spline([(1, 5), (8, 4.4), (14, 5), (21, 4.2), (28, 5.6)]), 1, 28, w=1.8, dash=True)
    return f


@fig("RHL-006")
def _():
    f, a = fn_graph(290, "Sperms swimming in three dishes", "Line graph of the percentage of sperms that swim against hours. Dish with nothing added: 70, 66, 62, 57, 52. Dish with plastic thread: 70, 65, 61, 57, 51. Dish with copper wire: 70, 38, 16, 5, 1.", (0, 4), (0, 80), [0, 1, 2, 3, 4], [0, 20, 40, 60, 80], "Time (hours)", "Sperms that swim (%)", y=40)
    key(f, [("nothing", dict(w=2, dots=True)), ("plastic", dict(w=1.6, dash=True)), ("copper", dict(w=2.4, colour=DARK))], x=80)
    a.line(list(enumerate([70, 66, 62, 57, 52])), w=2, dots=True)
    a.line(list(enumerate([70, 63, 59, 54, 49])), w=1.6, dash=True)
    a.line(list(enumerate([70, 38, 16, 5, 1])), w=2.4, colour=DARK)
    return f


@fig("RHL-010")
def _():
    f, a = fn_graph(290, "Birth rate and death rate of a country", "Two lines against years 1 to 6 of a count made every ten years. Births per 1000 people: 42, 41, 38, 33, 26, 20. Deaths per 1000 people: 32, 24, 14, 10, 8, 7.", (1, 6), (0, 50), [1, 2, 3, 4, 5, 6], [0, 10, 20, 30, 40, 50], "Number of the census (one every ten years)", "Per 1000 people in a year", y=40)
    key(f, [("births", dict(w=2.2, dots=True)), ("deaths", dict(w=1.8, dash=True, dots=True))], x=110)
    B, D = [42, 41, 38, 33, 26, 20], [32, 24, 14, 10, 8, 7]
    a.line(list(zip(range(1, 7), B)), w=2.2, dots=True)
    a.line(list(zip(range(1, 7), D)), w=1.8, dash=True, dots=True)
    for i in range(6):
        a.at(i + 1, B[i], str(B[i]), 0 if i else 14, -8, "middle", size=12)
        a.at(i + 1, D[i], str(D[i]), 0 if i else 12, 17 if i else 30, "middle", size=12)
    return f


@fig("RHL-013")
def _():
    return gel("DNA test of a family", "Three lanes. Father: bands at 1.35 and 1.15 kb. Mother: bands at 1.35 and 1.15 kb. Foetus: one band at 1.35 kb.",
               [("Father", [1.35, 1.15]), ("Mother", [1.35, 1.15]), ("Foetus", [1.35])], [1.15, 1.35], "kb", 1.05, 1.5, h=150)


@fig("RHL-016")
def _():
    return bars("Causes found in 200 couples", "Bar graph of the number of couples by the partner in whom a cause was found: only the woman 66, only the man 70, both partners 44, no cause found 20.",
                ["Only the\nwoman", "Only the\nman", "Both\npartners", "No cause\nfound"], [[66, 70, 44, 20]], 80, [0, 20, 40, 60, 80], "Number of couples (total 200)", "Partner in whom a cause was found")


@fig("RHL-017")
def _():
    return bars("Pregnancies in a year with four methods", "Bar graph of the number of pregnancies in a year among 100 couples who use a method: periodic abstinence 20, condom 12, CuT 1, tubectomy 0.4.",
                ["Periodic\nabstinence", "Condom", "CuT", "Tubectomy"], [[20, 12, 1, 0.4]], 25, [0, 5, 10, 15, 20, 25], "Pregnancies per 100 couples", "Method used for one year")


@fig("RHL-024")
def _():
    return bars("Correct answers before and after a programme", "Grouped bar graph of the percentage of correct answers on four topics before and after: menstrual hygiene 40 and 88, how HIV spreads 52 and 90, signs of STIs 22 and 46, legal age of marriage 60 and 92.",
                ["Menstrual\nhygiene", "How HIV\nspreads", "Early signs\nof STIs", "Age of\nmarriage"], [[40, 52, 22, 60], [88, 90, 46, 92]], 100, [0, 25, 50, 75, 100], "Correct answers (%)", names=["Before the programme", "After it"])


@fig("RHL-026")
def _():
    return bars("Endometrium of three groups of women", "Bar graph of the thickness of the endometrium on day 21 in millimetres: no device 11, device P 11, device Q 3.",
                ["No device", "Device P", "Device Q"], [[11, 11, 3]], 14, [0, 2, 4, 6, 8, 10, 12, 14], "Endometrium on day 21 (mm)")


@fig("RHL-028")
def _():
    f, a = fn_graph(278, "Complications after termination of pregnancy", "Line graph of complications per 1000 terminations against the week of pregnancy: 1 at 6, 2 at 8, 3 at 10, 5 at 12, 11 at 14, 18 at 16, 27 at 18, 38 at 20.", (6, 20), (0, 40), [6, 8, 10, 12, 14, 16, 18, 20], [0, 10, 20, 30, 40], "Week of pregnancy", "Complications per 1000", y=26)
    a.line([(6, 1), (8, 2), (10, 3), (12, 5), (14, 11), (16, 18), (18, 27), (20, 38)], dots=True)
    return f


@fig("RHL-031")
def _():
    f, a = fn_graph(290, "Success of IVF by age of the woman", "Line graph of births per 100 embryo transfers against the age of the woman. With her own ova: 42 at 28, 40 at 32, 32 at 36, 16 at 40, 4 at 44. With ova of donors aged about 25: 44, 43, 44, 42, 41.", (28, 44), (0, 60), [28, 32, 36, 40, 44], [0, 20, 40, 60], "Age of the woman (years)", "Births per 100 transfers", y=40)
    key(f, [("her own ova", dict(w=2.2, dots=True)), ("ova of a young donor", dict(w=1.8, dash=True, dots=True))], x=70)
    X = [28, 32, 36, 40, 44]
    a.line(list(zip(X, [42, 39, 32, 16, 4])), w=2.2, dots=True)
    a.line(list(zip(X, [46, 45, 46, 44, 43])), w=1.8, dash=True, dots=True)
    return f


@fig("RHL-034")
def _():
    return bars("Methods used by couples in a district", "Bar graph of the number of couples, out of 1000 who use a method: tubectomy 610, vasectomy 8, IUD 60, pills 130, condom 192.",
                ["Tubectomy", "Vasectomy", "IUD", "Pills", "Condom"], [[610, 8, 60, 130, 192]], 700, [0, 100, 200, 300, 400, 500, 600, 700], "Couples (out of 1000)", "Method used", size=11.5)


@fig("RHL-035")
def _():
    f = Fig(300, "Steps that lead to a pregnancy", "Flow diagram. Left column: ovulation, marked 1; ovum enters the oviduct, marked 2. Right column: sperms formed and carried out of the testis, marked 3; sperms pass the cervix, marked 4; sperms swim through the uterus, marked 5. Both lead to fertilisation, and then to implantation, marked 6.")
    B = {"a": ("ovulation", 10, 30, 160), "b": ("ovum moves along\nthe oviduct", 10, 100, 160), "c": ("sperms leave through\nthe vas deferens", 250, 10, 160), "d": ("sperms pass through\nthe cervix", 250, 74, 160), "e": ("sperms swim through\nthe uterus", 250, 138, 160), "f": ("fertilisation", 130, 206, 160), "g": ("implantation", 130, 260, 160)}
    H = lambda s: 38 if "\n" in s else 28
    for s, x, y, w in B.values():
        f.rect(x, y, w, H(s), LIGHT)
        f.t(x + w / 2, y + 18.5 - (2.5 if "\n" in s else 0), s, "middle", 12.5)
    for x1, y1, x2, y2 in [(90, 58, 90, 99), (330, 48, 330, 73), (330, 112, 330, 137), (90, 138, 160, 205), (330, 176, 262, 205), (210, 234, 210, 259)]:
        f.arrow(x1, y1, x2, y2)
    for s, x, y in [("1", 184, 44), ("2", 184, 119), ("3", 236, 29), ("4", 236, 93), ("5", 236, 157), ("6", 304, 274)]:
        f.circle(x, y, 10, WHITE, 1.4)
        f.t(x, y + 4.5, s, "middle", 12.5, True)
    return f


@fig("RHL-036")
def _():
    f, a = fn_graph(292, "Progestogen in blood with two methods", "Line graph of the level of progestogen against weeks. Injection P is 60 units after the first week and falls to 10, the dashed line of lowest effective level, at week 12 and to 4 at week 16. Implant Q stays at about 22 units.", (0, 16), (0, 70), [0, 2, 4, 6, 8, 10, 12, 14, 16], [0, 10, 20, 30, 40, 50, 60, 70], "Weeks", "Progestogen in blood (units)", y=40)
    key(f, [("P: one injection", dict(w=2.2)), ("Q: implant", dict(w=1.8, dash=True))], x=80)
    a.fn(spline([(0, 0), (1, 60), (3, 48), (6, 30), (9, 18), (12, 10), (16, 4)]), 0, 16, w=2.2)
    a.fn(spline([(0, 0), (1, 23), (4, 22), (16, 21)]), 0, 16, w=1.8, dash=True)
    a.f.line(*a.p(0, 10), *a.p(16, 10), 1.3, colour=GREY)
    a.at(4.6, 10, "lowest level that works", 0, 17, size=12)
    return f


@fig("RHL-038")
def _():
    f, a = fn_graph(278, "Girls born for every 1000 boys in a district", "Line graph of girls born per 1000 boys against years 1 to 8 : 948, 921, 884, 850, 846, 871, 902, 925. An arrow at year 5 marks strict checking of clinics.", (1, 8), (800, 1000), list(range(1, 9)), [800, 850, 900, 950, 1000], "Year", "Girls born per 1000 boys", y=26, x=66, w=326)
    a.line(list(zip(range(1, 9), [948, 921, 884, 850, 846, 871, 902, 925])), dots=True)
    px, py = a.p(5, 846)
    f.arrow(px, py - 52, px, py - 6)
    f.t(px, py - 74, "strict checks on\nclinics begin", "middle", 12)
    return f


@fig("RHL-042")
def _():
    f, a = fn_graph(278, "Sperms in semen after a vasectomy", "Line graph of the number of sperms in the semen, in per cent of the number before the operation, against weeks after it: 100 at 0, 62 at 2, 34 at 4, 14 at 6, 5 at 8, 1 at 10, 0 at 12 and 14.", (0, 14), (0, 100), [0, 2, 4, 6, 8, 10, 12, 14], [0, 25, 50, 75, 100], "Weeks after the operation", "Sperms in semen (%)", y=26)
    a.line([(0, 100), (2, 62), (4, 34), (6, 14), (8, 5), (10, 1), (12, 0), (14, 0)], dots=True)
    return f


@fig("RHL-044")
def _():
    return bars("STIs in a city by age", "Bar graph of new cases of STIs in a year per 10 000 people of each age group: 10 to 14 years 2, 15 to 24 years 64, 25 to 34 years 38, 35 to 44 years 17, 45 and above 6.",
                ["10–14", "15–24", "25–34", "35–44", "45 and\nabove"], [[2, 64, 38, 17, 6]], 80, [0, 20, 40, 60, 80], "New cases per 10 000 people", "Age group (years)")


@fig("RHL-045")
def _():
    return bars("Age groups in two countries", "Grouped bar graph of the percentage of people in three age groups. Country P: below 15 years 38, 15 to 49 years 49, 50 years and above 13. Country Q: 16, 45, 39.",
                ["Below 15 years", "15 to 49 years", "50 years\nand above"], [[38, 49, 13], [16, 45, 39]], 60, [0, 10, 20, 30, 40, 50, 60], "Share of the population (%)", names=["Country P", "Country Q"])


@fig("RHL-046")
def _():
    f, a = fn_graph(292, "Contraceptives and unsafe terminations in a district", "Two lines against years 1 to 7. Couples who use a contraceptive, in per cent: 28, 33, 41, 50, 58, 63, 66. Women admitted after unsafe terminations: 72, 68, 55, 40, 28, 20, 16.", (1, 7), (0, 80), list(range(1, 8)), [0, 20, 40, 60, 80], "Year", "Value (see key)", y=58, h=184)
    f.line(60, 12, 88, 12, 2.2)
    f.t(94, 16.5, "couples who use a contraceptive (%)", size=12)
    f.line(60, 32, 88, 32, 1.8, True)
    f.t(94, 36.5, "women admitted after unsafe terminations", size=12)
    a.line(list(zip(range(1, 8), [28, 33, 41, 50, 58, 63, 66])), w=2.2, dots=True)
    a.line(list(zip(range(1, 8), [72, 68, 55, 40, 28, 20, 16])), w=1.8, dash=True, dots=True)
    return f


@fig("RHL-047")
def _():
    return gel("DNA test of a family in two pregnancies", "Five lanes. Father: bands at 1.35 and 1.15 kb. Mother: 1.35 and 1.15. First child, who is ill: 1.35 only. Foetus 1: 1.35 and 1.15. Foetus 2: 1.15 only.",
               [("Father", [1.35, 1.15]), ("Mother", [1.35, 1.15]), ("Child\n(ill)", [1.35]), ("Foetus\n1", [1.35, 1.15]), ("Foetus\n2", [1.15])], [1.15, 1.35], "kb", 1.05, 1.5, h=150)


@fig("RHL-048")
def _():
    return bars("From ova to a baby", "Bar graph of the number left at each step: ova collected 12, zygotes formed 9, embryos with 8 blastomeres 7, blastocysts 4, embryos put into the uterus 1.",
                ["Ova\ncollected", "Zygotes\nformed", "8-celled\nembryos", "Blasto-\ncysts", "Put into\nthe uterus"], [[12, 9, 7, 4, 1]], 14, [0, 2, 4, 6, 8, 10, 12, 14], "Number")


@fig("RHL-049")
def _():
    f, a = fn_graph(278, "Success of IUI and number of sperms", "Line graph of pregnancies per 100 attempts of IUI against the number of swimming sperms put into the uterus, in millions: 1 at 1, 5 at 5, 11 at 10, 15 at 20, 16 at 30 and 16 at 40.", (0, 40), (0, 20), [0, 5, 10, 20, 30, 40], [0, 5, 10, 15, 20], "Swimming sperms put into the uterus (million)", "Pregnancies per 100 attempts", y=26)
    d = [(1, 1), (5, 5), (10, 11), (20, 15), (30, 16), (40, 16)]
    a.fn(spline(d), 1, 40)
    for p in d:
        f.circle(*a.p(*p), 3, BLACK)
    return f


@fig("RHL-051")
def _():
    return bars("Births and deaths in a State", "Grouped bar graph of births and deaths per 1000 people in a year. Period 1: births 45, deaths 38. Period 2: 42 and 16. Period 3: 22 and 7.",
                ["Period 1", "Period 2", "Period 3"], [[45, 42, 22], [38, 16, 7]], 60, [0, 10, 20, 30, 40, 50, 60], "Per 1000 people in a year", names=["Births", "Deaths"])


@fig("RHL-055")
def _():
    f = Fig(264, "People in contact with a person who has hepatitis-B", "Person X in the centre is joined to six people. 1: husband. 2: her unborn baby. 3: friend who used the same needle. 4: colleague who shook hands with her. 5: patient who received her blood. 6: cousin who sat at the same table.")
    cx, cy = 210, 134
    P = [("husband", 72, 62, "1"), ("her unborn\nbaby", 210, 36, "2"), ("friend who used\nthe same needle", 352, 62, "3"), ("cousin who sat\nat the same table", 72, 206, "6"), ("patient who\ngot her blood", 210, 230, "5"), ("colleague who\nshook hands", 352, 206, "4")]
    for s, x, y, k in P:
        f.line(cx, cy, x, y, 1.4)
    for s, x, y, k in P:
        w = 112 if "\n" in s and x != 210 else 92
        f.rect(x - w / 2, y - 21, w, 42, LIGHT)
        f.t(x, y - (3 if "\n" in s else -4.5), s, "middle", 12)
        f.circle(x - w / 2, y - 21, 9.5, WHITE, 1.3)
        f.t(x - w / 2, y - 16.5, k, "middle", 12, True)
    f.circle(cx, cy, 27, MID, 1.7)
    f.t(cx, cy + 6, "X", "middle", 17, True)
    return f


if __name__ == "__main__":
    out, only = sys.argv[1], set(sys.argv[2:])
    os.makedirs(out, exist_ok=True)
    for k, fn in sorted(FIGS.items()):
        if not only or k.removeprefix("C12B-LT-") in only:
            with open(os.path.join(out, k + ".svg"), "w", encoding="utf-8") as fh:
                fh.write(fn().svg())
    print(len(FIGS), "drawings")
