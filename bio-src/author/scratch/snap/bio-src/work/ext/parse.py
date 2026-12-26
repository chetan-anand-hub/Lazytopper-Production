import fitz, re, json, sys
SRC='/mnt/user-data/uploads/cbse-11-12/9-cbse-practice-questions/'
SUP=str.maketrans('0123456789+-−=()n','⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁼⁽⁾ⁿ')
SUB=str.maketrans('0123456789+-=()xnt','₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₓₙₜ')
def frags(page):
    out=[]
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines",[]):
            sp=[s for s in l["spans"] if s["text"]]
            if not sp: continue
            main=max(sp,key=lambda s:(s["size"],len(s["text"])))
            msz=main["size"]; base=main["origin"][1]
            t=''
            for s in sp:
                x=s["text"]
                if s["size"]<msz*0.8 and x.strip():
                    y=s["origin"][1]
                    if y>base+0.8: x=x.translate(SUB)
                    elif y<base-1.5: x=x.translate(SUP)
                t+=x
            if t.strip():
                out.append(dict(x0=l["bbox"][0],x1=l["bbox"][2],y=base,sz=msz,t=t))
    return out
def rows(fs):
    fs.sort(key=lambda f:(f["y"],f["x0"]))
    # attach small fragments (stray sub/superscripts) to the nearest row
    R=[]
    for f in fs:
        if R and abs(f["y"]-R[-1][0]["y"])<4.5: R[-1].append(f)
        else: R.append([f])
    out=[]
    for r in R:
        big=max(f["sz"] for f in r); base=max(r,key=lambda f:(f["sz"],len(f["t"])))["y"]
        r.sort(key=lambda f:f["x0"])
        t=''; px=None
        for f in r:
            x=f["t"]
            if f["sz"]<big*0.8:
                x=x.translate(SUB) if f["y"]>base+0.8 else (x.translate(SUP) if f["y"]<base-1.5 else x)
            if px is not None:
                gap=f["x0"]-px
                if gap>22 and not re.fullmatch(r'\s*(\(?[a-zA-Z]{1,3}\)|[A-D]\.|[-•]|\d\.)\s*',t): t=t.rstrip()+' | '
                elif gap>1.5 and not t.endswith(' '): t+=' '
            t+=x; px=f["x1"]
        out.append((base,r[0]["x0"],re.sub(r'[ \t\xa0]+',' ',t).strip(),r[-1]["x1"]))
    return out
def parse(pdf,out):
    d=fitz.open(SRC+pdf); qs=[]; keys={}; mode='q'; cur=None; marks=None; chap=''
    lasty=None
    for pno,page in enumerate(d,1):
        fs=frags(page); lasty=None
        left=[f for f in fs if f["x0"]<100 and re.match(r'\s*Q\s*\.\s*\d+',f["t"])]
        all_rows=rows([f for f in fs if f["y"]<page.rect.height-48])
        head=[f for f in fs if re.search(r'CHAPTER|^\s*\d+\.\s+[A-Z]{4}',f["t"]) and f["y"]<200]
        if head: chap=' '.join(f["t"] for f in head).strip(); cur=None
        qx=None
        body=[f for f in fs if f["y"]<page.rect.height-48]
        numc=[f for f in body if f["x0"]<100 and re.match(r'\s*Q\.?\s*\d',f["t"])]
        mk=[f for f in body if f["x0"]>470 and re.fullmatch(r'\s*\d\s*',f["t"])]
        rest=[f for f in body if f not in numc and f not in mk]
        for f in numc:
            tail=re.sub(r'^\s*Q\s*\.?\s*\d+\s*','',f["t"])
            if tail.strip(): rest.append(dict(f,t=tail,x0=104))
        events=[(f["y"]-9,0,f) for f in numc]+[(y,1,(y,x0,t,x1)) for (y,x0,t,x1) in rows(rest)]
        events.sort(key=lambda e:(e[0],e[1]))
        for y,k,v in events:
            if k==0:
                n=int(re.search(r'\d+',v["t"]).group())
                if mode=='k': cur=keys.setdefault(n,{'n':n,'p':[],'pages':[pno]})
                else:
                    cur={'n':n,'m':None,'p':[],'pages':[pno],'ch':chap}; qs.append(cur)
                lasty=None; continue
            y,x0,t,x1=v
            if re.search(r'Answer [Kk]ey',t): mode='k'; cur=None; continue
            if re.match(r'(Q\. ?No\b|Multiple Choice Quest|Free Response|Competency Focused)',t): 
                if t.startswith(('Multiple','Free','Q.')): continue
                continue
            if re.search(r'CHAPTER\s*:',t) or re.match(r'\d+\.\s+[A-Z]{4,}',t) and y<200: mode='q'; cur=None; continue
            if cur is None: continue
            if pno not in cur['pages']: cur['pages'].append(pno)
            newpar = lasty is None or y-lasty>16.5 or re.match(r'(\(?[a-zA-Z]\)|\([ivx]+\)|[ivx]+\)|[A-E]\.\s|[-•▪]|\d\.\s|Assertion|Reason|[PQRS]\)|OR$|\[)',t) or '|' in t
            # continuation across a page break
            if lasty is None and cur['p'] and t[:1].islower(): newpar=False
            if newpar or not cur['p']: cur['p'].append(t)
            else: cur['p'][-1]+=' '+t
            lasty=y
        for f in mk:
            if mode=='q' or True:
                c=[q for q in qs if pno in q['pages']]
                # nearest question number above on this page
                above=[g for g in numc if g["y"]<=f["y"]+8]
                if above:
                    n=int(re.search(r'\d+',max(above,key=lambda g:g["y"])["t"]).group())
                    for q in qs:
                        if q['n']==n and q['m'] is None and pno==q['pages'][0]: q['m']=int(f["t"])
    json.dump({'q':qs,'k':keys},open(out,'w'),ensure_ascii=False,indent=0)
    print(pdf,len(qs),len(keys),[q['n'] for q in qs if q['m'] is None], sorted(set(q['n'] for q in qs)^set(keys)))
parse('C12_Biology_CFPQ_Vol2.pdf','v2.json')
parse('C12_Biology_CFPQ_Vol1_2023.pdf','v1.json')
