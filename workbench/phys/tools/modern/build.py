import json,os,shutil,sys
W='/home/claude/ltmod/work'; C='/home/claude/ltmod/cand'
shutil.rmtree(C,ignore_errors=True); os.makedirs(C+'/figs')
rows=json.load(open(W+'/rows_final.json'))
stem={'c12-phys-dual-nature':'dual-nature','c12-phys-atoms':'atoms','c12-phys-nuclei':'nuclei','c12-phys-semiconductor-electronics':'semiconductor-electronics'}
by={}
for x in rows:
    y={k:v for k,v in x.items() if not k.startswith('_')}
    by.setdefault(x['topicKey'],[]).append(y)
    if y.get('figureSvg'): shutil.copy(W+'/'+y['figureSvg'],C+'/'+y['figureSvg'])
for k,v in by.items():
    v.sort(key=lambda r:r['id'])
    json.dump(v,open(f"{C}/{stem.get(k,k)}_authored_rows.json",'w'),ensure_ascii=False,indent=1)
    print(k,len(v))
