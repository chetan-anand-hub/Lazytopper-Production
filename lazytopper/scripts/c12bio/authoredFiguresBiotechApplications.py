"""BIO-AUTHOR-1: drawings for Biotechnology and its Applications (see authoredFigures.py)."""
import math
import sys

from authoredFigureKit import BLACK, DARK, GREY, LIGHT, MID, SHADE, WHITE, Axes, Fig, bars, gel, n, spline

fig = sys.modules["__main__"].fig if hasattr(sys.modules["__main__"], "FIGS") else __import__("authoredFigures").fig


def key(f, items, x=84, y=12, step=112):
    """A key of line styles above a graph: items = [(name, style)]."""
    for i, (nm, o) in enumerate(items):
        f.line(x + i * step, y, x + i * step + 24, y, **o)
        f.t(x + i * step + 30, y + 4.5, nm, size=12)


@fig("BTA-005")
def _():
    f = Fig(278, "Crystals of a Bt protein dissolved at different pH", "Line graph of the percentage of crystals dissolved against pH: near zero up to pH 7, 10 at 8, 45 at 9, 88 at 10 and 96 at 11.")
    a = Axes(f, (4, 11), (0, 110), list(range(4, 12)), [0, 25, 50, 75, 100], "pH of the liquid", "Protein crystals dissolved (%)", y=26, grid=True)
    d = [(4, 0), (5, 0), (6, 1), (7, 2), (8, 10), (9, 45), (10, 88), (11, 96)]
    a.fn(spline(d), 4, 11)
    for x, y in d:
        f.circle(*a.p(x, y), 2.8, BLACK)
    return f


@fig("BTA-012")
def _():
    f = Fig(278, "Treated lymphocytes left in the blood", "Line graph of treated lymphocytes, as a percentage of the number given, against months after one infusion: 100, 71, 50, 35, 25, 18, 12, 9 and 6 from month 0 to month 8.")
    a = Axes(f, (0, 8), (0, 110), list(range(9)), [0, 25, 50, 75, 100], "Months after one infusion", "Treated lymphocytes left (%)", y=26, grid=True)
    a.fn(spline([(0, 100), (1, 71), (2, 50), (3, 35), (4, 25), (5, 18), (6, 12), (7, 9), (8, 6)]), 0, 8)
    return f


@fig("BTA-015")
def _():
    f = Fig(290, "Virus in the blood after infection", "Line graph on a scale of powers of ten. Virus particles per millilitre rise in a straight line from 1 on day 0 to 10 to the power 9 on day 11. Dashed lines: least amount found by PCR, 10 squared; least amount found by ELISA for antigen, 10 to the power 6. Symptoms begin on day 9.")
    a = Axes(f, (0, 12), (0, 10), list(range(0, 13, 1)), [0, 2, 4, 6, 8, 10], "Days after infection", "Virus particles per mL of blood", y=28, x=66, w=322, h=206, ylab=lambda v: "10" + "".join("⁰¹²³⁴⁵⁶⁷⁸⁹"[int(c)] for c in str(v)))
    a.line([(0, 0), (11, 9)], w=2.3)
    for v, s in [(2, "least amount found by PCR"), (6, "least amount found by ELISA")]:
        f.line(*a.p(0, v), *a.p(12, v), 1.2, True, GREY)
        f.t(a.p(0, v)[0] + 6 if v == 6 else a.p(12, v)[0], a.p(0, v)[1] - 7, s, "start" if v == 6 else "end", 12)
    px, py = a.p(9, 0)
    f.arrow(px, py - 32, px, py - 3, 1.2)
    f.t(px + 7, py - 22, "symptoms\nbegin", "start", 12)
    return f


@fig("BTA-018")
def _():
    f = Fig(176, "Six wells of an ELISA plate", "Wells in a row: positive control dark, negative control pale, patient 1 dark, patient 2 pale, patient 3 dark, patient 4 pale.")
    for i, (nm, c) in enumerate([("Positive\ncontrol", DARK), ("Negative\ncontrol", LIGHT), ("Patient\n1", DARK), ("Patient\n2", LIGHT), ("Patient\n3", DARK), ("Patient\n4", LIGHT)]):
        x = 48 + i * 65
        f.circle(x, 52, 25, WHITE, 1.6)
        f.circle(x, 52, 20, c, 1)
        f.t(x, 98, nm, "middle", 12)
    f.rect(118, 140, 14, 14, DARK)
    f.t(138, 151.5, "coloured", size=12)
    f.rect(228, 140, 14, 14, LIGHT)
    f.t(248, 151.5, "no colour", size=12)
    return f


