# Class 12 Chemistry (043) question bank (CHEM-INFRA-1, 19 Dec 2026)

Plan of record: `C12_CHEM_PLAN_v1.0_2026-12-19` (10 chapters, 70 marks; OUT list). Curriculum entry:
`src/curriculum/class12Chemistry.ts` (chapters, `syllabus.in` sub-topics) and `class12ChemistryBanned.ts`.

## Row shape (no type change)

- `classLevel: "12"`, id prefix `C12C-`, topicKey `c12-chem-*`.
- `subject: "Chemistry"` (owner ruling 19 Dec 2026: in Classes 11/12 Chemistry, Physics and Biology are independent subjects,
  not "Science"). `CanonicalQuestion.subject` is `LTSubjectKey | C12SubjectKey`; `LTSubjectKey` stays `"Maths" | "Science"`
  so every Class 10 Record/switch/filter stays exhaustive. A Class 10-only engine narrows with `asLTSubjectKey()`, which throws
  on a Class 11/12 subject. Guards: every row here is "Chemistry"; no Class 10 row carries a Class 11/12 subject.
- `variantFamily` (authored rows, and since CHEM-CONTENT-2 near-duplicate official rows: `NEAR-<first id>`) is carried as
  `C12CRow = CanonicalQuestion & { variantFamily?: string; pinEligible?: false; pinNote?: ... }` (`chapters.ts`).
- `pinEligible: false` + `pinNote` (CHEM-CONTENT-2) keeps a row off a pinned Test Series paper; it stays in the bank for practice.
  `internal-choice`: the stem prints "Do/Answer any N" across its own parts (guard: `INTERNAL_CHOICE` in `guards.ts`);
  `case-5-mark`: a 5-mark case study (2022 Term 2), which has no slot on a 2026-27 paper (guard: every 5-mark Case-Based row);
  `thin-5-mark`: a 5-mark long answer too thin for a 5-mark Section E slot (a single numerical, a single short ask, or fewer
  than 4 marking steps; CHEM-PAPERS-1 review);
  `two-correct-options`: an MCQ with two defensible options (CHEM-PAPERS-1 examiner review).
  The paper assembler must honour it (`src/lib/testSeriesC12/c12Eligibility.ts`, outside this folder).
- Data tables are never `|`-separated stem lines (newlines collapse and no renderer draws tables): a table is an SVG figure
  (`figure.kind = "svg"`, an accessible `<svg role="img">` with `<title>`).
- Provenance fields (`questionProvenance`, `origin`, `shapedFrom`, `modelledOn`) are NOT written yet:
  `src/data/ltGenerated.guard.test.ts` allows them only under `class12/(maths|applied-maths)`. Authored rows are told by
  their `C12C-LT-` id until that guard's allowlist gains `chemistry` (follow-up FU-C12-CHEM-PROVENANCE).

## Sections: stored letters differ from the printed paper

The 043 paper prints **D = 2 × 4-mark case-based** and **E = 3 × 5-mark long answer**. Every other bank, the solve-time rule
(`src/lib/solveTime/estimate.ts`) and the deploy-time validator (`scripts/src/validateQuestionBanks.ts`, run by the root
`build`/`build:backend`: A→1, B→2, C→3, D→5, E→4) use the opposite letters. Rows are therefore STORED with the repo's slot
letters: a case-based row is `section: "E"`, a 5-mark long answer `section: "D"`. Content JSON uses the PRINTED letters; the
generator converts. A paper renderer maps back with `C12_CHEM_PRINTED_SECTION` (`chapters.ts`).

## Files: generated, then the source of truth

**C12-CHEM-SAFEGUARD-1 (20 Dec 2026): the committed bank `.ts` files are the source of truth.** The lane `rows.json` inputs are not
in the repo, and reviewed fixes have since been made in the `.ts` files (C12-CHEM-CBQ-1's `isCompetencyBased` relabels,
TS-DIAGRAM-STEP `solutionSteps`). Fix an existing row by editing its `.ts` file (keep the JSON shape); the `GENERATED ... do not
edit by hand` first line is historical. `rowsToTs.mjs` refuses a run that would change or drop any row the bank already holds
(nothing written; the rows are listed) and only adds new rows; `--force` overrides, for inputs known to be newer than the bank.


```
node lazytopper/scripts/c12chem/rowsToTs.mjs <every lane's rows.json> --src-root <folder of the source PDFs>
```

