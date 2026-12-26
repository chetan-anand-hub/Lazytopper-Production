import pymupdf
B='/mnt/user-data/uploads/cbse-11-12/3-ncert-exemplar/class-12/biology/'
for c in range(2,17):
    d=pymupdf.open(B+f'leep4{c:02d}.pdf')
    for i,p in enumerate(d):
        im=[tuple(round(v) for v in x['bbox']) for x in p.get_image_info()]
        dr=len(p.get_drawings())
        if im or dr>8: print(c,i+1,dr,im[:6], p.rect)
