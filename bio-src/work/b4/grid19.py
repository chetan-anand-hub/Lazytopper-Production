import pymupdf,sys
from PIL import Image,ImageDraw
tiles=[]
for spec in sys.argv[2:]:
    f,p=spec.split(':')
    d=pymupdf.open(f'/home/claude/bio-src/pdf/C12_Biology_2019_{f}.pdf');pg=d[int(p)-1]
    px=pg.get_pixmap(matrix=pymupdf.Matrix(1,1));im=Image.frombytes('RGB',(px.width,px.height),px.samples);dr=ImageDraw.Draw(im)
    for y in range(50,px.height,50): dr.line([(0,y),(25,y)],fill=(255,0,0));dr.text((2,y-11),str(y),fill=(255,0,0))
    for x in range(50,px.width,50): dr.line([(x,0),(x,12)],fill=(255,0,0));dr.text((x-8,13),str(x),fill=(255,0,0))
    dr.text((200,30),spec,fill=(255,0,0));tiles.append(im)
n=4;w=max(t.width for t in tiles);h=max(t.height for t in tiles)
S=Image.new('RGB',(w*min(n,len(tiles)),h*((len(tiles)+n-1)//n)),'white')
for i,t in enumerate(tiles): S.paste(t,((i%n)*w,(i//n)*h))
S.save(sys.argv[1])
