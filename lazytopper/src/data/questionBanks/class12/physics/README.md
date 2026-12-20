# Class 12 Physics (042) question bank (PHYS-INFRA-1, 20 Dec 2026)

The Physics twin of `../chemistry/` (CHEM-INFRA-1 #2166, C12-CHEM-SAFEGUARD-1 #2197). DARK: nothing served imports it yet
(`index.test.ts` checks); the papers, product page and grading conventions are later lanes (PHYS-PAPERS-1, PHYS-PRODUCT-1,
PHYS-GRADER-1).

Curriculum: `src/curriculum/class12Physics.ts`, built from the official CBSE curriculum PDF (Physics_SecP2_2026-27, pages cited in
the file): 14 chapters, the `in` sub-topics, and the five mark bands the curriculum prints (Units I-II 16, III-IV 17, V-VI 18,
VII-VIII 12, IX 7). `class12PhysicsBanned.ts` lists topics of the old syllabus the 2026-27 list does not name (exact-string match on
`subtopic`, as `scripts/src/syllabusGuard.ts`, which this lane does not touch).

## Row shape (`C12PRow`, `chapters.ts`)

- `classLevel: "12"`, `subject: "Physics"` (a Class 11/12 subject, `C12SubjectKey`), id prefix `C12P-`, topicKey `c12-phys-*`.
- `isCompetencyBased`: the extraction rubric's call, kept exactly as delivered (never relabelled to reach a target).
- Provenance: `sourcePaper` ("CBSE Board 2025 · 55/6/1 · Q17"), board rows also `pyqYear` / `pyqSet` (slash form). A question printed
  in two papers is ONE row; `alsoIn` names the other papers (the board paper's copy is kept, then the SQP's, then a booklet's).
  Booklet rows (`source: "cbse-practice"`, CFPQ / APQ) need `sourceDoc`; the generator derives it from the id when the extraction
  left it out ("CBSE Additional Practice Questions 2023-24 · Set 1", "CBSE Competency Focused Practice Questions Vol 1 (2023)"), and an
  SQP row's session from its id ("CBSE Sample Question Paper 2026-27 · Q7").
- `requiresDiagram` + `diagramDescription`: the QUESTION shows a figure. Its image is the board's own figure cropped from the official
  QP (R4a), bound id-keyed in `src/data/figures/class12PhysicsFigureVisuals.ts` (a case study may have several, in order).
- `solutionFigureSpec`: the text spec of the diagram the MODEL ANSWER needs (R4a: an exact SVG drawn from a spec, never an AI image).
  Lane SOLUTION-DIAGRAMS-1 binds the drawings; nothing renders this field yet.
- `pinEligible: false` + `pinNote` keeps a row off a pinned paper (it stays for practice): `internal-choice`, `two-correct-options`,
  `figure-missing` (R5: the stem refers to a figure and none is bound) and `diagram-step-missing` (R3: the stem asks to draw and no
  `"[N mark] Diagram: ..."` step is stored) and `non-standard-pattern` (PHYS-INGEST-2: a booklet question off the 2024-26 slot pattern:
  a 4-mark long answer, a 1-mark written answer, or printed marks outside 1-5, when the row carries the marking scheme's marks and
  `printedMarks`; it keeps its own format). The generator sets the last three; the guard re-checks them.

## Sections: stored letters differ from the printed paper

The 2026-27 paper prints **D = 2 × 4-mark case study**, **E = 3 × 5-mark long answer** (SQP 2026-27). As in Chemistry, rows are STORED
with the repo's slot letters (the solve-time rule and `scripts/src/validateQuestionBanks.ts`: D = 5, E = 4): a case row is `"E"`, a
5-mark long answer `"D"`; `C12_PHYS_PRINTED_SECTION` maps back. Older papers print other letters again (2023: A 18 × 1, B 7 × 2,
C 5 × 3, D 3 × 5 long, E 2 × 4 case), so **the generator reads a row's section from its marks and format, never from the printed
letter**; the printed letter is only checked against the paper's own pattern.

## Files: generated, then the source of truth

```
node lazytopper/scripts/c12phys/rowsToTs.mjs <rows folder> --src-root <folder of the official QP PDFs>
```

Adding a paper = dropping its `*_rows[_vN].txt|json` (and `*_figs.txt` sidecar) into the rows folder and re-running. The header of
`scripts/c12phys/rowsToTs.mjs` lists the input fields, the checks (step sums with ½ / 1½, MCQ keys, paper pattern, sub-topics, syllabus)
and the outputs: `<chapter>.<pyq|sqp|cbq|ncert|exemplar|authored>.ts`, `solveTime/*.minutes.ts`, `index.ts`, `EXCLUDED_ROWS.md`
(out-of-syllabus rows and merged duplicates), `CBQ_REPORT.md` (CBQ marks by paper, section and chapter, and how many full papers can
reach the 39-mark floor), the figure bindings, `public/figures/c12-phys/*.webp` + `manifest.json`.

- **Sub-topics**: a raw extraction sub-topic is mapped to the curriculum's `in` label by `scripts/c12phys/subtopicAliases.json`; an
  unmapped one stops the run with the chapter's `in` list (add the mapping, re-run).
- **Question figures**: `scripts/c12phys/figureBoxes.json` holds the reviewed crop boxes (page, PDF-point bbox). A figure row with no
  entry gets one from `scripts/c12phys/findFigures.py` (stem located on the English page, the question's images / drawings clustered,
  options drawn as graphs kept with their labels), written back with `reviewed: false`; LOOK at each crop, fix the box if needed and set
  `reviewed: true` (`index.test.ts` refuses an unreviewed box). Crops are rendered by `scripts/c12chem/renderFigures.py` (200 dpi WebP).
  Booklet and SQP rows (PHYS-INGEST-2) are found by `figureSource()` from their rows file (APQ, SQP and CFPQ Vol 1 PDFs, all in one
  `--src-root` folder) and located with findFigures.py's `booklet` layout (one question per table row); CFPQ Vol 1 and Vol 2 were
  extracted in chunks, so a box found on chunk page p is stored against the whole booklet at page `CFPQ<n>_CHUNK_START[chunk] + p`. A
  reviewed box with `noFigure: true` says the extraction's `figure` is a typeset table the stem already carries.
- **C12-CHEM-SAFEGUARD-1**: once committed, the bank `.ts` files are the source of truth. A run that would change or drop a row the
  bank holds writes nothing and lists the rows; `--force` only when the inputs are known to be newer. Hand edits are allowed.

## Guards

`index.test.ts` (`guards.ts`: classLevel, subject, ids, topicKey, sub-topic IN and not banned, stored section / marks / format,
"[N mark]" steps summing to marks, MCQ / A-R keys, provenance, R3, R5, pins; isolation from the Class 10, 041 and 043 banks; figure
bindings = manifest, sha256, reviewed boxes; CBQ_REPORT.md current; the generator's code table, pin notes, curriculum reading and
CBQ floor pinned to the app's), `pipeline.test.ts` (fixture `scripts/c12phys/fixtures/booklet_rows.json` through the generator, with
`--no-figures`), `solveTime/solveTime.guard.test.ts`, `src/curriculum/registry.test.ts`.

## Authored rows (PHYS-AUTHORED-INFRA-1)

LazyTopper-authored rows (`C12P-LT-<CH>-NNN[A|B]`, `source: "authored"`, files `<chapter>.authored.ts`) follow
`AUTHORING_RULES.md`; authoring lanes work to `scripts/c12phys/AUTHORING_LANE_SPEC.md` (input format, per-chapter quotas, local
checks, definition of done). The generator adds the authored-row rules of `scripts/c12phys/authored.mjs` (worked solution, step
minimum, no standard-derivation ask, Diagram / Labels steps, a solution-figure spec, the question figure as the row's own sanitised
SVG `public/figures/c12-phys/<rowId>.svg`). Guards: `authoredRules.ts` with `authoredOriginality.guard.test.ts` (text and physics-data
originality against every official row and `__fixtures__/ncertExemplarReference.ts`, built by `authored.mjs reference`) and
`authoredKeyBalance.guard.test.ts`. As in Chemistry, authored rows carry no provenance fields (`src/data/ltGenerated.guard.test.ts`
allows them only under Maths); they are told by their `C12P-LT-` id.
