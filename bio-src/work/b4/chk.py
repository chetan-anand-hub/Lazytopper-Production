import json,glob
from m import best
mine={r['id'] for f in glob.glob('../../rows_board4/*.json') for r in json.load(open(f))}
def y_ok(x,y): return x['marks']==y['marks']
for f in sorted(glob.glob('../../rows_board4/*.json')):
    for x in json.load(open(f)):
        b=[h for h in best(x['questionText'],8) if h[2] not in mine]
        if b and b[0][0]>0.88 and b[0][1]>0.88 and y_ok(x,b[0][3]):
            y=b[0][3]; print(x['id'][5:],x['marks'],round(b[0][0],2),round(b[0][1],2),y['id'],y['marks'],'||',y['questionText'][:150].replace('\n',' '),'|| MINE',x['questionText'][:100].replace('\n',' '))
