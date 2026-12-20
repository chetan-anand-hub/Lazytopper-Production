import json,re,sys
from fractions import Fraction as Fr
def mk(s):
  m=re.match(r'\[(\d*)(½)?\s*marks?\]\s*',s); return (int(m.group(1)) if m.group(1) else 0)+(0.5 if m.group(2) else 0), s[m.end():]
def fmt(v):
  w=int(v); h=(v-w)>0
  t=(str(w) if w else '')+('½' if h else '')
  return f"[{t} mark{'s' if v>1 else ''}]" if False else f"[{t} mark]"
LABEL=r'^((?:\([a-z]+\)\s*)*)'
SUP='⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇⁻'
def try_split(text):
  m=re.match(LABEL,text); lab=m.group(1); body=text[m.end():]
  parts=[p for p in re.split(r'\s=\s',body)]
  if len(parts)<3: return None
  # find longest symbolic prefix: parts[0]..parts[k] with no ascii digits
  k=0
  for i in range(1,len(parts)-1):
    if re.search(r'[0-9]',parts[i]) : break
    k=i
  if k==0: return None
  lhs=parts[0]
  if re.search(r'[0-9]',lhs) or len(lhs)>40 or ':' in lhs or ',' in lhs: return None
  formula=lab+' = '.join(parts[:k+1])
  sub=lab+lhs+' = '+' = '.join(parts[k+1:])
  return formula, sub
def split_row(x):
  steps=x['solutionSteps']
  for j,s in enumerate(steps):
    v,t=mk(s)
    if v<1: continue
    r=try_split(t)
    if r:
      f,sub=r
      new=steps[:j]+[f"[½ mark] {f}",f"{fmt(v-0.5)} {sub}"]+steps[j+1:]
      return new
  return None
if __name__=='__main__':
  rows=json.load(open(sys.argv[1])); ids=sys.argv[2].split()
  R={r['id'][8:]:r for r in rows}
  ok={};fail=[]
  for i in ids:
    n=split_row(R[i])
    if n: ok[i]=n
    else: fail.append(i)
  json.dump(ok,open(sys.argv[3],'w'),ensure_ascii=False,indent=1)
  print('OK',len(ok),'FAIL',len(fail),' '.join(fail))
  for i,n in ok.items():
    print('##',i); [print('   ',s) for s in n]
