import json,re,sys,glob,os,fitz
W='/home/claude/bio-src/work/ext/'; B='/home/claude/bio-src/booklets/'; R='/home/claude/bio-src/rows/'
SRC='/mnt/user-data/uploads/cbse-11-12/9-cbse-practice-questions/'
CH={1:'Sexual Reproduction in Flowering Plants',2:'Human Reproduction',3:'Reproductive Health',4:'Principles of Inheritance and Variation',5:'Molecular Basis of Inheritance',6:'Evolution',7:'Human Health and Diseases',8:'Microbes in Human Welfare',9:'Biotechnology - Principles and Processes',10:'Biotechnology and its Applications',11:'Organisms and Populations',12:'Ecosystem',13:'Biodiversity and its Conservation'}
contract=open('/home/claude/bio-src/EXTRACTION_CONTRACT.md').read()
ts=open('/home/claude/wt/bio-infra-1/lazytopper/scripts/c12bio/rowsToTs.mjs').read()
AR=['Both A and R are true and R is the correct explanation of A.','Both A and R are true and R is not the correct explanation of A.','A is true but R is false.','A is False but R is true.']
S='''Flower structure|Development of male and female gametophytes|Pollination: types, agencies and examples|Outbreeding devices|Pollen-pistil interaction and artificial hybridisation|Double fertilisation|Development of endosperm and embryo|Development of seed and formation of fruit|Apomixis, parthenocarpy and polyembryony|Significance of seed dispersal and fruit formation
Male and female reproductive systems|Microscopic anatomy of testis and ovary|Spermatogenesis|Oogenesis|Menstrual cycle|Fertilisation|Embryo development up to blastocyst formation and implantation|Pregnancy and placenta formation|Parturition|Lactation
Need for reproductive health and prevention of sexually transmitted diseases|Birth control: need and methods, contraception|Medical termination of pregnancy (MTP)|Amniocentesis|Infertility and assisted reproductive technologies
Mendelian inheritance|Incomplete dominance|Co-dominance|Multiple alleles and inheritance of blood groups|Pleiotropy|Polygenic inheritance|Chromosome theory of inheritance, chromosomes and genes|Sex determination in humans, birds and honey bee|Linkage and crossing over|Sex linked inheritance: haemophilia and colour blindness|Mendelian disorders in humans and pedigree analysis|Chromosomal disorders in humans: Down's, Turner's and Klinefelter's syndromes
Search for genetic material and DNA as genetic material|Structure of DNA and RNA|DNA packaging|DNA replication|Central Dogma|Transcription|Genetic code and mutations|Translation|Gene expression and regulation: lac operon|Genome, Human and Rice Genome Projects|DNA fingerprinting
Origin of life|Biological evolution and its evidences|Darwin's contribution and the modern synthetic theory|Mechanism of evolution: variation and natural selection|Types of natural selection|Gene flow and genetic drift|Hardy-Weinberg's principle|Adaptive radiation|Human evolution
Pathogens and parasites causing human diseases and their control|Basic concepts of immunology|Vaccines|Cancer|HIV and AIDS|Adolescence, drug and alcohol abuse
Microbes in food processing|Microbes in industrial production|Microbes in sewage treatment|Microbes in energy generation|Microbes as bio-control agents|Microbes as bio-fertilisers|Antibiotics: production and judicious use
Genetic engineering (recombinant DNA technology)|Restriction enzymes|Cloning vectors|Separation and isolation of DNA|Polymerase chain reaction (PCR)|Selection of recombinants|Obtaining the foreign gene product: bioreactors and downstream processing
Human insulin and vaccine production|Stem cell technology|Gene therapy|Biotechnology in health: molecular diagnosis|Biotechnology in agriculture: tissue culture|Genetically modified organisms and Bt crops|Transgenic animals|Biosafety issues, biopiracy and patents
Population interactions: mutualism|Population interactions: competition|Population interactions: predation|Population interactions: parasitism|Population growth|Population attributes: birth rate, death rate and age distribution
Ecosystem patterns and components|Productivity|Decomposition|Energy flow|Ecological pyramids
Concept of biodiversity|Patterns of biodiversity|Importance of biodiversity|Loss of biodiversity|Endangered organisms, extinction and the Red Data Book|Biodiversity conservation: hotspots, reserves, parks, sanctuaries and Ramsar sites'''
SUBS=[l.split('|') for l in S.split('\n')]
CBQ={'s':(True,'Applies the concept to a new situation'),'d':(True,'Interprets given data or a table'),'g':(True,'Interprets a graph'),'p':(True,'Based on a given passage or case'),'f':(True,'Interprets a given diagram or image'),
     'r':(False,'Recall of an NCERT fact or definition'),'c':(False,'Judges textbook statements; no new context'),'x':(False,'Textbook explanation or comparison; no new context')}
