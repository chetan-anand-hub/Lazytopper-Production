"""PHYS-INGEST-3 preprocessing: off/{A..F}/rows.json -> per-paper rows files the generator reads (/home/claude/pi3/in-off).
The lane files are never edited; every ruling is applied here, from fixes.json, and logged to /home/claude/pi3/prep_log.json."""
import json, re, sys, os, copy, collections

OFF = "/home/claude/phys-src/off"
OUT = "/home/claude/pi3/in-off"
FIX = json.load(open("/home/claude/pi3/fixes.json"))
log = collections.defaultdict(list)

rows = []
for lane in "ABCDEF":
    for r in json.load(open(f"{OFF}/{lane}/rows.json")):
        r = copy.deepcopy(r)
        r["_lane"] = lane
        rows.append(r)
for p in FIX.get("extraRows", []):  # PHYS-INGEST-3b: rows a lane dropped as duplicates of rows that are not in the bank
    for r in json.load(open(p)):
        r = copy.deepcopy(r)
        r["_lane"] = "F"
        rows.append(r)

def new_id(i):
    # C12P-COMPTT-2026-55-7-1-22A -> C12P-PYQ-2026-COMPTT-55-7-1-22A (the bank's PYQ_ID)
    m = re.match(r"^C12P-COMPTT-(20\d\d)-(.*)$", i)
    i = f"C12P-PYQ-{m[1]}-COMPTT-{m[2]}" if m else i
    # the generator's own padding (question number to two digits), so fixes.json may name either form
    return re.sub(r"^(C12P-(?:PYQ|SQP)-.*-)(\d)([AB]?)$", r"\g<1>0\2\3", i)

SQP_SESSION = {"2021-22T1": "2021-22 Term 1", "2021-22T2": "2021-22 Term 2"}
for r in rows:
    r["_origId"] = r["id"]
    r["id"] = new_id(r["id"])
    if r["source"] == "sqp":
        s = re.match(r"^C12P-SQP-(20\d\d-\d\d(?:T[12])?)-", r["id"])[1]
        r["session"] = SQP_SESSION.get(s, s)
        r["_paperFile"] = f"off_physics_sqp_{s}_rows.json"
    elif r["source"] == "cbse-practice":
        s = re.match(r"^C12P-APQ-(20\d\d-\d\dT2)-", r["id"])[1]
        r["sourceDoc"] = "CBSE Additional Practice Questions 2021-22 (Term 2)"
        r["_paperFile"] = f"off_physics_apq_{s}_rows.json"
    else:
        tag = "c" if r["source"] == "comptt" else ""
        r["_paperFile"] = f"off_physics_{r['pyqYear']}{tag}_{r['pyqSet'].replace('/', '-')}_rows.json"

byId = {r["id"]: r for r in rows}
assert len(byId) == len(rows), "id collision after renaming"

def get(i):
    i = new_id(i)
    if i not in byId:
        sys.exit(f"fixes.json names an unknown row {i}")
    return byId[i]

# ---- Ruling 3: out of syllabus (lane flags + the #2207 judgment list, reviewed per row in fixes.json) ----
for i, why in FIX.get("exclude", {}).items():
    r = get(i)
    if r.get("inSyllabus2026_27") is False:
        sys.exit(f"{i}: already excluded by the lane")
    r["inSyllabus2026_27"] = False
    r["notes"] = f"PHYS-INGEST-3: {why}" + (f" | {r['notes']}" if r.get("notes") else "")
    log["excluded_ingest"].append([r["id"], why])
for i, why in FIX.get("include", {}).items():  # a lane's OUT call overturned
    r = get(i)
    r["inSyllabus2026_27"] = True
    log["included_ingest"].append([r["id"], why])

# ---- Ruling 2: MCQs with no correct option (no usable key): never rows; logged here (they are not out of syllabus) ----
nokey = set(new_id(i) for i in FIX.get("noKey", {}))
for r in rows:
    if r["id"] in nokey:
        log["dropped_no_key"].append([r["id"], FIX["noKey"].get(r["_origId"]) or FIX["noKey"].get(r["id"])])
rows = [r for r in rows if r["id"] not in nokey]
byId = {r["id"]: r for r in rows}

# ---- Rulings 1/2: corrected keys and steps (field replacements), key notes, pins ----
for i, patch in FIX.get("patch", {}).items():
    r = get(i)
    for k, v in patch.items():
        if k == "answerLetter":
            r["answer"] = "ABCD"[["A", "B", "C", "D"].index(v)]
        else:
            r[k] = v
    log["patched"].append([r["id"], sorted(patch)])
for i, note in FIX.get("keyNote", {}).items():
    r = get(i)
    r["keyNote"] = "Official CBSE key differs: " + note
for i, pin in FIX.get("pin", {}).items():
    r = get(i)
    r["pinEligible"] = False
    r["pinNote"] = pin
    log["pinned"].append([r["id"], pin])

