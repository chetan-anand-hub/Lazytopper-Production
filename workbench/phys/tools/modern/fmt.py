import json,re,sys
rows=json.load(open('work/rows.json'))
drop=set(json.load(open('drops.json'))) if len(sys.argv)>1 else set()
def tasks(q): return len(set(re.findall(r'\(([a-e])\)',q))) or len(set(re.findall(r'\((i{1,3}|iv|v)\)',q)))
def half(r): return any(re.match(r'\s*\[½ mark\]',s) for s in r['solutionSteps'])
FORM=re.compile(r'=|∝')
nohalf=[];c3=[]
for r in rows:
    if r['id'] in drop: continue
    m=r['marks']
    if m in (2,3,5):
        hs=[s for s in r['solutionSteps'] if re.match(r'\s*\[½ mark\]',s)]
        if not hs: nohalf.append(r)
    if m==3 and tasks(r['questionText'])>2: c3.append(r)
print('no half-step', len(nohalf)); print(' '.join(x['id'][8:]+f"({x['marks']})" for x in nohalf))
print('C>2 tasks',len(c3)); print(' '.join(x['id'][8:] for x in c3))
