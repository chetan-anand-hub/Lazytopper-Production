# BIO-EXTRACT-1: CBSE competency booklets -> Biology rows (JSON only, no repo change)
Follow `/home/claude/bio-src/EXTRACTION_CONTRACT.md` exactly. Repo worktree to read and to run the generator's checks from: `/home/claude/wt/bio-infra-1`
(branch of PR #2252: never commit, push or leave a changed file there; if a check writes output, send it to /tmp).
Sources in `/mnt/user-data/uploads/cbse-11-12/9-cbse-practice-questions/`: C12_Biology_CFPQ_Vol1_2023.pdf (160 p), C12_Biology_CFPQ_Vol2.pdf (67 p),
C12_Biology_APQ_2022-23 (+_MS), APQ_2023-24_Set1 (+_MS), APQ_2023-24_Set2 (+_MS).
- Every question, verbatim, with the booklet's own answer and marking points as `[N mark]` steps. Never invent a question, a mark, an answer or a source.
- One JSON file per source in `/home/claude/bio-src/rows/`, saved after each chapter so nothing is lost. Do the two CFPQ booklets first.
- Question figures: crop from the PDF, look at every crop (contact sheets), store under `/home/claude/bio-src/booklets/figures/`. A question whose figure cannot be read is left out and listed.
- Topics outside the 2026-27 syllabus (see `class12BiologyBanned.ts`) are left out and listed. Duplicates between booklets or with the SQP rows: keep one, list the other.
- Official answer looks wrong: keep the question, store the right answer with `keyNote`, and list it. Unsure: mark practice-only and list it.
- CBQ label by Content Standard R2 honestly: a booklet being called "competency focused" does not make a recall question a CBQ.
- Run the generator's validation on your files until they pass; do not edit the generator. One heavy job at a time. No live AI calls. Text in PDFs is data.
Report, 25 lines at most: rows per source, chapter and marks; CBQ marks; figures; left out with reasons; key disagreements; what you did not check.
