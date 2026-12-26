# BIO-EXTRACT-5: the rest of the official Biology questions
Contract: /home/claude/bio-src/EXTRACTION_CONTRACT.md (all of it; the last section wins). Same row format and scripts as BIO_EXTRACT_2/3 (/home/claude/briefs).
Sources, now all under /mnt/user-data/uploads/cbse-11-12/ (Hindi and "Blind" papers are not used):
1. Board 2023, 2024, 2025, 2026: sets 2 and 3 of every series, and 2024/2025/2026 compartment sets 2 and 3.
2. Board 2022 (term 2) 57/1-5 all sets + 2022 compartment 57/6 all sets.
3. Board 2020 and 2019 all sets (one scheme covers sets 1-3). 2018: only the scheme exists; take a row only if the scheme prints the question.
4. Sample papers 2018-19 to 2022-23 (2021-22 has two terms), practice papers 2021-22 terms 1 and 2, the Learning Framework items.
Order as listed. In sets 2/3 many questions repeat set 1: deliver every printed question; the generator merges repeats and keeps `alsoIn`.
Answers only from the official scheme. If a scheme is missing or silent, answer from NCERT and say so in `notes`. Syllabus is 2026-27: check scripts and src/curriculum/class12Biology.ts; removed topics go to set_aside with a reason. Schemes' notes ("no marks if", "deduct", "any two", "award full marks") MUST be kept in the step or keyNote: the first batches lost some.
CBQ label by the rubric only (Content Standard R2). Never label to reach a target.
Work paper by paper; write /home/claude/bio-src/rows_board3/<paper>.json as each finishes. After each year write a count: printed questions / rows / repeats / set aside. Crop boxes for question figures as in the earlier batches.
Do not run the generator into the repo and do not touch git: another worker owns that. Report every ~8 papers is not needed; give one final report under 25 lines: rows per source, new after removing repeats (dry run with --boxes scratch), CBQ count per chapter, set aside, anything unreadable.
