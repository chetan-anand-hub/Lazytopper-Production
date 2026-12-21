#!/bin/bash
# relane.sh <lane branch> <gen dir> <chapters...>: merge trunk into the lane (no force push), generated files taken from the verified run
set -e; B=$1; G=$2; shift 2; W=/home/claude/wt/$B; P=lazytopper/src/data/questionBanks/class12/physics
[ -d $W ] || git -C /home/claude/lazytopper-production worktree add -q -B lane/$B $W origin/lane/$B; cd $W
[ "$(git branch --show-current)" = lane/$B ]; git merge --no-commit --no-ff origin/base/approved-thru-437 >/dev/null 2>&1 || true
git checkout -q origin/base/approved-thru-437 -- . ; for f in $(git diff --name-only --diff-filter=D HEAD 2>/dev/null); do :; done
cp $G/bank/index.ts $G/bank/CBQ_REPORT.md $P/; cp $G/fig/class12PhysicsFigureVisuals.ts lazytopper/src/data/figures/; cp $G/pub/figures/c12-phys/manifest.json lazytopper/public/figures/c12-phys/
for c in "$@"; do cp $G/bank/$c.authored.ts $P/; cp $G/bank/solveTime/$c.authored.minutes.ts $P/solveTime/; done
cp $G/pub/figures/c12-phys/C12P-LT-*.svg lazytopper/public/figures/c12-phys/
git add lazytopper/src/data lazytopper/public/figures/c12-phys; git ls-files -u | head; git diff --cached --name-status origin/base/approved-thru-437
diff -rq $P $G/bank && diff -rq lazytopper/public/figures/c12-phys $G/pub/figures/c12-phys && echo TREE_EQUALS_GENERATED
