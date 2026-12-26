import re,pymupdf,subprocess,sys
S="/home/claude/bio-src/"
def run(s):
    n=f"2025_57-{s}-1";d=pymupdf.open(S+f"pdf/{n}.pdf");k=0;o=[]
    for i,pg in enumerate(d):
        if i<2 or i%2: continue
        o.append(f"== p{i+1}")
        px=pg.get_pixmap(dpi=300,clip=pymupdf.Rect(20,30,pg.rect.width-20,pg.rect.height-60))
        t=subprocess.run(["tesseract","-","-","-l","eng","--psm","4","-c","preserve_interword_spaces=1"],input=px.tobytes("png"),capture_output=True).stdout.decode()
        for l in t.split("\n"):
            l=l.strip()
            if not l or re.search(r"P\.\s?T\.\s?O|\| ?P a g e|57/\d/\d|^[\W_]+$",l): continue
            l=re.sub(r"(?<=\S)\s{5,}[1-5]$","",l)
            k+=1;o.append(f"{k} {re.sub(r' +',' ',l)}")
    open(S+f"work/txt_board/{n}.ocr.txt","w").write("\n".join(o)+"\n");print(n,k)
for s in "124567": run(s)
