import sys,pickle,json,glob
res,figchk=pickle.load(open('done.pkl','rb'))
y,s=sys.argv[1],sys.argv[2]; c=len(sys.argv)>3
for r in res:
    if (r['yr'],r['s'],r['c'])==(y,s,c) and not r.get('done'):
        print(f"##### Q{r['q']} p{r['pages']} (near {r['src'][8:-10]} {r['sq']} {r['f']})\n{r['text']}")
