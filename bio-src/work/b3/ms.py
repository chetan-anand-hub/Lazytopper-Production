import sys,pymupdf,re
pymupdf.TOOLS.mupdf_display_errors(False)
d=pymupdf.open(sys.argv[1]); qs=set(sys.argv[2].split(","))
L=[]
for p in d:
    for l in p.get_text("text",sort=True).split("\n"):
        l=re.sub(r"\s+"," ",l).strip()
        if l and not re.search(r"Page \d+ of|^\d+ \| P|MS_|/.*Page",l): L.append(l)
# start of answer table
st=next((i for i,l in enumerate(L) if re.search(r"SECTION\s*[-–]?\s*A\b",l)),0)
cur=None;n=1
for l in L[st:]:
    m=re.match(r"(\d{1,2})\s*\.(?!\d)",l)
    if m and int(m[1]) in (n,n+1,n+2) and int(m[1])<=33: cur=m[1];n=int(m[1])+1
    if cur in qs: print(l)
