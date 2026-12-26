"""BIO-AUTHOR-1: drawings for Biotechnology: Principles and Processes (see authoredFigures.py)."""
import math
import sys

from authoredFigureKit import BLACK, DARK, GREY, LIGHT, MID, SHADE, WHITE, Axes, Fig, gel, spline

fig = sys.modules["__main__"].fig if hasattr(sys.modules["__main__"], "FIGS") else __import__("authoredFigures").fig


def key(f, items, x=84, y=12, step=112):
    for i, (nm, o) in enumerate(items):
        f.line(x + i * step, y, x + i * step + 24, y, **o)
        f.t(x + i * step + 30, y + 4.5, nm, size=12)


@fig("BPP-001")
def _():
    return gel("Gel with a marker and four lanes", "Lanes: marker 1, 2, 3, 5, 7, 10 kb; P 2 and 5; Q 2, 3 and 5; R 3 and 7; S 5 only.",
               [("Marker", [1, 2, 3, 5, 7, 10]), ("P", [2, 5]), ("Q", [2, 3, 5]), ("R", [3, 7]), ("S", [5])], [1, 2, 3, 5, 7, 10], "kb", 0.85, 12)


@fig("BPP-008")
def _():
    f = Fig(278, "Distance moved by fragments of known size", "Line graph of the size of DNA fragments in kilobases against the distance moved in the gel: 10 at 1 centimetre, 6 at 2, 3.5 at 3, 2 at 4, 1.2 at 5 and 0.7 at 6.")
    a = Axes(f, (0, 7), (0, 11), list(range(0, 8)), [0, 2, 4, 6, 8, 10], "Distance moved from the well (cm)", "Size of the fragment (kb)", y=26, grid=True)
    d = [(1, 10), (2, 6), (3, 3.5), (4, 2), (5, 1.2), (6, 0.7)]
    a.fn(spline(d), 1, 6)
    for x, y in d:
        f.circle(*a.p(x, y), 3, BLACK)
    return f


@fig("BPP-009")
def _():
    return gel("A digestion checked at two times", "Lanes: DNA without the enzyme, one band at 6 kb; after 5 minutes with the enzyme, bands at 6, 4 and 2 kb; after 60 minutes, bands at 4 and 2 kb.",
               [("No\nenzyme", [6]), ("5\nminutes", [6, 4, 2]), ("60\nminutes", [4, 2])], [1, 2, 4, 6, 9], "kb", 0.9, 10, w=240)


@fig("BPP-012")
def _():
    f = Fig(226, "The same colonies on two plates", "Plate with ampicillin: colonies 1 to 8. Plate with tetracycline, with colonies placed at the same positions: 1, 2, 4, 5, 7 and 8; none at positions 3 and 6.")
    pos = [(-40, -42), (4, -52), (44, -32), (-56, 4), (-6, 2), (50, 14), (-26, 46), (24, 50)]
    for cx, nm, miss in [(112, "Plate with ampicillin", ()), (308, "Plate with tetracycline", (3, 6))]:
        f.circle(cx, 100, 88, LIGHT, 1.8)
        for i, (dx, dy) in enumerate(pos, 1):
            if i not in miss:
                f.circle(cx + dx, 100 + dy, 6.5, DARK, 1)
            f.t(cx + dx + 10, 100 + dy + 4.5, str(i), size=12)
        f.t(cx, 212, nm, "middle", 12.5, True)
    return f


@fig("BPP-016")
def _():
    f = Fig(286, "Temperature record of a PCR machine", "Line graph of temperature against time for three cycles. In each cycle the temperature is 94 degrees for one minute and then 72 degrees for two minutes; it never falls below 72.")
    a = Axes(f, (0, 9.5), (20, 100), list(range(0, 10)), [20, 40, 60, 80, 100], "Time (minutes)", "Temperature (°C)", y=26, grid=True)
    pts = [(0, 25), (0.3, 94)]
    for k in range(3):
        t = 0.3 + 3 * k
        pts += [(t, 94), (t + 0.9, 94), (t + 1.15, 72), (t + 2.75, 72)] + ([(t + 3, 94)] if k < 2 else [])
    a.line(pts, w=2.2)
    a.at(0.75, 94, "94", 0, -6, "middle", size=12)
    a.at(2.3, 72, "72", 0, 17, "middle", size=12)
    return f


