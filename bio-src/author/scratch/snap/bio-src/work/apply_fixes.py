import json,re,glob,sys
folder,boxf,fixf=sys.argv[1:4]
files={f:json.load(open(f)) for f in glob.glob(folder+'/*.json')}; idx={r['id']:r for rs in files.values() for r in rs}
box=json.load(open(boxf)); ok=0; bad=[]
for f in json.load(open(fixf)):
    m=re.fullmatch(r'(\w+)\[(\d+)\]',f['field'])
    if m and m[1]=='box': box[f['id']]['figures'][int(m[2])]['bbox']=f['to']; ok+=1; continue
    r=idx.get(f['id'])
    if not r: bad.append(f); continue
    if m:
        a=r.setdefault(m[1],[]);k=int(m[2]);cur=a[k] if k<len(a) else None
        if f.get('from') not in(None,cur): bad.append(f); continue
        if f['to'] is None:a.pop(k)
        elif k<len(a):a[k]=f['to']
        else:a.append(f['to'])
    else:
        if f.get('from') is not None and f['from']!=r.get(f['field']): bad.append(f); continue
        if f['to'] is None:r.pop(f['field'],None)
        else:r[f['field']]=f['to']
    ok+=1
for f,rs in files.items():json.dump(rs,open(f,'w'),ensure_ascii=False,indent=1)
json.dump(box,open(boxf,'w'),ensure_ascii=False,indent=1); print(ok,'applied',len(bad),'refused',bad[:2])
