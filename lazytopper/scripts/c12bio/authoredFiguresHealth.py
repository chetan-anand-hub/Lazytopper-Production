"""BIO-AUTHOR-1: the Human Health and Diseases drawings (see authoredFigures.py, which imports this file and writes the .svg files)."""
import math
import sys

from authoredFigureKit import BLACK, DARK, GREY, LIGHT, MID, SHADE, WHITE, Axes, Fig, bars, n, spline

fig = sys.modules["__main__"].fig if hasattr(sys.modules["__main__"], "FIGS") else __import__("authoredFigures").fig


@fig("HHD-001")
def _():
    f = Fig(286, "Body temperature of three patients", "Line graph of evening body temperature on days 1 to 10. Patient P has sharp peaks near 40.5 degrees on days 2, 5 and 8 and is near normal between them. Patient Q rises to 39.5 and stays between 39 and 40. Patient R is at 37.8 for three days and then normal.")
    a = Axes(f, (1, 10), (36, 41.5), list(range(1, 11)), [36, 37, 38, 39, 40, 41], "Day of illness", "Body temperature (°C)", y=34, grid=True)
    P = [(1, 37), (2, 40.5), (3, 37.1), (4, 37), (5, 40.6), (6, 37.1), (7, 37), (8, 40.4), (9, 37.1), (10, 37)]
    Q = [(1, 38), (2, 38.8), (3, 39.3), (4, 39.6), (5, 39.5), (6, 39.8), (7, 39.6), (8, 39.5), (9, 39.7), (10, 39.6)]
    R = [(1, 37.8), (2, 37.8), (3, 37.6), (4, 37.2), (5, 36.8), (6, 36.7), (7, 36.8), (8, 36.7), (9, 36.8), (10, 36.7)]
    a.line(P, w=1.7, dash=True, colour=DARK)
    a.line(Q, w=2.4)
    a.line(R, w=1.4, dots=True)
    for i, (nm, o) in enumerate([("Patient P", dict(dash=True, colour=DARK, w=1.7)), ("Patient Q", dict(w=2.4)), ("Patient R", dict(w=1.4))]):
        x = 84 + i * 112
        f.line(x, 10, x + 26, 10, **o)
        if i == 2:
            f.circle(x + 13, 10, 3, BLACK)
        f.t(x + 32, 14.5, nm, size=12)
    return f


@fig("HHD-002")
def _():
    return bars("Cases before and after a village programme", "Grouped bar graph of cases in the year before and the year after a programme: typhoid 48 and 12, amoebiasis 60 and 15, ascariasis 75 and 20, malaria 40 and 41.",
                ["Typhoid", "Amoebiasis", "Ascariasis", "Malaria"], [[48, 60, 75, 40], [12, 15, 20, 41]], 90, [0, 30, 60, 90], "Number of cases in a year", names=["Year before the programme", "Year after"])


@fig("HHD-006")
def _():
    return bars("Cells alive after adding a virus", "Bar graph of the percentage of cells alive two days after a virus was added: dish 1, fresh fluid, 12; dish 2, fluid from uninfected cells, 14; dish 3, fluid from infected cells with the viruses removed, 78.",
                ["Dish 1:\nfresh fluid", "Dish 2: fluid\nfrom healthy cells", "Dish 3: fluid from\ninfected cells,\nvirus removed"], [[12, 14, 78]], 100, [0, 25, 50, 75, 100], "Cells alive after 2 days (%)", size=11.5)


@fig("HHD-007")
def _():
    f = Fig(262, "An antibody and two places where it can be cut", "A Y-shaped molecule of two long and two short chains joined by S–S bonds. Dashed line X crosses both arms above the joint; dashed line Y crosses the stem below the joint.")
    cx = 210
    def chain(pts, w):
        f.curve(pts, w + 2.6)
        f.curve(pts, w, colour=MID)
    for s in (-1, 1):
        chain([(cx + s * 9, 232), (cx + s * 9, 132), (cx + s * 78, 44)], 9)
        chain([(cx + s * 53, 107), (cx + s * 98, 50)], 8)
        f.line(cx + s * 57, 73, cx + s * 70, 84, 2)
    for y in (142, 158):
        f.line(cx - 5, y, cx + 5, y, 2)
    f.line(76, 116, 344, 116, 1.6, True, GREY)
    f.t(70, 120.5, "X", "end", bold=True)
    f.line(140, 176, 280, 176, 1.6, True, GREY)
    f.t(134, 180.5, "Y", "end", bold=True)
    f.t(cx, 254, "X and Y: two enzymes cut along these lines", "middle", 12)
    return f