@fig("BPP-019")
def _():
    f = Fig(290, "Living cells in two vessels", "Line graph of living cells against hours. Vessel P rises to 9 units by hour 12, stays level to hour 20 and falls to 3 by hour 36. Vessel Q rises to 9 by hour 12 and stays at 9 up to hour 36.")
    a = Axes(f, (0, 36), (0, 12), [0, 6, 12, 18, 24, 30, 36], [0, 3, 6, 9, 12], "Time (hours)", "Living cells (× 10⁹ per mL)", y=38, grid=True)
    a.fn(spline([(0, 0.2), (3, 0.4), (6, 2), (9, 6.5), (12, 8.8), (15, 9), (20, 8.8), (28, 6), (36, 3)]), 0, 36, dash=True)
    a.fn(spline([(0, 0.2), (3, 0.4), (6, 2.2), (9, 7), (12, 9.4), (15, 9.6), (36, 9.6)]), 0, 36)
    key(f, [("vessel P", dict(w=2, dash=True)), ("vessel Q", dict(w=2))])
    return f


@fig("BPP-029")
def _():
    f = Fig(290, "Activity of two restriction enzymes", "Line graph of activity as a percentage of the highest against temperature. Enzyme P has its peak at 37 degrees and is zero at 60. Enzyme Q has its peak at 65 degrees and has 12 per cent at 37.")
    a = Axes(f, (10, 80), (0, 110), list(range(10, 81, 10)), [0, 25, 50, 75, 100], "Temperature (°C)", "Activity (% of the highest)", y=38, grid=True)
    a.fn(spline([(10, 8), (20, 35), (30, 82), (37, 100), (45, 60), (52, 14), (60, 0), (80, 0)]), 10, 80)
    a.fn(spline([(10, 0), (20, 2), (30, 7), (37, 12), (45, 30), (55, 74), (65, 100), (72, 72), (80, 20)]), 10, 80, dash=True)
    key(f, [("enzyme P", dict(w=2)), ("enzyme Q", dict(w=2, dash=True))])
    return f


@fig("BPP-031")
def _():
    f = Fig(332, "Two runs of a bioreactor", "Two graphs against hours, for run 1 dashed and run 2 solid. Upper graph, pH: run 1 falls from 7.0 to 4.6 by hour 12; run 2 stays at 7.0. Lower graph, cells: run 1 stops at 3 units after hour 10; run 2 rises to 10 by hour 16.")
    a = Axes(f, (0, 16), (4, 8), [], [4, 5, 6, 7, 8], "", "pH", y=36, h=96, grid=True)
    a.fn(spline([(0, 7), (4, 6.7), (8, 5.7), (12, 4.7), (16, 4.6)]), 0, 16, dash=True)
    a.line([(0, 7), (16, 7)])
    b = Axes(f, (0, 16), (0, 12), [0, 4, 8, 12, 16], [0, 4, 8, 12], "Time (hours)", "Cells (× 10⁹/mL)", y=178, h=104, grid=True)
    b.fn(spline([(0, 0.2), (4, 0.9), (7, 2.4), (10, 3), (16, 2.8)]), 0, 16, dash=True)
    b.fn(spline([(0, 0.2), (4, 1), (8, 4.6), (12, 8.8), (16, 10)]), 0, 16)
    key(f, [("run 1", dict(w=2, dash=True)), ("run 2", dict(w=2))])
    return f


