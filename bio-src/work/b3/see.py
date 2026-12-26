import sys,pickle
exec(open('cls.py').read())
for i in map(int,sys.argv[1:]):
    r=res[i]; print(f"######## {i} {r['yr']} {r['s']} Q{r['q']} p{r['pages']}\n-- TARGET\n{r['text']}\n-- SOURCE {r['src']} {r['sq']}\n{rowtext(G[r['gi']][2])}")