@fig("HHD-008")
def _():
    f = Fig(282, "Antibodies in the blood of a rabbit", "Line graph of antibody level against days. Curve P rises to 10 after day 0 and falls, then rises steeply to 90 after day 40. Curve Q is zero up to day 40 and then rises to 11.")
    a = Axes(f, (0, 70), (0, 100), [0, 10, 20, 30, 40, 50, 60, 70], [0, 25, 50, 75, 100], "Time (days)", "Antibody level (units)", y=30, grid=True)
    a.fn(spline([(0, 0), (5, 0.5), (14, 10), (25, 6), (40, 3), (43, 12), (50, 90), (57, 82), (70, 66)]), 0, 70, w=2.2)
    a.line([(0, 0), (45, 0)], w=1.8, dash=True)
    a.fn(spline([(45, 0), (54, 11), (62, 8), (70, 5)]), 45, 70, w=1.8, dash=True)
    a.at(60, 82, "P", 0, -8, "middle", True)
    a.at(60, 11, "Q", 0, -6, "middle", True)
    for x, s in [(0, "injection 1"), (40, "injection 2")]:
        px, py = a.p(x, 58)
        f.t(px + 4, py - 4, s, size=12)
        f.arrow(px + 3 if x == 0 else px, py + 2, px + 3 if x == 0 else px, a.p(0, 14 if x else 8)[1])
    return f


@fig("HHD-010")
def _():
    return bars("Skin test for allergy", "Bar graph of the width of the swelling in millimetres at six spots: salt water 0, histamine 7, house dust mite 8, grass pollen 0, cat dander 1, cockroach 0.",
                ["Salt\nwater", "Hista-\nmine", "Dust\nmite", "Grass\npollen", "Cat\ndander", "Cock-\nroach"], [[0, 7, 8, 0, 1, 0]], 10, [0, 2, 4, 6, 8, 10], "Width of swelling (mm)", "Substance put into the skin")


@fig("HHD-012")
def _():
    f = Fig(268, "Steps in the infection of a cell by HIV", "Flow of numbered steps: 1 virus attaches and its RNA enters the cell, 2 viral RNA to viral DNA, 3 viral DNA joins the DNA of the host cell, 4 new viral RNA and proteins are made, 5 new viruses leave the cell.")
    f.path("M 96 14 H 396 V 224 H 96 Z", fill=LIGHT, w=2)
    f.t(384, 32, "host cell", "end", 12)
    f.circle(46, 60, 19, WHITE, 1.6)
    f.curve([(36, 62), (41, 55), (46, 64), (51, 55), (56, 62)], 1.8)
    f.t(46, 96, "HIV", "middle", 12)
    bx = [("viral RNA", 118, 46, 82), ("viral DNA", 280, 46, 82), ("DNA of host cell with viral DNA", 170, 112, 200), ("new viral RNA and proteins", 180, 178, 180)]
    for s, x, y, w in bx:
        f.rect(x, y, w, 28, WHITE)
        f.t(x + w / 2, y + 18.5, s, "middle", 12)
    for (x1, y1, x2, y2), k, tx, ty in [((67, 60, 116, 60), "1", 88, 52), ((202, 60, 278, 60), "2", 240, 52), ((321, 76, 300, 110), "3", 322, 98), ((270, 142, 270, 176), "4", 282, 164), ((180, 196, 66, 196), "5", 124, 188)]:
        f.arrow(x1, y1, x2, y2)
        f.t(tx, ty, k, "middle", bold=True)
    for x, y in [(44, 190), (60, 216), (28, 220)]:
        f.circle(x, y, 11, WHITE, 1.4)
        f.curve([(x - 5, y + 1), (x - 2, y - 3), (x + 2, y + 3), (x + 5, y - 1)], 1.3)
    f.t(44, 250, "new viruses", "middle", 12)
    return f


