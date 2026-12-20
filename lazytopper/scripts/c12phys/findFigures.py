"""PHYS-INFRA-1 (20 Dec 2026): locate the printed figure of a Class 12 Physics (042) board question on the official CBSE QP PDF.

Called by rowsToTs.mjs for a row whose question shows a figure and that has no reviewed box in figureBoxes.json; also runnable
by hand to propose boxes for review. Not imported by the app.

stdin:  {"jobs": [{"rowId", "pdf": <absolute path>, "qNo": "18" | "22(OR)", "stem": <questionText>, "pageHint": int|null}]}
stdout: {"<rowId>": {"figures": [{"page": <1-based>, "bbox": [x0, y0, x1, y1] (PDF points, top-left origin)}, ...], "method": "..."}
         | {"error": "..."}}

How (the papers are bilingual: Hindi on one page, the same question in English on the facing page; figures are raster images
placed on the page, a few are vector drawings):
  1. Find the English stem: the page block whose words best match the first words of the row's stem (pageHint pages first).
  2. The question's region runs from that block down to the next question number at the left margin ("19."), an "OR" line,
     or the page footer; when the region ends at the footer the top of the next page (down to its first question) is searched too.
  3. Graphics in the region: placed images (and dense vector-drawing clusters) at least 18 pt tall, plus small images and short
     text labels touching them; an image on an option line under 30 pt tall is a typeset formula, not a figure. Options drawn
     as graphs become ONE figure with their (A)-(D) labels.
  4. Each connected cluster is one figure (a case study can print several), padded by 6 pt and clipped to the page margins.

"layout": "booklet" (PHYS-INGEST-2: CBSE APQ, SQP and CFPQ booklets) - English only, one question per TABLE row (Q.No | Question |
Marks). The question's region runs from the stem to the next question-number cell ("21", "21.", "Q.21") in the Q.No column, or the
page footer, continuing on the NEXT page (not two on, as in a bilingual paper). Graphics are taken inside the Question column only,
and the table's own rules (lines and cell fills that span the column) are never part of a figure. Options print as "A." or "(A)".
"layout": "book" (PHYS-NCERT-EXEMP-1: NCERT Physics Part 1 / Part 2 chapters and NCERT Exemplar chapters) - questions name their
figure ("Fig. 1.3", "Figure 1.25"), and the book prints that caption beside the drawing. The caption is found on the page
(pageHint first), and the figure is the graphics cluster that caption labels: the nearest cluster above it (else below or beside
it) overlapping it horizontally, grown by the short text labels that touch it. One figure per caption the stem names.
"""
import difflib
import json
import re
import sys

import pymupdf

HEADER_Y = 60
HEADER_BK = 36  # booklet pages have no running header; a figure may start in the top margin
PAD = 6.0


def words(t):
    return re.findall(r"[a-z]{3,}", t.lower())


def blocks(page):
    out = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] != 0:
            continue
        txt = " ".join(s["text"] for l in b["lines"] for s in l["spans"]).strip()
        if txt:
            out.append((pymupdf.Rect(b["bbox"]), txt))
    return out


QSTART = re.compile(r"^\s*(\d{1,2})\s*\.(?:\s|$)")
OPTION = re.compile(r"^\s*\(([A-Da-d])\)")


def stem_score(btxt, stem_words):
    bw = words(btxt)
    if not bw or not stem_words:
        return 0.0
    head = stem_words[:14]
    s = set(bw)
    return sum(1 for w in head if w in s) / len(head)


def page_words(page):
    out = []
    for w in page.get_text("words"):
        for t in words(w[4]):
            out.append((t, pymupdf.Rect(w[:4])))
    return out


def find_stem(doc, stem, hint):
    """find_stem_at the stem's first words; when the paper's text layer lost them (a line set as outlines), retry from later
    words of the stem (a weaker anchor: the region then starts at the row's question number when one stands above)."""
    best = find_stem_at(doc, stem, hint, 0)
    for off in (10, 20, 30):
        if best[0] >= 0.6:
            break
        alt = find_stem_at(doc, stem, hint, off)
        if alt[0] > best[0]:
            best = alt
    return best


