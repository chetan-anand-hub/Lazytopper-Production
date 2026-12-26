from m import *
new=[r for r in R if re.match(r"C12B-PYQ-2020-",r["id"])]
ids=[r["id"] for r in R]
print(len(new), "dup ids:",[i for i,c in collections.Counter(ids).items() if c>1][:5])
seen={}
for r in new:
    for s,rc,i,o in best(r["questionText"]+" "+" ".join(r.get("options",[])),4):
        if i==r["id"]: continue
        if s>0.86 and rc>0.86 and o.get("marks")==r["marks"]:
            k=tuple(sorted([r["id"],i]))
            if k not in seen: seen[k]=1;print(round(s,2),r["id"],i,r["questionText"][:70].replace("\n"," "),"||",o["questionText"][:70].replace("\n"," "))
        break
