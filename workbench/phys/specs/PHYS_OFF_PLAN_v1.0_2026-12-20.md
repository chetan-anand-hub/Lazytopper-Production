# Physics 042 official-question transcription lanes (PHYS-OFF-*) — plan v1.0, 20 Dec 2026

Owner (20 Dec 16:43–17:02 IST): extract Physics questions from 2018 onwards, every set, like the Chemistry session did; Physics bank must reach ≥ 5,000 questions.
Method copied from the Chemistry session (19 Dec, lanes CHEM-OFF-*): Claude builders transcribe board papers from **rendered page images** (English pages, ~110–150 dpi), with each set's own marking scheme as the source of the steps. Gemini is NOT used for this (rate-limited).

## Sources (owner's laptop, via the device bridge)
`C:\Users\Chetan\Downloads\cbse-11-12\5-cbse-board-papers-class-12\Physics\<year>\question-papers\...` and `...\marking-schemes\...` (year folders nest 1–2 levels deeper). Compartment papers in `<year>-COMPTT`. Skip Hindi-medium and Blind/VI papers.
Stage only the files your lane needs with `mcp__remote-devices__device_stage_files` (≤ 45 paths per call; output lands under `/mnt/user-data/uploads/Downloads/cbse-11-12/...`), copy them into `/home/claude/phys-src/off/<lane>/src/`. Already staged (reuse, don't re-stage): all of 2018, all of 2019, 2020 marking schemes 55/1–55/3.
Marking schemes that cover sets 1–3 in one PDF: use the pages for the set you are transcribing.

## Output
`/home/claude/phys-src/off/<lane>/rows.json` — ONE JSON array of rows in EXACTLY the format of `/home/claude/lt-specs/c12phys/example_row.json` (same field names as every file in `/home/claude/phys-src/rows/`). Save after each set. Plus logs: `EXCLUDED.md` (out-of-syllabus, with reason), `DEDUPED.md` (id → existing id), `SELF_WRITTEN_STEPS.md` (rows whose scheme was missing/unreadable), `NOT_TRANSCRIBED.md` (what's left, for a resume lane). No git, no repo edits.

## Conventions
- id `C12P-PYQ-<year>-<code with dashes>-<qNo>` (OR alternatives `<qNo>A`/`<qNo>B`), e.g. `C12P-PYQ-2019-55-3-2-14B`; compartment `C12P-COMPTT-<year>-<code>-<qNo>`. `pyqYear` = year, `pyqSet` = "55/3/2", `source` = "board" or "comptt".
- **Distinct questions only.** Set x/1 of each region in full; sets x/2, x/3 (and other regions) only for questions NOT already present. Dedupe (normalised text ≥ 0.90, numbers equal) against every file in `/home/claude/phys-src/rows/`, `/home/claude/phys-src/rows-ncert/` (if present) and every `/home/claude/phys-src/off/*/rows.json`. A changed-number variant IS distinct (keep it).
- **Syllabus:** read `lazytopper/src/curriculum/class12PhysicsBanned.ts` and `scripts/src/syllabusGuard.ts` from trunk (`git -C /home/claude/lazytopper-production show origin/base/approved-thru-437:<path>`). Old papers include deleted topics (communication systems, Earth's magnetism, hysteresis, magnet oscillation, radioactivity/decay law, transistors as amplifiers/oscillators, LED/solar-cell details where deleted, etc. — follow the files, not memory). Out-of-syllabus → `inSyllabus2026_27: false` and logged in EXCLUDED.md (still output the row).
- **Old patterns:** sections are assigned by marks and format, not the printed letter: 1-mark MCQ/AR/VSA → A; 2 → B; 3 → C; 4-mark case/source-based → D; 5-mark long → E. 2018–2020 had 1/2/3/4/5-mark sections without case studies; a 4-mark non-case question (2018–19 "value-based") → keep marks 4, format "LA", it will be practice-only. 2022 Term 2 papers: transcribe as printed.
- **Steps:** `solutionSteps` with "[N mark]" prefixes (½ allowed) summing to `marks`, taken from THAT set's marking scheme; formula ½ / substitution / answer with SI unit; diagrams as "Diagram: …" + "Labels: …" steps plus a `solutionFigure` spec (elements, positions, labels, arrows) — never an image model. MCQ: one step "[1 mark] Option (x): reason".
- **CBQ:** `isCompetencyBased` true ONLY for application/analysis of a real or novel situation, data, graph, table, experiment or case; false for recall, definition, standard NCERT derivation, standard numerical. Give `competencyReason`.
- **Figures:** `figure: true` + `figurePage` (1-based page in the QP PDF you used) when the question shows a figure; the ingest builder crops it.
- **Fidelity:** transcribe the question exactly (Unicode subscripts/superscripts, ×10⁻³, Ω, μ); never "improve" a question. If a scheme answer is wrong, keep the official answer, add a note, and list it in the report.
- Validate before saving: JSON parses; step sums = marks; ids unique; run `python3 -I /home/claude/gemchk/chk.py <your rows file> <the QP pdf>` per set (it also wording-checks against the QP text layer where one exists; old bilingual papers may fail that check — use your eyes).
