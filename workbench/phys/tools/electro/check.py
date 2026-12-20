import json,re,sys,collections
f=sys.argv[1] if len(sys.argv)>1 else '/home/claude/phys-src/lt/LT1d/rows.json'
r=json.load(open(f))
def mk(s):
  m=re.match(r'\[(\d*)(½)?\s*marks?\]',s)
  if not m: return None
  return (int(m.group(1)) if m.group(1) else 0)+(0.5 if m.group(2) else 0)
cnt=collections.Counter(); keys=collections.Counter()
ids=set()
for x in r:
  i=x['id'][8:]; assert x['id'] not in ids; ids.add(x['id'])
  ms=[mk(s) for s in x['solutionSteps']]
  if None in ms or abs(sum(ms)-x['marks'])>1e-9: print(i,'MARKS',ms,x['marks'])
  txt=' '.join([x['questionText'],x['finalAnswer']]+x['solutionSteps']+(x['options'] or []))
  if re.search(r'\d\.?\d*e-?\d',txt): print(i,'RAWFLOAT',re.findall(r'\S*\d\.?\d*e-?\d+\S*',txt))
  if re.search(r'(?<![A-Za-z])-\s?\d|\d\s?-\s?\d|\(-',txt): print(i,'HYPHENMINUS',re.findall(r'.{8}-.{5}',txt)[:3])
  if re.search(r'\d\.\d{5,}',txt): print(i,'LONGDEC',re.findall(r'\d\.\d{5,}',txt)[:3])
  if x['format'] in('MCQ','AR'):
    o=x['options']; 
    if len(set(s[4:].strip() for s in o))!=len(o): print(i,'DUPOPT')
    if not x['solutionSteps'][-1].rstrip().endswith(f"Correct option: ({x['answer']})"): print(i,'KEYSTEP')
    if not x['finalAnswer'].startswith(f"({x['answer']})"): print(i,'KEYFA')
    if x['format']=='MCQ': keys[x['id'].split('-')[2]+x['answer']]+=1
    if len(x['solutionSteps'])!=1: print(i,'MCQSTEPS')
  else:
    first=x['solutionSteps'][0]
    if x['section'] in 'BCDE' and not re.match(r'\[½ mark\]',first): cnt['nohalf']+=1; print(i,'FIRST-NOT-HALF:',first[:90])
  cnt[(x['id'].split('-')[2],x['isCompetencyBased'])]+=1
print(sorted(cnt.items(),key=str)); print(sorted(keys.items()))
for c in ['ECF','EPC','CUR']:
  t=sum(v for k,v in cnt.items() if isinstance(k,tuple) and k[0]==c); y=cnt[(c,True)]
  print(c,y,'/',t,f'{100*y/t:.1f}%')