@fig("BPP-034")
def _():
    f = Fig(290, "Cells that still have the new DNA", "Line graph of the percentage of cells with the new DNA against cell divisions. Culture P: 100, 50, 25, 12.5, 6, 3 at 0 to 5 divisions. Culture Q: about 100 throughout.")
    a = Axes(f, (0, 5), (0, 110), [0, 1, 2, 3, 4, 5], [0, 25, 50, 75, 100], "Number of cell divisions", "Cells with the new DNA (%)", y=38, grid=True)
    a.line([(0, 100), (1, 50), (2, 25), (3, 12.5), (4, 6.25), (5, 3.1)], dash=True, dots=True)
    a.line([(0, 100), (1, 100), (2, 99), (3, 100), (4, 99), (5, 99)], dots=True)
    key(f, [("culture P", dict(w=2, dash=True)), ("culture Q", dict(w=2))])
    return f


@fig("BPP-035")
def _():
    return gel("Digestion of a 10 kb linear DNA", "Lanes: not cut, 10 kb; enzyme E, 7 and 3 kb; enzyme H, 6 and 4 kb; E and H together, 6, 3 and 1 kb.",
               [("Not\ncut", [10]), ("E", [7, 3]), ("H", [6, 4]), ("E + H", [6, 3, 1])], [1, 3, 4, 6, 7, 10], "kb", 0.8, 12, w=280)


@fig("BPP-036")
def _():
    f = Fig(232, "A cut vector and a gene", "Upper line: the vector, 4 kb, opened at its EcoRI site; a HindIII site lies 0.5 kb to the right of the EcoRI site. Lower line: the gene, 1 kb, with EcoRI ends; a HindIII site lies 0.2 kb from its start.")
    f.t(20, 22, "Vector (circular, 4 kb), part near the cloning site", size=12.5, bold=True)
    f.line(24, 72, 396, 72, 2.6)
    f.arrow(170, 42, 170, 68)
    f.t(170, 38, "EcoRI", "middle", 12.5)
    f.arrow(290, 42, 290, 68)
    f.t(290, 38, "HindIII", "middle", 12.5)
    f.line(170, 84, 290, 84, 1)
    f.line(170, 80, 170, 88, 1)
    f.line(290, 80, 290, 88, 1)
    f.t(230, 102, "0.5 kb", "middle", 12.5)
    f.t(20, 136, "Gene (1 kb), cut out with EcoRI", size=12.5, bold=True)
    f.rect(90, 172, 240, 22, MID)
    f.t(84, 187.5, "start", "end", 12.5)
    f.t(336, 187.5, "end", size=12.5)
    f.arrow(138, 152, 138, 170)
    f.t(144, 160, "HindIII", size=12.5)
    f.line(90, 204, 138, 204, 1)
    f.line(90, 200, 90, 208, 1)
    f.line(138, 200, 138, 208, 1)
    f.t(114, 222, "0.2 kb", "middle", 12.5)
    return f


@fig("BPP-039")
def _():
    f = Fig(290, "Copies of DNA in a PCR", "Line graph on a scale of powers of ten: copies against cycles. The number rises in a straight line from 1 at cycle 0 to about 10 to the power 7.5 at cycle 25 and is then level up to cycle 40.")
    sup = lambda v: "10" + "".join("⁰¹²³⁴⁵⁶⁷⁸⁹"[int(c)] for c in str(v))
    a = Axes(f, (0, 40), (0, 12), [0, 5, 10, 15, 20, 25, 30, 35, 40], [0, 3, 6, 9, 12], "Number of cycles", "Copies of the DNA", y=28, h=206, x=66, w=320, grid=True, ylab=sup)
    a.fn(spline([(0, 0), (10, 3.01), (20, 6.02), (24, 7.2), (27, 7.75), (31, 7.9), (40, 7.9)]), 0, 40, w=2.4)
    return f


