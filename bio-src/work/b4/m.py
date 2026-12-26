import json,glob,re,collections,unicodedata,sys
R=[]
for d in ["rows","rows_board","rows_board2","rows_board3","rows_ncert","rows_board4"]:
    for f in glob.glob(f"/home/claude/bio-src/{d}/*.json"): R+=json.load(open(f))
STOP=set("the a an of in to is are and or for with on by it its from this that which what how why give write name explain state any two one be as at mark marks each".split())
def toks(s):
    s=unicodedata.normalize("NFKC",s).lower()
    return set(w for w in re.findall(r"[a-z]{3,}|\d+",s) if w not in STOP)
DF=collections.Counter()
T=[]
for r in R:
    t=toks(r["questionText"]+" "+(" ".join(r.get("options",[])) if r.get("format")!="AR" else ""))
    T.append(t);DF.update(t)
import math
W=lambda w:math.log(len(R)/(1+DF[w]))
def best(q,n=1):
    a=toks(q);sa=sum(map(W,a)) or 1
    res=[]
    for r,t in zip(R,T):
        i=sum(map(W,a&t));sb=sum(map(W,t)) or 1
        res.append((2*i/(sa+sb),i/sa,r["id"],r))
    res.sort(key=lambda x:-x[0]);return res[:n]
def split(path,start=None,NEXT=False):
    import subprocess
    s=subprocess.run(["pdftotext","-layout",path,"-"],capture_output=True,text=True).stdout
    out=collections.OrderedDict();n=1;cur=None
    k=re.search(r"\n\s*SECTION\s*[-–: ]*\s*A\b",s)
    if k: s=s[k.end():]
    for l in s.split("\n"):
        for c in (n,n+1):
            m=re.match(rf"\s{{0,8}}(?:Q\.?\s*)?{c}\s*\.{{0,2}}\)?(?:\s{{2,}}|(?<=\.)\s+|$)(.*)" if NEXT else rf"\s{{0,8}}(?:Q\.?\s*)?{n}\s*[\.\)]?(?:\s+|$)(.*)",l)
            if m and not re.match(r"\s*(mark|MARK)",m[1]): cur=c;out[c]=[m[1]];n=c+1;break
            m=None
        if m: continue
        if cur: out[cur].append(l)
    return {k:"\n".join(x.strip() for x in v if x.strip() and not re.match(r"\s*(SECTION|Section|Page)",x)) for k,v in out.items()}
if __name__=="__main__":
    Q=split(sys.argv[1])
    for n,q in Q.items():
        parts=re.split(r"\n\s*OR\s*\n",q)
        for i,p in enumerate(parts):
            b=best(p)[0]
            print(f"--- {n}{'B' if i else ''} [{b[0]:.2f}/{b[1]:.2f} {b[2]}] {b[3]['questionText'][:110]!r}")
            if b[0]<0.8: print(p[:900])
