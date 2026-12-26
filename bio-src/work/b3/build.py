import sys,re,pickle
exec(open('add.py').read().replace("os.path.dirname(os.path.abspath(__file__))","'.'"))
from prep import auto
res,figchk=pickle.load(open('done.pkl','rb'))
def fmtm(m):
    v=m[1]; return f"[{v} {'mark' if v in ('1','½') else 'marks'}] "
def autostem(t):
    s=auto(t)
    s=re.sub(r"\s+(?=\((?:[a-f]|i{1,3}|iv|vi?)\)\s)","\n",s)
    s=re.sub(r"\n+","\n",s).replace("(A) :\n","(A) : ")
    s=re.sub(r"\s+Reason \(R\)","\nReason (R)",s)
    return s.strip()
def opts_of(s):
    for pat in (r"\(a\)\s",r"\(A\)\s"):
        i=[m.start() for m in re.finditer(pat,s)]
        if not i: continue
        tail=s[i[-1]:]
        p=re.split(r"\s*\((?:a|b|c|d|A|B|C|D)\)\s+",tail)[1:]
        if len(p)==4: return s[:i[-1]].strip(),[x.strip() for x in p]
    return s,None
def run(paper):
    y,s=paper.split("_")
    P=Paper(paper); R={r['q']:r for r in res if (r['yr'],r['s'],r['c'])==(y,s,False)}
    blocks=re.split(r"(?m)^#(?=\d)",open(f"dsl/{paper}.txt").read())[1:]
    for c in re.finditer(r"(?m)^= (\d+) (\S+) (\d+)(?: (\d+))?$",open(f"dsl/{paper}.txt").read()):
        n,src,sq,pg=int(c[1]),c[2],int(c[3]),c[4]
        sr=[x for x in Paper(src).rows.values() if int(x['qNo'].split()[0][1:])==sq]
        assert sr,(c[0])
        for x in sr:
            z=dict(x); b="B" if x['qNo'].endswith(" OR") else ""
            z['id']=f"C12B-PYQ-{P.year}-{P.set}-{n:02d}{b}"; z['qNo']=f"Q{n}"+(" OR" if b else ""); z['session']=P.year
            z['notes']=(x['notes']+" " if x.get('notes') else "")+f"Same printed question as {x['id']}; answer, marking points and tags carried from that row."
            if x.get('figurePage'): assert pg,c[0]; z['figurePage']=int(pg)
            P.rows[z['id']]=z
        if n in R: R[n]['done']=True
    for blk in blocks:
        L=blk.rstrip().split("\n")
        head=L[0].split()
        q=head[0];ch=int(head[1]);sub=head[2].replace("_"," ");code=tuple(head[3])
        n=int(q.rstrip("B"))
        stem=[];steps=[];kw={};o=None;ans=None;mode=None
        for l in L[1:]:
            m=re.match(r"(\[[\d½]+\]) (.*)",l)
            if m: steps.append(re.sub(r"^\[([\d½]+)\] ",fmtm,l));continue
            if l.startswith("= "): continue
            if l.startswith("o: "): o=[x.strip() for x in l[3:].split("|")];continue
            if re.fullmatch(r"\*[A-D]",l): ans=l[1];continue
            m=re.match(r"(!|w:|k:|f:|p:|N:) (.*)",l)
            if m:
                k,v=m[1],m[2]
                if k=="!": kw['final']=v
                elif k=="w:": kw['why']=v
                elif k=="k:": kw['key']=v
                elif k=="N:": kw['notes']=v
                elif k=="p:": kw['pin']=v
                else: pg,d=v.split("|",1); kw['page']=int(pg); kw['fig']=d.strip()
                continue
            stem.append(l)
        text="\n".join(stem)
        if stem and stem[0].startswith("~"):
            spec=stem[0]; t=autostem(R[n]['text'])
            m=re.match(r"~([12]?)\s*(.*)",spec)
            if m[1]:
                parts=re.split(r"\s+OR\s*\n",t);assert len(parts)==2,(q,t); t=parts[int(m[1])-1].strip()
            if ans and not o and not t.startswith("Assertion"):
                t,o=opts_of(t);assert o,(q,t)
            if t.startswith("Assertion"): o=None
            for rep in filter(None,m[2].split(";;")):
                a,b=rep.split("=>");a=a.replace("\\n","\n");b=b.replace("\\n","\n")
                if o and a not in t: assert any(a in x for x in o),(q,a,t,o); o=[x.replace(a,b) for x in o]
                else: assert a in t,(q,a,t); t=t.replace(a,b)
            text="\n".join([t]+stem[1:])
        P.add(q,ch,sub,code,text,steps,opts=o,ans=ans,**kw)
        r=R.get(n)
        if r: r['done']=True
    P.save()
    pickle.dump((res,figchk),open('done.pkl','wb'))
if __name__=="__main__": run(sys.argv[1])
