import json,glob,collections
ch=collections.defaultdict(lambda:[0,0]);tot=0;flag=[];kn=[]
for f in sorted(glob.glob('/home/claude/bio-src/rows_board/*.json')):
    R=json.load(open(f));tot+=len(R)
    main=[r for r in R if not r['qNo'].endswith('OR')]
    print(f[-22:-10],len(R),len(main),sum(r['marks'] for r in main),'cbqM',sum(r['marks'] for r in main if r['isCompetencyBased']),'figs',sum(1 for r in R if r.get('figure')),'vs',len(R))
    for r in R:
        c=r['chapter'].split(':')[0][8:];ch[int(c)][0]+=1;ch[int(c)][1]+=r['marks']
        if r.get('pinEligible') is False: flag.append(r['id'][9:]+':'+r.get('pinNote','')[:3])
        if r.get('keyNote'): kn.append(r['id'][9:])
print(tot,dict(sorted(ch.items())));print(len(flag),flag);print(len(kn),kn)
