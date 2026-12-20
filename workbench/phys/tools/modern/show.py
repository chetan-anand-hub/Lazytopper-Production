import json,sys
b={x['id']:x for x in json.load(open('/home/claude/ltmod/bank_now.json'))}
w={x['id']:x for x in json.load(open('/home/claude/ltmod/work/rows.json'))}
for i in sys.argv[1:]:
    r=w.get(i) or w.get('C12P-LT-'+i) or b.get(i) or b.get('C12P-'+i)
    if not r: print('??',i); continue
    full='-v' in sys.argv
    print('##',r['id'],r['marks'],r.get('format'),'CBQ',r.get('isCompetencyBased'),'|',r.get('subtopic'))
    print(r['questionText'])
    if r.get('options'): print(r['options'])
    for s in r['solutionSteps']: print('   ',s)
    print('  FA:',r.get('finalAnswer'));print()