def find_stem_at(doc, stem, hint, off):
    """(score, page index, rect of the stem's first word): the run of page words that best matches the stem's first 12 words IN
    ORDER (difflib on word lists; words of 3+ letters, so subscripts and symbols never break the match). The run must start on
    one of the stem's first three words."""
    head = words(re.sub(r"^\s*(\d{1,2}\.)?\s*(\([a-z]+\)\s*)*", "", stem))[off : off + 12]
    if len(head) < 6:
        return (0.0, None, None)
    best = (0.0, None, None)
    for i in range(len(doc)):
        if not is_english(doc[i]):
            continue
        pw = page_words(doc[i])
        toks = [t for t, _ in pw]
        for k in range(len(pw)):
            if toks[k] not in head[:3]:
                continue
            sc = difflib.SequenceMatcher(None, head, toks[k : k + len(head)], autojunk=False).ratio() + (0.05 if hint and i == hint - 1 else 0)
            if sc > best[0] + 1e-9:
                best = (sc, i, pw[k][1])
    return best


def footer_y(page, booklet=False):
    """Top of the page footer ("55/6/1  Page 5 of 31  P.T.O.", "11-55/1/1  5  P.T.O."), else 60 pt above the page bottom. A booklet
    page's footer is whatever text stands in its bottom tenth (a page number, the booklet's running title, a footnote)."""
    if booklet:
        ys = [r.y0 for r, t in blocks(page) if r.y0 > page.rect.height * 0.9]
        return min(ys) - 2 if ys else page.rect.height - 40
    ys = [r.y0 for r, t in blocks(page) if re.search(r"P\.T\.O|Page\s+\d+\s+of\s+\d+|^\s*~?\d{2}/\d/\d", t) and r.y0 > page.rect.height * 0.75]
    return min(ys) - 2 if ys else page.rect.height - 60


def region_end(page, top):
    ends = [footer_y(page)]
    for r, t in blocks(page):
        if r.y0 <= top + 2:
            continue
        if (QSTART.match(t) and r.x0 < 75) or t.strip().upper() == "OR":
            ends.append(r.y0)
    return min(ends)


def graphics(page, y0, y1, col=None):
    """Rects of images and dense drawing clusters inside [y0, y1]. `col` (booklet layout): the Question column's (x0, x1); only
    graphics inside it count, and table rules / cell fills spanning most of it are dropped."""
    out = []
    W = page.rect.width
    fy = footer_y(page, col is not None)
    for im in page.get_images(full=True):
        for r in page.get_image_rects(im[0]):
            if r.y1 <= y0 + 1 or r.y0 >= y1 - 1 or r.y0 < (HEADER_BK if col else HEADER_Y) or r.y1 > fy + 4:
                continue
            if col and (r.x1 < col[0] or r.x0 > col[1]):
                continue
            if r.width < 25 and r.height < 25:
                continue
            out.append(("img", pymupdf.Rect(r)))
    # A raster figure is often placed as horizontal strips that touch: one image again, so no strip is mistaken for a formula.
    merged = True
    while merged:
        merged = False
        for i in range(len(out)):
            for j in range(i + 1, len(out)):
                a, b = out[i][1], out[j][1]
                if min(a.x1, b.x1) - max(a.x0, b.x0) > 0.5 * min(a.width, b.width) and (b.y0 - a.y1 <= 2 and a.y0 - b.y1 <= 2):
                    out[i] = ("img", a | b)
                    del out[j]
                    merged = True
                    break
            if merged:
                break
    # Vector figures: drawings that are not glyph-sized, unioned when they touch.
    dr = [pymupdf.Rect(d["rect"]) for d in page.get_drawings()]
    dr = [r for r in dr if r.y0 >= y0 - 1 and r.y1 <= y1 + 1 and (HEADER_BK if col else HEADER_Y) < r.y0 and r.y1 < fy and r.x0 > 25 and r.x1 < W - 20]
    if col:
        cw = col[1] - col[0]
        dr = [r for r in dr if r.x0 >= col[0] - 1 and r.x1 <= col[1] + 1 and r.width < 0.8 * cw]
    clusters = []
    for r in dr:
        rr = pymupdf.Rect(r) + (-4, -4, 4, 4)
        hit = [c for c in clusters if c[0].intersects(rr)]
        for c in hit:
            clusters.remove(c)
            rr |= c[0]
        clusters.append((rr, 1 + sum(c[1] for c in hit)))
    changed = True
    while changed:
        changed = False
        for i in range(len(clusters)):
            for j in range(i + 1, len(clusters)):
                if clusters[i][0].intersects(clusters[j][0]):
                    a, b = clusters[i], clusters[j]
                    clusters[i] = (a[0] | b[0], a[1] + b[1])
                    del clusters[j]
                    changed = True
                    break
            if changed:
                break
    for r, n in clusters:
        if n >= 6 and r.height >= 30 and r.width >= 40:
            out.append(("vec", r + (4, 4, -4, -4)))
    return out


