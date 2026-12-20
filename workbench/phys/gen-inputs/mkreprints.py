import json, re, glob, collections, sys
sys.path.insert(0, "/home/claude/pi3")
rows = {x["id"]: x for f in glob.glob("/home/claude/pi3/in-off/*.json") for x in json.load(open(f))}
def pad(i):
    i = re.sub(r"^C12P-COMPTT-(20\d\d)-", r"C12P-PYQ-\1-COMPTT-", i)
    return re.sub(r"^(C12P-(?:PYQ|SQP)-.*-)(\d)([AB]?)$", r"\g<1>0\2\3", i)
R = collections.defaultdict(list)
def paper(year, setc, q, comptt=False):
    return f"CBSE {'Compartment' if comptt else 'Board'} {year} · {setc} · Q{q}"
# E: "Also appears as: 55/1/2 Q1A, 55/1/3 Q2A."
for i, x in rows.items():
    m = re.search(r"Also appears as:\s*([^.]*)\.", x.get("notes") or "")
    if not m: continue
    for part in m[1].split(","):
        mm = re.match(r"\s*(55/[\d/]+)\s+Q(\d+[AB]?)\s*$", part)
        if mm: R[i].append(paper(x["pyqYear"], mm[1], mm[2]))
        else: print("skip", i, part)
# explicit lane logs: (kept id, printed paper of the copy that was not re-transcribed)
EXPL = [
 ("C12P-PYQ-2024-55-1-1-10", paper(2024, "55/1/2", 11)), ("C12P-PYQ-2024-55-1-1-09", paper(2024, "55/1/2", 12)),
 ("C12P-PYQ-2024-55-1-1-27", paper(2024, "55/1/2", 26)), ("C12P-PYQ-2024-55-1-1-26", paper(2024, "55/1/2", 27)),
 ("C12P-PYQ-2026-55-4-1-18A", paper(2023, "55/3/1", "21A")), ("C12P-PYQ-2026-55-1-2-21", paper(2023, "55/3/1", "23A")),
 ("C12P-COMPTT-2025-55-S-1-6", paper(2023, "55/3/1", 7)), ("C12P-PYQ-2019-55-4-2-18", paper(2023, "55/5/1", 19)),
 ("C12P-PYQ-2023-55-1-1-10", paper(2023, "55/5/1", 15)), ("C12P-PYQ-2020-55-5-1-24", paper(2023, "55/5/3", "30B")),
 ("C12P-PYQ-2026-55-4-1-20", paper(2022, "55/1/1", "2A")), ("C12P-PYQ-2024-55-2-1-28", paper(2022, "55/2/1", 11)),
 ("C12P-PYQ-2018-55-1-24A", paper(2025, "55/S/1", 22, True)),
 ("C12P-PYQ-2026-55-4-1-28", paper(2026, "55/5/1", 28)), ("C12P-PYQ-2026-55-4-1-28", paper(2026, "55/5/3", 24)),
 ("C12P-PYQ-2026-55-4-1-28", paper(2026, "55/4/2", 23)), ("C12P-PYQ-2026-55-2-1-17", paper(2026, "55/3/3", 17)),
 ("C12P-PYQ-2026-55-5-1-09", paper(2026, "55/5/3", 12)), ("C12P-PYQ-2026-55-5-1-27", paper(2026, "55/5/3", 26)),
 ("C12P-PYQ-2026-55-5-1-26", paper(2026, "55/5/3", 27)), ("C12P-PYQ-2026-55-5-1-23", paper(2026, "55/5/3", 28)),
 ("C12P-COMPTT-2026-55-7-1-20", paper(2026, "55/3/2", 28)),
]
for k, p in EXPL:
    R[pad(k)].append(p)
import subprocess
bank = set(subprocess.run("grep -ho '\"id\": \"C12P-[^\"]*\"' /home/claude/wt/phys-ingest-3/lazytopper/src/data/questionBanks/class12/physics/*.ts | cut -d'\"' -f4", shell=True, capture_output=True, text=True).stdout.split())
drop = sorted(k for k in R if k not in bank)
print("not bank rows (out of syllabus / merged):", len(drop))
key = lambda s: [(0, int(t)) if t.isdigit() else (1, t) for t in re.split(r"(\d+)", s)]
out = {k: sorted(set(v)) for k, v in sorted(R.items(), key=lambda kv: key(kv[0])) if k in bank}
json.dump({"_doc": "PHYS-INGEST-3: reprints the official-paper transcription lanes (PHYS-OFF-A..F) merged themselves - a question printed again in another set was transcribed once. rowsToTs.mjs adds each paper to the kept row's alsoIn.", "reprints": out}, open("/home/claude/wt/phys-ingest-3/lazytopper/scripts/c12phys/reprints.json", "w"), ensure_ascii=False, indent=1)
print(len(out), sum(len(v) for v in out.values()))
