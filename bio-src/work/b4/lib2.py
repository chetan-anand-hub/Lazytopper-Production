import json,re,sys,os,glob,subprocess
sys.path.insert(0,"/home/claude/bio-src/work/b4")
C=open("/home/claude/bio-src/EXTRACTION_CONTRACT.md").read()
NM=["Sexual Reproduction in Flowering Plants","Human Reproduction","Reproductive Health","Principles of Inheritance and Variation","Molecular Basis of Inheritance","Evolution","Human Health and Diseases","Microbes in Human Welfare","Biotechnology - Principles and Processes","Biotechnology and its Applications","Organisms and Populations","Ecosystem","Biodiversity and its Conservation"]
SUB={n+1:re.search(rf"^- Chapter-{n+1}: (.*)$",C,re.M)[1][len(NM[n])+2:].split(" · ") for n in range(13)}
AR=["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation for Assertion (A).","Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation for Assertion (A).","Assertion (A) is true, but Reason (R) is false.","Assertion (A) is false, but Reason (R) is true."]
D={"E":"Easy","M":"Medium","H":"Hard"};BL={"R":"Remembering","U":"Understanding","P":"Applying","N":"Analysing","V":"Evaluating","C":"Creating"}
def val(m): return {"½":0.5}.get(m) or (int(m[:-1])+0.5 if m.endswith("½") else float(m))
def clean(t,mk):
    L=[]
    ls=t.split("\n")
    if mk==int(mk): ls[0]=re.sub(rf"\s+{int(mk)}\s*$","",ls[0])
    for l in ls:
        l=re.sub(r"\s{3,}(\[?[0-9½]+\]?|[0-9½ ]+[+x×][0-9½ +x×=]*)\s*$","",l).strip()
        l=re.sub(r"[ \t]+"," ",l)
        if not l: continue
        if L and not re.match(r"(\(?[a-hivxA-D][\)\.]|[IVX]+[\.\)]|Assertion|Reason|[•\-])(\s|$)",l): L[-1]+=" "+l
        else: L.append(l)
    s="\n".join(L)
    return s
