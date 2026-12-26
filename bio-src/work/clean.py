import re,pymupdf
S="/home/claude/bio-src/"
OK="×½¼¾±°·÷²³¹µ "
def en(n):
    d=pymupdf.open(S+f"pdf/{n}.pdf"); out=[]
    for i,pg in enumerate(d):
        if i==0: continue
        ls=[]
        for l in pg.get_text().split("\n"):
            l=l.replace("\xa0"," ").strip()
            if not l or re.search(r"[\u0900-\u097F]",l): continue
            if sum(1 for c in l if 0x80<=ord(c)<=0x24F and c not in OK)>=2: continue
            if re.fullmatch(r"(\{.*\}|\*?\s*P\.T\.O\.?|_+|Page \d+ of \d+|57/\d/\d|\.|#|~+|[\d½¼]( ?[+×x=] ?[\d½]+)*|[\uf000-\uf8ff ]+)",l): continue
            ls.append(l)
        if ls: out.append((i+1,ls))
    return out
for n in [f"2026_57-{s}-1" for s in "12345"]+[f"2025_57-{s}-1" for s in "124567"]:
    k=0;o=[]
    for p,ls in en(n):
        o.append(f"== p{p}")
        for l in ls: k+=1; o.append(f"{k} {l}")
    open(S+f"work/txt_board/{n}.en.txt","w").write("\n".join(o)+"\n"); print(n,k,len("\n".join(o)))
