"""Copies the extraction rows to scratch/inputs and lays the committed bank's later hand fixes over them (the bank is the source of truth), so the generator can add new rows without changing any old one."""
import json,glob,re,os,shutil,subprocess
W='/home/claude/wt/bio-author-2/lazytopper'; S='/home/claude/bio-src/author2/scratch/'; O=S+'inputs/'; G=S+'regen'
for d in (O,G,S+'regenpub'): shutil.rmtree(d,ignore_errors=True)
SRC=S+'snap/bio-src/'
dirs=['rows','rows_board','rows_board2','rows_ncert']
subprocess.run(['node',W+'/scripts/c12bio/rowsToTs.mjs',*[SRC+d for d in dirs],'--out',G,'--public',S+'regenpub','--no-figures'],check=True,stdout=subprocess.DEVNULL)
def bank(p):
    R={}
    for f in glob.glob(p+'/*.ts'):
        if re.search(r'\.(pyq|sqp|cbq|ncert|exemplar)\.ts$',f):
            for r in json.loads(re.search(r'\[\] = (.*);\n?$',open(f).read(),re.S).group(1)): R[r['id']]=r
    return R
a,b=bank(G),bank(W+'/src/data/questionBanks/class12/biology'); print(set(a)^set(b),len(a),len(b))
diff={i for i in b if a[i]!=b[i]}; print(len(diff),'rows with later fixes:',sorted(diff))
pad=lambda i:re.sub(r'^(C12B-(?:PYQ|SQP)-.*-)(\d)([AB]?)$',r'\g<1>0\2\3',i)
done=set()
for d in dirs:
    os.makedirs(O+d,exist_ok=True)
    for f in glob.glob(SRC+d+'/*'):
        if os.path.isdir(f): shutil.copytree(f,O+d+'/'+os.path.basename(f)); continue
        t=open(f).read()
        if '_rows' not in f: shutil.copy(f,O+d); continue
        R=json.loads(t[t.index('['):t.rindex(']')+1])
        for r in R:
            i=pad(r['id'])
            if i not in diff: continue
            n=b[i]; done.add(i)
            for k in ('questionText','options','answer','finalAnswer','isCompetencyBased','keyNote','pinEligible','pinNote','difficulty','bloomSkill','subtopic'):
                if k in n: r[k]=n[k]
                elif k in ('keyNote','pinEligible','pinNote'): r.pop(k,None)
            idx=set(n.get('authoredStepIdx',[])); r['solutionSteps']=[s+(' (authored)' if j in idx else '') for j,s in enumerate(n['solutionSteps'])]
            if 'diagramDescription' in n and 'figure' in r: r['figure']=n['diagramDescription']
            if 'solutionFigureSpec' in n: r['solutionFigure']=n['solutionFigureSpec']
        json.dump(R,open(O+d+'/'+os.path.basename(f),'w'),ensure_ascii=False,indent=1)
assert done==diff,diff-done