OPTION_BK = re.compile(r"^\s*(?:\(([A-Da-d])\)|([A-D])\.(?:\s|$))")


def option_bands(page, y0, y1, opt=OPTION):
    bands = []
    for r, t in blocks(page):
        if r.y0 >= y0 and r.y1 <= y1 + 2 and opt.match(t):
            bands.append(r)
    return bands


def text_lines(page, y0, y1, by_line=False):
    """Text blocks inside [y0, y1]; `by_line` (booklet layout): single lines, since a booklet's block can run a stem line above a
    figure and one below it together."""
    if not by_line:
        return [(r, t) for r, t in blocks(page) if r.y0 >= y0 - 1 and r.y1 <= y1 + 1]
    out = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] != 0:
            continue
        for l in b["lines"]:
            t = " ".join(s["text"] for s in l["spans"]).strip()
            r = pymupdf.Rect(l["bbox"])
            if t and r.y0 >= y0 - 1 and r.y1 <= y1 + 1:
                out.append((r, t))
    return out


def cluster(page, y0, y1, col=None):
    g = graphics(page, y0, y1, col)
    opt_re = OPTION_BK if col else OPTION
    bands = option_bands(page, y0, y1, opt_re)
    major = []
    minor = []
    for kind, r in g:
        on_option = any(min(r.y1, b.y1) - max(r.y0, b.y0) > 2 for b in bands)
        if r.height < 30 and on_option:
            continue  # a typeset formula on an option line (graphs drawn as options are taller; a tall formula is caught in review, figureBoxes.json)
        (major if r.height >= 18 else minor).append(r)
    if not major:
        return []
    # union touching rects
    groups = []
    for r in major + minor:
        rr = pymupdf.Rect(r)
        hit = [x for x in groups if (x + (-8, -8, 8, 8)).intersects(rr)]
        for x in hit:
            groups.remove(x)
            rr |= x
        groups.append(rr)
    changed = True
    while changed:
        changed = False
        for i in range(len(groups)):
            for j in range(i + 1, len(groups)):
                if (groups[i] + (-8, -8, 8, 8)).intersects(groups[j]):
                    groups[i] = groups[i] | groups[j]
                    del groups[j]
                    changed = True
                    break
            if changed:
                break
    groups = [x for x in groups if any(x.contains(m) or x.intersects(m) for m in major)]
    # Options drawn as graphs: one figure for all four, with their (A)-(D) labels. A label line is one that carries no words
    # ("(a)   (b)   (c)   (d)"); an option line with words ("(a) Copper (b) Iron") is a text option, never part of a figure.
    if col:
        # booklet: a label line holds option letters only ("(A)   (B)"); "A.  1/6 A" is a text option, never part of a figure
        label_bands = [b for b in bands if not re.sub(r"\([A-Da-d]\)|\b[A-D]\.", " ", " ".join(t for r, t in blocks(page) if r == b)).strip()]
    else:
        label_bands = [b for b in bands if not words(" ".join(t for r, t in blocks(page) if r == b))]
    bands = label_bands
    opt = [x for x in groups if any(min(x.y1, b.y1) - max(x.y0, b.y0) > 2 for b in bands)]
    if opt:
        u = opt[0]
        for x in opt[1:]:
            u = u | x
        for b in bands:
            if min(u.y1, b.y1) - max(u.y0, b.y0) > 2:
                u = u | b
        groups = [x for x in groups if x not in opt] + [u]
    W = page.rect.width
    out = []
    lines = text_lines(page, y0, y1, col is not None)
    if col:
        lines = [(r, t) for r, t in lines if r.x0 >= col[0] - 1 and r.x1 <= col[1] + 1]
    lo, hi = (col[0] + 2, col[1] - 2) if col else (20, W - 20)
    rules = []
    if col:
        for d in page.get_drawings():
            r = pymupdf.Rect(d["rect"])
            if r.height <= 2.5 and r.width >= 0.8 * (col[1] - col[0]) and y0 - 10 <= r.y0 <= y1 + 10:
                rules.append((r.y0 + r.y1) / 2)
    for box in sorted(groups, key=lambda b: (b.y0, b.x0)):
        # short text labels touching a figure (axis names, component values) belong to it
        for r, t in lines:
            if (box + (-10, -10, 10, 10)).intersects(r) and r.width < 0.45 * (box.width + 60) and not opt_re.match(t) and not QSTART.match(t):
                # booklet: the tail of a stem sentence ("below?") above or below a figure is never one of its labels
                if col and (re.search(r"[a-z]{3,}.*[?.:]\s*$", t) or (r.x0 <= col[0] + 8 and (r.y1 <= box.y0 + 2 or r.y0 >= box.y1 - 2))):
                    continue
                box |= r
        b = pymupdf.Rect(max(lo, box.x0 - PAD), max(HEADER_BK if col else HEADER_Y, box.y0 - PAD), min(hi, box.x1 + PAD), min(footer_y(page, col is not None), box.y1 + PAD))
        # The padding must not take in a line of the stem or an option printed just above or below the figure.
        for r, t in lines:
            if r.intersects(b) and not box.contains(r) and not (box + (-10, -10, 10, 10)).contains(r):
                if (r.y0 + r.y1) / 2 < (box.y0 + box.y1) / 2:
                    b.y0 = max(b.y0, min(r.y1 + 1, box.y0))
                else:
                    b.y1 = min(b.y1, max(r.y0 - 1, box.y1))
        # Booklet layout: the padding stops short of the table's own row rules.
        for y in rules:
            if b.y0 - 1 <= y <= box.y0 + 0.5:
                b.y0 = max(b.y0, y + 1.5)
            if box.y1 - 0.5 <= y <= b.y1 + 1:
                b.y1 = min(b.y1, y - 1.5)
        out.append(b)
    return out


