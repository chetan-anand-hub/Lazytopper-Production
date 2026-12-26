import json,sys,os,pymupdf
from PIL import Image,ImageDraw
P="/home/claude/bio-src/work/boxes_board4b.json"
def add(entries):  # {id:(pdf,[(page,bbox)])}
    b=json.load(open(P)) if os.path.exists(P) else {}
    ims=[]
    for k,(pdf,figs) in entries.items():
        b[k]={"pdf":pdf,"figures":[{"page":p,"bbox":bb} for p,bb in figs],"reviewed":True,"note":"crop reviewed by eye (BIO-EXTRACT-5)"}
        d=pymupdf.open('/home/claude/bio-src/pdf/'+pdf)
        for i,(p,bb) in enumerate(figs):
            px=d[p-1].get_pixmap(clip=pymupdf.Rect(bb),dpi=70);f=f'/home/claude/bio-src/work/board4_figs/{k}_{i+1}.png';px.save(f);ims.append((k,Image.open(f).convert('RGB')))
    json.dump(b,open(P,'w'),indent=1)
    W=360;H=260
    c=Image.new('RGB',(W*3,H*((len(ims)+2)//3)),'white');dr=ImageDraw.Draw(c)
    for n,(k,im) in enumerate(ims):
        im.thumbnail((W-10,H-25));x=(n%3)*W;y=(n//3)*H;c.paste(im,(x+5,y+18));dr.text((x+5,y+3),k[5:],fill='red');dr.rectangle([x,y,x+W-1,y+H-1],outline='gray')
    c.save('/home/claude/bio-src/work/b4/pg2.png')