def run(paper,dsl,meta):
    """meta: prefix, fname, source, session, sourceDoc, pdf(path for @ stems), pad"""
    rows=[];reps=[];aside=[]
    ext={}
    if meta.get("pdf"):
        from m import split
        ext=split(meta["pdf"])
    sec,mk="A",1
    blocks=re.split(r"^(?=#|=)",dsl,flags=re.M)
    for b in blocks:
        b=b.strip("\n")
        if not b.strip(): continue
        lines=b.split("\n");h=lines[0]
        if h.startswith("##"): _,sec,mk=h.split();mk=val(mk);continue
        if h.startswith("=X"):
            _,q,i=h.split()[:3];reps.append({"id":i,"paper":paper,"qNo":q});continue
        if h.startswith("=A"):
            _,q,why=h.split(" ",2);aside.append({"paper":paper,"qNo":"Q"+q,"reason":why});continue
        p=[x.strip() for x in h[1:].split("|")]
        q,ch,sub,code=p[:4];extra=dict(x.split("=",1) for x in p[4:])
        m=val(extra["m"]) if "m" in extra else mk
        s=extra.get("s",sec)
        o=q.endswith("B");n=int(q.rstrip("B"))
        hit=[x for x in SUB[int(ch)] if x.lower().startswith(sub.lower())]
        if len(hit)!=1: hit=[x for x in SUB[int(ch)] if x.lower()==sub.lower()]
        assert len(hit)==1,(q,sub,SUB[int(ch)])
        text=[];steps=[];opts=None;ans=None;r={};why="";final=None
        for l in lines[1:]:
            k=l[:3]
            if re.match(r"(\d*½?|\d+)\| ",l):
                a,t=l.split("| ",1);v=val(a);steps.append((v,t))
            elif k=="O: ":
                o_,ans=l[3:].rsplit(" = ",1);opts=[x.strip() for x in o_.split(" ~ ")]
            elif k=="F: ": final=l[3:]
            elif k=="W: ": why=l[3:]
            elif k=="G: ": fg,pg=l[3:].rsplit(" @",1);r["figure"]=fg;r["figurePage"]=int(pg)
            elif k=="S: ": r["solutionFigure"]=l[3:]
            elif k=="K: ": r["keyNote"]=l[3:]
            elif k=="N: ": r["notes"]=l[3:]
            elif k=="P: ": r["pinEligible"]=False;r["pinNote"]=l[3:]
            else: text.append(l)
        text="\n".join(text).strip()
        if text.startswith("@"):
            parts=re.split(r"\n\s*OR\s*(?:\n|$)",ext[n])
            x=clean(parts[int(o) if len(parts)>1 else 0],m)
            text=x+(("\n"+text[1:].strip()) if text[1:].strip() else "")
        for a,bb in [(r"\s*\[\[cut (.+?)\]\]",None)]:
            mm=re.search(a,text); text=text.replace("[[cut ]]","")
            if mm: text=re.sub(a,"",text); text=text.split(mm[1])[0].strip()
        fmt="AR" if re.match(r"Assertion",text) else "MCQ" if opts or (ans) else {2:"VSA",3:"SA",4:"CASE",5:"LA"}.get(m,"VSA" if m<3 else "LA" if m>=5 else "SA")
        if "f" in extra: fmt=extra["f"]
        if fmt=="AR" and opts is None: opts=AR
        total=sum(v for v,_ in steps); assert abs(total-m)<1e-9,(paper,q,total,m)
        def lab(v): 
            i=int(v);h_="½" if v-i else ""
            return f"[{(str(i) if i else '')+h_} mark{'s' if v>1 else ''}]"
        st=[f"{lab(v)} {t}" for v,t in steps]
        qq=f"Q{n}"+(" OR" if o else "")
        d,bl,cb=code
        if cb=="y": assert why,(q,"why")
        row=dict(id=meta["prefix"]+f"{n:0{meta.get('pad',2)}d}"+("B" if o else ""),source=meta["source"],qNo=qq,chapter=f"Chapter-{ch}: {NM[int(ch)-1]}",subtopic=hit[0],inSyllabus2026_27=True,section=s,marks=int(m) if m==int(m) else m,format=fmt,difficulty=D[d],bloomSkill=BL[bl],questionText=text,isCompetencyBased=cb=="y",competencyReason=why or "Recall of NCERT textbook content")
        for k in ("session","sourceDoc"):
            if meta.get(k): row[k]=meta[k]
        if opts:
            assert ans in "ABCD" and len(opts)==4,(q,opts);row["options"]=opts;row["answer"]=ans;final=final or opts["ABCD".index(ans)]
        row["solutionSteps"]=st
        row["finalAnswer"]=final or " ".join(re.sub(r"\s*\(authored\)$","",t) for _,t in steps)
        row.update(r);rows.append(row)
    if rows: json.dump(rows,open(f"/home/claude/bio-src/rows_board4/bio_{meta['fname']}_rows.json","w"),ensure_ascii=False,indent=1)
    W="/home/claude/bio-src/work/b4/"
    R=json.load(open(W+"repeats_b.json")) if os.path.exists(W+"repeats_b.json") else []
    R=[x for x in R if x["paper"]!=paper]+reps;json.dump(R,open(W+"repeats_b.json","w"),indent=1)
    if aside: json.dump(aside,open(f"/home/claude/bio-src/set_aside/bio_{meta['fname']}_rows.json","w"),ensure_ascii=False,indent=1)
    S=json.load(open(W+"counts_b.json")) if os.path.exists(W+"counts_b.json") else {}
    S[paper]=dict(new=len(rows),repeats=len(reps),aside=len(aside));json.dump(S,open(W+"counts_b.json","w"))
    print(paper,S[paper])
    if "-v" in sys.argv:
        for r in rows: print(">>",r["qNo"],r["questionText"])