STOP = {"the", "of", "and", "is", "in", "to", "a", "an", "which", "for", "on", "with", "at", "its", "are", "be"}


def is_english(page):
    """The English half of a bilingual paper. Some papers set Hindi in a legacy font whose text extracts as Latin letters, so the
    test is English function words, not the script."""
    w = re.findall(r"[A-Za-z]+", page.get_text())
    return len(w) > 20 and sum(1 for x in w if x.lower() in STOP) / len(w) > 0.12


QNUM_CELL = re.compile(r"^\s*(?:Q\s*\.?\s*)?(\d{1,3})\s*[.:]?\s*$")
QNUM_FREE = re.compile(r"^\s*Q\s*\.?\s*(\d{1,3})\s*[.:]?\s*$")


def qnum_words(page, qcol_x1):
    """Rects of question numbers ("21", "21.", "Q.21") standing in the Q.No column (a text block may run the number cell and the
    stem together, so this reads words, not blocks). qcol_x1 None: a booklet without a table ("Q10. The network ..."), whose
    numbers carry the Q and stand at the left margin."""
    ws = page.get_text("words")
    if qcol_x1 is None:
        m0 = min([w[0] for w in ws] + [page.rect.width])
        return [(pymupdf.Rect(w[:4]), QNUM_FREE.match(w[4]).group(1)) for w in ws if w[0] < m0 + 15 and QNUM_FREE.match(w[4])]
    return [(pymupdf.Rect(w[:4]), QNUM_CELL.match(w[4]).group(1)) for w in ws if w[0] < qcol_x1 - 1 and QNUM_CELL.match(w[4])]


