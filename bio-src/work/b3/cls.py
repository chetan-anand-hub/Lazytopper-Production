import sys,pickle
sys.path.insert(0,'.')
from match import *
exec(open('diff.py').read().split('if __name__')[0])
JUNK={'a','b','c','d','p','t','o','i','ii','jjjj','attempt','either','student','to','option','options'}
def diffs(r):
    rs=G[r['gi']][2]
    A=collections.Counter(w for w in toks(r['text']) if w!='or'); R=collections.Counter(w for w in toks(rowtext(rs)) if w!='or')
    return list((A-R).elements()),list((R-A).elements())
def auto(r):
    if r.get('miss') or r['f']<0.88: return False
    a,b=diffs(r)
    if optorder(r,G[r['gi']][2]): return False
    return all(w in JUNK for w in a) and all(w in JUNK for w in b)
