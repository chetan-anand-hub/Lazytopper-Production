"""Nearest official (or other authored) question to each authored question of the given chapters, by shared rare words."""
import json,re,glob,math,sys
from collections import Counter
B='/home/claude/wt/bio-author-1/lazytopper/src/data/questionBanks/class12/biology/'
pool=[]
for f in glob.glob(B+'*.ts'):
    if re.search(r'\.(pyq|sqp|cbq|ncert|exemplar)\.ts$',f): pool+=json.loads(re.search(r'\[\] = (.*);\n?$',open(f).read(),re.S).group(1))
mine=[r for f in glob.glob('/home/claude/bio-src/author/rows/*.json') for r in json.load(open(f)) if r['id'][-1]!='B']
pool+=mine
tok=lambda r:[w for w in re.findall(r"[a-zα-ω]{3,}",(r['questionText']+' '+(' '.join(r.get('options') or []) if r['format']=='MCQ' else '')).lower())]
df=Counter(w for r in pool for w in set(tok(r))); N=len(pool)
def vec(r):
    v={w:(1+math.log(k))*math.log(N/df[w]) for w,k in Counter(tok(r)).items()}; n=math.sqrt(sum(x*x for x in v.values())) or 1; return {w:x/n for w,x in v.items()}
V=[(r['id'],r,vec(r)) for r in pool]; res=[]
for i,r,v in V:
    if not any('-LT-'+c in i for c in sys.argv[2:]): continue
    s,o=max((sum(x*w.get(k,0) for k,x in v.items()),j) for j,_,w in V if j!=i); res.append((s,i,o))
T={i:r for i,r,_ in V}; res.sort(reverse=True)
for s,i,o in res[:int(sys.argv[1])]: print(f"{s:.2f} {i[5:]} ~ {o[5:]}\n   {T[i]['questionText'][:150]!r}\n   {T[o]['questionText'][:190]!r}")