@fig("HHD-013")
def _():
    f = Fig(282, "Growth of two kinds of cells in dishes", "Line graph of the number of cells against days. Culture P rises and becomes level at 10 units on day 6, when a dashed line marks the dish as covered by one layer. Culture Q goes on rising to 38 units on day 12.")
    a = Axes(f, (0, 12), (0, 40), [0, 2, 4, 6, 8, 10, 12], [0, 10, 20, 30, 40], "Days in culture", "Number of cells (× 10⁵)", y=30, grid=True)
    a.fn(spline([(0, 0.5), (2, 2), (4, 6.2), (6, 9.7), (7, 10), (12, 10)]), 0, 12)
    a.fn(spline([(0, 0.5), (2, 2.2), (4, 7), (6, 13), (8, 21), (10, 30), (12, 38)]), 0, 12, w=2.2)
    a.f.line(*a.p(0, 10), *a.p(12, 10), 1, True, GREY)
    a.at(11, 10, "P", 0, 17, "middle", True)
    a.at(9.4, 28, "Q", -4, -6, "end", True)
    a.at(0.3, 10, "one layer covers the dish", 0, -7, size=12)
    return f


@fig("HHD-016")
def _():
    f = Fig(278, "Dose of a drug needed for the same effect", "Line graph of the dose that gives the same feeling against weeks of daily use: 10 at week 0, 14 at 2, 21 at 4, 32 at 6 and 45 at 8.")
    a = Axes(f, (0, 8), (0, 50), [0, 2, 4, 6, 8], [0, 10, 20, 30, 40, 50], "Weeks of daily use", "Dose for the same feeling (mg)", y=26, grid=True)
    d = [(0, 10), (2, 14), (4, 21), (6, 32), (8, 45)]
    a.fn(spline(d), 0, 8)
    for x, y in d:
        f.circle(*a.p(x, y), 3, BLACK)
    return f


@fig("HHD-026")
def _():
    return bars("Swelling of the lower limbs by age", "Bar graph of the percentage of people with a long-lasting swelling of the legs in five age groups: 0, 1, 6, 13 and 21.",
                ["1–10", "11–20", "21–35", "36–50", "above 50"], [[0, 1, 6, 13, 21]], 25, [0, 5, 10, 15, 20, 25], "People with swollen legs (%)", "Age group (years)")


@fig("HHD-028")
def _():
    f = Fig(286, "Antibody level after three doses of a vaccine", "Line graph of antibody level against months. Doses are given at 0, 1 and 6 months. After dose 1 the level reaches 8, after dose 2 it reaches 38 and falls to 17, after dose 3 it reaches 92. A dashed line at 20 marks the protective level.")
    a = Axes(f, (0, 9), (0, 100), list(range(10)), [0, 20, 40, 60, 80, 100], "Time (months)", "Antibody level (units)", y=34, grid=True)
    a.fn(spline([(0, 0), (0.25, 0.5), (0.7, 8), (1, 6.5), (1.7, 38), (3, 28), (4.5, 21), (6, 17), (6.7, 92), (7.6, 86), (9, 79)]), 0, 9)
    a.f.line(*a.p(0, 20), *a.p(9, 20), 1.4, True)
    a.at(9, 20, "protective level", -2, -6, "end", size=12)
    for x, s in [(0, "dose 1"), (1, "dose 2"), (6, "dose 3")]:
        px, py = a.p(x, 62)
        f.arrow(px + (3 if x == 0 else 0), py, px + (3 if x == 0 else 0), a.p(0, {0: 6, 1: 14, 6: 26}[x])[1])
        f.t(px + (5 if x == 0 else 0), py - (6 if x else 22), s, "middle" if x else "start", 12)
    return f


@fig("HHD-035")
def _():
    f = Fig(306, "Parasites and temperature after a mosquito bite", "Two-part graph over 18 days. Upper part: parasites in the liver rise from day 1 to a peak at day 8 and fall to zero by day 10; parasites in the red blood cells appear at day 10 and rise in steps. Lower part: temperature is normal up to day 11 and then has peaks on days 12, 15 and 18.")
    f.t(66, 14, "Parasites in liver cells", size=12)
    f.line(204, 10, 230, 10, 2)
    f.t(236, 14, "in red blood cells", size=12)
    f.line(346, 10, 372, 10, 2, True)
    a = Axes(f, (0, 18.5), (0, 10), [], [], "", "Parasites", y=36, h=88)
    a.fn(spline([(0, 0), (1, 0.4), (4, 3), (8, 8.6), (9.4, 3), (10, 0)]), 0, 10)
    a.fn(spline([(9.6, 0), (12, 2), (13, 2.2), (15, 5), (16, 5.3), (18, 9.2), (18.5, 9.4)]), 9.6, 18.5, dash=True)
    b = Axes(f, (0, 18.5), (36, 41), [0, 3, 6, 9, 12, 15, 18], [37, 39, 41], "Days after the mosquito bite", "Temp. (°C)", y=166, h=88)
    b.line([(0, 37), (11.4, 37), (12, 40.4), (12.7, 37), (14.4, 37), (15, 40.6), (15.7, 37), (17.4, 37), (18, 40.5), (18.5, 38)])
    return f


