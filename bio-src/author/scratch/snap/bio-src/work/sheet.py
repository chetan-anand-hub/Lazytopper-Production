import pymupdf,sys
from PIL import Image
S="/home/claude/bio-src/"
import json
for s in ["2023-24","2024-25","2025-26","2026-27"]:
  d=pymupdf.open(S+f"pdf/SQP_{s}.pdf")
  for i,p in enumerate(d):
    r=[tuple(round(x) for x in b["bbox"]) for b in p.get_image_info()]
    v=[tuple(round(x) for x in c) for c in p.cluster_drawings()]
    v=[c for c in v if c[2]-c[0]>25 and c[3]-c[1]>25][:6]
    print(s,i+1,tuple(round(x) for x in p.rect),"img",r,"draw",v)
def sheet(name,items,w=700,cols=3):
  ims=[]
  for f,pg in items:
    p=pymupdf.open(S+f"pdf/{f}.pdf")[pg-1]; px=p.get_pixmap(dpi=100)
    im=Image.frombytes("RGB",(px.width,px.height),px.samples); im=im.resize((w,int(im.height*w/im.width))); ims.append(im)
  H=max(i.height for i in ims); R=(len(ims)+cols-1)//cols
  o=Image.new("RGB",(w*cols,H*R),"white")
  for k,i in enumerate(ims): o.paste(i,(w*(k%cols),H*(k//cols)))
  o.save(S+f"work/{name}.png")
sheet("s23a",[("SQP_2023-24",x) for x in (1,2,3)]);sheet("s23b",[("SQP_2023-24",x) for x in (4,5,6)]);sheet("s23c",[("SQP_2023-24",x) for x in (7,8,9)])
sheet("s24a",[("SQP_2024-25",x) for x in (2,3,5)]);sheet("s24b",[("SQP_2024-25",x) for x in (6,7,8)]);sheet("s24c",[("SQP_2024-25",x) for x in (9,10,11)])
sheet("s25a",[("SQP_2025-26",x) for x in (3,5,6)]);sheet("s25b",[("SQP_2025-26",x) for x in (7,9,10)])
sheet("s26a",[("SQP_2026-27",x) for x in (2,3,4)]);sheet("s26b",[("SQP_2026-27",x) for x in (8,7,10)])
sheet("m1",[("SQP_2026-27_MS",6),("SQP_2025-26_MS",2),("SQP_2025-26_MS",4)]);sheet("m2",[("SQP_2025-26_MS",6),("SQP_2025-26_MS",8),("SQP_2024-25_MS",4)])
sheet("m3",[("SQP_2024-25_MS",7),("SQP_2024-25_MS",13),("SQP_2023-24_MS",2)]);sheet("m4",[("SQP_2023-24_MS",3),("SQP_2023-24_MS",7),("SQP_2023-24_MS",8)])
