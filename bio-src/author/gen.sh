#!/bin/bash
# Rebuilds figures, rows and the bank of the author-1 worktree. Official inputs = the workbench snapshot the ingest branch was built from.
set -e
export PYTHONDONTWRITEBYTECODE=1
A=/home/claude/bio-src/author; L=/home/claude/wt/bio-author-1/lazytopper; I=$A/scratch/snap/bio-src
[ -d $I ] || { mkdir -p $A/scratch/snap; git -C /home/claude/lazytopper-production archive 26a7e366 bio-src | tar x -C $A/scratch/snap; }
cd $A; python3 $L/scripts/c12bio/authoredFigures.py rows/figs
for f in mbi hhd "$@"; do python3 $f.py > scratch/$f.log; done
cd $L; B=src/data/questionBanks/class12/biology; rm -f $B/*.authored.ts $B/solveTime/*.authored.minutes.ts
node scripts/c12bio/rowsToTs.mjs $I/rows $I/rows_board $I/rows_board2 $I/rows_ncert $A/rows --src-root /home/claude/bio-src/pdf 2>&1 | tail -1
npx vitest run $B --maxWorkers=1 2>&1 | grep "×\|→\|Tests\|FAIL" | cut -c1-400