@fig("HHD-036")
def _():
    f = Fig(300, "Rainfall and dengue cases in a town", "Bars show dengue cases by month from June to December: 6, 14, 42, 88, 64, 22, 5. A line shows rainfall in centimetres: 12, 28, 30, 18, 6, 1, 0.")
    M = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    a = Axes(f, (0, 7), (0, 100), [], [0, 25, 50, 75, 100], "Month", "Dengue cases", x=58, y=46, w=300, grid=True)
    cases, rain = [6, 14, 42, 88, 64, 22, 5], [12, 28, 30, 18, 6, 1, 0]
    for i, c in enumerate(cases):
        x, y = a.p(i + 0.22, c)
        x2, y0 = a.p(i + 0.78, 0)
        f.rect(x, y, x2 - x, y0 - y, MID)
        f.t((x + x2) / 2, y0 + 17, M[i], "middle", 12)
    pts = [a.p(i + 0.5, r * 2.5) for i, r in enumerate(rain)]
    f.curve(pts, 2, True)
    for x, y in pts:
        f.circle(x, y, 3, BLACK)
    x0 = 58 + 300
    f.line(x0, 46, x0, 242, 1.2)
    for r in (10, 20, 30, 40):
        y = a.p(0, r * 2.5)[1]
        f.line(x0, y, x0 + 4, y, 1.1)
        f.t(x0 + 7, y + 4.5, str(r), size=12)
    f.vt(400, 144, "Rainfall (cm)")
    f.rect(64, 8, 14, 12, MID)
    f.t(84, 18.5, "dengue cases", size=12)
    f.line(204, 14, 232, 14, 2, True)
    f.circle(218, 14, 3, BLACK)
    f.t(238, 18.5, "rainfall", size=12)
    return f


@fig("HHD-039")
def _():
    f = Fig(282, "Vaccination and cases of a disease in a district", "Two lines against years 1 to 10. Children vaccinated rise from 10 to 92 per cent. Cases per lakh of people fall from 80 to 2.")
    a = Axes(f, (1, 10), (0, 100), list(range(1, 11)), [0, 20, 40, 60, 80, 100], "Year of the programme", "Value (see key)", y=42, h=184, grid=True)
    a.line([(1, 10), (2, 22), (3, 38), (4, 52), (5, 64), (6, 74), (7, 82), (8, 88), (9, 91), (10, 92)], w=1.8, dash=True)
    a.line([(1, 80), (2, 74), (3, 60), (4, 44), (5, 30), (6, 18), (7, 10), (8, 5), (9, 3), (10, 2)], w=2.2)
    f.line(64, 12, 92, 12, 1.8, True)
    f.t(98, 16.5, "children vaccinated (%)", size=12)
    f.line(238, 12, 266, 12, 2.2)
    f.t(272, 16.5, "cases per lakh of people", size=12)
    return f


@fig("HHD-040")
def _():
    f = Fig(282, "Smoking and deaths from lung cancer", "Line graph of deaths from lung cancer per lakh against cigarettes smoked per day. Current smokers: 10 at 0, 60 at 10, 130 at 20, 210 at 30. People who gave up smoking ten years ago: 10, 32, 62 and 98.")
    a = Axes(f, (0, 30), (0, 250), [0, 10, 20, 30], [0, 50, 100, 150, 200, 250], "Cigarettes smoked per day", "Deaths from lung cancer per lakh", y=30, grid=True)
    a.line([(0, 10), (10, 60), (20, 130), (30, 210)], dots=True)
    a.line([(0, 10), (10, 32), (20, 62), (30, 98)], dash=True, dots=True)
    a.at(20, 150, "present smokers", -8, 0, "end", size=12)
    a.at(29.4, 48, "gave up smoking\n10 years ago", 0, 0, "end", size=12)
    return f


