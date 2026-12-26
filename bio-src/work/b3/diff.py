import sys,pickle
sys.path.insert(0,'.')
from match import *
G,res=pickle.load(open('res.pkl','rb'))
def norm(s): return "".join(toks(s))
def optorder(r,rs):
    bt=norm(r['text']); bad=[]
    for x in rs:
        o=x.get('options')
        if not o or o[0].startswith('Both Assertion'): continue
        pos=[]
        # search options after the stem
        start=0
        ps=[bt.find(norm(v),start) if norm(v) else -1 for v in o]
        labs=re.split(r"\(\s*[A-Da-d]\s*\)",r['text'])
        if len(labs)>=5:
            got=[norm(c) for c in labs[-4:]]
            ok=all(got[i].startswith(norm(o[i])) or norm(o[i]).startswith(got[i]) and got[i] for i in range(4))
        else: ok=all(p>=0 for p in ps) and ps==sorted(ps) and len(set(ps))==4
        if not ok: bad.append((o,[c.strip()[:40] for c in labs[1:]]))
    return bad
if __name__=="__main__":
    lo,hi=float(sys.argv[1]),float(sys.argv[2])
    for i,r in enumerate(res):
        if r.get('miss') or not lo<=r['f']<hi: continue
        rs=G[r['gi']][2]
        A=collections.Counter(w for w in toks(r['text']) if w!='or'); R=collections.Counter(w for w in toks(rowtext(rs)) if w!='or')
        a=" ".join((A-R).elements()); b=" ".join((R-A).elements())
        bad=optorder(r,rs)
        if a or b or bad: print(f"{i} {r['yr']}{'C' if r['c'] else ''} {r['s'][3:]} Q{r['q']} <{r['src'][8:-10]}:{r['sq']} +[{a[:110]}] -[{b[:110]}]"+(f" OPT {bad[0]}"[:220] if bad else ""))
