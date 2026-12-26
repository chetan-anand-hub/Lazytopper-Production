import json
W='/home/claude/bio-src/work/ext/'
for key,pre,name in (('v1','C12B-CFPQ1','bio_cfpq1_rows.json'),('v2','C12B-CFPQ2','bio_cfpq2_rows.json')):
    d=json.load(open(W+key+'.json')); m=json.load(open(W+pre+'.meta.json'))
    out=[]
    for q in d['q']:
        n=str(q['n'])
        if n in m['left']:
            k=d['k'].get(n,{})
            out.append({'id':f'{pre}-{int(n):03d}','qNo':f'Q{n}','page':q['pages'][0],'marks':q['m'],'reason':m['left'][n],
                        'questionText':'\n'.join(q['p']),'officialAnswer':'\n'.join(k.get('p',[]))})
    json.dump(out,open('/home/claude/bio-src/set_aside/'+name,'w'),ensure_ascii=False,indent=1)
    r=json.load(open('/home/claude/bio-src/rows/'+name))
    base={x['id'] for x in r}; 
    print(name,'printed',len(d['q']),'rows',len(r),'aside',len(out),'sum',len(r)+len(out),'overlap',len(base&{o['id'] for o in out}))
