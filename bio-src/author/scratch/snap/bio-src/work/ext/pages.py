import pymupdf,sys
from PIL import Image,ImageDraw
U="/mnt/user-data/uploads/cbse-11-12/9-cbse-practice-questions/"
def boxes(p):
    out=[]
    for b in p.get_image_info():
        r=pymupdf.Rect(b["bbox"])
        if r.width>30 and r.height>30: out.append(("img",r))
    try:
        for r in p.cluster_drawings(x_tolerance=6,y_tolerance=6):
            if r.width>50 and r.height>40 and r.height<700: out.append(("drw",r))
    except Exception as e: print(e)
    return out
def sheet(name,src,pages,cols=4,dpi=70):
    d=pymupdf.open(U+src); ims=[]
    for n in pages:
        p=d[n-1]; px=p.get_pixmap(dpi=dpi); im=Image.frombytes("RGB",(px.width,px.height),px.samples); dr=ImageDraw.Draw(im); s=dpi/72
        for k,(t,r) in enumerate(boxes(p)):
            dr.rectangle([r.x0*s,r.y0*s,r.x1*s,r.y1*s],outline="red" if t=="img" else "blue")
            dr.text((r.x0*s+2,r.y0*s+2),f"{t}{k}",fill="red")
            print(src[:14],n,f"{t}{k}",[round(v,1) for v in r])
        dr.text((5,5),f"p{n}",fill="red"); ims.append(im)
    w=max(i.width for i in ims);h=max(i.height for i in ims);R=(len(ims)+cols-1)//cols
    o=Image.new("RGB",(w*cols,h*R),"white")
    for k,i in enumerate(ims): o.paste(i,(w*(k%cols),h*(k//cols)))
    o.save(name+".png"); print(name,o.size)
src=sys.argv[2]; sheet(sys.argv[1],src,[int(x) for x in sys.argv[3].split(",")])
