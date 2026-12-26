import re,json,sys,glob,os
from fractions import Fraction
S="/home/claude/bio-src/"
C=open(S+"EXTRACTION_CONTRACT.md").read()
SUB={int(m[1]):(m[2],[x.strip() for x in m[3].split(" · ")]) for m in re.finditer(r"^- Chapter-(\d+): ([^\n]*?): ([^\n]*)$",C,re.M) if " · " in m[3]}
for n,(name,l) in list(SUB.items()):
    line=re.search(rf"^- Chapter-{n}: (.*)$",C,re.M)[1]
    head=["Population interactions","Down's"]
    nm={1:"Sexual Reproduction in Flowering Plants",2:"Human Reproduction",3:"Reproductive Health",4:"Principles of Inheritance and Variation",5:"Molecular Basis of Inheritance",6:"Evolution",7:"Human Health and Diseases",8:"Microbes in Human Welfare",9:"Biotechnology - Principles and Processes",10:"Biotechnology and its Applications",11:"Organisms and Populations",12:"Ecosystem",13:"Biodiversity and its Conservation"}[n]
    SUB[n]=(nm,line[len(nm)+2:].split(" · "))
AR=["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation for Assertion (A).","Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation for Assertion (A).","Assertion (A) is true, but Reason (R) is false.","Assertion (A) is false, but Reason (R) is true."]
D={"E":"Easy","M":"Medium","H":"Hard"}
BL={"R":"Remembering","U":"Understanding","P":"Applying","N":"Analysing","V":"Evaluating","C":"Creating"}
MK={"½":Fraction(1,2),"¼":Fraction(1,4)}
def num(t):
    v=Fraction(0); 
    m=re.fullmatch(r"(\d*)([½¼]?)",t); assert m and t,t
    return (int(m[1]) if m[1] else 0)+MK.get(m[2],0)
def sec(q): return ("A",1) if q<=16 else ("B",2) if q<=21 else ("C",3) if q<=28 else ("D",4) if q<=30 else ("E",5)
LAB=re.compile(r"^(\((?:[a-h]|i{1,3}|iv|v|vi{1,3}|[A-E]|\d)\)|OR$|OR\b|Case\b|Reason\b|Assertion\b|Options\b|Column\b|\(?[IVX]+[\.\):]|[•●\-–]\s|[a-d]\.\s|5['′]|3['′]|Statement\b|Note\b|Choose\b|Frame \d|Answer\b)")
BARE=re.compile(r"^(\((?:[a-h]|i{1,3}|iv|v|vi{1,3}|[A-E]|\d)\)|[a-d]\.)$")
def join(ls):
    out=[]
    for l in ls:
        if out and BARE.match(out[-1].split("\n")[-1].strip()) : out[-1]+=" "+l
        elif out and re.fullmatch(r"(\([a-e]\) )?\((i{1,3}|iv|v)\)",out[-1]): out[-1]+=" "+l
        elif not out or LAB.match(l) or out[-1]=="OR": out.append(l)
        else: out[-1]+=" "+l
    return "\n".join(re.sub(r"[ \t]+"," ",x).strip() for x in out)
def lines(paper):
    d={};pg=None;p={}
    for l in open(S+f"work/txt_board/{paper}."+("ocr" if paper.startswith("2025") else "en")+".txt").read().split("\n"):
        if l.startswith("== p"): pg=int(l[4:]);continue
        if l: k,_,t=l.partition(" ");d[int(k)]=t;p[int(k)]=pg
    return d,p
