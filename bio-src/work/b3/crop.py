import json,pymupdf,os
from PIL import Image,ImageDraw
b=json.load(open('boxes_board3.json'))
def setbox(k,page,bb): b[k]['figures']=[{"page":page,"bbox":bb}]
setbox("C12B-PYQ-2026-57-2-2-32",21,[112,515,215,658])
setbox("C12B-PYQ-2024-COMPTT-57-S-2-21",11,[100,505,330,575])
setbox("C12B-PYQ-2025-COMPTT-57-S-3-31",23,[158,545,404,738])
setbox("C12B-PYQ-2025-COMPTT-57-S-3-21",17,[145,105,512,419])
b.pop("C12B-PYQ-2026-57-4-3-24",None)
k="C12B-PYQ-2026-57-2-3-19"; b[k]['figures']=b[k]['figures'][:1]
os.makedirs('board3_figs',exist_ok=True)
ims=[]
for k,v in b.items():
    d=pymupdf.open('/home/claude/bio-src/pdf/'+v['pdf'])
    for i,f in enumerate(v['figures']):
        px=d[f['page']-1].get_pixmap(clip=pymupdf.Rect(f['bbox']),dpi=80); p=f'board3_figs/{k}_{i+1}.png'; px.save(p); ims.append((k,Image.open(p).convert('RGB')))
    v['reviewed']=True; v['note']='crop reviewed by eye (BIO-EXTRACT-5)'
json.dump(b,open('boxes_board3.json','w'),indent=1)
W=360;H=300
c=Image.new('RGB',(W*4,H*((len(ims)+3)//4)),'white');dr=ImageDraw.Draw(c)
for n,(k,im) in enumerate(ims):
    im.thumbnail((W-10,H-25));x=(n%4)*W;y=(n//4)*H;c.paste(im,(x+5,y+18));dr.text((x+5,y+3),k[9:],fill='red');dr.rectangle([x,y,x+W-1,y+H-1],outline='gray')
c.save('b3/pg.png')
