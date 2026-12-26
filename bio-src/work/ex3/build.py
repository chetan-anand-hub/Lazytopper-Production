import json,re,sys,os
from fractions import Fraction
W='/home/claude/bio-src/work/ex3/'; S='/home/claude/bio-src/'
exec(open(W+'parse.py').read().split("json.dump(")[0])
ex={c:chapter(f'leep4{c:02d}.txt') for c in range(2,17)}
def nc_(c): return ncert(c)
nc={c:nc_(c) for c in range(1,14)}
C=open(S+'EXTRACTION_CONTRACT.md').read()
NAMES={1:"Sexual Reproduction in Flowering Plants",2:"Human Reproduction",3:"Reproductive Health",4:"Principles of Inheritance and Variation",5:"Molecular Basis of Inheritance",6:"Evolution",7:"Human Health and Diseases",8:"Microbes in Human Welfare",9:"Biotechnology - Principles and Processes",10:"Biotechnology and its Applications",11:"Organisms and Populations",12:"Ecosystem",13:"Biodiversity and its Conservation"}
SUB={n:re.search(rf"^- Chapter-{n}: {re.escape(nm)}: (.*)$",C,re.M)[1].split(' · ') for n,nm in NAMES.items()}
# key
K={};cur=None
for l in open(S+'work/txt/leep417.txt'):
    m=re.match(r'CHAPTER (\d+)',l.strip())
    if m: cur=int(m[1]);continue
    m=re.match(r'^(\d+)-\s*([a-d])\s*$',l.strip())
    if m and cur: K[(cur,int(m[1]))]=m[2]
OLD={c:(c-1 if c<9 else c-2) for c in list(range(2,9))+list(range(10,16))}
D={'E':'Easy','M':'Medium','H':'Hard'}
B={'R':'Remembering','U':'Understanding','P':'Applying','N':'Analysing','V':'Evaluating','C':'Creating'}
SEC={1:'A',2:'B',3:'C',4:'D',5:'E'}
MK={'½':Fraction(1,2),'':0}
def num(t):
    m=re.fullmatch(r'(\d*)(½?)',t); assert m and t,t
    return (int(m[1]) if m[1] else 0)+(Fraction(1,2) if m[2] else 0)
def norm(s): return re.sub(r'[^a-z0-9]+','',s.lower())
def pages(c):
    t=open(S+f'work/txt/lebo1{c:02d}.txt').read()
    parts=re.split(r'=== PAGE (\d+) ===',t)
    return [(int(parts[i]),norm(parts[i+1])) for i in range(1,len(parts),2)]
def entries(path):
    out=[];cur=None
    for line in open(path):
        line=line.rstrip('\n')
        if not line.strip() or line.startswith('#'): continue
        if line.startswith('@'):
            cur={'h':line[1:].split(),'raw':line[1:],'L':[]};out.append(cur)
        else: cur['L'].append(line)
    return out
