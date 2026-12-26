import json,re,sys,glob,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
exec(open(os.path.dirname(os.path.abspath(__file__))+'/copy.py').read().split('def pname')[0].split("exec(open('cls.py').read())")[0]) if False else None
C=open("/home/claude/bio-src/EXTRACTION_CONTRACT.md").read()
NM=["Sexual Reproduction in Flowering Plants","Human Reproduction","Reproductive Health","Principles of Inheritance and Variation","Molecular Basis of Inheritance","Evolution","Human Health and Diseases","Microbes in Human Welfare","Biotechnology - Principles and Processes","Biotechnology and its Applications","Organisms and Populations","Ecosystem","Biodiversity and its Conservation"]
SUB={n+1:re.search(rf"^- Chapter-{n+1}: (.*)$",C,re.M)[1][len(NM[n])+2:].split(" · ") for n in range(13)}
AR=["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation for Assertion (A).","Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation for Assertion (A).","Assertion (A) is true, but Reason (R) is false.","Assertion (A) is false, but Reason (R) is true."]
D={"E":"Easy","M":"Medium","H":"Hard"};BL={"R":"Remembering","U":"Understanding","P":"Applying","N":"Analysing","V":"Evaluating","C":"Creating"}
class Paper:
    def __init__(s,name):
        s.name=name  # e.g. 2026_57-1-2 / 2026_comptt_57-7-2
        s.path=f"/home/claude/bio-src/rows_board3/bio_pyq_{name}_rows.json"
        s.rows={r['id']:r for r in json.load(open(s.path))} if os.path.exists(s.path) else {}
        p=name.split("_");s.year=p[0];s.c=len(p)==3;s.set=p[-1]
    def add(s,q,ch,sub,code,text,steps,marks=None,opts=None,ans=None,final=None,why="",fig=None,page=None,sfig=None,key=None,notes=None,pin=None,section=None,insyl=True):
        b=str(q).endswith("B");n=int(str(q).rstrip("B"))
        hit=[x for x in SUB[ch] if x.lower().startswith(sub.lower())];assert len(hit)==1,(q,sub,hit,SUB[ch])
        sec,mk=("A",1) if n<=16 else ("B",2) if n<=21 else ("C",3) if n<=28 else ("D",4) if n<=30 else ("E",5)
        if section: sec=section
        if marks: mk=marks
        d,bl,cb=code
        fmt="AR" if text.startswith("Assertion") else "MCQ" if opts else {2:"VSA",3:"SA",4:"CASE",5:"LA"}.get(mk,"VSA")
        if fmt=="AR": opts=AR
        total=0
        for st in steps:
            m=re.match(r"\[(\d*)(½?) marks?\]",st);assert m,(q,st)
            total+=int(m[1] or 0)+(0.5 if m[2] else 0)
        assert total==mk,(s.name,q,total,mk)
        r=dict(id=f"C12B-PYQ-{s.year}-{'COMPTT-' if s.c else ''}{s.set}-{n:02d}"+("B" if b else ""),source="comptt" if s.c else "board",session=s.year,qNo=f"Q{n}"+(" OR" if b else ""),chapter=f"Chapter-{ch}: {NM[ch-1]}",subtopic=hit[0],inSyllabus2026_27=insyl,section=sec,marks=mk,format=fmt,difficulty=D[d],bloomSkill=BL[bl],questionText=text,isCompetencyBased=cb=="y",competencyReason=why or "Recall of NCERT textbook content")
        assert cb=="n" or why,(q,"why")
        if opts:
            r["options"]=opts;r["answer"]=ans;assert ans in "ABCD" and len(opts)==4
            final=final or (opts["ABCD".index(ans)])
        r["finalAnswer"]=final;assert final,(q,"final")
        r["solutionSteps"]=steps
        if fig: r["figure"]=fig;r["figurePage"]=page;assert page
        if sfig: r["solutionFigure"]=sfig
        if key: r["keyNote"]=key
        if notes: r["notes"]=notes
        if pin: r["pinEligible"]=False;r["pinNote"]=pin
        s.rows[r["id"]]=r
    def save(s):
        out=sorted(s.rows.values(),key=lambda y:(int(y['qNo'].split()[0][1:]),y['qNo']))
        json.dump(out,open(s.path,"w"),ensure_ascii=False,indent=1);print(s.name,len(out))
