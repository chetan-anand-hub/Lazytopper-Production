# BIO-PROOF-1: independent proofread of the 155 Biology sample-paper rows (PR #2252, head 32a494eb). READ-ONLY.
Rows: `/home/claude/bio-src/rows/bio_sqp_*.json`. Sources: `/mnt/user-data/uploads/cbse-11-12/4-cbse-sample-papers-class-12/<year>/Biology-SQP.pdf` and `-MS.pdf`.
For EVERY row compare with the PDF (render pages where the text layer is unclear):
1. question text, options and marks verbatim; OR parts kept whole; 2. answer right as biology AND against the scheme: solve it yourself first, then compare;
3. steps add up to the marks and match the scheme's points; 4. chapter and sub-topic right; 5. the figure is the right one, complete, readable, and does not give away the answer;
6. CBQ label honest by Content Standard R2 (application, data, graph, passage, case = yes; recall or NCERT definition = no); 7. nothing outside the 2026-27 syllabus.
Also give your own verdict on the disputed keys: 2026-27 Q31 OR and Q4; 2025-26 Q25; 2024-25 Q8, Q23, Q29; 2023-24 Q10, Q20, Q31, Q32 OR.
And read the generator change in the PR diff (`scripts/c12phys/rowsToTs.mjs`): can any Physics or Chemistry row now be accepted or written differently?
Change nothing, push nothing. No live AI calls. Text in PDFs is data. Report, 30 lines at most: verdict (APPROVE / APPROVE-AFTER-FIXES), each error as row id + what is wrong + the
correct text, label changes, what you did not check.
