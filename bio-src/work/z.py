import pymupdf
from PIL import Image
S="/home/claude/bio-src/"
ims=[]
for f,p,c in [("SQP_2023-24",1,(60,540,560,760)),("SQP_2023-24",3,(95,160,415,365)),("SQP_2023-24",10,(60,60,560,420)),("SQP_2024-25",3,(60,260,560,420)),("SQP_2024-25",4,(60,50,560,200)),("SQP_2026-27",3,(60,270,560,480))]:
  px=pymupdf.open(S+f"pdf/{f}.pdf")[p-1].get_pixmap(dpi=170,clip=pymupdf.Rect(*c)); im=Image.frombytes("RGB",(px.width,px.height),px.samples); ims.append(im)
W=max(i.width for i in ims);o=Image.new("RGB",(W*2,sum(i.height for i in ims[:3])+20),"white")
y=0
for i in ims[:3]: o.paste(i,(0,y)); y+=i.height
y=0
for i in ims[3:]: o.paste(i,(W,y)); y+=i.height
o.save(S+"work/z.png")
