import pymupdf,sys
n=sys.argv[1];d=pymupdf.open(f"/home/claude/bio-src/pdf/{n}.pdf")
for i,p in enumerate(d):
    b=[[round(x) for x in m["bbox"]] for m in p.get_image_info() if (m["bbox"][2]-m["bbox"][0])>30 and (m["bbox"][3]-m["bbox"][1])>20]
    dr=len(p.get_drawings())
    if b or dr>25: print(i+1,p.rect.width,p.rect.height,b,"drawings",dr)
