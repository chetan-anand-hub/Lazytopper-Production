#!/usr/bin/env python3
# DSL (work/b2/dsl/<paper>.txt) -> rows_board2 / set_aside / boxes_board2 / board2_figs. usage: python -I build.py <paper>
import re,json,sys,os,subprocess
from fractions import Fraction
import pymupdf
S="/home/claude/bio-src/";W=S+"work/b2/"
C=open(S+"EXTRACTION_CONTRACT.md").read()
NM={1:"Sexual Reproduction in Flowering Plants",2:"Human Reproduction",3:"Reproductive Health",4:"Principles of Inheritance and Variation",5:"Molecular Basis of Inheritance",6:"Evolution",7:"Human Health and Diseases",8:"Microbes in Human Welfare",9:"Biotechnology - Principles and Processes",10:"Biotechnology and its Applications",11:"Organisms and Populations",12:"Ecosystem",13:"Biodiversity and its Conservation"}
SUB={n:re.search(rf"^- Chapter-{n}: (.*)$",C,re.M)[1][len(nm)+2:].split(" · ") for n,nm in NM.items()}
AR=["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true, but Reason (R) is false.","Assertion (A) is false, but Reason (R) is true."]
D={"E":"Easy","M":"Medium","H":"Hard"}
BL={"R":"Remembering","U":"Understanding","P":"Applying","N":"Analysing","V":"Evaluating","C":"Creating"}
MK={"½":Fraction(1,2),"¼":Fraction(1,4),"":0}
def num(t):
    m=re.fullmatch(r"(\d*)([½¼]?)",t);assert m and t,t
    return (int(m[1]) if m[1] else 0)+MK[m[2]]
def sec(q):return ("A",1) if q<=16 else ("B",2) if q<=21 else ("C",3) if q<=28 else ("D",4) if q<=30 else ("E",5)
def parse(paper):
    rows=[];cur=None;tag=None
    for l in open(W+f"dsl/{paper}.txt").read().split("\n"):
        if l.startswith("## "):
            a=[x.strip() for x in l[3:].split("|")]
            cur={"h":a,"T":{}};rows.append(cur);tag=None;continue
        m=re.match(r"@([A-Z]+)(?: (.*))?$",l)
        if m:
            tag=m[1];cur["T"].setdefault(tag,[]).append(m[2] or "")
        elif tag and l.strip():
            cur["T"][tag][-1]+=("\n" if cur["T"][tag][-1] else "")+l
    return rows
