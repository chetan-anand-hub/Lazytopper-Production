#!/bin/bash
# merged.json -> per-chapter authored rows files + figs (candidate folder for the guard and the generator)
set -e
F=/home/claude/fp-electro; C=$F/cand; rm -rf $C; mkdir -p $C/figs
cp /home/claude/phys-src/lt/LT1/figs/*.svg $C/figs/
python3 - <<'PY'
import json
rows=json.load(open('/home/claude/fp-electro/merged.json'))
stem={'Chapter-1: Electric Charges and Fields':'electric-charges-and-fields','Chapter-2: Electrostatic Potential and Capacitance':'electrostatic-potential-and-capacitance','Chapter-3: Current Electricity':'current-electricity'}
out={}
for r in rows:
    r=dict(r); r.pop('_lane',None); out.setdefault(stem[r['chapter']],[]).append(r)
for k,v in out.items():
    v.sort(key=lambda r:r['id'])
    json.dump(v,open(f'/home/claude/fp-electro/cand/{k}_authored_rows.json','w'),ensure_ascii=False,indent=1)
    print(k,len(v))
PY