def build(paper):
    year,s=paper.split("_")
    comptt=False
    E,EP=lines(paper)
    rows=[];cur=None;last=None
    for l in open(S+f"work/dsl_board/{paper}.txt").read().split("\n"):
        if l.startswith("## "):
            q,ch,codes,why=[x.strip() for x in (l[3:]+" |").split("|")][:4]
            qn=int(q.rstrip("B")); c,sub=ch.split(":",1); c=int(c)
            hit=[x for x in SUB[c][1] if x.startswith(sub)]; assert len(hit)==1,(paper,q,ch,hit,SUB[c][1])
            sc,mk=sec(qn); df,bl,cb=codes.split()
            cur={"_q":q,"L":[],"O":[],"S":[],"B":[],"Q":None,"x":{}}
            cur["r"]=dict(id=f"C12B-PYQ-{year}-{s}-{qn:02d}"+("B" if q.endswith("B") else ""),source="board",session=year,qNo=f"Q{qn}"+(" OR" if q.endswith("B") else ""),chapter=f"Chapter-{c}: {SUB[c][0]}",subtopic=hit[0],inSyllabus2026_27=True,section=sc,marks=mk,format=None,difficulty=D[df],bloomSkill=BL[bl],questionText="",isCompetencyBased=cb=="y",competencyReason=why or "Recall of NCERT textbook content")
            assert cb=="n" or why,(q,"why")
            rows.append(cur);last=None;continue
        m=re.match(r"(Q|O|K|S|F|G|X|N|P|T|V|Z|B|L|R)(?::| )\s?(.*)$",l)
        if m and not (last=="Q" and m[1]=="O" and l=="OR") and not l.startswith("N = "):
            k,v=m.groups();last=k
            if k=="L":
                for part in v.split(","):
                    a,_,b=part.strip().partition("-"); cur["L"]+=list(range(int(a),int(b or a)+1))
            elif k=="Q":cur["Q"]=v
            elif k=="R":cur.setdefault("rep",[]).append(v.split("=>"))
            elif k=="O":cur["O"].append(v)
            elif k=="S":
                mm,_,t=v.partition(" ");val=num(mm);cur["S"].append((val,f"[{mm} {'marks' if val>1 else 'mark'}] {t}"))
            elif k=="B":
                pg,bb=v.split();cur["B"].append((int(pg),[float(z) for z in bb.split(",")]))
            else:cur["x"][k]=v
        elif l.strip():
            assert last=="Q",(paper,l); cur["Q"]+=("\n" if cur["Q"] else "")+l
    out=[];aside=[];boxes={}
    for c in rows:
        r=c["r"];x=c["x"];q=c["_q"]
        ls=[E[i] for i in c["L"]]
        if year=="2025": ls=[re.sub(r"(?<=[.?:])\s+[1-5]$","",z) for z in ls]
        if ls: ls[0]=re.sub(r"^\d{1,2}[.,](?!\d)\s*","",ls[0]); ls=[z for z in ls if z]
        opts=[]
        whole=q.endswith("B") or any(z["_q"]==q+"B" for z in rows)
        if whole and ls:
            ls[0]=re.sub(r"^\([ab]\)\s*","",ls[0]); ls=[z for z in ls if z]
        if r["section"]=="A":
            isar=any("Assertion" in z for z in ls) or (c["Q"] or "").startswith("Assertion")
            r["format"]="AR" if isar else "MCQ"
            idx=[i for i,z in enumerate(ls) if re.match(r"^\(A\)(\s|$)",z)]
            if idx and not isar and not c["O"]:
                k=idx[-1];tail=ls[k:];ls=ls[:k]
                for z in tail:
                    mm=re.match(r"^\(([A-D])\)\s*(.*)$",z)
                    if mm: assert "ABCD"[len(opts)]==mm[1],(paper,q,tail);opts.append(mm[2])
                    else: opts[-1]=(opts[-1]+" "+z).strip()
            if c["O"]:opts=c["O"]
            if isar and not opts:opts=AR
        else: r["format"]={"B":"VSA","C":"SA","D":"CASE","E":"LA"}[r["section"]]
        text=join(ls)
        if c["Q"] is not None: text=(c["Q"].replace("{L}",text)).strip()
        text=re.sub(r" +([?,.])(?=\s|$)",r"\1",text)
        text="\n".join(re.sub(r"(?<=[.?]) +(?:\d?½|\d)(?: ?\+ ?(?:\d?½|\d))*$","",z) for z in text.split("\n"))
        text=re.sub(r"(?m)^(\([a-c]\)) \|\s+(?=[^|\n]*$)",r"\1 ",text)
        if year=="2025": text=text.replace(" — "," – "); text=re.sub(r"\b([35])\s?[’']",lambda m:m[1]+"′",text)
        for a,b in c.get("rep",[]):
            assert a in text,(paper,q,a); text=text.replace(a,b)
        r["questionText"]=text
        if r["section"]=="A":
            opts=[re.sub(r"\s+"," ",o).strip() for o in opts]
            assert len(opts)==4 and all(opts),(paper,q,opts)
            r["options"]=opts;r["answer"]=x["K"];r["finalAnswer"]=x.get("F") or opts["ABCD".index(x["K"])]
            r["solutionSteps"]=[t+(" (authored)" if not t.endswith("(authored)") else "") for v,t in c["S"]]
        else:
            r["solutionSteps"]=[t for v,t in c["S"]];r["finalAnswer"]=x.get("F")
        assert r["finalAnswer"],(paper,q,"F")
        tot=sum(v for v,t in c["S"]); assert tot==r["marks"],(paper,q,"steps",float(tot))
        assert len(text)>10,(paper,q,text)
        if "G" in x:
            assert c["B"],(paper,q);r["figure"]=x["G"];r["figurePage"]=c["B"][0][0]
            boxes[r["id"]]={"pdf":f"{paper}.pdf","figures":[{"page":p,"bbox":b} for p,b in c["B"]],"reviewed":True,"note":"crop reviewed by eye (BIO-EXTRACT-2)"}
        if "X" in x:r["solutionFigure"]=x["X"]
        if "N" in x:r["keyNote"]="Official CBSE key differs: "+x["N"]
        if "P" in x:r["pinEligible"]=False;r["pinNote"]=x["P"]
        if "T" in x:r["notes"]=x["T"]
        if "V" in x:r["variantFamily"]=x["V"]
        if "Z" in x:
            r["inSyllabus2026_27"]=False;r["reason"]=x["Z"];aside.append(r);boxes.pop(r["id"],None)
        else:out.append(r)
    allr=out+aside
    main=[r for r in allr if not r["id"].endswith("B")]
    nums=sorted(int(r["qNo"].split()[0][1:]) for r in main)
    ok= nums==list(range(1,34)) and sum(r["marks"] for r in main)==70
    name=f"bio_pyq_{year}_{s}_rows.json"
    open(S+"rows_board/"+name,"w").write(json.dumps(out,ensure_ascii=False,indent=1)+"\n")
    os.makedirs(S+"set_aside",exist_ok=True)
    if aside:open(S+"set_aside/"+name,"w").write(json.dumps(aside,ensure_ascii=False,indent=1)+"\n")
    elif os.path.exists(S+"set_aside/"+name): os.remove(S+"set_aside/"+name)
    bp=S+"work/boxes_board.json";B=json.load(open(bp)) if os.path.exists(bp) else {}
    B={k:v for k,v in B.items() if v["pdf"]!=f"{paper}.pdf"};B.update(boxes)
    json.dump(dict(sorted(B.items())),open(bp,"w"),indent=1)
    import pymupdf
    d=pymupdf.open(S+f"pdf/{paper}.pdf")
    for i,v in boxes.items():
        for k,f in enumerate(v["figures"]):
            d[f["page"]-1].get_pixmap(dpi=110,clip=pymupdf.Rect(f["bbox"])).save(S+f"work/board_figs/{i}_{k+1}.png")
    print(paper,"rows",len(out),"aside",len(aside),"main",len(main),"marks",sum(r["marks"] for r in main),"OK" if ok else "CHECK","cbq",sum(r["marks"] for r in main if r["isCompetencyBased"]),"figs",len(boxes))
for p in sys.argv[1:]:build(p)
