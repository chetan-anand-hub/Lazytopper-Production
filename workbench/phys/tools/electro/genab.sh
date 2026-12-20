#!/bin/bash
# usage: genab.sh <lazytopper dir> [extra rows folders for A and B...]; A = trunk inputs (+extras), B = A + electro cand
L=$1; shift
for X in A B; do rm -rf /tmp/gen$X; mkdir -p /tmp/gen$X/pub/figures /tmp/gen$X/fig; cp -r $L/src/data/questionBanks/class12/physics /tmp/gen$X/bank; cp -r $L/public/figures/c12-phys /tmp/gen$X/pub/figures/; cp $L/src/data/figures/class12PhysicsFigureVisuals.ts /tmp/gen$X/fig/; cp $L/scripts/c12phys/figureBoxes.json /tmp/gen$X/boxes.json; done
IN="/home/claude/pi3/in-base3b /home/claude/pi3/in-off $*"
cd $L
for X in A B; do EX=""; [ $X = B ] && EX=/home/claude/fp-electro/cand
node scripts/c12phys/rowsToTs.mjs $IN $EX --src-root /home/claude/pi3/srcroot --out /tmp/gen$X/bank --public /tmp/gen$X/pub --figures-ts /tmp/gen$X/fig/class12PhysicsFigureVisuals.ts --boxes /tmp/gen$X/boxes.json --no-figures --force > /tmp/gen$X.log 2>&1; echo "$X exit $?"; tail -1 /tmp/gen$X.log | cut -c1-200; done
echo "--- A vs committed (shared files)"
for f in index.ts CBQ_REPORT.md EXCLUDED_ROWS.md; do cmp -s $L/src/data/questionBanks/class12/physics/$f /tmp/genA/bank/$f && echo "same $f" || echo "DIFF $f"; done
cmp -s $L/src/data/figures/class12PhysicsFigureVisuals.ts /tmp/genA/fig/class12PhysicsFigureVisuals.ts && echo same visuals || echo DIFF visuals
cmp -s $L/public/figures/c12-phys/manifest.json /tmp/genA/pub/figures/c12-phys/manifest.json && echo same manifest || echo DIFF manifest
diff -rq $L/src/data/questionBanks/class12/physics /tmp/genA/bank | wc -l
