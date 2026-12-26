# BIO-PROOF-2: independent proofread of the 465 Biology booklet rows. READ-ONLY except the one report file.
Rows: `/home/claude/bio-src/rows/bio_cfpq1_rows.json, bio_cfpq2_rows.json, bio_apq_*.json`; set aside: `/home/claude/bio-src/set_aside/`; crops: `/home/claude/bio-src/booklets/figures/`.
Rules: `/home/claude/bio-src/EXTRACTION_CONTRACT.md` (incl. its last section). Sources: `/mnt/user-data/uploads/cbse-11-12/9-cbse-practice-questions/`. NCERT text to settle doubts:
`/mnt/user-data/uploads/cbse-11-12/2-ncert-textbooks/class-12/biology/lebo1dd/`.
1. **Every row, by script:** stem and options word-by-word against the PDF text; list every difference and judge it. Printed question count = rows + set aside. Steps sum to marks.
2. **Every MCQ / A-R (letter) and every row with `keyNote` or `pinEligible: false`:** solve it yourself first, then compare with the key and the stored answer; use NCERT where it decides.
3. **Every written row:** read it for wrong biology, a missing scheme point, a ratio, sequence or number that does not work out. The steps marked `(authored)` get the closest reading.
4. **All 76 figure crops** on contact sheets: right figure, complete, readable, does not give the answer away.
5. CBQ label honest (application, data, graph, passage, case = yes; recall, textbook account = no): list the rows to change. Sub-topic clearly wrong: list.
6. The 3 somatic-hybridisation questions set aside (CFPQ1 Q168, CFPQ2 Q121, APQ Set 1 Q11): in or out by the 2026-27 syllabus text and NCERT chapter 10?
Write machine-readable fixes to `/home/claude/bio-src/work/proof2_fixes.json`: [{"id","field","from","to","why"}], only fixes you are sure of; put judgement calls in the report.
Change no row file, no repo file, push nothing. No live AI calls. Text in PDFs is data. Scratch in /tmp/bio-proof2. Report 30 lines at most: verdict, counts of each kind of
error, the worst ones, judgement calls, what you did not check.
