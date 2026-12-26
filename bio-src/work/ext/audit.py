import json,re
W='/home/claude/bio-src/work/ext/'; R='/home/claude/bio-src/rows/'
STOP=set('the a an of to and or in is are be for by on with that this it as from any each can will may their its'.split())
def words(t): return [w for w in re.findall(r'[a-zA-Z\u00c0-\u1fff]{3,}',t.lower()) if w not in STOP]
for key,pre,f in (('v2','C12B-CFPQ2','bio_cfpq2_rows.json'),('v1','C12B-CFPQ1','bio_cfpq1_rows.json')):
    d=json.load(open(W+key+'.json'))
    for r in json.load(open(R+f)):
        if 'options' in r: continue
        n=r['qNo'][1:].split()[0]
        have=set(words(' '.join(r['solutionSteps'])))
        miss=[]
        for i,p in enumerate(d['k'].get(n,{}).get('p',[])):
            if re.search(r'marks?( to|:| each| for)|Accept|accept|Do not|Consider any|Appropriate marks|^\[?\d(\.\d)? marks?',p): continue
            w=words(p)
            if len(w)<2: continue
            cov=sum(x in have for x in w)/len(w)
            if cov<0.55: miss.append(f'[{i}] {p[:160]}')
        if miss: print(pre[-5:],r['qNo'],r['marks'],'|',' || '.join(miss))
