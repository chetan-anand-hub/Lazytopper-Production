# BIO-GRADER-1 (26 Dec 2026): the marking notes of the official schemes that extraction lost (withhold / deduct / share / marks to all), each read in
# the scheme PDF. APPLIED to the rows. If a rows folder is ever extracted again, apply them again, one folder at a time:
#   for d in rows rows_board rows_board2: python3 -I work/apply_fixes.py <d> work/boxes_board.json work/grader1_fixes_<d>.json
# BIO-CASES-1 (26 Dec 2026): {"id", "field": "split", "to": [rowA, rowB], "figures"?: [[box indexes of A], [of B]]} replaces one case row that prints an OR by
# its two alternatives (ids <id>A, <id>B) and copies its figure box. Already split: skipped. Run after the grader1 fixes:
#   for d in rows rows_board rows_board2: python3 -I work/apply_fixes.py <d> work/boxes_board.json work/cases1_fixes_<d>.json   (then the same box file for boxes_board2.json)
import json,re,glob,sys
folder,boxf,fixf=sys.argv[1:4]
files={f:json.load(open(f)) for f in glob.glob(folder+'/*.json')}; idx={r['id']:r for rs in files.values() for r in rs}
box=json.load(open(boxf)); ok=0; bad=[]
for f in json.load(open(fixf)):
    m=re.fullmatch(r'(\w+)\[(\d+)\]',f['field'])
    if m and m[1]=='box': box[f['id']]['figures'][int(m[2])]['bbox']=f['to']; ok+=1; continue
    if f['field']=='split':
        for i,n in enumerate(f['to']):
            if f['id'] in box:
                b=json.loads(json.dumps(box[f['id']]))
                if f.get('figures'): b['figures']=[b['figures'][j] for j in f['figures'][i]]
                box[n['id']]=b
        box.pop(f['id'],None)
        if f['to'][0]['id'] not in idx:
            rs=next((x for x in files.values() if any(q['id']==f['id'] for q in x)),None)
            if rs is None: bad.append(f['id']); continue
            k=next(i for i,q in enumerate(rs) if q['id']==f['id']); rs[k:k+1]=f['to']
        ok+=1; continue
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
