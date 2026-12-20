import json,re,sys
rows=json.load(open(sys.argv[1]))
P={'mojibake':r'Ã|Â|â€|\\u00|\ufffd|□','qmark-in-math':r'[=×/]\s*\?|\?\s*[=×/]|\d\?|\?\d',
'ascii-standin':r'\blambda\b|\bmu\b|\bepsilon|\bomega\b|\bohms?\b|\bdelta\b|\bphi\b|\btheta\b|10\^|\bx\s?10\b|\de-?\d\d|\bsqrt\b|\+/-|\bdeg\b',
'latex':r'\\(frac|times|lambda|mu|cdot|sqrt|left|right|Omega)|\$[^$]+\$|\^\{|_\{',
'ascii-minus':r'(?<![A-Za-z0-9\)\]])-\d|\d\s-\s\d|=\s*-\d|\(-\d'}
hits={k:[] for k in P}
for r in rows:
    fields=[('q',r['questionText'])]+[('o',o) for o in (r.get('options') or [])]+[('s',s) for s in r['solutionSteps']]+[('fa',r.get('finalAnswer') or '')]+[('fig',r.get('figure') or '')]+[('sf',r.get('solutionFigure') or '')]
    for f,t in fields:
        if not isinstance(t,str): t=json.dumps(t,ensure_ascii=False)
        for k,p in P.items():
            for m in re.finditer(p,t):
                hits[k].append((r['id'][8:],f,t[max(0,m.start()-40):m.end()+40]))
for k,v in hits.items():
    print(k,len(v))
    for h in v[:40]: print('   ',h)
