import pymupdf,sys
from PIL import Image
d=pymupdf.open(f'/home/claude/bio-src/pdf/{sys.argv[1]}.pdf');ims=[]
for p in map(int,sys.argv[2].split(",")):
    px=d[p-1].get_pixmap(dpi=int(sys.argv[3]) if len(sys.argv)>3 else 65); ims.append(Image.frombytes('RGB',(px.width,px.height),px.samples))
n=min(3,len(ims));rows=(len(ims)+n-1)//n
w=max(i.width for i in ims);h=max(i.height for i in ims)
c=Image.new('RGB',(w*n,h*rows),'white')
for k,i in enumerate(ims): c.paste(i,((k%n)*w,(k//n)*h))
c.save('pg.png')