@fig("BPP-042")
def _():
    f = Fig(300, "Oxygen dissolved in three cultures", "Line graph of dissolved oxygen as a percentage of the highest possible, against hours. Flask not shaken falls to 0 by hour 4; shaken flask falls to 0 by hour 9; stirred tank with sterile air bubbled in stays near 60 per cent.")
    a = Axes(f, (0, 14), (0, 110), [0, 2, 4, 6, 8, 10, 12, 14], [0, 25, 50, 75, 100], "Time (hours)", "Dissolved oxygen (%)", y=30, h=214, grid=True)
    a.fn(spline([(0, 100), (1, 85), (2.5, 35), (4, 2), (5, 0), (14, 0)]), 0, 14, w=1.5)
    a.fn(spline([(0, 100), (3, 88), (6, 45), (8.5, 6), (10, 0), (14, 0)]), 0, 14, dash=True)
    a.fn(spline([(0, 100), (3, 92), (6, 74), (9, 63), (14, 60)]), 0, 14, w=2.4)
    a.at(2.2, 45, "P", -6, 4, "end", True)
    a.at(6.2, 42, "Q", 6, 2, "start", True)
    a.at(12.5, 61, "R", 0, -8, "middle", True)
    return f


@fig("BPP-046")
def _():
    f = Fig(260, "Map of a new vector", "A circular vector of 4200 base pairs with ori, a gene for kanamycin resistance that has one BamHI site and two SalI sites, and a gene for beta-galactosidase that has one EcoRI site. One HindIII site lies between the genes.")
    cx, cy, R = 210, 128, 74
    P = lambda a, r=R: (cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a)))
    f.circle(cx, cy, R, "none", 2)
    for a0, a1, fill in [(15, 105, MID), (190, 262, SHADE), (296, 330, DARK)]:
        k = 24
        f.poly([P(a0 + (a1 - a0) * i / k, R + 7) for i in range(k + 1)] + [P(a1 - (a1 - a0) * i / k, R - 7) for i in range(k + 1)], fill=fill, w=1.3)
    for a, s, side in [(28, "SalI", 1), (60, "BamHI", 1), (92, "SalI", 1), (150, "HindIII", -1), (226, "EcoRI", -1)]:
        x1, y1 = P(a, R + 8)
        x2, y2 = P(a, R + 26)
        f.line(x1, y1, x2, y2, 1.1)
        f.t(x2 + 4 * side, y2 + 4.5, s, "start" if side > 0 else "end", 12.5)
    f.t(cx, 110, "kanamycin resistance", "middle", 11.5)
    f.line(cx + 22, 97, *P(60, R - 8), 0.9, colour=GREY)
    f.t(cx, 150, "β-galactosidase", "middle", 11.5)
    f.line(cx - 28, 156, *P(226, R - 8), 0.9, colour=GREY)
    f.t(*[P(313, R + 14)[0] + 2, P(313, R + 14)[1] + 8], "ori", size=12.5)
    f.t(210, 248, "4200 bp", "middle", 12.5, True)
    return f


@fig("BPP-047")
def _():
    return gel("PCR with DNA from a museum skin", "Lanes: living zebra, band at 220 base pairs; museum skin, band at 220; horse, band at 260; scientist, no band; water, no band.",
               [("Living\nzebra", [220]), ("Museum\nskin", [220]), ("Horse", [260]), ("Scientist", []), ("Water", [])], [100, 150, 220, 260, 400], "bp", 85, 470, h=180, w=310)


@fig("BPP-050")
def _():
    f = Fig(350, "A run of a bioreactor", "Two graphs against hours. Upper graph: dissolved oxygen, 90 per cent at the start, near 50 up to hour 12, falls to 2 at hours 13 to 16, and back to 50 from hour 18. Lower graph: product in grams per litre, 0 up to hour 6, 3 at hour 12, level to hour 17, and 8 at hour 24.")
    a = Axes(f, (0, 24), (0, 100), [], [0, 50, 100], "", "Oxygen (%)", y=20, h=110, grid=True)
    a.fn(spline([(0, 90), (4, 72), (8, 54), (12, 50), (13, 6), (14, 2), (16, 2), (17, 34), (18, 49), (24, 48)]), 0, 24)
    b = Axes(f, (0, 24), (0, 10), [0, 4, 8, 12, 16, 20, 24], [0, 2, 4, 6, 8, 10], "Time (hours)", "Product (g/L)", y=166, h=134, grid=True)
    b.fn(spline([(0, 0), (6, 0.1), (9, 1.3), (12, 3), (13, 3.2), (17, 3.3), (20, 5.4), (24, 8)]), 0, 24)
    return f


