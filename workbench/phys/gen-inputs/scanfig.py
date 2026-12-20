"""Propose figure boxes on SCANNED QP pages (no text layer): OCR word boxes (tesseract) locate the question's region; ink that is not
OCR'd text inside it is the figure. Output: {rowId: {pdf, figures:[{page,bbox}], reviewed:false, note}} for review by eye.
usage: python3 -I scanfig.py <jobs.json> <out.json>   jobs: [{rowId, pdf (name under srcroot), page, qNo, stem}]"""
import sys, json, re, subprocess, tempfile, os, difflib
import numpy as np, cv2, pymupdf

SRC = "/home/claude/pi3/srcroot"
DPI = 150
S = 72 / DPI

def ocr(img_path):
    out = subprocess.run(["tesseract", img_path, "-", "--psm", "3", "tsv"], capture_output=True, text=True).stdout
    words = []
    for line in out.splitlines()[1:]:
        f = line.split("\t")
        if len(f) < 12 or not f[11].strip():
            continue
        conf = float(f[10])
        x, y, w, h = map(int, f[6:10])
        words.append({"x": x, "y": y, "w": w, "h": h, "t": f[11], "c": conf, "blk": (f[2], f[3], f[4])})
    return words

def lines_of(words):
    L = {}
    for w in words:
        L.setdefault(w["blk"], []).append(w)
    out = []
    for ws in L.values():
        ws.sort(key=lambda w: w["x"])
        out.append({"x": min(w["x"] for w in ws), "y": min(w["y"] for w in ws), "y1": max(w["y"] + w["h"] for w in ws),
                    "t": " ".join(w["t"] for w in ws), "ws": ws})
    out.sort(key=lambda l: l["y"])
    return out

def norm(t):
    return re.findall(r"[a-z]{3,}", t.lower())

def propose(job):
    doc = pymupdf.open(os.path.join(SRC, job["pdf"]))
    res = []
    for pno in [job["page"]]:
        page = doc[pno - 1]
        pix = page.get_pixmap(dpi=DPI, colorspace=pymupdf.csGRAY)
        img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as t:
            cv2.imwrite(t.name, img)
            words = ocr(t.name)
        os.unlink(t.name)
        lines = lines_of(words)
        H, W = img.shape
        stem = norm(job["stem"])[:12]
        mqn = re.match(r"\s*Q?\s*(\d{1,2})", str(job.get("qNo") or ""))
        qn = int(mqn[1]) if mqn else None
        # start: the line best matching the stem's first words
        best, start = 0, None
        for i, l in enumerate(lines):
            window = " ".join(x["t"] for x in lines[i:i + 3])
            sc = difflib.SequenceMatcher(None, " ".join(norm(window))[: len(" ".join(stem)) + 20], " ".join(stem)).ratio()
            if sc > best:
                best, start = sc, i
        y0 = lines[start]["y"] - 10 if start is not None and best > 0.45 else int(H * 0.06)
        # end: next question number at the left margin, or an OR line, below the start
        y1 = int(H * 0.94)
        for l in lines[(start or 0) + 1:]:
            if l["y"] <= y0 + 15:
                continue
            mq = re.match(r"^\s*(\d{1,2})\s*[.,]\s", l["t"] + " ")
            if (mq and l["x"] < W * 0.15 and qn is not None and int(mq[1]) > qn) or re.match(r"^\s*OR\s*$", l["t"]) or re.match(r"^\s*(SECTION|Section)\b", l["t"]):
                y1 = l["y"] - 4
                break
        # ink minus OCR text
        _, bw = cv2.threshold(img, 160, 255, cv2.THRESH_BINARY_INV)
        mask = bw.copy()
        for w in words:
            if w["c"] > 55 and w["h"] < H * 0.03 and re.search(r"[A-Za-z]{2,}", w["t"]):
                cv2.rectangle(mask, (w["x"] - 2, w["y"] - 2), (w["x"] + w["w"] + 2, w["y"] + w["h"] + 2), 0, -1)
        mask[: max(0, y0)] = 0
        mask[y1:] = 0
        mask[:, : int(W * 0.04)] = 0
        mask[:, int(W * 0.97):] = 0
        dil = cv2.dilate(mask, np.ones((25, 25), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(dil)
        boxes = []
        for k in range(1, n):
            x, y, w, h, a = st[k]
            ink = int(mask[y:y + h, x:x + w].sum() / 255)
            if h > 45 and w > 45 and ink > 400:
                boxes.append([x, y, x + w, y + h])
        # grow each box by the OCR'd short labels touching it
        out = []
        for b in boxes:
            for w in words:
                if len(w["t"]) <= 6 and w["x"] < b[2] + 8 and w["x"] + w["w"] > b[0] - 8 and w["y"] < b[3] + 8 and w["y"] + w["h"] > b[1] - 8:
                    b = [min(b[0], w["x"]), min(b[1], w["y"]), max(b[2], w["x"] + w["w"]), max(b[3], w["y"] + w["h"])]
            out.append([round(b[0] * S - 4, 1), round(b[1] * S - 4, 1), round(b[2] * S + 4, 1), round(b[3] * S + 4, 1)])
        res += [{"page": pno, "bbox": bb} for bb in out]
        note = f"scanned page; OCR stem match {best:.2f}; region y {y0 * S:.0f}-{y1 * S:.0f}"
    return {"pdf": job["pdf"], "figures": res, "reviewed": False, "note": note}

if __name__ == "__main__":
    jobs = json.load(open(sys.argv[1]))
    out = {}
    for j in jobs:
        try:
            out[j["rowId"]] = propose(j)
        except Exception as e:
            out[j["rowId"]] = {"pdf": j["pdf"], "figures": [], "reviewed": False, "note": f"error {e}"}
        print(j["rowId"], len(out[j["rowId"]]["figures"]), out[j["rowId"]]["note"], file=sys.stderr)
    json.dump(out, open(sys.argv[2], "w"), indent=1)