@fig("BTA-019")
def _():
    f = Fig(290, "Effect of a chemical on two kinds of mice", "Line graph of the percentage of mice affected against dose. Transgenic mice: 0, 25, 50, 82, 96, 100 at 0, 1, 2, 4, 6, 8 mg. Ordinary mice: 0, 3, 8, 20, 34, 50, 74, 90 at 0, 1, 2, 4, 6, 8, 12, 16 mg.")
    a = Axes(f, (0, 16), (0, 110), list(range(0, 17, 2)), [0, 25, 50, 75, 100], "Dose of the chemical (mg per kg)", "Mice affected (%)", y=38, grid=True)
    a.fn(spline([(0, 0), (1, 25), (2, 50), (4, 82), (6, 96), (8, 100), (16, 100)]), 0, 16)
    a.fn(spline([(0, 0), (1, 3), (2, 8), (4, 20), (6, 34), (8, 50), (12, 74), (16, 90)]), 0, 16, dash=True)
    key(f, [("transgenic mice", dict(w=2)), ("ordinary mice", dict(w=2, dash=True))], step=140)
    return f


@fig("BTA-022")
def _():
    f = Fig(278, "Seeds that carry the GM gene in an ordinary field", "Line graph of the percentage of seeds with the GM gene against distance from the GM field: 8 at 10 metres, 5 at 25, 2.6 at 50, 1.6 at 75, 0.8 at 100, 0.3 at 150 and 0.1 at 200.")
    a = Axes(f, (0, 200), (0, 9), [0, 25, 50, 75, 100, 125, 150, 175, 200], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], "Distance from the GM field (m)", "Seeds with the GM gene (%)", y=26, grid=True)
    d = [(10, 8), (25, 5), (50, 2.6), (75, 1.6), (100, 0.8), (150, 0.3), (200, 0.1)]
    a.fn(spline(d), 10, 200)
    for x, y in d:
        f.circle(*a.p(x, y), 2.8, BLACK)
    return f


@fig("BTA-029")
def _():
    return bars("Growth of leaf pieces with different amounts of sucrose", "Bar graph of the gain in mass after four weeks: 0 g at no sucrose, 1.4 at 1 per cent, 3.1 at 2, 4.6 at 3, 4.1 at 4 and 1.9 at 6 per cent.",
                ["0", "1", "2", "3", "4", "6"], [[0, 1.4, 3.1, 4.6, 4.1, 1.9]], 5, [0, 1, 2, 3, 4, 5], "Gain in mass (g)", "Sucrose in the medium (%)")


@fig("BTA-035")
def _():
    return gel("PCR products of five tubes", "Five lanes: positive control with one band at 300 base pairs, water with no band, patient 1 with no band, patient 2 with a band at 300, patient 3 with a band at 300.",
               [("HIV\nDNA", [300]), ("Water", []), ("Patient\n1", []), ("Patient\n2", [300]), ("Patient\n3", [300])], [100, 200, 300, 500], "bp", 80, 620, h=170)


@fig("BTA-039")
def _():
    f = Fig(290, "Yield of two varieties and nitrogen fertiliser", "Line graph of yield in tonnes per hectare against nitrogen fertiliser. Ordinary variety: 1.5, 2.6, 3.5, 4, 4.1 at 0, 40, 80, 120, 160. GM variety: 2.4, 4, 4.7, 4.9, 4.9.")
    a = Axes(f, (0, 160), (0, 6), [0, 40, 80, 120, 160], [0, 1, 2, 3, 4, 5, 6], "Nitrogen fertiliser (kg per hectare)", "Yield (tonnes per hectare)", y=38, grid=True)
    a.line([(0, 1.5), (40, 2.6), (80, 3.5), (120, 4), (160, 4.1)], dash=True, dots=True)
    a.line([(0, 2.4), (40, 4), (80, 4.7), (120, 4.9), (160, 4.9)], dots=True)
    key(f, [("GM variety", dict(w=2)), ("ordinary variety", dict(w=2, dash=True))], step=130)
    return f


@fig("BTA-041")
def _():
    return bars("Nematodes in four kinds of tobacco roots", "Bar graph of the number of nematodes per gram of root: ordinary plant 96, plant P 93, plant Q 95, plant R 4.",
                ["Ordinary\nplant", "Plant P", "Plant Q", "Plant R"], [[96, 93, 95, 4]], 120, [0, 40, 80, 120], "Nematodes per gram of root")


@fig("BTA-042")
def _():
    f = Fig(290, "Bollworms that survive on Bt cotton", "Line graph of the percentage of bollworms that survive on Bt cotton against year. District 1: 1, 2, 5, 13, 30, 58 in years 1 to 6. District 2: 1, 1, 2, 2, 3, 4.")
    a = Axes(f, (1, 6), (0, 70), [1, 2, 3, 4, 5, 6], [0, 10, 20, 30, 40, 50, 60, 70], "Year", "Bollworms that survive on Bt cotton (%)", y=38, grid=True)
    a.line([(1, 1), (2, 2), (3, 5), (4, 13), (5, 30), (6, 58)], dots=True)
    a.line([(1, 1), (2, 1), (3, 2), (4, 2), (5, 3), (6, 4)], dash=True, dots=True)
    key(f, [("district 1", dict(w=2)), ("district 2", dict(w=2, dash=True))])
    return f