@fig("HHD-043")
def _():
    f = Fig(282, "Discomfort after stopping a drug", "Line graph of a discomfort score against hours after the last dose. Person P, dashed, rises to 8 at 48 hours, then takes the drug and falls to 1 within 6 hours. Person Q, under medical care, rises to 8 at 48 hours and then slowly falls to 1 at 168 hours.")
    a = Axes(f, (0, 168), (0, 10), [0, 24, 48, 72, 96, 120, 144, 168], [0, 2, 4, 6, 8, 10], "Hours after the last dose", "Score of discomfort (0 to 10)", y=30, grid=True)
    a.fn(spline([(0, 0.5), (12, 2), (24, 5), (48, 8), (72, 7), (96, 4.8), (120, 3), (144, 1.7), (168, 1)]), 0, 168)
    a.line([(48, 8), (51, 5.5), (54, 1.2), (60, 1), (72, 2.4), (84, 5.2), (96, 7.4)], dash=True, w=1.8)
    a.at(80, 4, "P", 12, 10, "middle", True)
    a.at(120, 3, "Q", 6, -6, "start", True)
    px, py = a.p(48, 8)
    f.t(px + 2, py - 14, "P takes the drug again", "start", 12)
    f.arrow(px, py - 24, px, py - 4, 1.2)
    return f


@fig("HHD-046")
def _():
    return bars("Illness among people who ate or did not eat each item", "Grouped bar graph of the percentage of people who fell ill among those who took and those who did not take each item: raw salad 62 and 6, fried snack 30 and 28, boiled tea 29 and 31, packed water 27 and 30.",
                ["Raw\nsalad", "Hot fried\nsnack", "Tea", "Sealed\nwater"], [[62, 30, 29, 27], [6, 28, 31, 30]], 80, [0, 20, 40, 60, 80], "People who fell ill (%)", names=["took the item", "did not take it"])


@fig("HHD-047")
def _():
    f = Fig(236, "Skin grafts on mice", "Horizontal bars for the time each graft survived: graft 1 from the same strain, more than 100 days; graft 2, first graft from strain B, 11 days; graft 3, second graft from strain B, 5 days; graft 4, first graft from strain C on the same mouse, 11 days.")
    rows = [("1", "from strain A", 100, "more than 100 days"), ("2", "first, from strain B", 11, "11 days"), ("3", "second, from strain B", 5, "5 days"), ("4", "first, from strain C", 11, "11 days")]
    f.t(12, 20, "Graft on a mouse of strain A", bold=True, size=12.5)
    f.t(196, 20, "Survival of the graft", bold=True, size=12.5)
    x0, k = 196, 3.6
    for i, (no, s, d, lab) in enumerate(rows):
        y = 40 + i * 42
        f.t(12, y + 15, f"{no}: {s}", size=12.5)
        if d == 100:
            f.path(f"M {x0} {y} H {x0 + 84} L {x0 + 78} {y + 11} L {x0 + 84} {y + 22} H {x0} Z", fill=MID, w=1.3)
            f.path(f"M {x0 + 92} {y} H {x0 + 100} V {y + 22} H {x0 + 92} L {x0 + 86} {y + 11} Z", fill=MID, w=1.3)
            f.t(x0 + 106, y + 15.5, lab, size=12)
        else:
            f.rect(x0, y, d * k, 22, MID)
            f.t(x0 + d * k + 7, y + 15.5, lab, size=12)
    f.line(x0, 32, x0, 200, 1.4)
    f.t(12, 224, "Grafts 2, 3 and 4 were made one after another on the same mouse.", size=12)
    return f