BL={'R':'Remembering','U':'Understanding','A':'Applying','N':'Analysing','E':'Evaluating','C':'Creating'}
DF={'E':'Easy','M':'Medium','H':'Hard'}
def mk(m):
    return {0.5:'½ mark',1:'1 mark',1.5:'1½ marks'}.get(m, (f'{int(m)}½ marks' if m%1 else f'{int(m)} marks'))
FIX=[('10-10 m','10⁻¹⁰ m'),('IA','Iᴬ'),('IB','Iᴮ')]
OPT=re.compile(r'^([A-Da-d])[\.\)]\s+(.*)$')
data={}
def load(k):
    if k not in data: data[k]=json.load(open(W+k+'.json'))
    return data[k]
class Book:
    def __init__(s,key,prefix,pdf,pad=3,session=None,srcname=None):
        s.key,s.prefix,s.pdf,s.pad,s.session=key,prefix,pdf,pad,session
        s.d=load(key); s.Q={str(q['n']):q for q in s.d['q']}; s.rows=[]; s.left={}; s.boxes={}; s.keyd=[]
    def out(s,nums,why):
        for n in str(nums).split():
            if '-' in n:
                a,b=map(int,n.split('-'))
                for i in range(a,b+1): s.left[str(i)]=why
            else: s.left[n]=why
    def paras(s,n): return list(s.Q[str(n)]['p'])
    def keyp(s,n): 
        k=s.d['k']; k=k.get(str(n)); return k['p'] if k else []
    def ref(s,n,spec):
        kp=s.keyp(n)
        def rep(m):
            parts=[]
            for tok in m.group(1).split(','):
                a,_,b=tok.partition('-')
                parts+=kp[int(a):int(b or a)+1]
            out=''
            for p in parts:
                p=re.sub(r'^\s*[-•▪]\s*','',p).strip()
                if not out: out=p
                else: out+=('; ' if not out.endswith(('.',':',';',',')) else ' ')+p
            return out
        return re.sub(r'@([\d,\-]+)',rep,spec)
    def add(s,n,sub,diff,bl,cbq,steps=None,fa=None,m=None,q=None,rep=(),cut=None,pre=None,opts=None,ans=None,just=None,
            fig=None,figt=None,sol=None,kn=None,doubt=None,note=None,fmt=None,qid=None,qno=None,krep=(),also=None,pin=None,nofig=None):
        Q=s.Q[str(n)]; m=m or Q['m']
        ch,si=map(int,sub.split('.'))
        ps=s.paras(n)
        if cut: ps=ps[:cut] if isinstance(cut,int) else ps[cut[0]:cut[1]]
        if pre: ps=pre+ps
        if ans and m==1 and any(p.startswith(('(a) ','a) ')) for p in ps): ps=[re.sub(r'^\(?([a-d])\) ',lambda g:g.group(1).upper()+'. ',p) for p in ps]
        o=[];stem=[]
        is_mcq = m==1 and any(re.match(r'^A[\.\)]\s',p) for p in ps) if opts is None else True
        if is_mcq and opts is None:
            i=max(i for i,p in enumerate(ps) if re.match(r'^[Aa][\.\)]\s',p))
            stem=ps[:i]
            for p in ps[i:]:
                mm=OPT.match(p)
                if mm: o.append(mm.group(2))
                elif o: o[-1]+=' '+p
        else: stem=ps
        if q is not None: stem=q.split('\n')
        if opts is not None: o=opts
        text='\n'.join(stem)
        for a,b in rep:
            assert a in text or any(a in x for x in o), (s.key,n,'rep',a)
            text=text.replace(a,b); o=[x.replace(a,b) for x in o]
        idx=qid or f'{s.prefix}-{int(n):0{s.pad}d}'
        cf,cr=CBQ[cbq[0]]
        if len(cbq)>1: cr=cbq[1:].lstrip(': ')
        r={'id':idx,'source':'cbse-practice'}
        if s.session: r['session']=s.session
        r.update({'qNo':qno or f'Q{n}','chapter':f'Chapter-{ch}: {CH[ch]}','subtopic':SUBS[ch-1][si-1],'inSyllabus2026_27':True,
           'section':{1:'A',2:'B',3:'C',4:'D',5:'E'}[m],'marks':m})
        isar = bool(o) and 'Assertion' in text
        if m==4 and s.session: fmt='CASE'  # printed case-based questions of the APQ papers
        r['format']=fmt or (('AR' if isar else 'MCQ') if o else {1:'VSA',2:'VSA',3:'SA',4:'LA',5:'LA'}[m])
        r.update({'difficulty':DF[diff],'bloomSkill':BL[bl],'questionText':text})
        kp=s.keyp(n)
        if o:
            assert len(o)==4,(s.key,n,o)
            r['options']=[x.strip() for x in o]
            letter=ans or re.match(r'\s*\(?([A-Da-d])[\.\)]',kp[0]).group(1).upper()
            r['answer']=letter
            at=r['options']['ABCD'.index(letter)]
            assert just, (s.key,n,'no justification')
            r['solutionSteps']=[f'[1 mark] {letter}. {at.rstrip(".")}: {just.rstrip(".")}. (authored)' if not at.startswith('(') else f'[1 mark] {letter}. {at.strip("().")}: {just.rstrip(".")}. (authored)']
            r['finalAnswer']=f'{letter}. {at}'
        else:
            st=[]; tot=0
            for x in (steps.split('§') if isinstance(steps,str) else steps):
                x=x.strip()
                mv,_,c=x.partition(':')
                mv=float(mv); mv=int(mv) if mv==int(mv) else mv
                auth=c.endswith('*'); c=c.rstrip('*').strip()
                c=s.ref(n,c)
                for a,b in krep: c=c.replace(a,b)
                c=re.sub(r'(\((?:[a-z]|[ivx]+)\)) \1',r'\1',c)
                tot+=mv
                c=re.sub(r'\s*\[(0\.5|1|2) marks?\]$','',c)  # MARKTAIL
                st.append(f'[{mk(mv)}] {c}'+(' (authored)' if auth else ''))
            assert abs(tot-m)<1e-9,(s.key,n,'marks',tot,m)
            r['solutionSteps']=st; r['finalAnswer']=fa
            assert fa,(s.key,n,'fa')
        r['isCompetencyBased']=cf; r['competencyReason']=cr
        if fig:
            r['figure']=figt; r['figurePage']=fig[0][0]
            assert figt
            s.boxes[idx]={'pdf':s.pdf,'figures':[{'page':p,'bbox':b} for p,b in fig],'reviewed':True}
        if nofig: s.boxes[idx]={'pdf':s.pdf,'figures':[],'reviewed':True,'note':nofig}
        if sol: r['solutionFigure']=sol
        if kn: r['keyNote']='Official CBSE key differs: '+kn
        if doubt: r['pinEligible']=False; r['pinNote']='two-correct-options' if doubt.startswith('2:') else 'key-doubtful'; note=((note+' ') if note else '')+doubt.removeprefix('2:')
        if note: r['notes']=note
        s.rows.append(r)
        if kn or doubt: s.keyd.append((idx,kn or doubt))
    def save(s,name):
        ids=[r['id'] for r in s.rows]; assert len(ids)==len(set(ids))
        os.makedirs(B+'figures',exist_ok=True)
        json.dump(s.rows,open(R+name,'w'),ensure_ascii=False,indent=1)
        d=fitz.open(SRC+s.pdf)
        for i,v in s.boxes.items():
            for k,f in enumerate(v['figures']):
                fn=B+'figures/'+i+('' if len(v['figures'])==1 else f'-{k+1}')+'.png'
                d[f['page']-1].get_pixmap(dpi=200,clip=fitz.Rect(f['bbox'])).save(fn)
        p=B+'figureBoxes.json'; allb=json.load(open(p)) if os.path.exists(p) else {}
        pre=s.prefix+'-'
        allb={k:v for k,v in allb.items() if not k.startswith(pre)}; allb.update(s.boxes)
        json.dump(allb,open(p,'w'),indent=1)
        json.dump({'left':s.left,'keyd':s.keyd},open(W+s.prefix+'.meta.json','w'),ensure_ascii=False,indent=0)
        done={r['id'].split('-')[-1].lstrip('0') for r in s.rows}
        print(name,len(s.rows),'rows;',len(s.left),'left out;','unaccounted:',len(set(s.Q)-done-set(s.left)))
if __name__=='__main__' and len(sys.argv)>1:
    name=sys.argv[1]
    for f in sys.argv[2:]: exec(open(f).read())
    v.save(name)
