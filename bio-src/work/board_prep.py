import pymupdf,glob,shutil,re,os
B="/mnt/user-data/uploads/cbse-11-12/5-cbse-board-papers-class-12/Biology"; S="/home/claude/bio-src/"
for y,sets in (("2026",["1-1","2-1","3-1","4-1","5-1"]),("2025",["1-1","2-1","4-1","5-1","6-1","7-1"])):
  qp=glob.glob(f"{B}/{y}/question-papers/**/*.pdf",recursive=True); ms=glob.glob(f"{B}/{y}/marking-schemes/**/*.pdf",recursive=True)
  for s in sets:
    a,b=s.split("-"); n=f"{y}_57-{s}"
    q=[p for p in qp if re.search(rf"57[-_]{a}[-_]{b}",os.path.basename(p))]; m=[p for p in ms if re.search(rf"57[-_ ]{a}[-_]{b}",os.path.basename(p))]
    assert len(q)==1 and len(m)==1,(n,q,m)
    shutil.copy(q[0],S+f"pdf/{n}.pdf")
    for kind,p in (("qp",q[0]),("ms",m[0])):
      d=pymupdf.open(p); t="".join(f"\n=== p{i+1} ===\n"+pg.get_text("text",sort=False) for i,pg in enumerate(d))
      open(S+f"work/txt_board/{n}_{kind}.txt","w").write(t)
      if kind=="ms": shutil.copy(p,S+f"work/txt_board/{n}_ms.pdf")
      print(n,kind,len(d),len(t))
