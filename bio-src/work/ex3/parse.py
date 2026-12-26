import re,json
T='/home/claude/bio-src/work/txt/'
HEADS={'SEXUAL REPRODUCTION IN FLOWERING PLANTS','HUMAN REPRODUCTION','REPRODUCTIVE HEALTH','PRINCIPLE OF INHERITANCE AND VARIATION','MOLECULAR BASIS OF INHERITANCE','EVOLUTION','HUMAN HEALTH AND DISEASES','STRATEGIES FOR ENHANCEMENT IN FOOD PRODUCTION','MICROBES IN HUMAN WELFARE','BIOTECHNOLOGY PRINCIPLES AND PROCESSES','BIOTECHNOLOGY AND ITS APPLICATIONS','ORGANISMS AND POPULATIONS','ECOSYSTEM','BIODIVERSITY AND CONSERVATION','ENVIRONMENTAL ISSUES'}
SEC=[('mcq',r'MULTIPLE[- ]+CHOICE QUESTIONS'),('vsa',r'VERY SHORT ANSWER'),('sa',r'SHORT ANSWER'),('la',r'LONG ANSWER')]
def clean(lines):
    out=[];pg=0
    for l in lines:
        m=re.match(r'=== PAGE (\d+)',l)
        if m: pg=int(m[1]);continue
        s=l.strip()
        if not s or s in HEADS or re.fullmatch(r'\d{1,3}',s) or re.match(r'CHAPTER \d+',s) or s in('BIOLOGY, EXEMPLAR PROBLEMS',): continue
        out.append((pg,s))
    return out
MARK=re.compile(r'^(\(?[a-h]\)|[a-h]\.|\(?(i{1,3}|iv|v|vi{1,3}|ix|x)[\)\.]|[A-D]\.$|Column\b|[Oo]ptions:|Choose\b)')
def reflow(ls):
    out=[]
    for s in ls:
        if out and re.fullmatch(r'\(?([a-h]|i{1,3}|iv|v|vi{1,3}|ix|x|[A-E])[\)\.]',out[-1]): out[-1]+=' '+s
        elif not out or MARK.match(s): out.append(s)
        else: out[-1]+=' '+s
    return '\n'.join(re.sub(r'\s+',' ',x).strip() for x in out)
def split_mcq(t):
    L=t.split('\n')
    for i in range(len(L)-1,-1,-1):
        if re.match(r'^a\.\s',L[i]) or re.match(r'^\(a\)\s',L[i]):
            rest=' '.join(L[i:])
            pat=r'(?:^|\s)\(?([a-d])[\.\)]\s' 
            if L[i].startswith('('): pat=r'(?:^|\s)\(([a-d])\)\s'
            parts=re.split(pat,rest)
            d={parts[k]:parts[k+1].strip().rstrip(',') for k in range(1,len(parts)-1,2)}
            if sorted(d)==list('abcd'): return '\n'.join(L[:i]),[d[x] for x in 'abcd']
    return t,None
def chapter(f):
    L=clean(open(T+f).read().split('\n'))
    res={};sec=None;cur=None;n=0;buf=[];pg=0
    def flush():
        if cur: res[cur]={'text':reflow(buf),'page':pg}
    for p,s in L:
        h=None
        for k,r in SEC:
            if re.match(r if k=='mcq' else r+r'.*(TYPE|QUESTIONS)',s): h=k;break
        if h: flush();cur=None;sec=h;n=0;buf=[];continue
        if sec is None: continue
        mm=re.match(rf'^{n+1}\.(\s+\S.*)?$',s)
        if mm:
            flush();n+=1;cur=f'{sec}{n}';buf=[mm[1].strip()] if mm[1] else [];pg=p;continue
        buf.append(s)
    flush()
    for k,v in res.items():
        if k.startswith('mcq'):
            v['text'],v['options']=split_mcq(v['text'])
    return res
ex={c:chapter(f'leep4{c:02d}.txt') for c in range(2,17)}
def ncert(c):
    t=open(T+f'lebo1{c:02d}.txt').read().split('\n')
    start=[i for i,l in enumerate(t) if re.match(r'^\s*E ?XERCISES?\s*$',l)][0]
    pg=int([re.match(r'=== PAGE (\d+)',l)[1] for l in t[:start] if l.startswith('=== PAGE')][-1])
    res={};cur=None;n=0;buf=[];cp=pg
    def flush():
        if cur: res[cur]={'text':reflow(buf),'page':cp}
    for l in t[start+1:]:
        m=re.match(r'=== PAGE (\d+)',l)
        if m: pg=int(m[1]);continue
        s=l.strip()
        if not s or re.fullmatch(r'\d{2,3}',s) or s in('BIOLOGY',) or s.startswith(('Reprint','2026-27')) or s in HEADS or s.isupper() and len(s)>8: continue
        if s==f'{n+1}.' or (n==0 and s=='1') or re.match(rf'^{n+1}\.\s',s):
            flush();n+=1;cur=f'ex{n}';buf=[];cp=pg
            r=re.sub(rf'^{n}\.?\s*','',s)
            if r: buf.append(r)
            continue
        buf.append(s)
    flush()
    return res
nc={c:ncert(c) for c in range(1,14)}
json.dump({'ex':ex,'nc':nc},open('/home/claude/bio-src/work/ex3/parsed.json','w'),ensure_ascii=False,indent=1)
if __name__=='__main__':
    for c in ex:
        cnt={}
        for k in ex[c]: cnt[k.rstrip('0123456789')]=cnt.get(k.rstrip('0123456789'),0)+1
        bad=[k for k,v in ex[c].items() if k.startswith('mcq') and not v['options']]
        print('ex',c,cnt,'noopt',bad)
    for c in nc: print('nc',c,len(nc[c]), len(nc[c][f'ex{len(nc[c])}']['text']))
