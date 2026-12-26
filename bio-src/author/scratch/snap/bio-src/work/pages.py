import pymupdf,sys
from PIL import Image
n=sys.argv[1];d=pymupdf.open(f"/home/claude/bio-src/pdf/{n}.pdf")
ims=[]
for a in sys.argv[2:]:
    px=d[int(a)-1].get_pixmap(dpi=int(__import__("os").environ.get("DPI","90")),clip=pymupdf.Rect(30,40,570,800))
    ims.append(Image.frombytes("RGB",(px.width,px.height),px.samples))
o=Image.new("RGB",(sum(i.width for i in ims),ims[0].height),"white");x=0
for i in ims:o.paste(i,(x,0));x+=i.width
o.save("/home/claude/bio-src/work/pg.png")