@fig("BTA-045")
def _():
    f = Fig(290, "ADA activity in three children", "Line graph of ADA activity as a percentage of normal against months. Child P: rises to 80 with each of the injections at months 0, 2, 4, 6, 8, 10 and falls to 10 before the next. Child Q: 60 at month 0 falling to 15 at month 6, back to 60 and falling again to 15 at month 12. Child R: rises from 5 to 70 by month 3 and stays level.")
    a = Axes(f, (0, 12), (0, 100), list(range(0, 13, 2)), [0, 20, 40, 60, 80, 100], "Months", "ADA activity (% of normal)", y=38, grid=True)
    pts = []
    for m in range(0, 12, 2):
        pts += [(m, 10), (m + 0.05, 80)] + [(m + 2 * i / 12, 80 * math.exp(-2.08 * i / 12)) for i in range(1, 13)]
    a.line(pts, w=1.4, colour=DARK)
    for m in (0, 6):
        a.fn(lambda x, m=m: 60 * math.exp(-1.386 * (x - m) / 6), m, m + 6, w=2, dash=True)
    a.line([(6, 15), (6, 60)], w=2, dash=True)
    a.fn(spline([(0, 5), (1, 25), (2, 55), (3, 69), (4, 71), (12, 71)]), 0, 12, w=2.8)
    key(f, [("child P", dict(w=1.4, colour=DARK)), ("child Q", dict(w=2, dash=True)), ("child R", dict(w=2.8))], step=104)
    return f


@fig("BTA-046")
def _():
    f = Fig(208, "Dots of DNA tested with two probes", "Two rows and five columns of dots. Probe for the normal allele: dark for mother, father, normal control and foetus 1, blank for patient control. Probe for the changed allele: dark for mother, father, patient control and foetus 1, blank for the normal control.")
    cols = [("Normal\ncontrol", 1, 0), ("Patient\ncontrol", 0, 1), ("Mother", 1, 1), ("Father", 1, 1), ("Foetus", 0, 1)]
    for j, s in enumerate(["Probe for the\nnormal allele", "Probe for the\nchanged allele"]):
        f.t(12, 82 + j * 62, s, size=12)
    for i, (nm, a, b) in enumerate(cols):
        x = 140 + i * 58
        f.t(x, 24 + (0 if "\n" in nm else 14), nm, "middle", 12)
        for j, v in enumerate((a, b)):
            f.rect(x - 24, 58 + j * 62, 48, 50, WHITE, lw=1)
            if v:
                f.circle(x, 83 + j * 62, 14, BLACK, 0.5)
    f.t(140 + 116, 196, "dark spot = probe has bound", "middle", 12)
    return f


@fig("BTA-048")
def _():
    f = Fig(290, "Time taken by mice to find food in a maze", "Line graph of time in seconds against age in months. Ordinary mice stay near 20. Transgenic mice rise from 21 to 70. Transgenic mice given drug D rise from 21 to 36.")
    a = Axes(f, (2, 12), (0, 80), [2, 4, 6, 8, 10, 12], [0, 20, 40, 60, 80], "Age of the mice (months)", "Time to find the food (seconds)", y=38, grid=True)
    a.line([(2, 20), (4, 19), (6, 20), (8, 21), (10, 21), (12, 22)], w=1.5, dots=True)
    a.line([(2, 21), (4, 24), (6, 34), (8, 47), (10, 60), (12, 70)], w=2.4)
    a.line([(2, 21), (4, 22), (6, 25), (8, 29), (10, 33), (12, 36)], w=2, dash=True)
    x = 40
    for nm, o, w in [("ordinary", dict(w=1.5), 98), ("transgenic", dict(w=2.4), 110), ("transgenic + drug D", dict(w=2, dash=True), 0)]:
        f.line(x, 12, x + 24, 12, **o)
        f.t(x + 30, 16.5, nm, size=12)
        x += w
    return f