Normalisation (mechanical, never changes meaning): ASCII formula counts → Unicode subscripts (C4H11N → C₄H₁₁N, only inside
tokens that parse entirely as element symbols); an MCQ/A-R key "(B) text" or "B" → the option text (the Class 12 Maths convention);
board `pyqSet` → slash form "56/1/1" (derived from the id when absent); SQP, booklet, NCERT, Exemplar and authored rows drop
`pyqYear`/`pyqSet` (as the Maths SQP rows); a CBSE booklet 4-mark item printed in D → Case-Based. Sources: board, comptt, sqp,
cbse-cbq, cbse-casebank, ncert, ncert-exemplar, authored (files `.pyq|.sqp|.cbq|.ncert|.exemplar|.authored.ts`).
Id families: C12C-PYQ-…, C12C-SQP-…, C12C-CBQ-V2-n, C12C-CBQ-QB…, C12C-CFPQ-…, C12C-CASE-…, C12C-PQ-…,
C12C-NCERT-<ch>-<in|ex|eg>-n, C12C-EXEMP-<ch>-<kind>-n, C12C-LT-[DGM-]<CH>-NNN[A|B] (codes per chapter in `chapters.ts`).
The run is atomic: every figure is produced and checked first; on any failure nothing is written.

Pass EVERY lane's `rows.json` in one run: the bank is rewritten from the inputs (files generated earlier and no longer produced
are deleted). It writes `<chapter>.<pyq|sqp|cbq|authored>.ts` (board + compartment → pyq; SQP → sqp; CBSE question bank and
case-study bank → cbq; authored), `solveTime/<same>.minutes.ts`, `index.ts`, the figure bindings
(`src/data/figures/class12ChemistryFigureVisuals.ts`, outside this folder), and the figures under
`public/figures/c12-chem/` with `manifest.json`. Rows with `duplicateOf` are dropped. Output is deterministic.
`--no-figures` skips rendering (bindings are still written).

- Solve time: the rule's value; a lane value off the rule is kept only with a one-line `minutesReason` (else the rule is used
  and the generator warns).
- Figures: `figure.kind = "structure"` → RDKit draws the exact SMILES to `<rowId>.svg` (navy #14213D on white, viewBox set;
  `scripts/c12chem/renderFigures.py`, needs `pip install rdkit --break-system-packages`). `figure.kind = "page-crop"` →
  `<rowId>.webp` cropped from the source PDF (`file` absolute, or relative to `--src-root <folder of the source PDFs>`, which is then required; `page` 1-based;
  `bbox` in PDF points, top-left origin; a publisher watermark stamp, e.g. NCERT's "not to be republished", is blanked in memory
  before the crop). `figure.kind = "svg"` (`{ file, caption }`, an app-drawn graph or diagram, e.g.
  matplotlib, `file` an .svg under a `figs/` folder, absolute or relative to its rows.json) → copied to `<rowId>.svg` after
  `sanitiseSvg()`: prolog/DOCTYPE/metadata/comments, scripts, foreignObject, on* handlers and every non-"#" href/url() removed,
  viewBox ensured; over 60 KB, not an <svg>, or no derivable viewBox fails the run. The row gets `requiresDiagram: true` and the caption as `diagramDescription`.
  Bindings (`src/data/figures/class12ChemistryFigureVisuals.ts`, beside the Class 12 Maths ones and in their shape) are spread into
  `getFiguresForQuestion()` (`src/data/visualConceptRegistry.ts`), so every paper surface shows them. They live OUTSIDE this folder so
  the registry, which Class 10 pages reach, never pulls in a question bank (`src/config/bankReach.guard.test.ts`, BANK-LEAN-1).

## Live figure check (opt-in)

`pnpm --filter lazytopper run test:c12chem:figures` (`scripts/c12chem/checkFigures.mjs`; needs Python rdkit, pymupdf, pillow)
renders the fixture with RDKit and a page crop from a PDF made on the fly. The RDKit SVG must be byte-identical to
`scripts/c12chem/fixtures/phenol.rdkit.svg` and deterministic. The default vitest run (and CI, which has no RDKit) checks that
committed SVG instead, so it skips nothing. Run it after any change to `renderFigures.py` or an RDKit upgrade.

## Guards

`index.test.ts` (classLevel, subject, id families, topicKey, sub-topic ∈ curriculum `in`, banned list, stored section/marks/format,
"[N mark]" steps — `½`, `1½`, `0.5` all parse — summing to marks, MCQ/A-R four options with the answer among them, PYQ year/set,
authored code/family, unique ids, no `duplicateOf`, figure bindings + manifest sha256; isolation from the Class 10, 041 and 241
banks), `notation.guard.test.ts` (no raw `^`/`_`, no ASCII arrows, no ASCII-digit formulas, ions or `× 10-3`),
`solveTime/solveTime.guard.test.ts`, `pipeline.test.ts` (fixture `scripts/c12chem/fixtures/rows.fixture.json` through the generator, with `--no-figures`).
Rules live in `guards.ts`. Out-of-syllabus rows are not rows: see `EXCLUDED_ROWS.md`.
