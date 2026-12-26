import json,glob,re,collections
S='/home/claude/bio-src/'
R=[r for f in sorted(glob.glob(S+'rows_ncert/*.json')) for r in json.load(open(f))]
A=[r for f in glob.glob(S+'set_aside/bio_exemplar*.json')+glob.glob(S+'set_aside/bio_ncert*.json') for r in json.load(open(f))]
ids=collections.Counter(r['id'] for r in R+A);print('dup ids',[i for i,c in ids.items() if c>1])
draw=re.compile(r'\b(draw|sketch|diagram(matic)?ally|labell?ed diagram|flow chart)\b',re.I)
for r in R:
    t=r['questionText']; st=r['solutionSteps']
    blob=' '.join([t,r['finalAnswer']]+st+r.get('options',[]))
    if re.search(r'[\^_](?!_)\w',blob.replace('__','')): print('ascii',r['id'])
    if any(len(re.sub(r'\[.*?\]|\(authored\)','',s).strip())<1 for s in st): print('empty',r['id'])
    tot=0
    for s in st:
        m=re.match(r'\[(\d*)(½?) marks?\]',s); tot+=int(m[1] or 0)+(0.5 if m[2] else 0)
    if tot!=r['marks']: print('sum',r['id'])
    if draw.search(t) and not any('Diagram:' in s for s in st): print('drawq',r['id'],t[:90])
    if re.search(r'\bfigure|\bgiven below\b|shown|diagram given|following (diagram|figure)',t,re.I) and not r.get('figure') and not r.get('solutionFigure'): print('figq',r['id'],t[:110].replace('\n',' '))
    if len(t)>700: print('long',r['id'],len(t))
    if re.search(r'SUMMARY|EXERCISE|Reprint|PAGE \d|\d\d/\d\d/20\d\d',blob): print('junk',r['id'])
    if len(t.strip())<15: print('short',r['id'],t)
    if r['format']=='MCQ' and (r['answer'] not in 'ABCD' or any(not o.strip() for o in r['options'])): print('mcq',r['id'])
def stat(rows):
    return len(rows), sum(r['marks'] for r in rows), sum(r['marks'] for r in rows if r['isCompetencyBased']), sum(1 for r in rows if r.get('figure')), sum(1 for r in rows if r.get('solutionFigure')), sum(1 for r in rows if r.get('keyNote')), sum(1 for r in rows if r.get('pinEligible') is False)
for src in ['ncert-exemplar','ncert']:
    X=[r for r in R if r['source']==src]; print(src,'rows/marks/cbq/fig/draw/keynote/nopin',stat(X))
    for ch in range(1,14):
        x=[r for r in X if r['chapter'].startswith(f'Chapter-{ch}:')]
        print(' ch',ch,stat(x),'mqp',sum('-mqp-' in r['id'] for r in x))
print('aside',len(A),collections.Counter(re.sub(r'-(mcq|vsa|sa|la|ex|mqp).*','',a['id']) for a in A))
print('keynotes',[r['id'].replace('C12B-','') for r in R if r.get('keyNote')])
print('pins',[r['id'].replace('C12B-','') for r in R if r.get('pinEligible') is False])
