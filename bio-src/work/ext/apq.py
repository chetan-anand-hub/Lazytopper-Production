import re,json
W='/home/claude/bio-src/work/ext/'
BRK=re.compile(r'^(\([a-e]\)|\([iv]+\)|[A-D]\. |[P-S]\) |[a-d]\) |[iv]+\) |[IV]+\. |Reason:|Assertion|Reason ?\(|Which |- |• |\[|Step |To |Given |What |How |Why |State |Identify |Name |OR$)')
def lines(stem):
    d={}
    for l in open(W+stem+'.txt').read().split('\n'):
        m=re.match(r'\s*(\d+)\|(.*)$',l)
        if m: d[int(m.group(1))]=m.group(2).strip()
    return d
def paras(d,spec,brk=()):
    out=[];nums=[]
    for part in str(spec).split(','):
        a,_,b=part.partition('-'); nums+=range(int(a),int(b or a)+1)
    for k,i in enumerate(nums):
        t=d.get(i,'')
        if not t or re.fullmatch(r'\d{1,2}( \d)?',t) or t.startswith('==='): continue
        if not out: t=re.sub(r'^\d{1,2} (?=\S)','',t); t=re.sub(r' [1-5]$','',t)
        if not out or i in brk or BRK.match(t): out.append(t)
        else: out[-1]+=('' if out[-1].endswith('-') else ' ')+t
    return out
AR=['Both A and R are true and R is the correct explanation of A.','Both A and R are true and R is not the correct explanation of A.','A is true but R is false.','A is False but R is true.']
def make(key,stem,spec):
    d=lines(stem); q=[];k={}
    for n,m,rng,*rest in spec:
        q.append({'n':n,'m':m,'p':paras(d,rng,rest[0] if rest else ()),'pages':[0],'ch':''}); k[n]={'p':[]}
    json.dump({'q':q,'k':k},open(W+key+'.json','w'),ensure_ascii=False)
