import json,glob,collections
from m import R,best
ids=collections.Counter(r["id"] for r in R)
reps=[x for x in json.load(open('repeats_b.json')) if x['paper'].startswith('2019')]
print("repeats",len(reps),"missing",[x for x in reps if x['id'] not in ids])
C=json.load(open('counts_b.json'));c={k:v for k,v in C.items() if k.startswith('2019')}
print(len(c),{k:sum(v[k] for v in c.values()) for k in ['new','repeats','aside']})
rows=[r for r in R if r["id"].startswith("C12B-PYQ-2019-")]
print("rows",len(rows),"cbq",sum(r['isCompetencyBased'] for r in rows),"dupids",[i for i,n in ids.items() if n>1 and '2019' in i])
for r in rows:
    for s,rec,i,o in best(r["questionText"],4):
        if i!=r["id"] and s>0.84 and rec>0.84 and o["marks"]==r["marks"] and (i<r["id"] or "2019" not in i): print("DUP?",r["id"],i,round(s,2),r["questionText"][:80],"||",o["questionText"][:80])
