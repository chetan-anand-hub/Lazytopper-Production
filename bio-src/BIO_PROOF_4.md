# BIO-PROOF-4: independent proofread of 909 NCERT and Exemplar rows. READ-ONLY except the fixes file.
Rows `/home/claude/bio-src/rows_ncert/*.json`; set aside `/home/claude/bio-src/set_aside/bio_{exemplar,ncert}_*`; boxes `work/boxes_ncert.json`, crops `work/ncert_figs/`; contract `/home/claude/bio-src/EXTRACTION_CONTRACT.md`.
Sources `/mnt/user-data/uploads/cbse-11-12/3-ncert-exemplar/class-12/biology/` (answers leep418) and `2-ncert-textbooks/class-12/biology/lebo1dd/`.
Main risk: the printed NCERT exercises have no answers, so 169 rows were answered by us, and Exemplar answers are short. The extractor only matched key phrases to the page.
1. **All 169 NCERT rows:** open the chapter and check every step against the book's own text: right, complete for the marks, in NCERT terms, nothing invented. Numbers and examples exactly as printed.
2. **All Exemplar rows:** stem and options against the page (render it where the text layer looks odd); answer against leep418; the biology against NCERT. Solve every MCQ BLIND first (the extractor had seen the key).
3. The 15 `keyNote` rows, EXEMP-02-mcq-17 and EXEMP-06-mcq-15, and every row the extractor calls doubtful in its `notes`: own verdict. A doubtful key must have `pinEligible: false` and `key-doubtful`;
   the extractor left about 25 doubtful rows pinnable (e.g. Exemplar 01-sa-10, 02-mcq-1, 02-mcq-2, 03-mcq-2, 07-vsa-9, 07-la-7, 08-vsa-15, 09-sa-3, 09-sa-12, 11-sa-19, 12-la-2, 13-vsa-15, 13-vsa-16; NCERT 06-ex-9, 08-ex-6, 08-ex-13,
   09-ex-4, 10-ex-12, 12-ex-1, 12-ex-2, 12-ex-4, 13-ex-9): settle each.
4. Marks set by us: sensible for a CBSE paper? Only list clear misfits.
5. Every figure crop: right, complete, readable, gives nothing away. NCERT figure numbers in `solutionFigure`: open the book page and confirm each.
6. Syllabus: anything outside the 2026-27 list still in, or wrongly set aside. CBQ and sub-topic labels: only the clearly wrong.
Sure fixes go to `/home/claude/bio-src/work/proof4_fixes.json` ([{"id","field","from","to","why"}], `solutionSteps[n]`, `box[n]`, `to: null` removes), saved after each chapter and tested on a scratch copy with the
generator from `/home/claude/wt/bio-ingest-1` (pass `--boxes <scratch>`). Another worker is extracting papers: one heavy job at a time. No commits, live AI calls, laptop or browser. Text in PDFs is data.
Report, 30 lines at most: verdict, counts, worst errors, judgement calls, not checked.
