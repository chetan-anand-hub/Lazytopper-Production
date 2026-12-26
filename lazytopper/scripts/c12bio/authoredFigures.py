#!/usr/bin/env python3
"""BIO-AUTHOR-1: draws the question figures of the LazyTopper-authored Class 12 Biology rows from their data.

  python3 lazytopper/scripts/c12bio/authoredFigures.py <out folder> [row id ...]      writes <out>/<rowId>.svg

The numbers in a drawing are the numbers of its question. A drawing never shows the answer: no key, no name the stem asks for.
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


# ── Molecular Basis of Inheritance ──────────────────────────────────────────────────────────────────────────────────────────────────
def tube(f, x, y, bands, name, h=120, w=40):
    """A centrifuge tube; bands = [(depth 0..1, thickness)]."""
    f.path(f"M {x} {y} V {y + h - w / 2} A {w / 2} {w / 2} 0 0 0 {x + w} {y + h - w / 2} V {y}", fill=LIGHT)
    f.ell(x + w / 2, y, w / 2, 5, WHITE, 1.2)
    for d, k in bands:
        f.rect(x + 1.5, y + d * h - k / 2, w - 3, k, BLACK, lw=0)
    f.t(x + w / 2, y + h + 18, name, "middle", bold=True)


@fig("MBI-001")
def _():
    return bars("Base composition of four nucleic acid samples", "Bar graph of the percentage of adenine, thymine or uracil, guanine and cytosine in samples P, Q, R and S.",
                ["Sample P", "Sample Q", "Sample R", "Sample S"], [[30, 24, 28, 22], [30, 31, 28, 33], [20, 27, 22, 19], [20, 18, 22, 26]], 40, [0, 10, 20, 30, 40],
                "Percentage of bases", names=["A", "T (U in sample S)", "G", "C"])


@fig("MBI-003")
def _():
    return gel("Gel of DNA cut in chromatin", "A gel with one lane of size marker and one lane of the treated chromatin, whose bands are at 200, 400, 600 and 800 base pairs.",
               [("Marker", [100, 200, 300, 400, 500, 600, 700, 800, 1000]), ("DNA from\ntreated chromatin", [200, 400, 600, 800])], [100, 200, 400, 600, 800, 1000], "bp", 90, 1100, w=250)


@fig("MBI-004")
def _():
    return bars("Colonies after mixing with live R cells", "Bar graph of the number of smooth colonies after the extract was treated with nothing, protease, RNase or DNase.",
                ["No\nenzyme", "Protease", "RNase", "DNase"], [[52, 50, 54, 0]], 60, [0, 20, 40, 60], "Number of smooth (S) colonies", "Enzyme added to the extract of heat-killed S cells")


@fig("MBI-005")
def _():
    f = Fig(196, "Four centrifuge tubes", "Four caesium chloride tubes P, Q, R and S beside a reference tube that shows the levels of light and heavy DNA.")
    L, H, M = 0.34, 0.66, 0.5
    for i, (nm, b) in enumerate([("Reference", [(L, 5), (H, 5)]), ("P", [(M, 7)]), ("Q", [(L, 5), (H, 5)]), ("R", [(L, 5), (M, 5)]), ("S", [(H, 7)])]):
        tube(f, 96 + i * 64, 34, b, nm)
    f.t(88, 34 + L * 120 + 4, "¹⁴N DNA", "end", 12)
    f.t(88, 34 + H * 120 + 4, "¹⁵N DNA", "end", 12)
    f.line(150, 22, 150, 180, 0.9, True, GREY)
    return f


@fig("MBI-007")
def _():
    f = Fig(190, "A replication bubble", "A DNA molecule opened in the middle with a fork at each end. The upper parent strand runs 5 prime to 3 prime from left to right. New strand regions are numbered 1 upper left, 2 upper right, 3 lower left and 4 lower right.")
    f.curve([(30, 88), (90, 88), (130, 50), (290, 50), (330, 88), (390, 88)], 2.4)
    f.curve([(30, 102), (90, 102), (130, 140), (290, 140), (330, 102), (390, 102)], 2.4)
    for x, y, s in [(24, 84, "5′"), (396, 84, "3′"), (24, 114, "3′"), (396, 114, "5′")]:
        f.t(x, y, s, "end" if x < 100 else "start", bold=True)
    for (x1, x2, y), nm, ty in [((134, 202, 62), "1", 80), ((218, 286, 62), "2", 80), ((134, 202, 128), "3", 119), ((218, 286, 128), "4", 119)]:
        f.line(x1, y, x2, y, 2, True, GREY)
        f.t((x1 + x2) / 2, ty, nm, "middle", bold=True)
    f.line(210, 34, 210, 156, 0.9, True, GREY)
    f.t(210, 28, "Origin of replication", "middle", 12)
    f.arrow(112, 172, 62, 172)
    f.arrow(308, 172, 358, 172)
    f.t(118, 176, "fork moves", "start", 12)
    f.t(302, 176, "fork moves", "end", 12)
    return f


@fig("MBI-008")
def _():
    f = Fig(150, "A transcription unit", "Double stranded DNA with the terminator at the left, the structural gene in the middle and the promoter at the right. Strand 1 runs 5 prime to 3 prime from left to right; strand 2 runs 3 prime to 5 prime.")
    f.line(62, 52, 372, 52, 2.4)
    f.line(62, 92, 372, 92, 2.4)
    for a, b, s in [(64, 132, "Terminator"), (140, 288, "Structural gene"), (296, 368, "Promoter")]:
        f.rect(a, 58, b - a, 28, SHADE if s != "Structural gene" else WHITE, lw=1.1)
        f.t((a + b) / 2, 76.5, s, "middle", 11.5)
    for x, y, s, a in [(56, 56, "5′", "end"), (378, 56, "3′", "start"), (56, 97, "3′", "end"), (378, 97, "5′", "start")]:
        f.t(x, y, s, a, bold=True)
    f.t(217, 42, "Strand 1", "middle")
    f.t(217, 112, "Strand 2", "middle")
    return f


@fig("MBI-010")
def _():
    f = Fig(278, "Activity of three RNA polymerases", "Line graph of the activity of RNA polymerases I, II and III, as a percentage of normal, against the concentration of a toxin. At concentration X polymerase I is at 100, II at 0 and III at 50 per cent.")
    a = Axes(f, (0, 10), (0, 110), [], [0, 25, 50, 75, 100], "Concentration of the toxin", "Activity (% of normal)", y=26)
    a.line([(0, 100), (10, 100)])
    a.fn(lambda x: 100 / (1 + (x / 1.4) ** 5) if x < 4 else 0, 0, 4)
    a.line([(4, 0), (10, 0)])
    a.fn(lambda x: 100 / (1 + (x / 6) ** 7), 0, 10, dash=True)
    a.f.line(*a.p(6, 0), *a.p(6, 106), 1, True, GREY)
    px, py = a.p(6, 0)
    f.t(px, py + 17, "X", "middle", bold=True)
    a.at(8.2, 100, "Polymerase I", 0, 17, "middle")
    a.at(1.9, 50, "Polymerase II", 0, 0)
    a.at(7.0, 38, "Polymerase III", 0, 0)
    return f


@fig("MBI-011")
def _():
    f = Fig(180, "An mRNA paired with a DNA strand", "A template strand of DNA paired along its length with a mature mRNA. The DNA stands out in three unpaired loops, one large, one small and one medium.")
    y = 120
    segs = [(40, 96), (112, 200), (212, 280), (294, 372)]
    loops = [(104, 8, 64), (206, 6, 40), (287, 7, 54)]
    for a, b in segs:
        f.line(a, y, b, y, 2.6)
        f.line(a, y + 9, b, y + 9, 2.2, True, DARK)
        k = a + 6
        while k < b:
            f.line(k, y + 1, k, y + 8, 0.7, colour=GREY)
            k += 8
    for i, (x, g, h) in enumerate(loops):
        w = h * 0.52
        f.path(f"M {n(x - g)} {y} C {n(x - w)} {n(y - h * 0.5)} {n(x - w)} {n(y - h * 1.3)} {n(x)} {n(y - h * 1.3)} C {n(x + w)} {n(y - h * 1.3)} {n(x + w)} {n(y - h * 0.5)} {n(x + g)} {y}", w=2.6)
        f.line(x - g, y + 9, x + g, y + 9, 2.2, True, DARK)
    f.t(34, y + 2, "3′", "end")
    f.t(378, y + 2, "5′", "start")
    f.t(34, y + 17, "5′", "end")
    f.t(378, y + 17, "3′", "start")
    f.line(120, 160, 150, 160, 2.6)
    f.t(156, 164.5, "DNA", size=12)
    f.line(220, 160, 250, 160, 2.2, True, DARK)
    f.t(256, 164.5, "mature mRNA", size=12)
    return f


@fig("MBI-015")
def _():
    return bars("Enzyme in three strains of E. coli", "Grouped bar graph of the amount of beta-galactosidase in the wild type and strains P and Q, grown without lactose and with lactose.",
                ["Wild type", "Strain P", "Strain Q"], [[1, 96, 1], [100, 98, 1]], 120, [0, 40, 80, 120], "β-galactosidase (units per cell)", names=["Medium without lactose", "Medium with lactose"])


@fig("MBI-019")
def _():
    f = gel("DNA fingerprints in a case", "Five lanes: stain, victim and suspects 1 to 3, with bands at different sizes.",
            [("Mixed\nstain", [9, 7.5, 6, 4, 3, 1.5]), ("Victim", [9, 6, 3]), ("Suspect\n1", [7.5, 4, 2]), ("Suspect\n2", [7.5, 4, 1.5]), ("Suspect\n3", [5, 4, 1.5])], [1, 2, 4, 6, 9], "kb", 1, 11)
    return f


@fig("MBI-020")
def _():
    f = Fig(278, "DNA after density gradient centrifugation", "Graph of the amount of DNA against density. A large main peak has a small peak P at lower density and a small peak R at higher density.")
    a = Axes(f, (0, 10), (0, 10), [], [], "Density of DNA  (low → high)", "Amount of DNA", y=26, w=330)
    g = lambda m, s, h: (lambda x: h * math.exp(-((x - m) ** 2) / (2 * s * s)))
    p, q, r = g(2.3, 0.32, 2.2), g(5, 0.6, 9), g(7.9, 0.32, 2.6)
    a.fn(lambda x: 0.15 + p(x) + q(x) + r(x), 0, 9.7, 240)
    for x, y, s in [(2.3, 2.5, "P"), (5, 9.2, "Q"), (7.9, 2.9, "R")]:
        a.at(x, y, s, 0, -6, "middle", True)
    return f


@fig("MBI-025")
def _():
    f = Fig(278, "Two nucleic acids in mild alkali", "Line graph of the percentage of intact molecules against time. Curve P stays near 98 per cent for 60 minutes; curve Q falls from 100 to 5 per cent.")
    a = Axes(f, (0, 60), (0, 110), [0, 15, 30, 45, 60], [0, 25, 50, 75, 100], "Time in mild alkali (minutes)", "Intact molecules (%)", y=26, grid=True)
    a.line([(0, 100), (60, 98)])
    a.fn(spline([(0, 100), (15, 48), (30, 22), (45, 10), (60, 5)]), 0, 60)
    a.at(52, 98, "P", 0, 17, "middle", True)
    a.at(24, 30, "Q", 8, -4, "start", True)
    return f


@fig("MBI-026")
def _():
    f = Fig(150, "A primary transcript", "An hnRNA drawn as a bar: exon 1 of 200 nucleotides, intron 1 of 650, exon 2 of 130, intron 2 of 410, exon 3 of 270. The start codon is 50 nucleotides from the start of exon 1; the stop codon ends 170 nucleotides into exon 3.")
    parts = [("Exon 1", 200, 70), ("Intron 1", 650, 88), ("Exon 2", 130, 58), ("Intron 2", 410, 72), ("Exon 3", 270, 78)]
    x = 28
    f.t(22, 81, "5′", "end", bold=True)
    pos = {}
    for nm, L, w in parts:
        f.rect(x, 62, w, 28, MID if nm.startswith("E") else WHITE, lw=1.3)
        f.t(x + w / 2, 80.5, nm, "middle", 12)
        f.t(x + w / 2, 108, f"{L} nt", "middle", 12)
        pos[nm] = (x, w, L)
        x += w
    f.t(x + 6, 81, "3′", bold=True)
    x1, w1, L1 = pos["Exon 1"]
    x3, w3, L3 = pos["Exon 3"]
    s, e = x1 + w1 * 50 / L1, x3 + w3 * 170 / L3
    f.arrow(s, 40, s, 60)
    f.t(s - 14, 20, "start codon begins\nafter 50 nt", size=12)
    f.arrow(e, 40, e, 60)
    f.t(e + 32, 20, "stop codon ends\nafter 170 nt of exon 3", "end", 12)
    f.t(210, 136, "nt = nucleotides (not to scale)", "middle", 12)
    return f


@fig("MBI-029")
def _():
    f = Fig(214, "Nuclei of two cells", "Two nuclei with light and dark chromatin. In cell P gene G lies in a light region; in cell R the same gene lies in a dark region.")
    for cx, nm, dark, g in [(112, "Cell P", [(-34, -30, 24, 16), (34, 34, 22, 15), (-30, 38, 16, 12)], (18, -18)), (308, "Cell R", [(18, -20, 32, 22), (-36, 24, 20, 18), (26, 42, 20, 12)], (18, -18))]:
        cy = 100
        f.ell(cx, cy, 82, 76, LIGHT, 1.8)
        for dx, dy, rx, ry in dark:
            f.ell(cx + dx, cy + dy, rx, ry, DARK, 0.8)
        gx, gy = cx + g[0], cy + g[1]
        f.circle(gx, gy, 4.5, WHITE, 1.6)
        f.line(gx + 4, gy - 4, cx + 62, 18, 1, colour=GREY)
        f.t(cx + 64, 14, "Gene G", "middle", 12)
        f.t(cx, 200, nm, "middle", bold=True)
    return f


@fig("MBI-030")
def _():
    return bars("Polypeptide made by four kinds of mRNA", "Bar graph of the amount of polypeptide made by the complete mRNA, mRNA without its 5 prime UTR, without its 3 prime UTR and without AUG.",
                ["Complete\nmRNA", "Without\n5′ UTR", "Without\n3′ UTR", "AUG\nchanged"], [[100, 18, 35, 0]], 120, [0, 40, 80, 120], "Polypeptide made (%)", "mRNA supplied to the ribosomes")


@fig("MBI-033")
def _():
    f = Fig(196, "A VNTR locus on two homologous chromosomes", "Chromosome from the father: 100 base pairs, three repeats, 100 base pairs. Chromosome from the mother: 100 base pairs, seven repeats, 100 base pairs. Cutting sites at both ends.")
    for y, nm, k in [(54, "Chromosome from the father", 3), (132, "Chromosome from the mother", 7)]:
        x0, u, b = 40, 60, 26
        f.t(x0 + 22, y - 30, nm, size=12.5, bold=True)
        f.line(x0 - 16, y, x0 + 2 * u + k * b + 16, y, 2.2)
        for i in range(k):
            f.rect(x0 + u + i * b, y - 9, b, 18, MID, lw=1.1)
        for x in (x0, x0 + 2 * u + k * b):
            f.arrow(x, y - 24, x, y - 4, 1.2)
        f.t(x0 + u / 2, y + 17, "100 bp", "middle", 12)
        f.t(x0 + u * 1.5 + k * b, y + 17, "100 bp", "middle", 12)
    f.rect(40, 174, 22, 14, MID, lw=1.1)
    f.t(68, 185.5, "one repeat = 50 bp", size=12)
    f.arrow(236, 172, 236, 188, 1.2)
    f.t(244, 185.5, "cut by the enzyme", size=12)
    return f


@fig("MBI-036")
def _():
    f = Fig(278, "Hybrid DNA in each generation", "Graph of the percentage of hybrid DNA against generations in the light medium: 100 at generation 1, 50 at 2, 25 at 3 and 12.5 at 4.")
    a = Axes(f, (0, 5), (0, 110), [0, 1, 2, 3, 4, 5], [0, 25, 50, 75, 100], "Generations after transfer to ¹⁴NH₄Cl", "Hybrid DNA (% of all DNA)", y=26, grid=True)
    d = [(1, 100), (2, 50), (3, 25), (4, 12.5)]
    a.fn(spline(d), 1, 4)
    for x, y in d:
        f.circle(*a.p(x, y), 3.2, BLACK)
        a.at(x, y, n(y), 8, -5, size=12)
    return f


@fig("MBI-037")
def _():
    f = Fig(236, "A stretch of E. coli DNA at work", "A DNA line marked X at the left and Y at the right. Five RNA strands hang from it, each longer than the one to its left, and each RNA carries ribosomes.")
    f.line(30, 60, 392, 60, 3)
    f.t(24, 64, "X", "end", bold=True)
    f.t(398, 64, "Y", bold=True)
    for i, x in enumerate([78, 142, 206, 270, 334]):
        L = 28 + i * 28
        f.circle(x, 60, 8, SHADE, 1.3)
        f.line(x, 68, x, 68 + L, 1.8)
        k = i + 1 if i < 4 else 5
        for j in range(k if i else 0):
            y = 68 + L - 10 - j * 24
            f.ell(x - 1, y, 8.5, 5.5, MID, 1.1)
            f.ell(x + 7, y, 6, 4.2, MID, 1.1)
    f.line(142, 52, 168, 32, 1, colour=GREY)
    f.t(172, 32, "RNA polymerase", size=12)
    f.line(281, 142, 296, 206, 1, colour=GREY)
    f.t(300, 214, "ribosome", "middle", 12)
    f.line(206, 128, 176, 176, 1, colour=GREY)
    f.t(172, 188, "RNA", "middle", 12)
    f.line(48, 60, 48, 36, 1, colour=GREY)
    f.t(48, 30, "DNA", "middle", 12)
    return f


@fig("MBI-041")
def _():
    f = Fig(282, "Enzyme in a culture of E. coli", "Line graph of beta-galactosidase per cell against time. It is just above zero until 10 minutes, rises to 80 units at 40 minutes, then falls slowly to 40 at 70 minutes. Lactose is added at 10 minutes and removed at 40.")
    a = Axes(f, (0, 70), (0, 100), [0, 10, 20, 30, 40, 50, 60, 70], [0, 20, 40, 60, 80, 100], "Time (minutes)", "β-galactosidase (units per cell)", y=30, grid=True)
    a.fn(spline([(0, 1.5), (10, 1.5), (15, 9), (25, 45), (33, 68), (40, 80), (50, 67), (60, 53), (70, 40)]), 0, 70)
    for x, s in [(10, "lactose\nadded"), (40, "lactose\nremoved")]:
        px, py = a.p(x, 100)
        f.line(px, py, px, a.p(x, 0)[1], 1, True, GREY)
        f.t(px + 4, py + 6, s, size=12)
    return f


@fig("MBI-042")
def _():
    return bars("Expression of gene H in four tissues", "Grouped bar graph of hnRNA in the nucleus, mRNA in the cytoplasm and polypeptide of gene H in tissues K, L, M and N.",
                ["Tissue K", "Tissue L", "Tissue M", "Tissue N"], [[90, 0, 88, 92], [85, 0, 0, 86], [80, 0, 0, 0]], 100, [0, 25, 50, 75, 100], "Amount (arbitrary units)",
                names=["hnRNA in nucleus", "mRNA in cytoplasm", "Polypeptide"])


@fig("MBI-043")
def _():
    return gel("VNTR bands of ten animals", "Ten lanes. Animals 1 to 5 of population X have the same two bands except one animal with one different band; animals 6 to 10 of population Y have many different bands.",
               [("X1", [8, 3]), ("X2", [8, 3]), ("X3", [8, 3]), ("X4", [8, 2.4]), ("X5", [8, 3]), ("Y1", [9, 4]), ("Y2", [6.5, 2]), ("Y3", [7.3, 5]), ("Y4", [4, 1.5]), ("Y5", [9, 2.7])], [1, 2, 4, 6, 9], "kb", 1, 11, w=310)


@fig("MBI-044")
def _():
    f = Fig(278, "Base changes in two viruses", "Line graph of the number of base changes per genome against months. Virus V1 reaches 3 changes and virus V2 reaches 48 changes in 12 months.")
    a = Axes(f, (0, 12), (0, 60), [0, 3, 6, 9, 12], [0, 15, 30, 45, 60], "Months of spread in the host population", "Base changes per genome", y=26, grid=True)
    a.line([(0, 0), (3, 1), (6, 1), (9, 2), (12, 3)], dots=True)
    a.line([(0, 0), (3, 12), (6, 24), (9, 35), (12, 48)], dots=True)
    a.at(9.2, 5, "Virus V1", 0, 0, "middle")
    a.at(7.6, 36, "Virus V2", 0, 0, "end")
    return f


def chromosome(f, x, y, left, right, h=84):
    """Two chromatids joined at the centromere; dark = labelled."""
    for s, fill in ((-1, left), (1, right)):
        for y0 in (y, y + h / 2 + 2):
            f.path(f"M {n(x + s * 2)} {n(y0 + 7)} A 7 7 0 0 1 {n(x + s * 16)} {n(y0 + 7)} V {n(y0 + h / 2 - 9)} A 7 7 0 0 1 {n(x + s * 2)} {n(y0 + h / 2 - 9)} Z" if s > 0 else
                   f"M {n(x - 16)} {n(y0 + 7)} A 7 7 0 0 1 {n(x - 2)} {n(y0 + 7)} V {n(y0 + h / 2 - 9)} A 7 7 0 0 1 {n(x - 16)} {n(y0 + h / 2 - 9)} Z", fill=fill, w=1.3)
    f.circle(x, y + h / 2 + 1, 4.5, WHITE, 1.3)


@fig("MBI-046")
def _():
    f = Fig(196, "Chromosomes at metaphase", "Stage 1: two chromosomes, both chromatids of each dark. Stage 2: two chromosomes, in each one chromatid dark and the other white.")
    for x0, nm, l, r in [(60, "Metaphase after one\nreplication (labelled)", DARK, DARK), (260, "Next metaphase, after one\nreplication (unlabelled)", DARK, WHITE)]:
        for i in range(2):
            chromosome(f, x0 + i * 62, 22, l if i == 0 else r, r if i == 0 else l)
        f.t(x0 + 31, 134, nm, "middle", 12)
    f.arrow(168, 64, 208, 64)
    f.rect(100, 170, 14, 14, DARK)
    f.t(120, 181.5, "radioactive", size=12)
    f.rect(230, 170, 14, 14, WHITE)
    f.t(250, 181.5, "not radioactive", size=12)
    return f


@fig("MBI-048")
def _():
    f = Fig(140, "A map of the lac operon with four mutations", "Regions of the lac operon from left to right: i, p, o, z, y, a. Arrow 1 points to i, arrow 2 to o, arrow 3 to z and arrow 4 to y.")
    x = 24
    for nm, w, k in [("i", 62, 1), ("p", 38, None), ("o", 38, 2), ("z", 104, 3), ("y", 72, 4), ("a", 56, None)]:
        f.rect(x, 62, w, 30, {"i": SHADE, "p": WHITE, "o": WHITE}.get(nm, MID))
        f.t(x + w / 2, 82, nm, "middle", 14, True)
        if k:
            f.arrow(x + w / 2, 36, x + w / 2, 59)
            f.t(x + w / 2, 29, f"mutation {k}" if k == 1 else str(k), "middle", 12)
        x += w
    f.t(24, 114, "Each number marks the region changed in one mutant strain.", size=12)
    return f


@fig("MBI-051")
def _():
    return gel("DNA fingerprints of a skin and four tigers", "Five lanes: seized skin and tigers T1 to T4 with their VNTR bands.",
               [("Seized\nskin", [8.5, 5.5, 3.2, 1.8]), ("T1", [8.5, 6.5, 3.2, 1.4]), ("T2", [7.4, 5.5, 2.6, 1.8]), ("T3", [8.5, 5.5, 3.2, 1.8]), ("T4", [9.4, 5.5, 3.2, 2.2])], [1, 2, 4, 6, 9], "kb", 1, 11)


@fig("MBI-052")
def _():
    f = gel("RNA of gene B in three cell samples", "Three lanes: hnRNA of a healthy person at 990 nucleotides, mRNA of the healthy person at 600 and mRNA of the patient at 730.",
            [("Healthy:\nhnRNA", [990]), ("Healthy:\nmRNA", [600]), ("Patient:\nmRNA", [730])], [500, 600, 730, 990], "nt", 420, 1150, w=270)
    f.top = [t.replace("DNA moves", "RNA moves") for t in f.top]
    return f


@fig("MBI-053")
def _():
    f = Fig(150, "Part of a chromosome during S phase", "A long double stranded DNA with four replication bubbles of different sizes.")
    y, x = 70, 24
    pts_u, pts_l = [], []
    for c, w, h in [(82, 34, 14), (176, 62, 24), (278, 24, 10), (350, 46, 19)]:
        k = 24
        pts_u += [(x, y - 3)] + [(c - w / 2 + w * i / k, y - 3 - h * math.sin(math.pi * i / k)) for i in range(k + 1)]
        pts_l += [(x, y + 3)] + [(c - w / 2 + w * i / k, y + 3 + h * math.sin(math.pi * i / k)) for i in range(k + 1)]
        x = c + w / 2
    f.curve(pts_u + [(400, y - 3)], 2)
    f.curve(pts_l + [(400, y + 3)], 2)
    for c, nm in [(82, "1"), (176, "2"), (278, "3"), (350, "4")]:
        f.t(c, 122, nm, "middle", bold=True)
    f.t(24, 142, "1 to 4: replication bubbles", size=12)
    return f


@fig("MBI-054")
def _():
    aa = ["Ala", "Gly", "Leu", "Lys", "Phe", "Pro", "Ser", "Val"]
    return bars("Radioactivity in the polypeptide of each tube", "Bar graph for eight tubes, each with one radioactive amino acid. Only the tube with labelled phenylalanine has a high value of 960; the others are 6 to 9.",
                aa, [[8, 7, 9, 6, 960, 8, 9, 7]], 1100, [0, 250, 500, 750, 1000], "Radioactivity in polypeptide", "The one radioactive amino acid in the tube", w=338)


@fig("MBI-055")
def _():
    f = Fig(150, "A short transcription unit", "Double stranded DNA: strand I reads 5 prime CTATTTGCACCACTTCAT 3 prime; strand II reads 3 prime GATAAACGTGGTGAAGTA 5 prime. The terminator is at the left and the promoter at the right.")
    s1 = "CTATTTGCACCACTTCAT"
    s2 = "".join({"A": "T", "T": "A", "G": "C", "C": "G"}[c] for c in s1)
    f.rect(12, 46, 58, 50, SHADE)
    f.t(41, 75.5, "Terminator", "middle", 10)
    f.rect(350, 46, 58, 50, SHADE)
    f.t(379, 75.5, "Promoter", "middle", 11)
    for i, (a, b) in enumerate(zip(s1, s2)):
        x = 96 + i * 13.5
        f.t(x, 62, a, "middle", 13)
        f.t(x, 92, b, "middle", 13)
        f.line(x, 67, x, 79, 0.9, colour=GREY)
    for x, y, s in [(80, 62, "5′"), (341, 62, "3′"), (80, 92, "3′"), (341, 92, "5′")]:
        f.t(x, y, s, "middle", 12, True)
    f.t(210, 32, "Strand I", "middle", 12)
    f.t(210, 118, "Strand II", "middle", 12)
    return f


@fig("MBI-057")
def _():
    f = Fig(290, "Glow of three cultures", "Line graph of the green glow per cell against time for flasks 1, 2 and 3. Lactose is added at 20 minutes to flasks 1 and 3. Flask 1 rises after 20 minutes, flask 2 stays near zero, flask 3 is high from the start.")
    a = Axes(f, (0, 80), (0, 110), [0, 20, 40, 60, 80], [0, 25, 50, 75, 100], "Time (minutes)", "Green glow (units per cell)", y=30, grid=True)
    a.fn(spline([(0, 2), (20, 2), (30, 18), (45, 62), (60, 86), (80, 94)]), 0, 80)
    a.line([(0, 2), (80, 2)], dash=True)
    a.line([(0, 100), (80, 100)])
    px, py = a.p(20, 88)
    f.arrow(px, py + 60, px, a.p(0, 6)[1])
    f.t(px - 2, py + 30, "lactose added to\nflasks 1 and 3", "middle", 12)
    a.at(58, 72, "Flask 1", 6, 6)
    a.at(66, 2, "Flask 2", 0, -7)
    a.at(66, 100, "Flask 3", 0, -7)
    return f


@fig("MBI-058")
def _():
    return bars("Radioactivity after centrifugation", "Grouped bar graph for tubes 1 to 4: supernatant 85, 12, 10, 8 and pellet 15, 88, 90, 92 per cent.",
                ["Tube 1", "Tube 2", "Tube 3", "Tube 4"], [[85, 12, 10, 8], [15, 88, 90, 92]], 110, [0, 25, 50, 75, 100], "Radioactivity (% of total)", names=["Supernatant", "Pellet (bacteria)"])


@fig("MBI-059")
def _():
    f = Fig(196, "One gene, two mRNAs", "The primary transcript has exons 1 to 5 with introns between them. The mRNA of tissue P has exons 1, 2, 3 and 4; the mRNA of tissue Q has exons 1, 2, 3 and 5.")
    L = {1: 180, 2: 120, 3: 150, 4: 90, 5: 240}
    x = 26
    f.t(26, 22, "hnRNA (the same in both tissues)", size=12.5, bold=True)
    for k in range(1, 6):
        w = 26 + L[k] * 0.12
        f.rect(x, 32, w, 26, MID)
        f.t(x + w / 2, 49.5, str(k), "middle", 13, True)
        f.t(x + w / 2, 74, str(L[k]), "middle", 12)
        x += w
        if k < 5:
            f.line(x, 45, x + 40, 45, 2)
            x += 40
    for y, nm, ks in [(112, "mRNA in tissue P", (1, 2, 3, 4)), (160, "mRNA in tissue Q", (1, 2, 3, 5))]:
        f.t(26, y + 17, nm, size=12.5, bold=True)
        x = 150
        for k in ks:
            w = 26 + L[k] * 0.12
            f.rect(x, y, w, 26, MID)
            f.t(x + w / 2, y + 17.5, str(k), "middle", 13, True)
            x += w
    f.t(394, 92, "numbers below: length in nucleotides", "end", 12)
    return f


@fig("MBI-060")
def _():
    return gel("DNA fingerprints of rice plants", "Four lanes: registered variety R, seed lot S1, seed lot S2 and seed lot S3.",
               [("Variety\nR", [8, 5, 2.5]), ("Lot\nS1", [8, 5, 2.5]), ("Lot\nS2", [8, 6.5, 5, 3.4, 2.5, 1.7]), ("Lot\nS3", [6.5, 3.4, 1.7])], [1, 2, 4, 6, 9], "kb", 1, 11, w=280)


if __name__ == "__main__":
    import authoredFiguresHealth  # noqa: F401  (each adds its drawings to FIGS)
    import authoredFiguresBiotechApplications  # noqa: F401
    import authoredFiguresBiotechPrinciples  # noqa: F401
    out, only = sys.argv[1], set(sys.argv[2:])
    os.makedirs(out, exist_ok=True)
    for k, fn in sorted(FIGS.items()):
        if not only or k in only:
            with open(os.path.join(out, k + ".svg"), "w", encoding="utf-8") as fh:
                fh.write(fn().svg())
    print(len(FIGS), "drawings")
