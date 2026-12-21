#!/bin/bash
# gen.sh <lazytopper dir> <outname> <input folders...> : run the generator into /tmp/gen<outname>, seeded from the committed files
L=$1; X=$2; shift 2; O=/tmp/gen$X; rm -rf $O; mkdir -p $O/pub/figures $O/fig
cp -r $L/src/data/questionBanks/class12/physics $O/bank; cp -r $L/public/figures/c12-phys $O/pub/figures/; cp $L/src/data/figures/class12PhysicsFigureVisuals.ts $O/fig/; cp $L/scripts/c12phys/figureBoxes.json $O/boxes.json
cd $L; node scripts/c12phys/rowsToTs.mjs "$@" --src-root /home/claude/pi3/srcroot --out $O/bank --public $O/pub --figures-ts $O/fig/class12PhysicsFigureVisuals.ts --boxes $O/boxes.json --no-figures $FORCE > $O.log 2>&1; echo "$X exit $?"; tail -${TAIL:-3} $O.log | cut -c1-400
diff -rq $L/src/data/questionBanks/class12/physics $O/bank; diff -rq $L/public/figures/c12-phys $O/pub/figures/c12-phys | head; cmp $L/src/data/figures/class12PhysicsFigureVisuals.ts $O/fig/class12PhysicsFigureVisuals.ts && echo same-visuals; cmp $L/scripts/c12phys/figureBoxes.json $O/boxes.json && echo same-boxes
