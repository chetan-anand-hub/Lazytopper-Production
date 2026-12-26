import pymupdf,glob,os
out='/home/claude/bio-src/work/txt'; os.makedirs(out,exist_ok=True)
base='/mnt/user-data/uploads/cbse-11-12/'
for f in sorted(glob.glob(base+'3-ncert-exemplar/class-12/biology/*.pdf')+glob.glob(base+'2-ncert-textbooks/class-12/biology/lebo1dd/*.pdf')):
    n=os.path.basename(f)[:-4]
    try:
        d=pymupdf.open(f)
        t=''.join(f'\n=== PAGE {i+1} ===\n'+p.get_text() for i,p in enumerate(d))
        open(f'{out}/{n}.txt','w').write(t); print(n,len(d),len(t))
    except Exception as e: print(n,'ERR',e)
