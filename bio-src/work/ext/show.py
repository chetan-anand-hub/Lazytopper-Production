import json,sys
d=json.load(open(sys.argv[1])); a,b=int(sys.argv[2]),int(sys.argv[3])
for q in d['q']:
    if a<=q['n']<=b:
        print(f"=Q{q['n']} m{q['m']} p{q['pages']}")
        print(' / '.join(q['p']))
        k=d['k'].get(str(q['n']))
        print('K '+' '.join(f"[{i}]{p}" for i,p in enumerate(k['p'])) if k else 'K none')
