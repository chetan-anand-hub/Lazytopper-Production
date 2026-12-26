import pymupdf,sys,json
from PIL import Image,ImageDraw
# usage: n page:idx,...  -> contact sheet of regions; args "page" (all images) or "page:x0,y0,x1,y1"
n=sys.argv[1];d=pymupdf.open(f"/home/claude/bio-src/pdf/{n}.pdf");ims=[]
for a in sys.argv[2:]:
    pg,_,b=a.partition(":");p=d[int(pg)-1]
    bs=[[float(v) for v in b.split(",")]] if b else [m["bbox"] for m in p.get_image_info() if m["bbox"][2]-m["bbox"][0]>30]
    for r in bs:
        px=p.get_pixmap(dpi=100,clip=pymupdf.Rect(r)); im=Image.frombytes("RGB",(px.width,px.height),px.samples); im.thumbnail((500,420))
        c=Image.new("RGB",(520,450),"white");c.paste(im,(5,22));D=ImageDraw.Draw(c);D.text((5,5),f"p{pg} {[round(v) for v in r]}",fill="red");D.rectangle((0,0,519,449),outline="gray");ims.append(c)
cols=min(3,len(ims));R=(len(ims)+cols-1)//cols;o=Image.new("RGB",(520*cols,450*R),"white")
for k,c in enumerate(ims):o.paste(c,(520*(k%cols),450*(k//cols)))
o.save("/home/claude/bio-src/work/sheet.png")
