import sys,pickle
sys.path.insert(0,'.')
from match import *
G,res=pickle.load(open('res.pkl','rb'))
cl=[]
for r in res:
    if r.get('miss') or r['f']>=0.88: continue
    t=collections.Counter(w for w in toks(r['text']) if w!='or')
    for c in cl:
        i=sum((c['t']&t).values()); f=2*i/max(1,sum(c['t'].values())+sum(t.values()))
        if f>=0.85 and c['m'][0]['yr']==r['yr']: c['m'].append(r); break
    else: cl.append(dict(t=t,m=[r]))
pickle.dump(cl,open('cl.pkl','wb'))
print(len(cl),sum(len(c['m']) for c in cl))
print(collections.Counter((c['m'][0]['yr'],c['m'][0]['c']) for c in cl))
print(collections.Counter(min(len(c['m']),6) for c in cl))