@fig("BPP-053")
def _():
    return gel("Plasmids of five colonies cut with EcoRI", "Lanes: vector alone, 4 kb; colony 1, 4 kb; colony 2, 4 and 1.5 kb; colony 3, 4 and 0.8 kb; colony 4, 4 and 1.5 kb; colony 5, no band.",
               [("Vector", [4]), ("1", [4]), ("2", [4, 1.5]), ("3", [4, 0.8]), ("4", [4, 1.5]), ("5", [])], [0.5, 0.8, 1.5, 4, 6], "kb", 0.42, 7.5, w=310)


@fig("BPP-059")
def _():
    f = Fig(300, "Cells and the time of adding the inducer", "Line graph of cells against hours for cultures P and Q. In P the inducer is added at hour 2 and the cells reach only 2 units. In Q the inducer is added at hour 10 and the cells reach 9 units.")
    a = Axes(f, (0, 18), (0, 12), [0, 2, 4, 6, 8, 10, 12, 14, 16, 18], [0, 3, 6, 9, 12], "Time (hours)", "Cells (× 10⁹ per mL)", y=38, grid=True, h=206)
    a.fn(spline([(0, 0.2), (2, 0.5), (4, 0.9), (8, 1.6), (12, 2), (18, 2)]), 0, 18, dash=True)
    a.fn(spline([(0, 0.2), (2, 0.5), (4, 1.6), (7, 5), (10, 8.2), (12, 9), (18, 9.2)]), 0, 18)
    for h, y0, y1 in [(2, 7, 0.9), (10, 11.4, 8.6)]:
        f.arrow(*a.p(h, y0), *a.p(h, y1))
    a.at(2, 7, "inducer added to P", -34, -7, size=12)
    a.at(10, 11.4, "inducer added to Q", 7, 5, size=12)
    key(f, [("culture P", dict(w=2, dash=True)), ("culture Q", dict(w=2))])
    return f

@fig("BPP-056-solution")
def _():
    """Model answer drawing for BPP-056(b): the gel of a 12 kb DNA cut with E, with H and with both."""
    lo, hi, w, h, top, x0 = 1.6, 13, 250, 210, 26, 72
    f = gel("Expected gel: a 12 kb DNA cut with E, with H and with both",
            "Three lanes. E: bands at 7, 3 and 2 kb. H: bands at 7 and 5 kb. E + H: bands at 4 kb, 3 kb (two fragments of this size, drawn thicker) and 2 kb. The wells are at the cathode end and the anode is at the far end.",
            [("E", [7, 3, 2]), ("H", [7, 5]), ("E + H", [4, 3, 2])], [2, 3, 4, 5, 7, 12], "kb", lo, hi, h=h, w=w, x0=x0,
            note="In the lane E + H the 3 kb band holds two fragments,")
    step = w / 3
    y = top + 14 + (h - 28) * (math.log(hi) - math.log(3)) / (math.log(hi) - math.log(lo))
    f.rect(x0 + 2 * step + step * 0.09 + step * 0.08, y - 5, step * 0.66, 10, BLACK, lw=0.5)
    f.t(x0 + w / 2, top + h + 32, "2\u20135 kb and 9\u201312 kb, so it is about twice as bright.", "middle", 12)
    f.t(x0 - 8, top - 8, "wells (\u2013)", "end", 12)
    f.t(x0 + w + 24, top + h + 4, "anode (+)", "middle", 12)
    f.h += 22
    return f
