import pymupdf,sys
S='/home/claude/bio-src/'
src=pymupdf.open(S+f'pdf/{sys.argv[1]}.pdf')
out=pymupdf.open()
pages=[int(a) for a in sys.argv[2:]]
W,H=595,842
p=out.new_page(width=W*len(pages),height=H)
for i,n in enumerate(pages):
    r=src[n-1].rect
    pix=src[n-1].get_pixmap(dpi=100)
    p.insert_image(pymupdf.Rect(i*W,0,i*W+r.width,r.height),pixmap=pix)
    for x in range(0,int(r.width),50):
        p.draw_line((i*W+x,0),(i*W+x,H),color=(1,.6,.6),width=.3);p.insert_text((i*W+x+1,12),str(x),fontsize=8,color=(1,0,0))
    for y in range(50,int(r.height),50):
        p.draw_line((i*W,y),(i*W+W,y),color=(1,.6,.6),width=.3);p.insert_text((i*W+1,y-1),str(y),fontsize=8,color=(1,0,0))
p.get_pixmap(dpi=80).save(S+'work/grid.png')
