import json,re,glob,importlib.util,copy
src=json.load(open('work/rows.json'))
drop=set(json.load(open('drops.json')))
E={}
for f in sorted(glob.glob('ed/e*.py')):
    ns={}; exec(open(f).read(),ns); 
    for k in ns['E']:
        assert k not in E, ('dup edit',k)
    E.update(ns['E'])
out=[];log=[]
def mk(s):
    m=re.match(r'\s*\[([^\]]+?)\s*marks?\]',s); v=m.group(1)
    return {'½':.5,'1½':1.5,'2½':2.5}.get(v) or float(v)
for r in src:
    i=r['id'][8:]
    if r['id'] in drop: continue
    r=copy.deepcopy(r)
    e=E.get(i)
    if e:
        if 'q' in e: r['questionText']=e['q']
        if 'steps' in e: r['solutionSteps']=e['steps']
        if 'fa' in e: r['finalAnswer']=e['fa']
        if 'options' in e: r['options']=e['options']
        if 'answer' in e: r['answer']=e['answer']
        log.append(i)
    tot=sum(mk(s) for s in r['solutionSteps'])
    assert abs(tot-r['marks'])<1e-9,(i,tot,r['marks'])
    # letters referenced in steps must exist in question
    if e and r['marks']>1:
        ql=set(re.findall(r'\(([a-e])\)',r['questionText'])); sl=set(re.findall(r'^\[[^\]]+\]\s*\(([a-e])\)',' '.join(r['solutionSteps']))) 
        for s in r['solutionSteps']:
            m=re.match(r'\[[^\]]+\]\s*\(([a-e])\)',s)
            if m and m.group(1) not in ql: print('WARN letter',i,m.group(1))
    out.append(r)
unused=set(E)-set(x['id'][8:] for x in src)
assert not unused,unused
json.dump(out,open('work/rows_final.json','w'),ensure_ascii=False,indent=1)
print(len(out),'rows;',len(log),'edited')
# post-fixes
SUB={k:'Bohr model of the hydrogen atom' for k in ['ATM-022','ATM-032','ATM-036','ATM-038','ATM-046']}
for r in out:
    i=r['id'][8:]
    if i in SUB: r['subtopic']=SUB[i]
    if i=='DUA-040':
        assert 'Neutrons slowed down in a reactor' in r['questionText']
        r['questionText']=r['questionText'].replace('Neutrons slowed down in a reactor','Thermal neutrons from a neutron source')
json.dump(out,open('work/rows_final.json','w'),ensure_ascii=False,indent=1)
for r in out:
    if r['id'].endswith('SEM-094') and isinstance(r.get('figure'),str):
        r['figure']=r['figure'].replace(' ohm',' Ω')
json.dump(out,open('work/rows_final.json','w'),ensure_ascii=False,indent=1)
