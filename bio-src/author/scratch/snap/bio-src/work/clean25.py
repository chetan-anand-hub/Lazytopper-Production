import re,pymupdf,sys
S="/home/claude/bio-src/"
for s in "4567":
    n=f"2025_57-{s}-1";d=pymupdf.open(S+f"pdf/{n}.pdf");k=0;o=[]
    for i,pg in enumerate(d):
        if i<2 or i%2: continue
        o.append(f"== p{i+1}")
        for l in pg.get_text("text",sort=True).split("\n"):
            l=l.rstrip()
            if not l.strip() or re.search(r"P\s?\.\s?T\s?\.\s?O|\| ?P a g e|^\s*57/\d/\d|^\s*\.( \.)+\s*$|\uf06c",l): continue
            l=re.sub(r"(?<=\S)\s{6,}[1-5]$","",l)
            for part in re.split(r"\s{2,}(?=\([B-D]\)\s)",l.strip()):
                k+=1;o.append(f"{k} {re.sub(r'[ ]+',' ',part.strip())}")
    open(S+f"work/txt_board/{n}.en.txt","w").write("\n".join(o)+"\n");print(n,k,len("\n".join(o)))
