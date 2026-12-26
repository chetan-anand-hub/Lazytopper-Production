import re
def sub(f,qn,newsteps):
    lines=open(f).read().split('\n'); out=[]; i=0; done=False
    while i<len(lines):
        l=lines[i]
        if l.startswith(f'a({qn},'):
            blk=[l]
            while i+1<len(lines) and not re.match(r'(a\(|v\.|[a-z0-9]+=|for )',lines[i+1]): i+=1; blk.append(lines[i])
            b='\n'.join(blk)
            m=re.search(r"steps=(\[.*?\]|'(?:[^'\\]|\\.)*')(?=,\s*(?:fa|krep|rep)=)",b,re.S); assert m,(f,qn)
            b=b[:m.start(1)]+repr(newsteps)+b[m.end(1):]; out.append(b); done=True
        else: out.append(l)
        i+=1
    assert done,(f,qn)
    open(f,'w').write('\n'.join(out))