# ---- "(authored; note)" -> "(authored)": the marker is provenance only (rowsToTs.mjs AUTHORED_MARK); the lane's aside is dropped ----
for r in rows:
    r["solutionSteps"] = [re.sub(r"\(authored;[^)]*\)", "(authored)", s) for s in r["solutionSteps"]]

# ---- Ruling 5: self-written steps carry the "(authored)" provenance marker ----
authored = set(FIX.get("authoredRows", []))
for r in rows:
    if r["id"] in authored or r["_origId"] in authored or any(re.match(p, r["id"]) for p in FIX.get("authoredPatterns", [])):
        r["solutionSteps"] = [s if re.search(r"\(authored\)", s, re.I) else s.rstrip() + " (authored)" for s in r["solutionSteps"]]

# ---- R3 convention: a drawing step is "[N mark] Diagram: ..." (the lanes wrote "Ray diagram: ...", "Graph: ...", "Circuit diagram of ...")
DRAW = re.compile(r"\b(?:draw|sketch|plot|redraw|trace the path)\b|\bshow graphically\b|\b(?:with the help of|using|on the basis of)\s+(?:a\s+|an\s+)?(?:neat\s+|labell?ed\s+|circuit\s+|ray\s+|energy\s+band\s+|suitable\s+)*(?:diagrams?|graphs?)\b|\blabell?ed\s+(?:ray\s+)?diagram\b", re.I)
DSTEP = re.compile(r"^\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*Diagram\s*:", re.I)
LABEL = re.compile(r"^(\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*)((?:(?:labell?ed|neat|schematic)\s+)?(?:(?:ray|circuit|phasor|energy[ -]band|energy[ -]level|block|labell?ed|schematic|wavefront)\s+)?diagrams?|graphs?|plots?|sketch(?:es)?)\b", re.I)
for r in rows:
    if not DRAW.search(r["questionText"]) or any(DSTEP.search(st) for st in r["solutionSteps"]):
        continue
    for k, st in enumerate(r["solutionSteps"]):
        m = LABEL.match(st)
        if m:
            rest = st[m.end():].lstrip(" :-–")
            r["solutionSteps"][k] = f"{m[1]}Diagram: {m[2][0].lower() + m[2][1:]}{(' ' + rest) if rest else ''}"
            log["diagram_label"].append(r["id"])
            break

# ---- Ruling 6: graph-option MCQs and other figures the lane left out ----
for i, desc in FIX.get("figure", {}).items():
    get(i)["figure"] = desc
for i in FIX.get("noFigure", []):
    get(i)["figure"] = None

# ---- Ruling 4: explicit duplicates (against the bank or across lanes) ----
for i, keep in FIX.get("duplicateOf", {}).items():
    get(i)["duplicateOf"] = new_id(keep)

# ---- Re-chapter rows filed under a chapter whose IN list cannot hold them (mapsub.RECHAPTER) ----
sys.path.insert(0, "/home/claude/pi3")
from mapsub import RECHAPTER
CH = ["c12-phys-electric-charges-and-fields","c12-phys-electrostatic-potential-and-capacitance","c12-phys-current-electricity","c12-phys-moving-charges-and-magnetism","c12-phys-magnetism-and-matter","c12-phys-electromagnetic-induction","c12-phys-alternating-current","c12-phys-electromagnetic-waves","c12-phys-ray-optics","c12-phys-wave-optics","c12-phys-dual-nature","c12-phys-atoms","c12-phys-nuclei","c12-phys-semiconductor-electronics"]
for r in rows:
    n = int(re.match(r"Chapter\s*-?\s*(\d+)", r["chapter"])[1])
    if n == 15:
        continue
    k = (CH[n - 1], r["subtopic"])
    if k in RECHAPTER:
        r["chapter"], r["subtopic"] = RECHAPTER[k]
        log["rechaptered"].append([r["id"], k[0], r["chapter"]])

# ---- Communication Systems (a removed unit, no c12-phys-* chapter): never rows ----
comm = [r for r in rows if r["chapter"].startswith("Chapter-15")]
for r in comm:
    log["dropped_communication"].append(r["id"])
rows = [r for r in rows if not r["chapter"].startswith("Chapter-15")]

# ---- Sub-topic: lane label -> exact curriculum label (where subtopicAliases.json is not the right place) ----
for i, st in FIX.get("subtopic", {}).items():
    get(i)["subtopic"] = st

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))
files = collections.defaultdict(list)
for r in rows:
    files[r["_paperFile"]].append(r)
for name, lst in files.items():
    out = []
    for r in lst:
        o = {k: v for k, v in r.items() if not k.startswith("_")}
        if o.get("notes") is None:
            o.pop("notes", None)
        out.append(o)
    json.dump(out, open(os.path.join(OUT, name), "w"), ensure_ascii=False, indent=1)
json.dump(log, open("/home/claude/pi3/prep_log.json", "w"), indent=1, ensure_ascii=False)
print(f"{len(rows)} rows -> {len(files)} files; excluded by lanes {sum(1 for r in rows if r.get('inSyllabus2026_27') is False) - len(log['excluded_ingest'])}, at ingest {len(log['excluded_ingest'])}")
