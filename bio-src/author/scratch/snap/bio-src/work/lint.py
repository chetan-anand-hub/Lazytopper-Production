import json,glob,re
for f in sorted(glob.glob('/home/claude/bio-src/rows_board/*.json')):
    for r in json.load(open(f)):
        t=r['questionText']+' || '+' / '.join(r.get('options') or [])
        for pat in [r'\bGi+\)',r'\(ai\)',r'\(it+\)',r'\(\)',r'\bAman\b',r'COg',r' _ ',r'[~=]{2}',r'\(\d\) \(|\bTtx|a-l-|\bfle\b|\bmle\b|©|®|@|§',r'\(iu\)|\(au\)|\(vt\)',r'\b[A-Z][a-z]+\d',r'  ',r'\s[;:]\)',r'\bl\b',r'\?\s*[0-9]$']:
            m=re.search(pat,t)
            if m and pat!=r'  ': print(r['id'],pat,repr(t[max(0,m.start()-30):m.end()+20]))
        s=r['solutionSteps']
        if not s or any(len(x)<14 for x in s): print(r['id'],'short step',s)
        tot=0
        for x in s:
            m=re.match(r'\[(\S+) marks?\] (.*)',x)
            if not m or not m[2].strip(): print(r['id'],'bad step',x);continue
            v=m[1].replace('½','.5'); tot+=float(v)
        if abs(tot-r['marks'])>1e-9: print(r['id'],'sum',tot,r['marks'])
        if r['section']=='A' and len(r.get('options') or [])!=4: print(r['id'],'opts')
