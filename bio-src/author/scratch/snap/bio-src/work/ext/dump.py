import pymupdf,sys,os
src=sys.argv[1]; out=sys.argv[2]
d=pymupdf.open(src)
with open(out,'w') as f:
    n=0
    for i,p in enumerate(d):
        f.write(f"=== PAGE {i+1} images={len(p.get_images())} drawings={len(p.get_drawings())}\n")
        for line in p.get_text("text",sort=True).split('\n'):
            line=line.rstrip()
            if not line.strip(): continue
            n+=1
            f.write(f"{n}|{' '.join(line.split())}\n")
