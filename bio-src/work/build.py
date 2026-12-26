import re,json,sys,pymupdf
S="/home/claude/bio-src/"
sys.path=[p for p in sys.path if p]
CH={1:("Sexual Reproduction in Flowering Plants","sexual-reproduction-in-flowering-plants"),2:("Human Reproduction","human-reproduction"),3:("Reproductive Health","reproductive-health"),4:("Principles of Inheritance and Variation","principles-of-inheritance-and-variation"),5:("Molecular Basis of Inheritance","molecular-basis-of-inheritance"),6:("Evolution","evolution"),7:("Human Health and Diseases","human-health-and-diseases"),8:("Microbes in Human Welfare","microbes-in-human-welfare"),9:("Biotechnology - Principles and Processes","biotechnology-principles-and-processes"),10:("Biotechnology and its Applications","biotechnology-and-its-applications"),11:("Organisms and Populations","organisms-and-populations"),12:("Ecosystem","ecosystem"),13:("Biodiversity and its Conservation","biodiversity-and-its-conservation")}
src=open("/home/claude/wt/bio-infra-1/lazytopper/src/curriculum/class12Biology.ts").read()
IN={}
for m in re.finditer(r'key: "c12-bio-([a-z-]+)"[\s\S]*?in: \[([\s\S]*?)\],\s*out:',src): IN[m[1]]=[json.loads(x) for x in re.findall(r'"(?:[^"\\]|\\.)*"',m[2])]
SEC={1:"A",2:"B",3:"C",4:"D",5:"E"}
def parse(s):
  rows=[];cur=None;last=None
  for l in open(S+f"dsl/{s}.txt").read().split("\n"):
    if l.startswith("## "):
      q,ch,mk,fm,df,bl,cb,why=[x.strip() for x in l[3:].split(" | ",7)]
      c,sub=ch.split(":",1); c=int(c); hit=[x for x in IN[CH[c][1]] if x.startswith(sub)]
      assert len(hit)==1,(s,q,ch,hit)
      cur=dict(id=f"C12B-SQP-{s}-{q}",source="sqp",session=s,qNo=("Q"+str(int(q[:2]))+(" OR" if q.endswith("B") else "")),chapter=f"Chapter-{c}: {CH[c][0]}",subtopic=hit[0],inSyllabus2026_27=True,section=SEC[int(mk)],marks=int(mk),format=fm,difficulty=df,bloomSkill=bl,questionText="",options=[],answer=None,solutionSteps=[],finalAnswer=None,isCompetencyBased=cb=="y",competencyReason=why)
      rows.append(cur);last=None;continue
    m=re.match(r"([QOKSFGXNPT]): (.*)$",l)
    if m:
      k,v=m.groups();last=k
      if k=="Q":cur["questionText"]=v
      elif k=="O":cur["options"].append(v)
      elif k=="K":cur["answer"]=v;cur["finalAnswer"]=cur["options"]["ABCD".index(v)]
      elif k=="S":cur["solutionSteps"].append(v)
      elif k=="F":cur["finalAnswer"]=v
      elif k=="G":cur["figure"]=v
      elif k=="X":cur["solutionFigure"]=v
      elif k=="N":cur["keyNote"]="Official CBSE key differs: "+v
      elif k=="P":cur["pinEligible"]=False;cur["pinNote"]=v
      elif k=="T":cur["notes"]=v
    elif l.strip() or last=="Q":
      assert last=="Q",(s,l); cur["questionText"]+="\n"+l
  for r in rows:
    r["questionText"]=r["questionText"].strip()
    if not r["options"]: del r["options"];del r["answer"]
  return rows
F={"2023-24":{"08":(2,1),"10":(3,1),"12":(3,2),"18":(4,1),"19":(5,1),"20":(5,2),"22":(6,1),"25":(7,1),"29":(8,1),"30":[(9,1),(9,2)]},
"2024-25":{"04":(2,1),"08":[(3,(106,405.5,240,434))],"18":(5,2),"18B":(5,1),"19":(6,1),"22":(7,1),"24":(8,1),"28":(9,1),"30":(10,1),"31":[(11,(160,49,440,162))]},
"2025-26":{"21":[(5,(110,239,326,431)),(5,(327,300,484,431))],"23":(6,1),"25":(7,1),"28":[(7,(124,534,507,727))],"30":(9,1),"31":(9,2),"31B":(10,1)},
"2026-27":{"04":(2,1),"05":(2,2),"06":[(3,(150,278,432,478))],"08":(4,1),"23":(8,1)}}
if __name__=="__main__":
  boxes={};norm=lambda t:re.sub(r"[^a-z0-9]+"," ",t.lower().translate(str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉","01234567890123456789"))).split()
  for s in F:
    rows=parse(s);open(S+f"rows/bio_sqp_{s}_rows.json","w").write(json.dumps(rows,ensure_ascii=False,indent=1)+"\n")
    d=pymupdf.open(S+f"pdf/SQP_{s}.pdf")
    ids={r["id"]:r for r in rows}
    for q,v in F[s].items():
      fs=[]
      for pg,b in (v if isinstance(v,list) else [v]):
        if isinstance(b,int): b=[round(x,1) for x in d[pg-1].get_image_info()[b-1]["bbox"]]
        fs.append({"page":pg,"bbox":list(b)})
      i=f"C12B-SQP-{s}-{q}";assert ids[i].get("figure"),i
      ids[i]["_f"]=1;boxes[i]={"pdf":f"SQP_{s}.pdf","figures":fs,"reviewed":True,"note":"image box of the official PDF; crop reviewed by eye on a contact sheet (BIO-INFRA-1)"}
    print(s,len(rows),"main",sum(r["marks"] for r in rows if not r["id"].endswith("B")),"fig w/o box",[r["id"] for r in rows if r.get("figure") and not r.get("_f")])
    # verbatim check
    T=norm(" ".join(p.get_text() for p in d)); J="".join(T)
    for r in rows:
      w=norm(r["questionText"]+" "+" ".join(r.get("options",[]))); bad=[]
      for i in range(0,max(1,len(w)-5)):
        if "".join(w[i:i+6]) not in J: bad.append(i)
      if bad and r["format"]!="AR" or len(bad)>30:
        spans=[];st=bad[0] if bad else 0;pr=st
        for b in bad[1:]+[10**9]:
          if b>pr+1: spans.append(" ".join(w[st:pr+6]));st=b
          pr=b
        print("  DIFF",r["id"],spans)
  json.dump(boxes,open(S+"work/figureBoxes.json","w"),indent=1)
