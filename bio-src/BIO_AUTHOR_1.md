# BIO-AUTHOR-1: our own competency questions for Class 12 Biology, first batch
Owner, 26 Dec 18:18: Biology bank 5,000+ questions, and at least 50% competency-based (CBQ) in EVERY chapter.
Today: 2,362 rows, 631 CBQ (27%). After the remaining official papers about 1,750 authored CBQs are needed. This batch proves the quality on 2 chapters before scale-up.
Read first: lazytopper/scripts/c12phys/AUTHORING_LANE_SPEC.md, src/data/questionBanks/class12/physics/AUTHORING_RULES.md, the Biology README + EXCLUDED_ROWS.md, src/curriculum/class12Biology.ts, the NCERT chapter PDFs (/home/claude/bio-src/pdf/lebo1xx.pdf), and the 2 CBSE booklets' style in the bank (C12B-CFPQ*).
Worktree: /home/claude/wt/bio-author-1, branch feat/desktop-pr-bio-author-1 from origin/feat/desktop-pr-bio-ingest-1.
1. Write src/data/questionBanks/class12/biology/AUTHORING_RULES.md + a Biology profile of the authored checks (originality, key balance) by reusing the Physics scripts, not copying them.
2. Author 120 rows, all CBQ by the R2 rubric: Molecular Basis of Inheritance 60, Human Health and Diseases 60. Ids C12B-LT-<CH>-NNN. Mix per chapter: 24 one-mark (MCQ + a few A-R), 10 two-mark, 10 three-mark, 10 CASE (4 marks, one passage, parts with an internal OR as the latest CBSE papers print it), 6 five-mark.
   At least one third must be built on a figure, table or graph drawn by us (SVG from exact data; reuse the bio kit on feat/desktop-pr-bio-diagrams-2 by reading it, do not edit it).
3. Every fact must be in NCERT 2026-27 or follow from data given in the question. Invented experiments are fine if labelled as such in the stem ("A student sets up...") and scientifically possible; never invent a real study, a real person's claim, or real statistics.
4. A new question is a new idea, not a number change. No near-copy of any official or reference question. Never use coaching or guide books as a source.
5. Marking steps in CBSE style (½ points, "any two" lists complete), one defensible key only, model answer in NCERT terms.
6. Independent blind solve by someone else follows; so also write questions-only files (no answers) to /home/claude/bio-src/author/blind/<chapter>.json.
Stop after 120. Commit, push, no PR. vitest --maxWorkers=1. Report under 25 lines: counts by marks and type, figures, how many idea families, your honest estimate of how many MORE distinct good CBQs each of the 13 chapters can carry, and what to change before scale-up.
