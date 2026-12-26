import json,glob,re,collections,difflib,unicodedata,os
from txt import eng
B="/mnt/user-data/uploads/cbse-11-12/5-cbse-board-papers-class-12/Biology"
def files(sub):
    return sorted(glob.glob(f"{B}/{sub}/question-papers/**/*.pdf",recursive=True))
TARGETS=[]
for y in ["2023","2024","2025","2026","2024-COMPTT","2025-COMPTT","2026-COMPTT"]:
    for p in files(y):
        n=os.path.basename(p)
        m=re.search(r"57[-_]S[-_](\d)",n)
        if m: s=f"57-S-{m[1]}"; first=s.endswith("-1")
        else:
            m=re.search(r"57[-_](\d)[-_](\d)",n); s=f"57-{m[1]}-{m[2]}"; first=m[2]=="1"
        if first: continue
        yr=y.split("-")[0]; comptt="COMPTT" in y
        TARGETS.append((yr,comptt,s,p))
def toks(s):
    s=unicodedata.normalize("NFKC",s.replace("′","'")).lower().replace("’","'")
    s=re.sub(r"(?<=[35])\s*'(?![a-z])"," prime ",s)
    return re.findall(r"[a-z]+|\d+",s)
def blocks(path):
    L=eng(path); pg=0; lines=[]
    for l in L:
        if l.startswith("== p"): pg=int(l[4:]); continue
        if l in("{ }","_________"): continue
        lines.append((pg,l))
    st=next((i for i,(p,l) in enumerate(lines) if re.match(r"SECTION\s*[–—-]?\s*A\b",l)),0)
    idx={};i=st;n=1
    while n<=33:
        j=next((k for k in range(i,len(lines)) if re.match(rf"{n}\s*\.(?!\d)",lines[k][1])),None)
        if j is None: n+=1; continue
        idx[n]=j;i=j+1;n+=1
    out={};keys=sorted(idx)
    for a,n in enumerate(keys):
        e=idx[keys[a+1]] if a+1<len(keys) else len(lines)
        seg=[]
        for p,l in lines[idx[n]:e]:
            if re.match(r"(SECTION\b|For Questions? numbers?\b|Questions? (No|number))",l,re.I): break
            if re.search(r"Visually Impaired",l,re.I): seg.append((p,"@@VI")); continue
            seg.append((p,l))
        out[n]=seg
    return out
def clean(seg):
    t=[]
    for p,l in seg:
        if l=="@@VI": break
        if re.fullmatch(r"[1-5½]|\d?½|[\d½\s]*[+=×][\d½\s+=×x]*",l): continue
        if re.search(r"57\s*[/|]\s*[0-9S]\s*[/|]\s*\d|P\s*a\s*g\s*e$|\bPage\s+\d+|P\.\s*T\.\s*O|^J{3,}|^\d\s*\|\s*P", l, re.I): continue
        if re.match(r"Student to attempt",l,re.I): continue
        t.append(l)
    if t: t[0]=re.sub(r"^\d{1,2}\s*\.\s*","",t[0])
    return "\n".join(t)
def groups():
    G=[]
    for f in sorted(glob.glob("/home/claude/bio-src/rows_board/*.json")+glob.glob("/home/claude/bio-src/rows_board2/*.json")):
        d=collections.OrderedDict()
        for r in json.load(open(f)): d.setdefault(re.sub(r" OR$","",r["qNo"]),[]).append(r)
        for q,rs in d.items(): G.append((os.path.basename(f),q,rs))
    return G
def rowtext(rs):
    out=[]
    for r in rs:
        out.append(r["questionText"])
        if r.get("options") and not r["options"][0].startswith("Both Assertion"):
            out+= [f"({'ABCD'[i]}) {o}" for i,o in enumerate(r["options"])]
    return "\n".join(out)
def score(a,b):
    A=collections.Counter(a);Bc=collections.Counter(b)
    i=sum((A&Bc).values())
    return (i/max(1,sum(A.values())), i/max(1,sum(Bc.values())))
def run():
    G=groups(); GT=[[w for w in toks(rowtext(rs)) if w not in("or",)] for _,_,rs in G]
    res=[]
    for yr,comptt,s,p in TARGETS:
        bl=blocks(p)
        for n in range(1,34):
            if n not in bl: res.append(dict(yr=yr,c=comptt,s=s,p=p,q=n,miss=True)); continue
            bt=[w for w in toks(clean(bl[n])) if w not in("or",)]
            best=None
            for gi,(f,q,rs) in enumerate(G):
                rec,prec=score(GT[gi],bt)
                fsc=2*rec*prec/max(1e-9,rec+prec)
                same=(f"_{yr}_" in f)+(s[:4] in f)+(("comptt" in f)==comptt)
                k=(round(fsc,3),same)
                if best is None or k>best[0]: best=(k,gi,rec,prec)
            f,q,rs=G[best[1]]
            res.append(dict(yr=yr,c=comptt,s=s,p=p,q=n,f=best[0][0],src=f,sq=q,rec=best[2],prec=best[3],gi=best[1],text=clean(bl[n]),page=bl[n][0][0],pages=sorted({a for a,_ in bl[n]})))
    return G,res