def run(tag):
    kind,num_=tag[0],int(tag[1:])   # e02 = exemplar file 402; n01 = NCERT ch 1
    src=ex[num_] if kind=='e' else nc[num_]
    ents=entries(W+f'dsl/{tag}.txt')
    seen=[e['h'][0] for e in ents]
    full={}
    for k in src:
        kk=k if kind=='n' else k
        full[k]=1
    short=lambda k: re.sub(r'^mcq','m',re.sub(r'^vsa','v',re.sub(r'^sa','s',re.sub(r'^la','l',re.sub(r'^ex','e',k)))))
    want={short(k):k for k in src}
    missing=[w for w in want if w not in seen]; extra=[s for s in seen if s not in want]; dup=[s for s in set(seen) if seen.count(s)>1]
    assert not missing and not extra and not dup,(tag,'missing',missing,'extra',extra,'dup',dup)
    rows={};aside={};bx={}
    pg=pages(num_) if kind=='n' else None
    for e in ents:
        k=e['h'][0]; q=src[want[k]]; sec=re.sub(r'\d','',k); n=int(k[len(sec):])
        L={}
        steps=[];
        for line in e['L']:
            tg,_,v=line.partition(' ')
            m=re.fullmatch(r'([pa])(\d*½?)',tg)
            if m and m[2]=='0': continue
            if m and m[2]: steps.append((m[1],m[2],v))
            else: L.setdefault(tg,[]).append(v)
        g=lambda t: ('\n'.join(L[t]) if t in L else None)
        qno={'m':'MCQ','v':'VSA','s':'SA','l':'LA','e':'Ex'}[sec]
        newch=num_ if kind=='n' else OLD.get(num_)
        x=e['h'][1]=='x'
        marks=None
        if not x:
            if sec=='m': _,df,bl,sb,mine=e['h'];marks=1
            else:
                _,marks,df,bl,sb=e['h'][:5];marks=int(marks);mine=None
            if '.' in sb: ch,si=map(int,sb.split('.'))
            else: ch,si=newch,int(sb)
        else: ch=newch
        text=g('t') or q['text']
        if 't+' in L: text+='\n'+g('t+')
        if kind=='e':
            fp='' if (num_!=9 or x) else 'fp-'
            cc=f'{ch:02d}' if ch else f'x{num_:02d}'
            rid=f"C12B-EXEMP-{cc}-{fp}{ {'m':'mcq','v':'vsa','s':'sa','l':'la'}[sec]}-{n}"
            sdoc=f"NCERT Exemplar Biology Class 12, "+(f"Ch {ch}" if ch else f"old Ch {num_}")+f", Q{n} ({qno})"
        else:
            rid=f"C12B-NCERT-{num_:02d}-ex-{n}"; sdoc=f"NCERT Biology Class 12, Ch {num_}, Exercise {num_}.{n}"
        if x:
            f=f"bio_exemplar_{'c%02d'%newch if newch else 'old%02d'%num_}_rows.json" if kind=='e' else f"bio_ncert_c{num_:02d}_rows.json"
            a={'id':rid,'qNo':f'{qno} {n}','page':q['page'],'sourceDoc':sdoc,'reason':' '.join(e['h'][2:]),'questionText':text}
            if q.get('options'): a['options']=q['options']
            aside.setdefault(f,[]).append(a); continue
        r={'id':rid,'source':'ncert' if kind=='n' else 'ncert-exemplar','sourceDoc':sdoc,'qNo':f'Q{n} ({qno})','chapter':f'Chapter-{ch}: {NAMES[ch]}','subtopic':SUB[ch][si-1],'inSyllabus2026_27':True,'section':SEC[marks],'marks':marks,
           'format':'MCQ' if sec=='m' or 'o' in L else ('VSA' if marks<=2 else 'SA' if marks==3 else 'LA'),'difficulty':D[df],'bloomSkill':B[bl],'questionText':text}
        notes=['marks set by us']
        boxes=[]
        for b in L.get('box',[]):
            c_,p_,*bb=b.split(); boxes.append({'page':int(p_),'bbox':[float(v) for v in bb]}); pdfn=f'leep4{int(c_):02d}.pdf'
        opts=g('o').split(' | ') if 'o' in L else q.get('options')
        sts=[]
        if r['format']=='MCQ':
            if kind=='n': mine=g('=')
            assert opts and len(opts)==4,(rid,'options',opts)
            r['options']=opts
            key=K.get((num_,n)) if kind=='e' else None
            r['answer']=mine.upper()
            if kind=='e':
                assert key,(rid,'no key')
                if key!=mine:
                    assert 'kk' in L or 'k' in L,(rid,'KEY MISMATCH mine',mine,'key',key)
                    r['keyNote']=f"Official CBSE key differs: the Exemplar key prints ({key}) {opts['abcd'.index(key)]}"+(' - '+g('k') if g('k') and g('k').strip() else '')
            sts=[f"[1 mark] {g('w')} (authored)"]
            r['finalAnswer']=g('f') or opts['abcd'.index(mine)]
        else:
            assert steps,(rid,'no steps')
            tot=0
            for who,mk,v in steps:
                v2=num(mk);tot+=v2
                lab='mark' if v2<=1 else 'marks'
                sts.append(f"[{mk} {lab}] {v}"+(' (authored)' if who=='a' else ''))
            assert tot==marks,(rid,'marks',tot,marks)
            fa=g('f') or ' '.join(v for _,_,v in steps if not v.startswith('Labels:'))
            r['finalAnswer']=re.sub(r'^Diagram:\s*','Diagram of ',fa)
            if 'k' in L: r['keyNote']='Official CBSE key differs: '+g('k')
        r['solutionSteps']=sts
        r['isCompetencyBased']='c' in L
        r['competencyReason']=g('c') or ('Explanation or recall of textbook content' )
        if 'vf' in L: r['variantFamily']=g('vf')
        if 'fig' in L:
            r['figure']=g('fig'); r['figurePage']=q['page']
        if 'draw' in L: r['solutionFigure']=g('draw')
        if boxes:
            r['figurePage']=boxes[0]['page']; bx[rid]={'pdf':pdfn,'figures':boxes,'reviewed':False,'note':'crop proposed by BIO-EXTRACT-3'}
        if 'pin' in L:
            a,_,b=g('pin').partition(' ');r['pinEligible']=False;r['pinNote']=a;notes.append(b)
        if kind=='n':
            assert 'ref' in L,(rid,'no ref')
            ps=[]
            for ref in L['ref']:
                hit=[p for p,t in pg if norm(ref) in t]
                assert hit,(rid,'ref not found',ref)
                if hit[0] not in ps: ps.append(hit[0])
            notes.append(f"answer written from NCERT lebo1{num_:02d}.pdf p."+', p.'.join(map(str,sorted(ps))))
        else:
            if sec!='m':
                who={s[0] for s in steps}
                notes.append('answer from the printed model answer (leep418)' if who=={'p'} else 'printed model answer (leep418) with added steps marked authored' if 'p' in who else 'no model answer printed in leep418; written by us from the NCERT text')
            else: notes.append('key from leep417; explanation written by us')
            if num_==9: notes.append('from the old food-production chapter; tissue culture is kept under biotechnology applications')
        if 'note' in L: notes.append(g('note'))
        r['notes']='; '.join(notes)
        rows.setdefault(ch,[]).append(r)
    os.makedirs(S+'rows_ncert',exist_ok=True); os.makedirs(W+'out',exist_ok=True)
    json.dump({'rows':rows,'aside':aside,'boxes':bx},open(W+f'out/{tag}.json','w'),ensure_ascii=False,indent=1)
    print(tag,'printed',len(src),'rows',sum(map(len,rows.values())),'aside',sum(map(len,aside.values())))
def merge():
    import glob
    R={};A={};X={}
    for p in sorted(glob.glob(W+'out/*.json')):
        d=json.load(open(p)); tag=os.path.basename(p)[:-5]
        for ch,l in d['rows'].items():
            R.setdefault(f"bio_{'exemplar' if tag[0]=='e' else 'ncert'}_c{int(ch):02d}_rows.json",[]).extend(l)
        for f,l in d['aside'].items(): A.setdefault(f,[]).extend(l)
        X.update(d.get('boxes',{}))
    for f,l in R.items(): json.dump(l,open(S+'rows_ncert/'+f,'w'),ensure_ascii=False,indent=1)
    json.dump(X,open(S+'work/boxes_ncert.json','w'),indent=1)
    for f,l in A.items(): json.dump(l,open(S+'set_aside/'+f,'w'),ensure_ascii=False,indent=1)
for t in sys.argv[1:]: run(t)
merge()
