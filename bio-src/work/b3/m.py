import sys;sys.path.insert(0,'.')
from match import *
import pickle,collections
G,res=run();pickle.dump((G,res),open('res.pkl','wb'))
h=collections.Counter()
for r in res: h['miss' if r.get('miss') else '1.0' if r['f']>=0.999 else '.95' if r['f']>=.95 else '.9' if r['f']>=.9 else '.8' if r['f']>=.8 else '.6' if r['f']>=.6 else 'low']+=1
print(h)
for y,c,s,p in TARGETS:
    x=[r for r in res if (r['yr'],r['c'],r['s'])==(y,c,s)]
    print(y,c,s,sum(not r.get('miss') and r['f']>=.9 for r in x),sum(not r.get('miss') and r['f']>=.75 for r in x), [r['q'] for r in x if r.get('miss')])
