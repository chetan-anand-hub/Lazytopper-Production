import sys,pymupdf,re
from prep import mspath
y,s=sys.argv[1].split("_")
p=mspath(y,s); print(p)
skip=int(sys.argv[2]) if len(sys.argv)>2 else 0
t=[re.sub(r"\s+"," ",l).strip() for pg in pymupdf.open(p) for l in pg.get_text("text",sort=True).split("\n")]
t=[l for l in t if l and not re.search(r"Page \d+ of|MS_|^\d+ \| *P",l)]
i=next((i for i,l in enumerate(t) if re.search(r"SECTION\s*[-–:]?\s*A\b",l)),0)
print("\n".join(t[i+skip:]))
