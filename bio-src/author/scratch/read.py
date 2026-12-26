import json,sys
for r in json.load(open(sys.argv[1])):
    n=int(r['id'].split('-')[3][:3])
    if not int(sys.argv[2])<=n<=int(sys.argv[3]): continue
    print(f"\n## {r['id'][9:]} [{r.get('marks')}|{r.get('difficulty')}] {r['questionText'].replace('Read the following passage and answer the questions that follow.','(P)')}")
    if r.get('options'): print(' / '.join(map(str,r['options'])))
    print('=>',r.get('answer') or r.get('finalAnswer') or '', '| STEPS:', ' ;; '.join(str(s) for s in (r.get('solutionSteps') or r.get('steps') or [])))
