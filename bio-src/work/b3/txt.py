import pymupdf,re,sys,os
STOP={'the','and','are','which','with','for','from','one','its','two','what','this','give','how'}
pymupdf.TOOLS.mupdf_display_errors(False)
def eng(path):
    c="ocr/"+re.sub(r"\W+","_",path.split("Biology/",1)[-1])+".txt"
    if os.path.exists(c): L=open(c).read().split("\n")
    else: L=raw(path)
    pages=[];
    for l in L:
        if l.startswith("== p"): pages.append([l])
        elif pages and not re.fullmatch(r"0?1{8,}2?",l): pages[-1].append(l)
    out=[]
    for p in pages:
        w=re.findall(r"\b[a-z]{3,}\b"," ".join(p[1:]))
        out.append(p[0])
        if len(w)>=12 and sum(x in STOP for x in w)>=2: out+=p[1:]
    return out
def raw(path):
    d=pymupdf.open(path);out=[]
    for i,pg in enumerate(d):
        out.append(f"== p{i+1}")
        h=pg.rect.height
        for b in pg.get_text("dict",sort=False)["blocks"]:
            for l in b.get("lines",[]):
                t="".join(s["text"] for s in l["spans"]).strip()
                if not t: continue
                if re.search(r"[\u0900-\u097f\ue000-\uf8ff\ufffd\x00-\x08]",t): continue
                if re.fullmatch(r"(57[/_-]\S+|\d{4}-\d.*|Page \d+( of \d+)?|P\.?T\.?O\.?|\*|#)",t): continue
                out.append(t)
    return out
if __name__=="__main__":
    print("\n".join(eng(sys.argv[1])))
