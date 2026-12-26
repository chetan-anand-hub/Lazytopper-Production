import sys
from m import best
for l in open(sys.argv[1]).read().split("\n"):
    if not l.strip(): continue
    k,q=l.split("|",1)
    print(k,"::",q[:70])
    for b in best(q,3):
        if b[0]>0.45: r=b[3];print(f"   {b[0]:.2f}/{b[1]:.2f} {b[2]} m{r['marks']} {r['questionText'][:230]!r}")