def columns(page, near):
    """(Q.No column right edge, Question column (x0, x1)) of a booklet page from its vertical table rules, near the stem rect."""
    W = page.rect.width
    xs = [pymupdf.Rect(d["rect"]) for d in page.get_drawings()]
    xs = [r for r in xs if r.width <= 2.5 and r.height >= 8 and r.y0 <= near.y1 + 40 and r.y1 >= near.y0 - 40]
    left = [r.x0 for r in xs if r.x0 < near.x0 - 0.5]
    right = [r.x0 for r in xs if r.x0 > max(near.x1, W * 0.7)]
    x0 = max(left) if left else 20.0
    x1 = min(right) if right else W - 20.0
    # no table rules at all: numbers at the left margin (qnum_words(page, None)), graphics anywhere between the margins
    return (x0 if left else None), (x0 + 1, x1 - 1)


def qnum_cells(page, qcol_x1, below, own=None):
    """Tops of question-number cells in the Q.No column below `below` (and "OR" / "SECTION" rows across the table). The row's own
    number (`own`) is skipped: a booklet may set it lower in its cell than the first line of the stem."""
    out = [r.y0 for r, n in qnum_words(page, qcol_x1) if r.y0 > below + 2 and n.lstrip("0") != own]
    for r, t in text_lines(page, below, page.rect.height, True):
        if r.y0 <= below + 2:
            continue
        if t.strip().upper() == "OR" or re.match(r"^\s*SECTION\s+[A-E]\b", t, re.I):
            out.append(r.y0)
    return out


def locate_booklet(doc, job, sc, pi, srect):
    page = doc[pi]
    qx, col = columns(page, srect)
    top = srect.y0
    # the question's own number cell starts its row (the figure may stand above the first stem line in a cell)
    own = re.match(r"\d+", str(job.get("qNo") or ""))
    own = str(int(own.group(0))) if own else None
    same = [r.y0 for r, n in qnum_words(page, qx) if r.y0 <= srect.y0 + 2 and n.lstrip("0") == own]
    # an OR alternative ("21B", "21 (OR)") starts at its own stem, below the "OR" line, never at the shared question number
    if same and not re.search(r"(?:B|OR)\W*$", str(job.get("qNo") or ""), re.I):
        top = min(top, max(same))
    end = min(qnum_cells(page, qx, top, own) + [footer_y(page, True)])
    found = [{"page": pi + 1, "bbox": [round(v, 1) for v in b]} for b in cluster(page, top, end, col)]
    if end >= footer_y(page, True) - 1 and pi + 1 < len(doc):
        p2 = doc[pi + 1]
        qx2, col2 = columns(p2, pymupdf.Rect(col[0] + 15, HEADER_BK, col[0] + 40, p2.rect.height * 0.9))
        first = min(qnum_cells(p2, qx2, 0) + [footer_y(p2, True)])  # a number set in the top margin ends it too
        if first > HEADER_BK + 10:
            found += [{"page": pi + 2, "bbox": [round(v, 1) for v in b]} for b in cluster(p2, HEADER_BK, first, col2)]
    if not found:
        return {"error": f"no figure in the question region (page {pi + 1}, y {top:.0f}-{end:.0f})"}
    return {"figures": found, "method": f"booklet stem-match {sc:.2f}"}


FIG_REF = re.compile(r"\bFig(?:ure)?s?\.?\s*(\d{1,2})\s*\.\s*(\d{1,2})", re.I)


def caption_rects(page, ch, n):
    """Lines that ARE the caption "Fig. ch.n" / "FIGURE ch.n" (a short line starting with it, not a mention inside a sentence)."""
    pat = re.compile(rf"^\s*(?:Fig(?:ure)?\.?|FIGURE)\s*{ch}\s*\.\s*{n}(?!\d)", re.I)
    out = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] != 0:
            continue
        for l in b["lines"]:
            t = "".join(s["text"] for s in l["spans"]).strip()
            if pat.match(t) and len(t) < 24:  # the caption itself ("FIGURE 1.30", "Fig. 2.4 (a)"), not a sentence naming it
                out.append(pymupdf.Rect(l["bbox"]))
    return out


def _strip_watermarks(doc):
    """NCERT's diagonal "not to be republished" stamp is a form XObject drawn over every page; blank it in memory (the renderer's
    own function, scripts/c12chem/renderFigures.py) so it is never taken for a figure."""
    import importlib.util
    import os
    spec = importlib.util.spec_from_file_location("renderFigures", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../c12chem/renderFigures.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.strip_watermarks(doc)


def _lines(page):
    out = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] != 0:
            continue
        for l in b["lines"]:
            t = "".join(s["text"] for s in l["spans"]).strip()
            if t:
                out.append((pymupdf.Rect(l["bbox"]), t))
    return out


