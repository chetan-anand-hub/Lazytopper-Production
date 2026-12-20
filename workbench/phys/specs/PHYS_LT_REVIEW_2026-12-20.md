# PHYS-LT batch review (examiner + blind solve) — reviewer brief

You are the independent reviewer of ONE authored batch: /home/claude/phys-src/lt/<LANE>/rows.json. You did not write it. Rules: lazytopper AUTHORING_RULES.md + AUTHORING_LANE_SPEC.md on trunk (re-derive base/approved-thru-437; read via gh api / codeload), CLAUDE.md §13, syllabus files class12Physics.ts / class12PhysicsBanned.ts.

1. BLIND SOLVE every row: write a script that strips answer/finalAnswer/solutionSteps/competencyReason/notes into a questions-only file; solve each question yourself from that file alone (compute numerics in python), THEN compare with the stored answer. Record every disagreement.
2. EXAMINER READ every row (not a sample): is the physics correct and the data physically sensible; is the question unambiguous and answerable from what is given; does the step split match CBSE step-marking (§13) with marks summing correctly; is it in the 2026-27 syllabus; is the CBQ label honest under the strict rubric (novel situation/data/graph/experiment/case → true; recall/standard numerical → false); does the figure (figs/*.svg) match the text; MCQ distractors plausible and only one correct.
3. FIX in place (back up rows.json first as rows.json.pre_review): correct wrong answers/steps, fix ambiguity, relabel CBQ honestly, drop rows that cannot be fixed. Log every change and drop in /home/claude/phys-src/lt/<LANE>/REVIEW.md with the reason.
4. Re-run the candidate-mode guards (C12P_AUTHORED_ROWS with authoredOriginality + authoredKeyBalance) in a trunk copy after your fixes.

Report ≤ 8 lines: rows reviewed, blind-solve disagreements (count + how resolved), rows fixed, rows dropped, CBQ before→after, guard result, verdict PASS / PASS-WITH-FIXES / FAIL.
