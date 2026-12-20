# PHYS-LT final pass, group electro (LT1, LT1b, LT1c, LT1d) — 20 Dec 2026

Branch `lane/phys-lt-ingest-electro` (worktree /home/claude/wt/phys-lt-ingest-electro), pushed. Workspace: /home/claude/fp-electro.

## Reproduce
1. `python3 tools/fix.py` — merged0.json (the four lanes' rows.json, 503 rows) -> merged.json (502 rows). Every change is in fix.py.
   Formula splits not written by hand come from tools/split.py (autosplit.json, read in autosplit.txt).
2. `tools/mkcand.sh` — cand/<chapter>_authored_rows.json + figs (LT1 SVGs).
3. Guard: `C12P_AUTHORED_ROWS=/home/claude/fp-electro/cand pnpm exec vitest run .../authoredOriginality.guard.test.ts .../authoredKeyBalance.guard.test.ts` (g2.log: 24/24).
4. Generator (reproduces trunk #2209 exactly without --force; then adds the authored files):
   `node lazytopper/scripts/c12phys/rowsToTs.mjs /home/claude/pi3/in-base /home/claude/fp-electro/genin/off2 /home/claude/fp-electro/cand --src-root /home/claude/pi3/srcroot --no-figures`
   genin/off2 = /home/claude/pi3/b3/prep.orig.py run with b3/fixes.orig.json (the #2209 in-off; /home/claude/pi3/in-off is now the 3b version).
   If #2210 (PHYS-INGEST-3b) merges first: rebase, and regenerate with `/home/claude/pi3/in-base3b /home/claude/pi3/in-off` instead
   (the 3b inputs) + the cand folder; check that only the authored files and the four shared files change.

## Done
- 3 reviewer-proposed guard fixes applied (EPC-036, CUR-067, EPC-103), options/steps recomputed.
- 7 rows rewritten after a hand-skim against the #2209 board rows; metre-bridge rows rewritten (CUR-130, CUR-142) or dropped (CUR-157).
- Section C <= 2 tasks (12 LT1 rows restructured); formula ½-mark step on 79 numerical rows; A-R key steps; symbols scan.
- Gates: see the PR body.

## Update (PR #2215, branch lane/phys-lt-ingest-electro-3 at trunk 059c1ca7 = after #2211)
Generated with tools/genab.sh + tools/applyb.sh (3b inputs; run A == trunk shared files byte for byte). After #2212 / modern merge:
make a new branch from the trunk, cherry-pick the lane commits, then run genab.sh <lazytopper> <optics rows folder> [<modern rows folder>]. Check A == trunk, then run applyb.sh.
Old branch lane/phys-lt-ingest-electro (pushed, pre-#2211) is stale.
