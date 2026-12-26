import pymupdf,sys,subprocess
names=sys.argv[2:]
d=pymupdf.open();pg=d.new_page(width=612*4,height=821*((len(names)+3)//4))
for i,n in enumerate(names):
    r=pymupdf.Rect((i%4)*612,(i//4)*821,(i%4+1)*612,(i//4+1)*821)
    pg.insert_image(r,filename=f'pg/{n}.png'); pg.insert_text((r.x0+5,r.y0+40),n,fontsize=30,color=(1,0,0))
pg.get_pixmap(dpi=60).save(sys.argv[1])