def _book_graphics(page):
    """Graphics of a book page, as `graphics` but without the page furniture: NCERT prints each worked example on a tinted box with
    a coloured side bar, and those fills (wide, tall or thin full-height strips) would swallow the whole example."""
    W, H = page.rect.width, page.rect.height
    rects = []
    for d in page.get_drawings():
        r = pymupdf.Rect(d["rect"])
        if r.width > 0.55 * W or r.height > 0.45 * H or (r.width < 25 and r.height > 0.3 * H):
            continue
        if r.y1 < HEADER_Y or r.y0 > H - 40:
            continue
        rects.append(r)
    for im in page.get_images(full=True):
        for r in page.get_image_rects(im[0]):
            if r.width >= 25 or r.height >= 25:
                rects.append(pymupdf.Rect(r))
    clusters = []
    for r in rects:
        rr = r + (-4, -4, 4, 4)
        hit = [c for c in clusters if c[0].intersects(rr)]
        for c in hit:
            clusters.remove(c)
            rr |= c[0]
        clusters.append((rr, 1 + sum(c[1] for c in hit)))
    changed = True
    while changed:
        changed = False
        for i in range(len(clusters)):
            for j in range(i + 1, len(clusters)):
                if clusters[i][0].intersects(clusters[j][0]):
                    a, b = clusters[i], clusters[j]
                    clusters[i] = (a[0] | b[0], a[1] + b[1])
                    del clusters[j]
                    changed = True
                    break
            if changed:
                break
    return [r + (4, 4, -4, -4) for r, n in clusters if (n >= 3 and r.height >= 20 and r.width >= 30) or (r.width >= 40 and r.height >= 40)]


def _cap_score(r, cap):
    """How well caption `cap` labels graphic `r` (lower is better): the caption sits under (else over, else beside) the drawing."""
    ov = min(r.x1, cap.x1 + 40) - max(r.x0, cap.x0 - 40)
    if r.y1 <= cap.y0 + 4:
        d = cap.y0 - r.y1
    elif r.y0 >= cap.y1 - 4:
        d = (r.y0 - cap.y1) * 1.5 + 10
    else:
        d = 5
    return d + (0 if ov > 0 else 200)


