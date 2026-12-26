import sys
src=open('work/build_board.py').read()
ns={'__file__':'work/build_board.py','__name__':'x'}
a=sys.argv[1];sys.argv=['x']
exec(src,ns)
for l in open(f'work/dsl_board/{a}.txt'):
    if l.startswith('## '):
        q,ch=[x.strip() for x in l[3:].split('|')][:2];c,s=ch.split(':',1)
        if sum(x.startswith(s) for x in ns['SUB'][int(c)][1])!=1: print(q,ch,ns['SUB'][int(c)][1])
