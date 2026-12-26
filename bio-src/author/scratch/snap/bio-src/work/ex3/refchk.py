import sys,re
sys.path.insert(0,'/home/claude/bio-src/work/ex3')
exec(open('/home/claude/bio-src/work/ex3/build.py').read().split('def run(tag)')[0].replace('import parse','import parse')) 
for tag in sys.argv[1:]:
    pg=pages(int(tag[1:])); cur=None
    for l in open(W+f'dsl/{tag}.txt'):
        if l.startswith('@'): cur=l.split()[0]
        if l.startswith('ref '):
            r=norm(l[4:].strip())
            if not any(r in t for p,t in pg): print(tag,cur,'NOREF',l[4:].strip())
