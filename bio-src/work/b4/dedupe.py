# run AFTER y20*.py: moves 2020 rows that the bank already holds into the repeats list
import json,glob,re
W='/home/claude/bio-src/work/b4/';B='/home/claude/bio-src/rows_board4/'
M={'2020-57-1-2-01':'2026-COMPTT-57-7-1-09','2020-57-1-1-03B':'2026-57-1-2-02','2020-57-3-1-20':'2024-57-5-1-22',
   '2020-57-1-3-01':'2024-57-4-1-12','2020-57-4-3-04':'2026-57-4-2-02','2020-57-5-1-08':'2026-57-2-2-19'}
M={'C12B-PYQ-'+a:'C12B-PYQ-'+b for a,b in M.items()}
R=json.load(open(W+'repeats_b.json'));C=json.load(open(W+'counts_b.json'))
for x in R:
    if x['id'] in M: x['id']=M[x['id']]
for f in glob.glob(B+'bio_pyq_2020_*_rows.json'):
    L=json.load(open(f));keep=[r for r in L if r['id'] not in M]
    if len(keep)==len(L): continue
    p=f.split('pyq_2020_')[1].split('_')[0];paper='2020 '+p.replace('-','/')
    for r in L:
        if r['id'] in M: R.append({'id':M[r['id']],'paper':paper,'qNo':r['qNo']});C[paper]['new']-=1;C[paper]['repeats']+=1
    json.dump(keep,open(f,'w'),ensure_ascii=False,indent=1)
json.dump(R,open(W+'repeats_b.json','w'),indent=1);json.dump(C,open(W+'counts_b.json','w'))
print({k:sum(v[k] for v in C.values()) for k in ['new','repeats','aside']})
