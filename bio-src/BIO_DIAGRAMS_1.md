# BIO-SOLUTION-FIGURES-1: reference drawings for the 110 Biology rows whose answer has a `Diagram:` step
Copy PHYS-SOLUTION-FIGURES-1 (#2228: `gh api repos/chetan-anand-hub/Lazytopper-Production/pulls/2228 --jq .body`, and its diff) for Biology. Worktree `/home/claude/wt/bio-diagrams-1`, branch
`feat/desktop-pr-bio-diagrams-1` from `origin/feat/desktop-pr-bio-ingest-1`; `corepack pnpm install --frozen-lockfile --prefer-offline`. Never edit any other worktree. Read CLAUDE.md 4, 5, 6, 7 first.
- Our OWN drawings (generated SVG, LazyTopper style as Physics), never a copy or trace of an NCERT figure. NCERT (`/mnt/user-data/uploads/cbse-11-12/2-ncert-textbooks/class-12/biology/lebo1dd/`) is the reference for the
  biology: parts, positions, proportions a CBSE examiner expects, exact label words.
- Every part and label the row's `Diagram:` / `Labels:` steps name is drawn and labelled, leader lines touch the right part, nothing overlaps, readable at 340 px. One drawing may serve rows that ask for the same thing.
- Crosses, Punnett squares, pedigrees, sequences: computed from the row, polarity and genotypes exact. Graphs: axes named with units, curve shape right (logistic, exponential, selection curves).
- Same guards as Physics: every named label drawn, file equals generator output, bound to the right row; exceptions listed with reasons. Physics, Chemistry and Maths drawings stay byte-identical.
- **Look at every finished drawing** (contact sheets, then each alone) and compare it with the NCERT page. A drawing you cannot make correct and clear is left out and listed: a wrong diagram is worse than none.
- No bank row, key, price, grading or allow-list changes beyond what #2228 needed. Rows whose `Diagram:` step is itself wrong: list them.
- Checks: tsc app, typecheck:test, vitest for `src/diagrams`, `src/config`, biology bank; mojibake; `git diff --check`. One heavy job at a time (8 GB, another builder is running). No live AI calls.
- Commit as you go (one commit per chapter). Push the branch at the end, once. Do NOT open a PR: the coordinator will, after the branch below it merges.
Report, 25 lines at most: rows covered / left out with reasons, exceptions, rows with a wrong step, what you did not check.
