# BIO-CASES-1 (start only after BIO-GRADER-1's row fixes are committed): split Biology case rows that hold an OR
44 official Biology case rows are blocked from papers only because an OR sits inside the case. Do what Chemistry does: two full rows, same passage and figure, ids <id>A and <id>B, each with its own parts, steps summing to 4, key and CBQ label, `alsoIn` kept on both, OR-siblings linked as the bank already links them (never both on one paper).
Edit raw rows in /home/claude/bio-src via work/apply_fixes.py so it survives, regenerate, no other row may change. Bind figures and solution figures for the new ids.
Also: figureSafe entry (or the pattern the repo uses) for PYQ-2025-57-4-1-29 and the 13 non-case rows whose "figure" is a table printed in the stem: check each by eye first.
key-doubtful cases stay out. Then report distinct usable passages and measure the app's entry chunk size with the 257 Biology figure rows wired in (budget 172200 gz).