def locate_book(doc, job):
    refs = []
    for m in FIG_REF.finditer(job["stem"]):
        k = (int(m.group(1)), int(m.group(2)))
        if k not in refs:
            refs.append(k)
    if not refs:
        return {"error": "the stem names no figure number"}
    _strip_watermarks(doc)
    hint = job.get("pageHint")
    order = ([hint - 1] if hint and 0 < hint <= len(doc) else []) + [i for i in range(len(doc)) if not hint or i != hint - 1]
    found = []
    for ch, n in refs:
        hit = None
        for pi in order:
            caps = caption_rects(doc[pi], ch, n)
            if caps:
                hit = (pi, caps[0])
                break
        if not hit:
            return {"error": f"caption Fig. {ch}.{n} not found"}
        pi, cap = hit
        page = doc[pi]
        g = _book_graphics(page)
        # Every caption on the page; a graphic belongs to the caption that labels it best.
        allcaps = []
        for b in page.get_text("dict")["blocks"]:
            if b["type"] != 0:
                continue
            for l in b["lines"]:
                t = "".join(s["text"] for s in l["spans"]).strip()
                if caption_rects_match(t) and len(t) < 24:
                    allcaps.append(pymupdf.Rect(l["bbox"]))
        mine = [r for r in g if _cap_score(r, cap) < 200 and min(allcaps, key=lambda c: _cap_score(r, c)) == cap]
        if mine:
            best = mine[0]
            for r in mine[1:]:
                best |= r
        else:
            # Sparse line drawings (a few field lines, a cylinder) fall below the cluster threshold: take every drawing between the
            # caption and the nearest prose line above it (a line of 30+ characters overlapping the caption's column).
            prose = [r.y1 for r, t in _lines(page) if len(t) >= 30 and r.y1 <= cap.y0 and min(r.x1, cap.x1 + 120) - max(r.x0, cap.x0 - 120) > 0]
            top = max(prose + [HEADER_Y])
            cx = (cap.x0 + cap.x1) / 2
            dr = [pymupdf.Rect(d["rect"]) for d in page.get_drawings()]
            dr = [r for r in dr if r.y0 >= top - 1 and r.y1 <= cap.y0 + 1 and abs((r.x0 + r.x1) / 2 - cx) < 200 and r.width < 0.55 * page.rect.width and r.height < 0.45 * page.rect.height]
            if not dr:
                return {"error": f"no graphics labelled by Fig. {ch}.{n} on page {pi + 1}"}
            best = dr[0]
            for r in dr[1:]:
                best |= r
        # Grow by short labels touching the drawing (never a caption).
        lines = []
        for b in page.get_text("dict")["blocks"]:
            if b["type"] != 0:
                continue
            for l in b["lines"]:
                t = "".join(s["text"] for s in l["spans"]).strip()
                if t:
                    lines.append((pymupdf.Rect(l["bbox"]), t))
        grown = True
        while grown:
            grown = False
            near = best + (-6, -6, 6, 6)
            for r, t in lines:
                if len(t) <= 10 and near.intersects(r) and not best.contains(r) and not caption_rects_match(t) and not re.match(r"^\d{1,2}\.\d{1,2}$", t):
                    best |= r
                    grown = True
        best = (best + (-PAD, -PAD, PAD, PAD)) & page.rect
        found.append({"page": pi + 1, "bbox": [round(v, 1) for v in best]})
    return {"figures": found, "method": "book caption"}


def caption_rects_match(t):
    return bool(re.match(r"^\s*(?:Fig(?:ure)?\.?|FIGURE)\s*\d", t, re.I))


def locate(job):
    doc = pymupdf.open(job["pdf"])
    if job.get("layout") == "book":
        return locate_book(doc, job)
    sc, pi, srect = find_stem(doc, job["stem"], job.get("pageHint"))
    if pi is None or sc < 0.6:
        return {"error": f"stem not found (best match {sc:.2f})"}
    if job.get("layout") == "booklet":
        return locate_booklet(doc, job, sc, pi, srect)
    page = doc[pi]
    # Some papers print the question number, then the figure, then the stem ("25." / figure / "An ac voltage ..."): the region
    # starts at the row's own question number when it stands above the stem on the same page.
    qn = None if "OR" in str(job.get("qNo") or "").upper() else re.match(r"\d+", str(job.get("qNo") or ""))
    top = srect.y0
    if qn:
        above = [r.y0 for r, t in blocks(page) if r.x0 < 75 and r.y0 <= srect.y0 + 2 and re.match(rf"^\s*{qn.group(0)}\s*\.(?:\s|$)", t)]
        if above:
            top = min(top, max(above))
    end = region_end(page, top)
    found = [{"page": pi + 1, "bbox": [round(v, 1) for v in b]} for b in cluster(page, top, end)]
    if end >= footer_y(page) - 1 and pi + 2 < len(doc) and is_english(doc[pi + 2]):
        # The question runs off the page: the rest is at the top of the next English page (Hindi and English pages interleave).
        p2 = doc[pi + 2]
        first = min([r.y0 for r, t in blocks(p2) if QSTART.match(t) and r.x0 < 75 and r.y0 > HEADER_Y] + [footer_y(p2)])
        found += [{"page": pi + 3, "bbox": [round(v, 1) for v in b]} for b in cluster(p2, HEADER_Y, first)]
    if not found:
        return {"error": f"no figure in the question region (page {pi + 1}, y {top:.0f}-{end:.0f})"}
    return {"figures": found, "method": f"stem-match {sc:.2f}"}


def main():
    job = json.load(sys.stdin)
    res = {}
    for j in job["jobs"]:
        try:
            res[j["rowId"]] = locate(j)
        except Exception as e:  # noqa: BLE001
            res[j["rowId"]] = {"error": str(e)}
    json.dump(res, sys.stdout, indent=1, sort_keys=True)


if __name__ == "__main__":
    main()
