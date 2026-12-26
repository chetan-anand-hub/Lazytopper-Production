import pymupdf,sys,glob,os
S='/home/claude/bio-src/work/'
fs=sorted(f for pat in sys.argv[1:] for f in glob.glob(S+f'board_figs/*{pat}*.png'))
d=pymupdf.open();n=(len(fs)+1)//2;p=d.new_page(width=1000,height=390*n)
for i,f in enumerate(fs):
    x,y=(i%2)*500,(i//2)*390
    p.draw_rect((x,y,x+499,y+389),color=(.5,.5,.5))
    p.insert_text((x+5,y+12),os.path.basename(f)[10:],color=(1,0,0))
    p.insert_image(pymupdf.Rect(x+5,y+18,x+495,y+385),filename=f)
p.get_pixmap(dpi=72).save(S+'contact.png')
print(len(fs))
