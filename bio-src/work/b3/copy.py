import sys,pickle,json,copy,os,glob,io,shutil
exec(open('cls.py').read())
import pymupdf
pymupdf.TOOLS.mupdf_display_errors(False)
from PIL import Image,ImageChops,ImageStat
REJECT={400,433,732,733,736,769,827}
APPROVE={25,28,37,52,59,62,83,91,94,118,123,125,127,128,548,590,626,658,659,672,683,684,687,708,714,720,738,774,784,822,838,856,876,884,911,916,1333,1349}
pickle.dump((REJECT,APPROVE),open('rej.pkl','wb'))
def pname(yr,c,s): return f"bio_pyq_{yr}{'_comptt' if c else ''}_{s}"
def seclayout():
    d={}
    for f in glob.glob("/home/claude/bio-src/rows_board*/bio_pyq_*.json"):
        if 'rows_board3' in f: continue
        y=re.search(r"pyq_(\d{4})",f)[1]
        for r in json.load(open(f)): d[(y,int(r['qNo'].split()[0][1:]))]=(r['section'],r['marks'])
    return d
LAY=seclayout()
def srcpdf(src):
    n=src[8:-10]; return f"/home/claude/bio-src/pdf/{n}.pdf"
_h={}
def imgs(path,pages):
    d=_h.setdefault(path,pymupdf.open(path)); out=[]
    for p in pages:
        pg=d[p-1]
        for im in pg.get_image_info(xrefs=True):
            b=pymupdf.Rect(im['bbox'])
            if b.width<60 or b.height<40 or b.width>pg.rect.width*.95 and b.height>pg.rect.height*.9: continue
            try: px=pymupdf.Pixmap(d,im['xref'])
            except Exception: continue
            px=pg.get_pixmap(clip=b,dpi=50,colorspace=pymupdf.csGRAY)
            out.append((p,Image.frombytes("L",(px.width,px.height),px.samples).resize((64,64))))
    return out
def same(a,b): return ImageStat.Stat(ImageChops.difference(a,b)).mean[0]
made={};figchk=[];skipped=[]
for i,r in enumerate(res):
    if r.get('miss') or i in REJECT: continue
    if not (auto(r) or (r['f']>=.88 and not (optorder(r,G[r['gi']][2]) and i in REJECT)) or i in APPROVE): continue
    rs=G[r['gi']][2]; q=r['q']
    lay=LAY.get((r['yr'],q))
    if lay and any(x['marks']!=lay[1] for x in rs): skipped.append((i,'marks',lay,rs[0]['marks'])); continue
    paper=pname(r['yr'],r['c'],r['s'])
    for x in rs:
        y=copy.deepcopy(x); b="B" if x['qNo'].endswith(" OR") else ""
        y['id']=f"C12B-PYQ-{r['yr']}{'-COMPTT' if r['c'] else ''}-{r['s']}-{q:02d}{b}"
        y['source']='comptt' if r['c'] else 'board'; y['session']=r['yr']
        y['qNo']=f"Q{q}"+(" OR" if b else "")
        if lay: y['section']=lay[0]
        note=f"Same printed question as {x['id']}; answer, marking points and tags carried from that row (the official scheme of that set); this set's own scheme was not re-read."
        y['notes']=(x.get('notes','')+" " if x.get('notes') else "")+note
        if x.get('figurePage'):
            src=srcpdf(r['src']); si=imgs(src,[x['figurePage']]); ti=imgs(r['p'],r['pages'])
            best=None
            for _,a in si:
                for p,t in ti:
                    v=same(a,t)
                    if best is None or v<best[0]: best=(v,p)
            if best and best[0]<12: y['figurePage']=best[1]
            else:
                y['figurePage']=r['pages'][0]; figchk.append((y['id'],x['id'],x['figurePage'],r['pages'],best and round(best[0])))
        made.setdefault(paper,{})[y['id']]=y
    r['done']=True
for p,d in made.items():
    json.dump(sorted(d.values(),key=lambda y:(int(y['qNo'].split()[0][1:]),y['qNo'])),open(f"/home/claude/bio-src/rows_board3/{p}_rows.json","w"),ensure_ascii=False,indent=1)
pickle.dump((res,figchk),open('done.pkl','wb'))
for r in res:
    n=pname(r['yr'],r['c'],r['s'])
for y,c,s,p in TARGETS: shutil.copy(p,f"/home/claude/bio-src/pdf/{y}_{'comptt_' if c else ''}{s}.pdf")
print(len(made),sum(map(len,made.values())),sum(1 for r in res if r.get('done')),len(skipped),len(figchk))
print(skipped[:10])
for f in figchk: print(f)
