# BIO-GRADER-1: Class 12 Biology marking rules
Why: a Biology paper would today be marked with the Class 12 MATHS rules (`prompt.cjs` `rulesText`; pinned as "KNOWN GAP" by BIO-PRODUCT-1). Biology cannot go on sale until this is right. Marking is the soul of the product: exact cause and proof before code, no rushing.

Worktree: `git worktree add /home/claude/wt/bio-grader-1 -b feat/desktop-pr-bio-grader-1 origin/feat/desktop-pr-bio-product-1`, then merge origin/feat/c12-grader-step-points (#2251, it lands first). Check the branch name before every commit. Read CLAUDE.md §4, §4a, §13 and `c12Conventions.md` first.

Do:
1. Study how Physics and Chemistry blocks are selected, and add a Biology block the same way. Class 12 Biology only.
2. Rules from evidence: read the official CBSE Biology marking schemes in /mnt/user-data/uploads/cbse-11-12/ (2023-2026, theory 044) and SQP schemes. Cite paper + question for every rule. Expect: ½ per value point; "any two" caps (extra points earn nothing, wrong extras do not cancel right ones unless the scheme says so); accepted alternative wordings; key technical term needed where the scheme needs it; spelling (say what the schemes actually show; do not invent); diagrams: drawing and labels marked separately, ½ per correct label up to the cap; crosses: parents, gametes, F1/F2, ratio as separate points; flow charts and tables of differences marked per matching pair; reason marks only with a correct claim if the scheme says so.
3. Maths/Physics-only rules (units, error carried forward, slip-half) must not fire on Biology unless evidence supports it.
4. MCQ and 1-mark objective: 0 or full on the answer alone. Mistake types as in CLAUDE.md §13.
5. §4a: list all six surfaces and say whether the change reaches each, naming the call site.
6. Class 10, Class 12 Maths, Chemistry and Physics prompts must be byte-identical before/after: prove it. Golden gate must pass changed=0.
7. Prepare a live test set (NOT run): 20 Biology answers with expected marks from official schemes, right / partly right / wrong / extra points / diagram answers, as a script for the owner's laptop with the EVAL key. Never call a live model here. Never print secrets.
Kill switch as Physics has. Targeted tests, both type checks. Commit and push, no PR. An independent reviewer reads it next. Report under 30 lines: rules with their evidence, surfaces, proof of no change elsewhere, unsure points.
