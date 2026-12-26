import json,os,re
CODE={}
b='UCAG'; aa='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'
i=0
for x in b:
    for y in b:
        for z in b: CODE[x+y+z]=aa[i]; i+=1
T3={'F':'Phe','L':'Leu','S':'Ser','Y':'Tyr','*':'stop','C':'Cys','W':'Trp','P':'Pro','H':'His','Q':'Gln','R':'Arg','I':'Ile','M':'Met','T':'Thr','N':'Asn','K':'Lys','V':'Val','A':'Ala','D':'Asp','E':'Glu','G':'Gly'}
def pep(m):
    m=m.replace(' ',''); return ' '.join(T3[CODE[m[i:i+3]]] for i in range(0,len(m)-2,3))
AR=["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."]
FMT={1:'MCQ',2:'VSA',3:'SA',4:'CASE',5:'LA'}
IMAGINARY={'BTA':set(range(1,71))-{7,9,10,14,17,21,23,24,33,34,37,68,40,50,51,53,54,55,56,57,58,59,60,61,62,63,66},'BPP':{1,8,9,10,11,12,13,14,18,19,20,22,23,26,27,29,31,32,33,34,35,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,58,59,60},'MBI':{1,2,4,10,15,18,19,23,25,26,27,30,31,34,40,42,43,44,47,51,52,54,57,58,59,60},'HHD':{1,2,6,8,10,13,14,15,16,17,18,22,23,24,25,26,27,28,30,35,36,38,43,46,47,50,54,55,57,58,59}}
MARK='(The data are imaginary.)'
def tag(text):
    """Puts MARK after the lead-in: at the end of the first line, or in a one-line stem after the sentence that names the data."""
    assert 'imaginary' not in text,text[:80]
    L=text.split('\n'); i=1 if L[0].startswith('Read the following passage') else 0
    if len(L)>1: L[i]+=' '+MARK; return '\n'.join(L)
    m=re.search(r'\b(graph|figure|table)\b.*?[.?!](?= [A-Z]|$)',text)
    if m: return text[:m.end()]+' '+MARK+text[m.end():]
    k=re.search(r'.*[.](?= )',text); return text[:k.end()]+' '+MARK+text[k.end():]
class Ch:
    def __init__(s,code,chapter,stem): s.code,s.chapter,s.stem,s.rows=code,chapter,stem,[]
    def q(s,no,marks,sub,text,steps,final,why,idea,diff='Medium',bloom='Analysing',opts=None,key=None,fig=None,fam=None,solfig=None,ar=False):
        id=f'C12B-LT-{s.code}-{no:03d}'
        if no in IMAGINARY[s.code] and 'imaginary' not in text: text=tag(text)
        r=dict(id=id,source='authored',chapter=s.chapter,subtopic=sub,inSyllabus2026_27=True,marks=marks,format='AR' if ar else FMT[marks],difficulty=diff,bloomSkill=bloom,questionText=text.strip())
        if ar: opts=AR
        if opts:
            r['options']=opts; r['answer']=key
            assert key in 'ABCD' and len(opts)==4
            steps=[f"[1 mark] {steps} Correct option: ({key})"]; final=f"({key}) "+opts['ABCD'.index(key)]
        r['solutionSteps']=steps; r['finalAnswer']=final
        r['isCompetencyBased']=True; r['competencyReason']=why
        if fig: r['figure']=fig; r['figureSvg']=f'figs/{id}.svg'; assert os.path.exists(f'/home/claude/bio-src/author/rows/figs/{id}.svg'),id
        if fam: r['variantFamily']=fam
        if solfig: r['solutionFigure']=solfig
        r['notes']='Idea: '+idea
        if '\nOR\n' not in text:
            s.rows.append(r); return
        # the choice in the last part: two full rows of one passage (A, B)
        left,right=r['questionText'].split('\nOR\n'); head=left[:left.rindex('\n(c)')]
        st=[re.split(r' OR (?=[(A-Z])',x) for x in steps]; assert all(len(x)<3 for x in st) and any(len(x)==2 for x in st),id
        mk=lambda x:re.match(r'\[[^]]+\] ',x).group(0)
        fa=re.split(r' OR ',final); assert len(fa)==2,id
        A=dict(r,id=id+'A',questionText=left,solutionSteps=[x[0] for x in st],finalAnswer=fa[0].strip())
        B=dict(r,id=id+'B',questionText=head+'\n'+right,solutionSteps=[x[0] if len(x)==1 else mk(x[0])+x[1] for x in st],finalAnswer=fa[0][:fa[0].rindex('(c)')]+'(c) '+fa[1].strip())
        for x in (A,B):
            assert not re.search(r'\bOR\b',json.dumps(x)),x['id']
            if fig:
                import shutil
                x['figureSvg']=f"figs/{x['id']}.svg"; shutil.copy(f'/home/claude/bio-src/author/rows/figs/{id}.svg',f"/home/claude/bio-src/author/rows/figs/{x['id']}.svg")
            s.rows.append(x)
    def save(s):
        D='/home/claude/bio-src/author/'
        got=sorted({int(re.search(r'-(\d{3})[AB]?$',r['id']).group(1)) for r in s.rows}); assert got==list(range(1,len(got)+1)),got
        L=[(r['id'][-3:],[len(o) for o in r['options']],'ABCD'.index(r['answer'])) for r in s.rows if r['format']=='MCQ']; lg=[i for i,l,k in L if l[k]==max(l) and l.count(max(l))==1]
        print('longest key:',len(lg),'of',len(L),lg)
        json.dump(s.rows,open(f'{D}rows/{s.stem}_authored_rows.json','w'),ensure_ascii=False,indent=1)
        bl=[{k:v for k,v in dict(id=r['id'],marks=r['marks'],format=r['format'],questionText=r['questionText'],options=r.get('options'),figure=(f"/home/claude/bio-src/author/rows/{r['figureSvg']}" if 'figureSvg' in r else None)).items() if v is not None} for r in s.rows]
        json.dump(bl,open(f'{D}blind/{s.stem}.json','w'),ensure_ascii=False,indent=1)
        from collections import Counter
        print(len(s.rows),'rows')
        print(Counter(r['marks'] for r in s.rows),Counter(r['answer'] for r in s.rows if r['format']=='MCQ'),Counter(r['answer'] for r in s.rows if r['format']=='AR'),'figs',sum('figureSvg' in r for r in s.rows),Counter(r['difficulty'] for r in s.rows)); print(Counter(r['subtopic'] for r in s.rows))
