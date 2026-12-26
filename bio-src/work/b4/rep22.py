import json
# for sets 2 and 3: paper question number -> the set-1 (or earlier) row it repeats
M={
'57-1-2':"1:1-02 1B:1-02B 3:1-06 3B:1-06B 5:1-03 6:1-05 8:1-12 8B:1-12B 9:1-11 10:1-08 12:1-10 13:1-13 13B:1-13B",
'57-1-3':"3:1-02 3B:1-02B 4:1-06 4B:1-06B 5:1-04 6:1-01 8:1-10 9:1-11 10:1-12 10B:1-12B 12:1-08 13:1-13 13B:1-13B",
'57-2-2':"2:2-03 2B:2-03B 3:2-01 5:2-04 6:2-06 6B:2-06B 8:2-10 8B:2-10B 9:2-07 10:2-09 12:2-11 13:2-13 13B:2-13B",
'57-2-3':"2:2-01 3:2-06 3B:2-06B 4:2-04 6:2-03 6B:2-03B 7:2-09 9:2-10 9B:2-10B 10:2-07 11:2-11 13:2-13 13B:2-13B",
'57-3-2':"1:3-06 1B:3-06B 2:3-01 3:3-02 3B:3-02B 6:3-03 8:3-10 9:3-12 11:3-09 12:3-11 12B:3-11B 13:3-13 13B:3-13B",
'57-3-3':"2:3-02 2B:3-02B 3:3-01 4:3-03 5:3-06 5B:3-06B 8:3-07 9:3-12 10:3-11 10B:3-11B 11:3-09 13:3-13 13B:3-13B",
'57-4-2':"2:4-04 3:4-06 3B:4-06B 5:4-02 5B:4-02B 6:4-01 8:4-11 9:4-07 9B:4-07B 10:4-12 11:4-09 13:4-13 13B:4-13B",
'57-4-3':"2:4-06 2B:4-06B 3:4-01 4:4-02 4B:4-02B 5:4-04 8:4-10 9:4-11 10:4-07 10B:4-07B 11:4-09 13:4-13 13B:4-13B",
'57-5-2':"2:5-03 2B:5-03B 3:5-06 4:5-01 5:5-04 8:5-09 9:5-07 11:5-12 12:5-10 12B:5-10B 13:5-13 13B:5-13B",
'57-5-3':"2:5-03 2B:5-03B 3:5-04 4:5-01 5:5-06 8:5-12 9:5-07 10:5-09 12:5-11 13:5-13 13B:5-13B",
}
W='/home/claude/bio-src/work/b4/'
R=json.load(open(W+'repeats.json'))
C=json.load(open(W+'counts.json'))
import glob
ids={r['id'] for f in glob.glob('/home/claude/bio-src/rows_board4/*2022*.json') for r in json.load(open(f))}
for p,s in M.items():
    name=f"2022 {p.replace('-','/')}"
    R=[x for x in R if x['paper']!=name]
    n=0
    for it in s.split():
        q,t=it.split(':'); st,num=t.split('-')
        i=f"C12B-PYQ-2022-57-{st}-1-{num}"
        assert i in ids,(p,it)
        R.append({'id':i,'paper':name,'qNo':'Q'+q.rstrip('B')+(' OR' if q.endswith('B') else '')});n+=1
    C[name]['repeats']=n
json.dump(R,open(W+'repeats.json','w'),indent=1);json.dump(C,open(W+'counts.json','w'))
