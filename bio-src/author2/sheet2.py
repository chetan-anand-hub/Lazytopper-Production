import subprocess,sys,glob,os
from PIL import Image
ids=sys.argv[2:]; D='/home/claude/bio-src/author2/rows2/figs/'; P='/home/claude/bio-src/author2/png/'
fs=[D+'C12B-LT-'+i+'.svg' for i in ids]
ims=[]
for f in fs:
    o=P+os.path.basename(f)[:-4]+'.png'
    subprocess.run(['rsvg-convert','-w','340',f,'-o',o],check=True); ims.append(Image.open(o).convert('RGB'))
cols=4; rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
H=[max(i.height for i in r)+14 for r in rows]
S=Image.new('RGB',(cols*350,sum(H)),(200,60,60)); y=0
for r,h in zip(rows,H):
    for k,i in enumerate(r): S.paste(i,(k*350+5,y+7))
    y+=h
S.save(sys.argv[1])
