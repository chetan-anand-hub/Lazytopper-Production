import sys, pymupdf
from PIL import Image, ImageDraw
# g2.py out.png pdf:page[:y0:y1] ... -> side by side, 50pt grid
ims=[]
for spec in sys.argv[2:]:
    a=spec.split(':'); pdf=a[0]; pno=int(a[1])
    doc=pymupdf.open("/home/claude/pi3/srcroot/"+pdf); page=doc[pno-1]; r=page.rect
    y0=float(a[2]) if len(a)>2 else 0; y1=float(a[3]) if len(a)>3 else r.height
    dpi=72; s=dpi/72
    pix=page.get_pixmap(dpi=dpi, clip=pymupdf.Rect(0,y0,r.width,y1))
    im=Image.frombytes("RGB",(pix.width,pix.height),pix.samples); d=ImageDraw.Draw(im)
    for x in range(0,int(r.width)+1,50):
        d.line([(x*s,0),(x*s,im.height)],fill=(255,150,150)); d.text((x*s+2,2),str(x),fill="red")
    for y in range(int(y0//50*50),int(y1)+1,50):
        yy=(y-y0)*s
        if yy<0: continue
        d.line([(0,yy),(im.width,yy)],fill=(150,150,255)); d.text((2,yy+1),str(y),fill="blue")
    d.text((im.width-120,2),f"{pdf[:14]} p{pno}",fill="green")
    ims.append(im)
W=sum(i.width for i in ims)+10*(len(ims)-1); H=max(i.height for i in ims)
out=Image.new("RGB",(W,H),"white"); x=0
for i in ims: out.paste(i,(x,0)); x+=i.width+10
out.save(sys.argv[1])
