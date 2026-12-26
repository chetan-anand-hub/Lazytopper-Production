import pymupdf,sys
B='/mnt/user-data/uploads/cbse-11-12/3-ncert-exemplar/class-12/biology/'
for a in sys.argv[1:]:
    c,p=map(int,a.split(':'))
    d=pymupdf.open(B+f'leep4{c:02d}.pdf')
    d[p-1].get_pixmap(dpi=72).save(f'pg/{c}_{p}.png')
