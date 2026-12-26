import pymupdf
from PIL import Image,ImageDraw
S="/home/claude/bio-src/"
def sheet(name,suf,which,cols=3,cw=640,ch=520):
  ims=[]
  for s in which:
    d=pymupdf.open(S+f"pdf/SQP_{s}{suf}.pdf")
    for i,p in enumerate(d):
      for b in p.get_image_info():
        r=pymupdf.Rect(b["bbox"])+(-4,-4,4,4); px=p.get_pixmap(dpi=200,clip=r)
        im=Image.frombytes("RGB",(px.width,px.height),px.samples); im.thumbnail((cw-10,ch-30))
        c=Image.new("RGB",(cw,ch),"white"); c.paste(im,(5,25)); ImageDraw.Draw(c).text((5,5),f"{s}{suf} p{i+1} {[round(x) for x in b['bbox']]}",fill="red"); ims.append(c)
  R=(len(ims)+cols-1)//cols; o=Image.new("RGB",(cw*cols,ch*R),"white")
  for k,c in enumerate(ims): o.paste(c,(cw*(k%cols),ch*(k//cols)))
  o.save(S+f"work/{name}.png"); print(name,len(ims))
sheet("q23","",["2023-24"]);sheet("q24","",["2024-25"]);sheet("q25","",["2025-26"]);sheet("q26","",["2026-27"])
sheet("ms","_MS",["2023-24","2024-25","2025-26","2026-27"])