@fig("BTA-049")
def _():
    f = Fig(290, "Growth of three groups of mice", "Line graph of body mass in grams against weeks. Ordinary mice reach 30 at week 10; mice with an extra copy of the gene reach 44; mice in which the gene does not work reach 17.")
    a = Axes(f, (0, 10), (0, 50), [0, 2, 4, 6, 8, 10], [0, 10, 20, 30, 40, 50], "Age (weeks)", "Body mass (g)", y=28, grid=True, h=206)
    for e, s, o in [(30, "group 1", dict(w=2)), (44, "group 2", dict(w=2, dash=True)), (17, "group 3", dict(w=1.4))]:
        a.fn(lambda x, e=e: 1.5 + (e - 1.5) * (1 - math.exp(-((x / 4.2) ** 1.7))) / (1 - math.exp(-((10 / 4.2) ** 1.7))), 0, 10, **o)
        a.at(9.9, e, s, 0, -8, "end", size=12)
    return f


@fig("BTA-052")
def _():
    f = Fig(290, "White blood cells of a patient", "Line graph of white blood cells in thousands per cubic millimetre against days. The value is 60 on day 0, falls to 0.1 by day 10, stays near zero to day 22, then rises to 7 by day 50 and stays level.")
    a = Axes(f, (0, 60), (0, 70), [0, 10, 20, 30, 40, 50, 60], [0, 10, 20, 30, 40, 50, 60, 70], "Days", "White blood cells (thousand per mm³)", y=28, grid=True, h=206)
    a.fn(spline([(0, 60), (3, 32), (6, 8), (10, 0.3), (22, 0.3), (30, 2.4), (40, 5.6), (50, 7), (60, 7)]), 0, 60)
    for x, s, k in [(1.4, "strong drugs given", 66), (12, "marrow of a healthy\nbrother given", 40)]:
        px, py = a.p(x, k)
        f.t(px + 7, py + 4, s, size=12)
        if x > 5:
            f.arrow(px, py, px, a.p(0, 3)[1])
    return f


@fig("BTA-060")
def _():
    f = Fig(290, "Yield of two varieties of rice and salt in the soil", "Line graph of yield in tonnes per hectare against salt in the soil. Ordinary variety: 5, 4.2, 2.4, 0.8, 0.1 at 0, 2, 4, 6, 8 grams of salt per litre of soil water. GM variety: 4.8, 4.7, 4.3, 3.6, 2.2.")
    a = Axes(f, (0, 8), (0, 6), [0, 2, 4, 6, 8], [0, 1, 2, 3, 4, 5, 6], "Salt in soil water (g per litre)", "Yield (tonnes per hectare)", y=38, grid=True)
    a.line([(0, 5), (2, 4.2), (4, 2.4), (6, 0.8), (8, 0.1)], dash=True, dots=True)
    a.line([(0, 4.8), (2, 4.7), (4, 4.3), (6, 3.6), (8, 2.2)], dots=True)
    key(f, [("GM variety", dict(w=2)), ("ordinary variety", dict(w=2, dash=True))], step=130)
    return f


@fig("BTA-063")
def _():
    return bars("Doses of two vaccines made in five years", "Grouped bar graph of doses in lakh per year. Vaccine from blood plasma: 4, 4, 5, 4, 5. Vaccine made in yeast: 2, 15, 40, 75, 100.",
                ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5"], [[4, 4, 5, 4, 5], [2, 15, 40, 75, 100]], 120, [0, 40, 80, 120], "Doses made (lakh)", names=["from blood plasma", "made in yeast"])


@fig("BTA-064")
def _():
    return bars("Three ways of growing cotton", "Grouped bar graph for farms P, Q and R: yield 20, 12 and 21 quintals per hectare; sprays of insecticide 14, 0 and 3.",
                ["Farm P", "Farm Q", "Farm R"], [[20, 12, 21], [14, 0, 3]], 25, [0, 5, 10, 15, 20, 25], "Value (see key)", names=["yield (quintals per hectare)", "insecticide sprays"])


@fig("BTA-067")
def _():
    f = Fig(290, "Enzyme E in two patients", "Line graph of enzyme E as a percentage of normal against years. Patient P rises to 40 at once and falls to 2 by year 1.5. Patient Q rises to 35 by half a year and stays between 35 and 38 for five years. A dashed line at 20 is the level needed for good health.")
    a = Axes(f, (0, 5), (0, 50), [0, 1, 2, 3, 4, 5], [0, 10, 20, 30, 40, 50], "Years after one treatment", "Enzyme E (% of normal)", y=28, grid=True, h=206)
    a.fn(spline([(0, 1), (0.1, 40), (0.5, 24), (1, 9), (1.5, 2), (2, 1), (5, 1)]), 0, 5, w=1.6)
    a.fn(spline([(0, 1), (0.25, 18), (0.5, 33), (1, 37), (3, 36), (5, 37)]), 0, 5, w=2.4)
    f.line(*a.p(0, 20), *a.p(5, 20), 1.3, True)
    a.at(5, 20, "level needed for good health", 0, -7, "end", size=12)
    a.at(4.6, 37, "Q", 0, -8, "middle", True)
    a.at(4.6, 1, "P", 0, -8, "middle", True)
    return f
