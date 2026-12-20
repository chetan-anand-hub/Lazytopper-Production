#!/bin/bash
# copy the electro authored part from /tmp/genB into lazytopper dir $1 (shared files taken whole: genA was checked equal to the trunk)
L=$1; B=/tmp/genB; P=src/data/questionBanks/class12/physics
for c in electric-charges-and-fields electrostatic-potential-and-capacitance current-electricity; do cp $B/bank/$c.authored.ts $L/$P/; cp $B/bank/solveTime/$c.authored.minutes.ts $L/$P/solveTime/; done
cp $B/bank/index.ts $B/bank/CBQ_REPORT.md $L/$P/
cp $B/fig/class12PhysicsFigureVisuals.ts $L/src/data/figures/
cp $B/pub/figures/c12-phys/manifest.json $B/pub/figures/c12-phys/C12P-LT-*.svg $L/public/figures/c12-phys/
diff -q /tmp/genA/bank/EXCLUDED_ROWS.md $B/bank/EXCLUDED_ROWS.md && echo excluded-unchanged
