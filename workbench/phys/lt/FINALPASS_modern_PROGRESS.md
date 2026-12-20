# PHYS-LT final pass, group = modern (DUA, ATM, NUC, SEM) — progress (20 Dec 2026)

Branch lane/phys-lt-ingest-modern (pushed, 3c6ac94, on trunk 5864a92 / #2210). PR not opened yet: coordinator ordered #2211 (symbols) then #2212 (optics) to merge first.

Source of truth: /home/claude/ltmod/work/rows_final.json (349 rows), built from LT4/LT4b/LT4c rows.json by /home/claude/ltmod/apply.py
(drops in drops.json, edits in ed/e01-e04.py). /home/claude/ltmod/build.py writes the candidate folder /home/claude/ltmod/cand (+ figs).

## Next steps once #2211 and #2212 have merged
1. /home/claude/ltmod/regen.sh  — resets the lane worktree to the new trunk, generates the bank in a temp copy without and with the
   authored rows (no --force on the real tree; only the authored diff is applied with git apply --3way). Check git status: only
   *.authored.ts, solveTime/*.authored.minutes.ts, index.ts, CBQ_REPORT.md, class12PhysicsFigureVisuals.ts, manifest.json, 20 LT SVGs.
2. If #2211 added a symbols guard/fixer, run the physics folder tests (incl. C12P_AUTHORED_ROWS=/home/claude/ltmod/cand) and fix any hit in ed/*.py, then re-run apply.py, build.py, regen.sh.
3. Gates: tsc app + typecheck:test, root + lazytopper test:matrix:all, check:mojibake, build + verifier, scope:guard (before commit), git diff --check.
4. Commit (verify branch), push --force-with-lease, open ONE PR (do not merge).
