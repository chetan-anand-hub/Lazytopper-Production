import sys,pickle
sys.path.insert(0,'.')
from match import *
G,res=pickle.load(open('res.pkl','rb'))
y,s=sys.argv[1],sys.argv[2]; lim=float(sys.argv[3])
for r in res:
    if (r['yr'],r['s'])==(y,s) and not r.get('miss') and r['f']<lim:
        print(f"--- Q{r['q']} p{r['page']} f={r['f']} rec={r['rec']:.2f} prec={r['prec']:.2f} {r['src'][8:-10]} {r['sq']}")
        print(r['text'][:int(sys.argv[4])])
