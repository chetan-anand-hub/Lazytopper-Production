import sys,pymupdf
from PIL import Image
pymupdf.TOOLS.mupdf_display_errors(False)
d=pymupdf.open(f'/home/claude/bio-src/pdf/{sys.argv[1]}.pdf');pp=[int(x) for x in sys.argv[2].split(",")]
for n in range(0,len(pp),4):
    ims=[]
    for p in pp[n:n+4]:
        r=d[p-1].rect
        px=d[p-1].get_pixmap(dpi=68,clip=pymupdf.Rect(r.width*.04,r.height*.04,r.width*.96,r.height*.95));ims.append(Image.frombytes('RGB',(px.width,px.height),px.samples))
    w=max(i.width for i in ims);h=max(i.height for i in ims)
    c=Image.new('RGB',(w*2,h*((len(ims)+1)//2)),'white')
    for k,i in enumerate(ims): c.paste(i,((k%2)*w,(k//2)*h))
    c.save(f'sheet{n//4}.png');print(f'sheet{n//4}.png',pp[n:n+4],c.size)
