#!/bin/bash
# usage: regen.sh  -> rebuilds the authored diff on top of origin/base/approved-thru-437 in the lane worktree
set -e
W=/home/claude/wt/phys-lt-ingest-modern; T=/tmp/ltmod-regen
cd $W; git fetch -q origin
[ "$(git branch --show-current)" = lane/phys-lt-ingest-modern ] || { echo WRONG BRANCH; exit 1; }
git reset -q --hard origin/base/approved-thru-437   # lane commits are regenerated below (content lives in /home/claude/ltmod)
rm -rf $T; mkdir -p $T; git archive HEAD lazytopper scripts | tar -x -C $T
ln -s $W/lazytopper/node_modules $T/lazytopper/node_modules; ln -s $W/node_modules $T/node_modules
cd $T && git init -q && git add -A && git -c user.name=x -c user.email=x commit -qm base
cd $T/lazytopper && node scripts/c12phys/rowsToTs.mjs /home/claude/pi3/in-base3b /home/claude/pi3/in-off $EXTRA --src-root /home/claude/pi3/srcroot >/dev/null 2>&1
cd $T && git add -A && { git diff --cached --quiet && echo "WITHOUT RUN REPRODUCES TRUNK" || { echo "WITHOUT RUN DIFFERS FROM TRUNK:"; git diff --cached --stat | tail -5; exit 2; }; }
cd $T/lazytopper && node scripts/c12phys/rowsToTs.mjs /home/claude/pi3/in-base3b /home/claude/pi3/in-off $EXTRA /home/claude/ltmod/cand --src-root /home/claude/pi3/srcroot | tail -1
cd $T && git add -A && git diff --cached --binary > /tmp/ltmod-authored.patch
echo "patch files:"; git diff --cached --stat | tail -3
cd $W && git apply --3way /tmp/ltmod-authored.patch && git status --short | wc -l
