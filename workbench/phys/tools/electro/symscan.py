import json,re,sys,collections
rows=json.load(open(sys.argv[1]))
PAT=[
 ('mojibake', r'Ã|Â|â€|Î[¼±²³´µ»¸»]|Ï€|Ï‰|Ï|â‰|âˆ|Ã—|Î©|ÂÂ'),
 ('replchar', r'\ufffd|□|■|\uf0b7|[\ue000-\uf8ff]'),
 ('qmark-in-token', r'(?<=[0-9A-Za-zμΩ×⁻⁰¹²³⁴⁵⁶⁷⁸⁹])\?(?=[0-9A-Za-zμΩ⁻⁰¹²³⁴⁵⁶⁷⁸⁹])|\?\s*(?:F|C|V|Ω|m|N|J|A|W)\b(?!\w)|\s\?\s'),
 ('greek-word', r'\b(?:lambda|mu0|mu_0|mu|epsilon|eps0|eps_0|epsilon0|theta|phi|rho|sigma|omega|alpha|beta|delta|Delta|tau|kappa)\b'),
 ('pow-ascii', r'\d\s*\^\s*[-−]?\d|\b10\*\*|\b10e[-−]?\d|\d[eE][-+]?\d\d\b|\*\*'),
 ('x10', r'\d\s*[xX]\s*10\b|\bx10'),
 ('ohm-word', r'\bohms?\b|\bOhm\b(?!\'s|’s)'),
 ('unit-ascii', r'\b\d+(?:\.\d+)?\s*(?:uF|uC|uA|uV|um|uJ|pF\b(?=x)|deg|degrees?)\b|\bmicro\s?(?:F|C|farad|coulomb)'),
 ('hyphen-minus', r'(?<![A-Za-z0-9_)\]])-\s?\d|(?<=[=(\s])-(?=[A-Za-zμεπ])|\d\s-\s\d|[⁰¹²³⁴⁵⁶⁷⁸⁹]-|10-\d'),
 ('star-mult', r'\d\s*\*\s*\d'),
 ('sqrt-word', r'\bsqrt\b'),
 ('ascii-le', r'<=|>=|!=|\+/-|\+-'),
 ('python-float', r'\d\.\d{6,}'),
 ('epsilon-plain-e0', r'\be0\b|\bε0\b|\bμ0\b|ε_0|μ_0'),
 ('pi-word', r'\bpi\b'),
 ('sub-underscore', r'[A-Za-zεμ]_[A-Za-z0-9]'),
]
fields=['questionText','options','solutionSteps','finalAnswer','figure','solutionFigure','competencyReason']
hits=collections.defaultdict(list)
for r in rows:
    for f in fields:
        v=r.get(f)
        if v is None: continue
        vals=v if isinstance(v,list) else [v]
        for i,s in enumerate(vals):
            if not isinstance(s,str): continue
            for name,p in PAT:
                for m in re.finditer(p,s):
                    a=max(0,m.start()-30); hits[name].append((r['id'],f,i,s[a:m.end()+30].replace('\n',' ')))
for k,v in hits.items():
    print(f'== {k}: {len(v)}')
    for h in v[:int(sys.argv[2]) if len(sys.argv)>2 else 15]: print('  ',h)