@fig("HHD-050")
def _():
    f = Fig(286, "Helper T-lymphocytes in two persons with HIV", "Line graph of helper T-lymphocytes per cubic millimetre against years after infection. Person P falls from 1000 to 60 in 9 years. Person Q falls to 380 by year 4, starts drugs, and then rises to 620 by year 9. A dashed line at 200.")
    a = Axes(f, (0, 9), (0, 1100), list(range(10)), [0, 200, 400, 600, 800, 1000], "Years after infection with HIV", "Helper T-lymphocytes per mm³", y=30, x=68, w=324, grid=True)
    a.fn(spline([(0, 1000), (1, 760), (2, 620), (4, 400), (6, 230), (7, 160), (9, 60)]), 0, 9, dash=True)
    a.fn(spline([(0, 1000), (1, 740), (2, 600), (4, 380), (5, 460), (6, 530), (7.5, 590), (9, 620)]), 0, 9)
    a.f.line(*a.p(0, 200), *a.p(9, 200), 1.6)
    a.at(0.15, 200, "below this line other\ninfections are common", 0, -20, size=12)
    a.at(7.6, 120, "P", -8, 14, "middle", True)
    a.at(8.6, 620, "Q", 0, -8, "middle", True)
    px, py = a.p(4, 380)
    f.arrow(px, py - 62, px, py - 8)
    f.t(px, py - 82, "Q starts anti-\nretroviral drugs", "middle", 12)
    return f


@fig("HHD-053")
def _():
    f = Fig(262, "Why students first tried tobacco or alcohol", "Horizontal bar graph of the reasons given by 80 students: curiosity 28, pressure from friends 24, stress of examinations 14, thought it was cool from films and internet 9, trouble at home 5.")
    d = [("Curiosity", 28), ("Pressure from friends", 24), ("Stress of examinations", 14), ("Looked ‘cool’ in films", 9), ("Trouble at home", 5)]
    x0, k = 156, 7.6
    for v in (0, 10, 20, 30):
        f.line(x0 + v * k, 14, x0 + v * k, 206, 0.7, colour=MID)
        f.t(x0 + v * k, 222, str(v), "middle", 12)
    for i, (s, v) in enumerate(d):
        y = 24 + i * 36
        f.rect(x0, y, v * k, 24, MID)
        f.t(x0 - 7, y + 16.5, s, "end", 12.5)
        f.t(x0 + v * k + 6, y + 16.5, str(v), size=12)
    f.line(x0, 14, x0, 206, 1.4)
    f.t(x0 + 15 * k, 244, "Number of students (total 80)", "middle")
    return f


@fig("HHD-054")
def _():
    f = Fig(278, "Size of the thymus with age", "Line graph of the size of the thymus, as a percentage of its largest size relative to the body, against age: 100 at birth, 78 at 5 years, 45 at 10, 20 at 15, 12 at 25 and 6 at 50.")
    a = Axes(f, (0, 50), (0, 110), [0, 10, 20, 30, 40, 50], [0, 25, 50, 75, 100], "Age (years)", "Size of thymus (% of size at birth)", y=26, grid=True)
    d = [(0, 100), (5, 78), (10, 45), (15, 20), (25, 12), (50, 6)]
    a.fn(spline(d), 0, 50)
    return f


@fig("HHD-058")
def _():
    f = Fig(282, "Volume of two tumours", "Line graph of tumour volume against months. Tumour P goes from 2 to 5 cubic centimetres in 24 months. Tumour Q goes from 2 to 74; a new tumour in the liver is marked at 16 months.")
    a = Axes(f, (0, 24), (0, 80), [0, 4, 8, 12, 16, 20, 24], [0, 20, 40, 60, 80], "Months after the tumour was first seen", "Volume of tumour (cm³)", y=30, grid=True)
    a.fn(spline([(0, 2), (12, 4), (24, 5)]), 0, 24, dash=True)
    a.fn(spline([(0, 2), (4, 4), (8, 9), (12, 18), (16, 32), (20, 52), (24, 74)]), 0, 24)
    a.at(21, 5, "P", 0, -8, "middle", True)
    a.at(21.5, 60, "Q", -6, -4, "end", True)
    px, py = a.p(16, 32)
    f.arrow(px, py - 46, px, py - 5)
    f.t(px - 2, py - 66, "Q: new tumour\nfound in the liver", "middle", 12)
    return f


@fig("HHD-059")
def _():
    return bars("Malaria cases in two towns", "Grouped bar graph of malaria cases in towns P and Q over five years. Town P: 200, 190, 60, 45, 30. Town Q: 210, 120, 105, 150, 205.",
                ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5"], [[200, 190, 60, 45, 30], [210, 120, 105, 150, 205]], 250, [0, 50, 100, 150, 200, 250], "Malaria cases", names=["Town P", "Town Q"])
