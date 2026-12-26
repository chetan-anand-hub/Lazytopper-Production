# BIO-AUTHOR scale-up (after the blind solve: 48/48 keys agreed, no wrong key, no row dropped)
Follow BIO_AUTHOR_1.md and AUTHORING_RULES.md (branch feat/desktop-pr-bio-author-1). New rules from the blind review:
- "Delete the story" test on every row: if the answer is an NCERT line without the passage or data, it is recall. Rewrite or drop. Hardest on A-R and "identify from signs". 6 of 135 slipped in batch 1; target 0.
- "Any two" lists credit every valid NCERT answer; no mark tied to one item of an open list.
- Stems must be true in real biology as well as in NCERT; if NCERT simplifies, say the simplification in the stem.
- Invented data always carries "(The data are imaginary.)".
- The correct MCQ option is the longest in at most 1 in 4. Labels never touch lines; readable at 340 px. A figure or a data label never gives away the answer.
- Honest difficulty: Hard only beyond the usual board level.
- No OR inside a row; case = A/B rows of one passage. Count passages, not rows.
Practice families (owner, 11 Dec: similar-type practice is wanted): up to 3 rows per idea, tagged with the same `variantFamily`, stepping Easy to Hard. Each member must need fresh reasoning (new situation, reversed question, different unknown, different data type). A changed number or name alone is a copy: not allowed.
FIRST write an idea list per chapter to /home/claude/bio-src/author/ideas/<chapter>.md (one line each: idea, data type, marks, family), check it against all 13 chapters' existing rows and the other author's lists, then write.
Batches of about 130, one commit per chapter, blind files for each batch in /home/claude/bio-src/author/blind/. Private scratch folder, --maxWorkers=1, one process at a time. No PR.
