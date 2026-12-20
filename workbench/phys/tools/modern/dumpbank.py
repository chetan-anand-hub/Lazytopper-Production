import json,re,glob,sys
B=sys.argv[1]; out=[]
for f in sorted(glob.glob(B+'/*.ts')):
    if not re.search(r'\.(pyq|sqp|cbq|ncert|exemplar|authored)\.ts$',f): continue
    t=open(f).read(); i=t.index('= [')+2
    out+=json.loads(t[i:].rstrip().rstrip(';'))
json.dump(out,open('bank.json','w'),ensure_ascii=False)
print(len(out))
