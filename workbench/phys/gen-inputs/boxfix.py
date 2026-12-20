import json
P='/home/claude/wt/phys-ingest-3/lazytopper/scripts/c12phys/figureBoxes.json'
B=json.load(open(P))
OPS=json.load(open('/home/claude/pi3/boxops.json'))
for i,op in OPS.items():
    b=B[i]
    figs=b['figures']
    if 'set' in op: figs=[{'page':p,'bbox':bb} for p,bb in op['set']]
    if 'keep' in op: figs=[figs[k-1] for k in op['keep']]
    for k,(dt,db) in op.get('trim',{}).items():
        f=figs[int(k)-1]; x0,y0,x1,y1=f['bbox']; f['bbox']=[x0,round(y0+dt,1),x1,round(y1-db,1)]
    if 'pdf' in op: b['pdf']=op['pdf']
    b['figures']=figs
    b['note']=(b.get('note') or '')+' ; corrected by eye (PHYS-INGEST-3)'
json.dump(B,open(P,'w'),indent=1,ensure_ascii=False); open(P,'a').write('\n')
print(len(OPS))
