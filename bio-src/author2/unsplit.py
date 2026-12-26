import json,glob,re
W='/home/claude/wt/bio-author-2/lazytopper/src/data/questionBanks/class12/biology'
ids=set()
for f in glob.glob(W+'/*.ts'):
    if re.search(r'\.(pyq|sqp|cbq|ncert|exemplar)\.ts$',f): ids|={r['id'] for r in json.loads(re.search(r'\[\] = (.*);\n?$',open(f).read(),re.S).group(1))}
pad=lambda i:re.sub(r'^(C12B-(?:PYQ|SQP)-.*-)(\d)([AB]?)$',r'\g<1>0\2\3',i)
n=d=0
for f in glob.glob('scratch/snap/bio-src/*/*_rows*.json'):
    t=open(f).read(); R=json.loads(t[t.index('['):t.rindex(']')+1]); O=[]
    for r in R:
        i=pad(r['id'])
        if i not in ids and i[-1] in 'AB' and i[:-1] in ids:
            if i[-1]=='B': d+=1; continue
            r['id']=r['id'][:-1]; n+=1
        elif i not in ids: print('not in bank',i, r.get('duplicateOf'))
        O.append(r)
    json.dump(O,open(f,'w'),ensure_ascii=False,indent=1)
print(n,d)
