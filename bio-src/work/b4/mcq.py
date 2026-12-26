import re
from m import split
def mcq(path,n,Q={}):
    if path not in Q: Q[path]=split(path,NEXT=True)
    t=Q[path][n]
    t=re.split(r"\n\s*(?=(?:A|a|\(a\))\s*[\.\)])",t,maxsplit=1)
    if len(t)<2: return t[0],None
    stem,rest=t
    opts=re.split(r"(?:^|\n|\s{2,})\(?[A-Da-d]\s*[\.\)]\s*","\n"+rest)[1:]
    opts=[re.sub(r"\s+"," ",re.sub(r"\n\d{1,2}(\n|$)","\n",o)).strip() for o in opts]
    stem=re.sub(r"[ \t]+"," ",stem).strip()
    L=[]
    for l in stem.split("\n"):
        l=l.strip()
        if not l or re.fullmatch(r"\d{1,2}",l): continue
        if L and not re.match(r"(\(?[ivx]+[\.\)]|Assertion|Reason)",l): L[-1]+=" "+l
        else: L.append(l)
    return "\n".join(L),opts
