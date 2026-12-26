import pickle,collections,sys
exec(open('cls.py').read()) if False else None
from match import toks,score
G,_=pickle.load(open('res.pkl','rb'))
res,_f=pickle.load(open('done.pkl','rb'))
rem=[r for r in res if not r.get('done') and not r.get('miss') and not r['c'] and r['yr'] in('2023','2024','2025')]
def T(r): return [w for w in toks(r['text']) if w not in ('or','a','b','c','d','i','ii','iii')]
cl=[]
for r in sorted(rem,key=lambda r:(r['yr'],r['s'],r['q'])):
    t=T(r)
    for c in cl:
        x,y=score(t,T(c[0])); 
        if 2*x*y/max(1e-9,x+y)>=.9: c.append(r);break
    else: cl.append([r])
print(len(rem),len(cl),collections.Counter(c[0]['yr'] for c in cl))
pickle.dump(cl,open('clusters.pkl','wb'))
