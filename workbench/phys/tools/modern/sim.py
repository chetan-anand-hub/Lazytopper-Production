import json,re,sys
lt=json.load(open('work/rows.json'))
ref=json.load(open(sys.argv[1]))
STOP=set('the and that with for this are its from which what will find when into each than have has been their there these they then them was were one two how much given take value close state calculate explain show why'.split())
def toks(t): return set(w for w in re.findall(r'[a-zα-ωμ]+',t.lower()) if len(w)>2 and w not in STOP)
COMMON={'1','2','3','4','0','10','5','6','19','34','31','27','63','1.6','6.63','9.1','3.0','1240','1.0','2.0','8','6.6','3','108','8.85','12','9','11','13.6','931','931.5','1.6'}
def nums(t): return set(n for n in re.findall(r'\d+(?:\.\d+)?',t) if n not in COMMON)
def txt(x):
    f=x.get('figure'); f=f.get('description','') if isinstance(f,dict) else (f or '')
    return x['questionText']+' '+' '.join(x.get('options') or [])+' '+(f if isinstance(f,str) else '')
R=[(x,toks(txt(x)),nums(txt(x))) for x in ref]
thr=float(sys.argv[2]) if len(sys.argv)>2 else 0.0
out=[]
for r in lt:
    T=toks(txt(r)); N=nums(txt(r)); sc=[]
    for x,Q,M in R:
        if x['topicKey']!=r['topicKey']: continue
        j=len(T&Q)/max(1,len(T|Q)); n=N&M
        sc.append((j+0.1*len(n),j,sorted(n),x))
    sc.sort(key=lambda s:-s[0])
    for s in sc[:2]:
        if s[0]>=thr: out.append((s[0],r,s))
out.sort(key=lambda o:-o[0])
for sc,r,s in out:
    x=s[3]
    print(f"=== {sc:.2f} j={s[1]:.2f} n={s[2]}  {r['id'][8:]} ({r['marks']}) <> {x['id']} ({x['marks']})")
    print('  LT :',r['questionText'][:400].replace('\n',' '))
    print('  OFF:',x['questionText'][:400].replace('\n',' '))
