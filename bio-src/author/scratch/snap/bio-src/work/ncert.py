import pymupdf,glob
out=[]
for f in sorted(glob.glob("/mnt/user-data/uploads/cbse-11-12/2-ncert-textbooks/class-12/biology/lebo1dd/*.pdf")):
    d=pymupdf.open(f); out.append(f"\n##### {f.split('/')[-1]}\n"+" ".join(p.get_text() for p in d))
open("/home/claude/bio-src/work/ncert.txt","w").write("".join(out))
