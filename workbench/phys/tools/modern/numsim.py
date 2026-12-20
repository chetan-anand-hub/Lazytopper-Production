import json,re,sys
lt=json.load(open('work/rows.json'))
ref=[x for x in json.load(open('bank_now.json')) if not x['id'].startswith('C12P-LT')]
CONST={'1.6','6.63','9.1','1240','931.5','931','1.007825','1.008665','4.002603','3.0','1.67','6.02','2.014102','3.016049','12.000000','1.2','0.529','13.6','2.19','1.66','8.85','9','1.675','6.6','1.6726','1.0073','0.000549','1.007276','12400','1.602','3','2','1','4','5','10','0','6','8','100','50','12','19','34','31','27','23','108','14','13','15','16','11','20','0.5'}
def nums(t): return set(n for n in re.findall(r'\d+(?:\.\d+)?',t.replace('·','.')) if n not in CONST)
def txt(x):
    f=x.get('figure'); f=f.get('description','') if isinstance(f,dict) else (f or '')
    return x['questionText']+' '+' '.join(x.get('options') or [])+' '+(f if isinstance(f,str) else '')
R=[(x,nums(x['questionText'])) for x in ref]
for r in lt:
    N=nums(r['questionText'])
    best=[]
    for x,M in R:
        if x['topicKey']!=r['topicKey']: continue
        s=N&M
        if len(s)>=2: best.append((len(s),sorted(s),x['id'],x['questionText'][:200]))
    best.sort(reverse=True)
    for b in best[:2]: print(r['id'][8:],b[0],b[1],b[2],'::',b[3].replace('\n',' '))
