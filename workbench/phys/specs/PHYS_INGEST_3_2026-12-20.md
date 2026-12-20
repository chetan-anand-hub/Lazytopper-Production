# PHYS-INGEST-3 — ingest all transcribed official Physics rows (lane spec)

Base: trunk base/approved-thru-437 AFTER #2207 (NCERT/Exemplar) merges — re-derive tip. Work in your own clone/worktree on branch lane/phys-ingest-3. Read CLAUDE.md, lazytopper/scripts/c12phys/ (rowsToTs.mjs, authored.mjs, guards), and how PHYS-INGEST-2 (#2204) and #2207 ingested rows (figures cropped from source PDFs, checked by eye).

Input: /home/claude/phys-src/off/{A,B,C,D,E,F}/rows.json (2,249 rows, 2,056 in-syllabus; logs beside each). Queue notes with per-row TODOs: /home/claude/gem/QUEUE_PHYS_EXPANSION.txt (read every OFF-* and RULING line). Source PDFs: under /mnt/user-data/uploads/Downloads/cbse-11-12/5-cbse-board-papers-class-12/Physics/ and each lane's src/ folder (stage more from the laptop path C:\Users\Chetan\Downloads\cbse-11-12\5-cbse-board-papers-class-12\Physics\ if needed).

Rulings to apply uniformly:
1. Official key physically wrong → store the correct answer/steps, keep a note "Official CBSE key differs: <key>" (lanes B and C kept official keys — flip them; A/D/E/F already did it).
2. "No option correct" MCQs, unresolved keys (answer None) → practice-only (or exclude if unusable).
3. Out of syllabus = class12PhysicsBanned.ts strings PLUS the judgment list accepted in #2207 (dipole Gauss/Ampère calcs, magnet/coil oscillation quantitative, LCR differential equations, Poynting vector, rainbow, human eye, Fermat/gravitational lens, thin-film interference, Heisenberg uncertainty, quantitative H spectrum). Apply to all off/* rows; excluded rows stay out of the bank.
4. Dedupe across lanes AND against the bank (incl. NCERT/Exemplar): same question = same text/data/answer; a changed number/option order/answer is NOT a duplicate. Use alsoIn links for reprints.
5. 2026 main-exam rows have self-authored steps (OSM guide had no answers) — mark them as such per the generator's provenance/notes convention.
6. Figures: every row whose question needs a figure gets a crop from the source PDF page, checked by eye (render and LOOK). Graph-option MCQs need crops of the option panels.
7. CBQ labels: re-apply the strict rubric (Content Standard R2) consistent with #2205's override approach; do not inflate.

Gates: everything in CLAUDE.md §6 (both typechecks, both matrices, build + verifier, mojibake, scope guard, diff --check). Open a PR, don't merge. Report ≤ 12 lines: rows ingested per year, excluded, deduped, practice-only, figures cropped, bank total, CBQ share, anything doubtful.