def build(paper):
    p=paper.split("_");year=p[0];comptt=p[1]=="comptt";s=p[-1]
    out=[];aside=[];boxes={}
    for c in parse(paper):
        q,ch,codes,why=(c["h"]+[""])[:4];T=c["T"]
        one=lambda k:T[k][0].strip() if k in T else None
        qn=int(q.rstrip("B"));cn,sub=ch.split(":",1);cn=int(cn)
        hit=[x for x in SUB[cn] if x.startswith(sub)]
        if len(hit)>1: hit=[x for x in hit if x==sub]
        assert len(hit)==1,(paper,q,ch,hit,SUB[cn])
        sc,mk=sec(qn);df,bl,cb=codes.split()
        assert cb=="n" or why,(q,"why")
        rid=f"C12B-PYQ-{year}-"+("COMPTT-" if comptt else "")+f"{s}-{qn:02d}"+("B" if q.endswith("B") else "")
        r=dict(id=rid,source="comptt" if comptt else "board",session=year,qNo=f"Q{qn}"+(" OR" if q.endswith("B") else ""),chapter=f"Chapter-{cn}: {NM[cn]}",subtopic=hit[0],inSyllabus2026_27=True,section=sc,marks=mk,format=None,difficulty=D[df],bloomSkill=BL[bl],questionText="",isCompetencyBased=cb=="y",competencyReason=why or "Recall of NCERT textbook content")
        if "AR" in T:
            a,b=one("AR").split("||")
            r["questionText"]=f"Assertion (A) : {a.strip()}\nReason (R) : {b.strip()}";r["format"]="AR"
        else:
            r["questionText"]=one("Q")
            r["format"]="MCQ" if sc=="A" else {"B":"VSA","C":"SA","D":"CASE","E":"LA"}[sc]
        steps=[];tot=Fraction(0)
        for t in T.get("S",[]):
            mm,_,tx=t.partition(" ");v=num(mm);tot+=v
            steps.append(f"[{mm} {'marks' if v>1 else 'mark'}] {tx.strip()}")
        assert tot==mk,(paper,q,"steps",float(tot))
        if sc=="A":
            opts=[o.strip() for o in one("O").split(";;")] if "O" in T else AR
            assert len(opts)==4 and all(opts),(paper,q,opts)
            k=one("K");r["options"]=opts;r["answer"]=k;r["finalAnswer"]=one("F") or opts["ABCD".index(k)]
            steps=[t if t.endswith("(authored)") else t+" (authored)" for t in steps]
        else:r["finalAnswer"]=one("F")
        r["solutionSteps"]=steps;assert r["finalAnswer"],(paper,q,"F")
        if "G" in T:
            r["figure"]=one("G");bx=[]
            for b in T["B"]:
                pg,bb=b.split();x0,y0,x1,y1=[float(z) for z in bb.split(",")]
                pr=pymupdf.open(S+f"pdf/{paper}.pdf")[int(pg)-1].rect
                bx.append({"page":int(pg),"bbox":[round(x0/1.25+pr.width*.03,1),round(y0/1.25+pr.height*.045,1),round(x1/1.25+pr.width*.03,1),round(y1/1.25+pr.height*.045,1)]})
            r["figurePage"]=bx[0]["page"]
            boxes[rid]={"pdf":f"{paper}.pdf","figures":bx,"reviewed":True,"note":"crop reviewed by eye (BIO-EXTRACT-4)"}
        if "X" in T:r["solutionFigure"]=one("X")
        if "N" in T:r["keyNote"]="Official CBSE key differs: "+one("N")
        if "P" in T:r["pinEligible"]=False;r["pinNote"]=one("P")
        if "T" in T:r["notes"]=one("T")
        if "V" in T:r["variantFamily"]=one("V")
        if "Z" in T:
            r["inSyllabus2026_27"]=False;r["reason"]=one("Z");aside.append(r);boxes.pop(rid,None)
        else:out.append(r)
    allr=out+aside
    main=sorted(int(r["qNo"].split()[0][1:]) for r in allr if not r["id"].endswith("B"))
    assert main==list(range(1,34)) and sum(r["marks"] for r in allr if not r["id"].endswith("B"))==70,(paper,main)
    assert len({r["id"] for r in allr})==len(allr)
    name=f"bio_pyq_{year}_"+("comptt_" if comptt else "")+f"{s}_rows.json"
    os.makedirs(S+"rows_board2",exist_ok=True)
    open(S+"rows_board2/"+name,"w").write(json.dumps(out,ensure_ascii=False,indent=1)+"\n")
    ap=S+"set_aside/"+name
    if aside:open(ap,"w").write(json.dumps(aside,ensure_ascii=False,indent=1)+"\n")
    elif os.path.exists(ap):os.remove(ap)
    bp=S+"work/boxes_board2.json";B=json.load(open(bp)) if os.path.exists(bp) else {}
    B={k:v for k,v in B.items() if v["pdf"]!=f"{paper}.pdf"};B.update(boxes)
    json.dump(dict(sorted(B.items())),open(bp,"w"),indent=1)
    d=pymupdf.open(S+f"pdf/{paper}.pdf")
    from PIL import Image,ImageDraw
    ims=[]
    for i,v in boxes.items():
        for k,f in enumerate(v["figures"]):
            pth=S+f"work/board2_figs/{i}_{k+1}.png"
            d[f["page"]-1].get_pixmap(dpi=110,clip=pymupdf.Rect(f["bbox"])).save(pth)
            px=d[f["page"]-1].get_pixmap(dpi=60,clip=pymupdf.Rect(f["bbox"]))
            im=Image.frombytes("RGB",(px.width,px.height),px.samples);c=Image.new("RGB",(max(im.width,90),im.height+12),"white");c.paste(im,(0,12));dr=ImageDraw.Draw(c);dr.text((1,0),i[-8:],fill="red");dr.rectangle([0,0,c.width-1,c.height-1],outline="red");ims.append(c)
    if ims:
        rowsim=[[]];wd=0
        for im in ims:
            if wd+im.width>1300:rowsim.append([]);wd=0
            rowsim[-1].append(im);wd+=im.width
        H=sum(max(i.height for i in r) for r in rowsim);c=Image.new("RGB",(1300,H),"gray");y=0
        for r in rowsim:
            x=0
            for im in r:c.paste(im,(x,y));x+=im.width
            y+=max(i.height for i in r)
        c.save("/tmp/r/figs.png")
    # typed words that neither OCR nor the text layer of the paper has
    tp=W+f"txt/{paper}_ref.txt"
    if not os.path.exists(tp):
        t=""
        for i,pg in enumerate(d):
            if i<2 or i%2:continue
            px=pg.get_pixmap(dpi=200)
            t+=subprocess.run(["tesseract","-","-","-l","eng","--psm","4"],input=px.tobytes("png"),capture_output=True).stdout.decode()+pg.get_text()
        open(tp,"w").write(t)
    norm=lambda t:re.findall(r"[a-z]{3,}",t.lower().replace("-\n",""))
    ref=set(norm(open(tp).read()))
    miss={}
    for r in allr:
        w=[x for x in norm(r["questionText"]+" "+" ".join(r.get("options",[]))) if x not in ref]
        if w:miss[r["qNo"]]=w
    print(paper,"rows",len(out),"aside",len(aside),"cbq",sum(r["marks"] for r in allr if r["isCompetencyBased"] and not r["id"].endswith("B")),"figs",len(boxes))
    print("words not in OCR/text:",miss)
    r=subprocess.run(["node","scripts/c12bio/rowsToTs.mjs",S+"rows_board2/"+name,"--out",(tmp:=__import__("tempfile").mkdtemp()),"--public",tmp+"/p","--no-figures"],cwd="/home/claude/wt/bio-ingest-1/lazytopper",capture_output=True,text=True)
    print("generator exit",r.returncode,(r.stdout+r.stderr)[-900:])
build(sys.argv[1])
