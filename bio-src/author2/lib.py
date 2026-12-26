import json,os,re,shutil
from collections import Counter
D='/home/claude/bio-src/author2/'; AD='/home/claude/bio-src/author/'
AR=["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."]
FMT={1:'MCQ',2:'VSA',3:'SA',4:'CASE',5:'LA'}
P="Read the following passage and answer the questions that follow.\n"
VAL={'½':.5,'1':1,'1½':1.5,'2':2,'3':3}
class Ch:
    def __init__(s,code,chapter,stem,N): s.code,s.chapter,s.stem,s.N,s.rows,s.ideas=code,chapter,stem,N,[],0
    def add(s,no,sfx,marks,sub,text,steps,final,why,idea,diff,bloom,fig,fam,solfig,opts=None,ar=False):
        id=f'C12B-LT-{s.code}-{no:03d}{sfx}'
        r=dict(id=id,source='authored',chapter=s.chapter,subtopic=sub,inSyllabus2026_27=True,marks=marks,format='AR' if ar else FMT[marks],difficulty=diff,bloomSkill=bloom,questionText=text.strip())
        if opts:
            o=AR if ar else [x.lstrip('*') for x in opts]; k='ABCD'[AR.index(ar) if ar in AR else [x[0]=='*' for x in opts].index(True)]
            assert len(o)==4 and len(set(o))==4 and (ar or sum(x[0]=='*' for x in opts)==1),id
            r['options']=o; r['answer']=k; steps=[f"[1 mark] {steps} Correct option: ({k})"]; final=f"({k}) {o['ABCD'.index(k)]}"
        tot=sum(VAL[re.match(r'\[(\S+) marks?\]',x).group(1)] for x in steps); assert tot==marks,(id,tot)
        pm=sum(VAL[m] for m in re.findall(r'\((½|1|1½|2|3)\)(?=\n|$)',text)) if marks>1 else marks
        assert pm in(0,marks),(id,'parts',pm)
        assert not re.search(r'\bOR\b',json.dumps([r['questionText'],steps,final])),id
        r.update(solutionSteps=steps,finalAnswer=final,isCompetencyBased=True,competencyReason=why)
        base=f'{D}rows/figs/C12B-LT-{s.code}-{no:03d}.svg'
        assert bool(fig)==os.path.exists(base),(id,'fig')
        if fig:
            r['figure']=fig; r['figureSvg']=f'figs/{id}.svg'
            if sfx: shutil.copy(base,f'{D}rows/figs/{id}.svg')
        if fam: r['variantFamily']=f'{s.code}-{fam}'
        if solfig: r['solutionFigure']=solfig
        r['notes']='Idea: '+idea; s.rows.append(r)
    def q(s,no,marks,sub,text,steps,final,why,idea,diff='Medium',bloom='Analysing',fig=None,fam=None,solfig=None,opts=None,ar=None):
        s.ideas+=1
        s.add(no,'',marks,sub,text,steps,final,why,idea,diff,bloom,fig,fam,solfig,opts=AR if ar else opts,ar=AR['ABCD'.index(ar)] if ar else False)
    def case(s,no,sub,text,A,B,steps,final,why,idea,diff='Medium',bloom='Analysing',fig=None,fam=None):
        """A, B = (part text, [steps], final) for the last part; steps/final = the shared parts."""
        s.ideas+=1
        for x,(t,st,fa) in (('A',A),('B',B)): s.add(no,x,4,sub,P+text+'\n(c) '+t,steps+st,final+' (c) '+fa,why,idea,diff,bloom,fig,fam,None)
    def save(s):
        nos=sorted({int(re.search(r'-(\d{3})[AB]?$',r['id']).group(1)) for r in s.rows}); assert nos==list(range(1,s.N+1)),set(range(1,s.N+1))-set(nos)
        json.dump(s.rows,open(f'{D}rows/{s.stem}_authored_rows.json','w'),ensure_ascii=False,indent=1)
        fd=f'{AD}blind/figs2'; os.makedirs(fd,exist_ok=True); bl=[]
        for r in s.rows:
            b=dict(id=r['id'],marks=r['marks'],format=r['format'],questionText=r['questionText'])
            if 'options' in r: b['options']=r['options']
            if 'figureSvg' in r: b['figure']=f"{fd}/{r['id']}.svg"; shutil.copy(D+'rows/'+r['figureSvg'],b['figure'])
            bl.append(b)
        json.dump(bl,open(f'{AD}blind/{s.stem}.json','w'),ensure_ascii=False,indent=1)
        M=[r for r in s.rows if r['format']=='MCQ']; one={r['id'][:16] for r in s.rows}
        longest=[r['id'] for r in M if all(len(r['options']['ABCD'.index(r['answer'])])>len(o) for o in r['options'] if o!=r['options']['ABCD'.index(r['answer'])])]
        print(len(s.rows),'rows',s.ideas,'questions',Counter(r['marks'] for r in s.rows if r['id'][-1]!='B'))
        print('MCQ keys',Counter(r['answer'] for r in M),'AR',[r['answer'] for r in s.rows if r['format']=='AR'],'longest',len(longest),'of',len(M),longest)
        print('figs',len({r['id'][:15] for r in s.rows if 'figureSvg' in r}),Counter(r['difficulty'] for r in s.rows if r['id'][-1]!='B')); print(Counter(r['subtopic'] for r in s.rows if r['id'][-1]!='B'))
        print('families',Counter(r['variantFamily'] for r in s.rows if 'variantFamily' in r and r['id'][-1]!='B'))
        for r in s.rows:
            if (re.search(r'\d',r.get('figure','')) or ' | ' in r['questionText']) and 'imaginary' not in r['questionText']: print('  no imaginary tag:',r['id'],r['questionText'][:70])
