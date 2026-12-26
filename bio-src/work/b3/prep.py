import sys,pickle,re,glob,io,contextlib,pymupdf
pymupdf.TOOLS.mupdf_display_errors(False)
from PIL import Image
B="/mnt/user-data/uploads/cbse-11-12/5-cbse-board-papers-class-12/Biology"
res,_=pickle.load(open('done.pkl','rb'))
def mspath(y,s):
    a=s.replace('-','[-_]')
    for f in glob.glob(f"{B}/{y}/marking-schemes/**/*.pdf",recursive=True):
        if re.search(a.replace('57[-_]','57[-_]')+r"(?!\d)",f.split('/')[-1]): return f
def auto(t):
    L=[l for l in t.split("\n") if l.strip() and not re.fullmatch(r"[\d½ +]+|#|\*|[A-D]",l.strip())]
    s=" ".join(L); s=re.sub(r"\s+"," ",s)
    return s
def schemetext(path,qs):
    L=[]
    for p in pymupdf.open(path):
        for l in p.get_text("text",sort=True).split("\n"):
            l=re.sub(r"\s+"," ",l).strip()
            if l and not re.search(r"Page \d+ of|^\d+ \| P|MS_|/.*Page|^Page[ -]*\d+|^\d+ \| *P a g e",l): L.append(l)
    st=next((i for i,l in enumerate(L) if re.search(r"SECTION\s*[-–:]?\s*A\b",l)),0)
    cur=None;n=1;out={}
    for l in L[st:]:
        m=re.match(r"(\d{1,2})\s*\.(?!\d)",l)
        if m and int(m[1]) in (n,n+1,n+2) and int(m[1])<=33: cur=int(m[1]);n=cur+1
        if cur in qs and not re.match(r"Q ?\. ?No|SECTION|EXPECTED",l): out.setdefault(cur,[]).append(l)
    return out
if __name__=="__main__":
    y,s=sys.argv[1].split("_")[0],sys.argv[1].split("_")[-1]
    lo,hi=(int(x) for x in (sys.argv[2] if len(sys.argv)>2 else "1-33").split("-"))
    rows=[r for r in res if (r['yr'],r['s'],r['c'])==(y,s,False) and not r.get('done') and lo<=r['q']<=hi]
    sc=schemetext(mspath(y,s),{r['q'] for r in rows})
    pages=set()
    for r in rows:
        pages|=set(r.get('pages',[]))
        print(f"\n##Q{r['q']} p{r.get('pages')}\n{auto(r.get('text','(not segmented)'))}\n--MS:")
        print("\n".join(sc.get(r['q'],['(not found)'])))
    print("\nPAGES",sorted(pages))
