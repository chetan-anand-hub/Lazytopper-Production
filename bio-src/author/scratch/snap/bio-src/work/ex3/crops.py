import json,pymupdf,glob,os
S='/home/claude/bio-src/work/'
B='/mnt/user-data/uploads/cbse-11-12/3-ncert-exemplar/class-12/biology/'
X=json.load(open(S+'boxes_ncert.json'))
names=[]
for rid,v in X.items():
    d=pymupdf.open(B+v['pdf'])
    for i,f in enumerate(v['figures']):
        n=rid+(f'-{i+1}' if i else '')
        d[f['page']-1].get_pixmap(dpi=130,clip=pymupdf.Rect(*f['bbox'])).save(S+f'ncert_figs/{n}.png'); names.append(n)
# contact sheet
cols=4;W=450;H=360
doc=pymupdf.open();pg=doc.new_page(width=W*cols,height=H*((len(names)+cols-1)//cols))
for i,n in enumerate(names):
    x=(i%cols)*W;y=(i//cols)*H
    pg.draw_rect(pymupdf.Rect(x,y,x+W,y+H),color=(1,0,0))
    pg.insert_image(pymupdf.Rect(x+4,y+24,x+W-4,y+H-4),filename=S+f'ncert_figs/{n}.png')
    pg.insert_text((x+6,y+18),n,fontsize=14,color=(1,0,0))
pg.get_pixmap(dpi=72).save(S+'ex3/contact.png')
print(len(names))
