# Authoring lane spec: LazyTopper-authored Class 12 Physics rows (C12P-LT)

Hand this to an authoring builder. The rules for the content are `src/data/questionBanks/class12/physics/AUTHORING_RULES.md`
(read it first, all of it). This file says what to deliver, how to check it and when it is done. Infrastructure: PHYS-AUTHORED-INFRA-1.

## Goal and quotas

The Physics bank must reach 5,000+ rows; about 1,600 of them LazyTopper-authored. Quotas are matched to the 2026-27 blueprint: a
chapter's share is its band's marks (Units I-II 16, III-IV 17, V-VI 18, VII-VIII 12, IX 7 of 70) split over the band's chapters by
their IN sub-topic counts; within a chapter, rows go to sections by the paper's questions per section (A 16, B 5, C 7, D 2, E 3 of
33). Section letters below are the PRINTED ones (D = 4-mark case-based, E = 5-mark long); the bank stores them swapped (README).
Recompute for another total with `node lazytopper/scripts/c12phys/authored.mjs quotas <N>`.

| Chapter | Band | Rows | A (1) | B (2) | C (3) | D (4 case) | E (5) | CBQ ≥ |
|---|---|---|---|---|---|---|---|---|
| Electric Charges and Fields | I-II | 110 | 53 | 17 | 23 | 7 | 10 | 61 |
| Electrostatic Potential and Capacitance | I-II | 122 | 59 | 19 | 26 | 7 | 11 | 68 |
| Current Electricity | I-II | 134 | 65 | 20 | 29 | 8 | 12 | 74 |
| Moving Charges and Magnetism | III-IV | 134 | 65 | 20 | 29 | 8 | 12 | 74 |
| Magnetism and Matter | III-IV | 80 | 39 | 12 | 17 | 5 | 7 | 44 |
| Electromagnetic Induction | III-IV | 80 | 39 | 12 | 17 | 5 | 7 | 44 |
| Alternating Current | III-IV | 94 | 46 | 14 | 20 | 6 | 8 | 52 |
| Electromagnetic Waves | V-VI | 69 | 33 | 11 | 15 | 4 | 6 | 38 |
| Ray Optics and Optical Instruments | V-VI | 229 | 111 | 35 | 48 | 14 | 21 | 126 |
| Wave Optics | V-VI | 114 | 55 | 17 | 24 | 7 | 11 | 63 |
| Dual Nature of Radiation and Matter | VII-VIII | 84 | 41 | 13 | 18 | 5 | 7 | 47 |
| Atoms | VII-VIII | 63 | 31 | 9 | 13 | 4 | 6 | 35 |
| Nuclei | VII-VIII | 127 | 62 | 19 | 27 | 8 | 11 | 70 |
| Semiconductor Electronics: Materials, Devices and Simple Circuits | IX | 160 | 78 | 24 | 34 | 10 | 14 | 88 |
| **Total** | | **1600** | 777 | 242 | 340 | 98 | 143 | 884 |

- **CBQ share: ≥ 55% of a lane's authored rows** are competency-based by the rubric (AUTHORING_RULES.md, Content Standard R2): the
  "CBQ ≥" column. Write competency questions (unfamiliar context, data / graph / table / figure, case passages); never relabel.
- Spread each chapter's rows over its IN sub-topics (`src/curriculum/class12Physics.ts`); never a banned or OUT sub-topic.
- Case-based (printed D) rows: one passage, four sub-parts of 1 mark each, `format: "CASE"`, one `"[1 mark] (i) …"` step per part.

## Input: one rows file per chapter

`<chapter-stem>_authored_rows.json` (e.g. `ray-optics_authored_rows.json`), a JSON array, with a `figs/` folder beside it for
SVG figures. A later version replaces an earlier one as `…_authored_rows_v2.json`. Example rows (6, test-only):
`scripts/c12phys/fixtures/authored/`. Fields:

| Field | Rule |
|---|---|
| `id` | `C12P-LT-<CH>-NNN` (`[A\|B]` for an internal-choice pair; `C12P-LT-DGM-<CH>-NNN` for a diagram-led row). `<CH>`: ECF EPC CUR MCM MAM EMI ACC EMW ROP WOP DUA ATM NUC SEM (`CHAPTER_CODES` in rowsToTs.mjs). Numbers are never reused. |
| `source` | `"authored"` (no `sourceDoc`, no `pyqYear`) |
| `chapter` / `topicKey` | `"Chapter-9: Ray Optics and Optical Instruments"` or `c12-phys-ray-optics` |
| `subtopic` | the curriculum's exact IN label (or a mapped alias in `subtopicAliases.json`) |
| `inSyllabus2026_27` | `true` |
| `marks`, `format` | 1 MCQ / AR, 2 VSA, 3 SA, 4 CASE, 5 LA |
| `difficulty`, `bloomSkill` | Easy / Medium / Hard (Hard only beyond the usual board pattern); Remembering … Creating |
| `questionText` | the full question; Unicode maths (×10⁻³⁴, Ω, μ, λ, √) |
| `options`, `answer` | MCQ / AR: four options, `answer` the letter |
| `solutionSteps` | `"[N mark] …"` steps summing to the marks; at least 1 / 2 / 3 / 4 / 5 steps for 1 / 2 / 3 / 4 / 5 marks; Diagram / Labels steps as the rules say; MCQ step ends `Correct option: (X)` |
| `finalAnswer` | the result with its SI unit (MCQ: `"(X) text"`) |
| `isCompetencyBased`, `competencyReason` | the rubric's call and one line why |
| `figure`, `figureSvg` | a question figure: its spec in words, and `figs/<name>.svg` drawn exactly from it (no image model, no official figure) |
| `solutionFigure` | when the stem asks to draw: the exact spec of the model diagram (ray diagrams: every ray and its arrow) |
| `variantFamily` | optional; rows on one template share it |
| `minutes` / `minutesReason` | optional; only to override the solve-time rule, with a reason |

## Checking locally (all must pass before a PR)

```
cd lazytopper
# 1. the candidate rows: generator checks + originality against the committed bank and the reference fixture
C12P_AUTHORED_ROWS=<your rows folder> pnpm exec vitest run src/data/questionBanks/class12/physics/authoredOriginality.guard.test.ts --maxWorkers=1
# 2. write them into the bank with every other rows file (the generator rewrites the whole bank; a row it would change or drop stops it)
node scripts/c12phys/rowsToTs.mjs <coordinator rows folder incl. your files> --src-root <official PDFs folder>
# 3. the bank guards
pnpm exec vitest run src/data/questionBanks/class12/physics/ --maxWorkers=1
```

A flag is a copy until you have read both questions and shown it is not. Replace the row (change the task and the data, not one
number). Allowlisting a pair (`ALLOWLIST` in authoredOriginality.guard.test.ts) needs a written reason and the coordinator's review.
After the guard, search NCERT, Exemplar, the PYQ / SQP / booklet rows and the other authored rows by hand (AUTHORING_RULES.md).

## Definition of done

- The chapter's quota by section is met (± 5%), CBQ ≥ 55% of the lane's rows, every IN sub-topic of the chapter has rows.
- `rowsToTs.mjs` runs clean (no structural errors; no row the bank holds changed); `<chapter>.authored.ts` and its minutes file
  committed; SVG figures committed under `public/figures/c12-phys/` with the manifest.
- Physics folder tests green (`authoredOriginality`, `authoredKeyBalance`, `index`, `pipeline`, solve-time), plus the CLAUDE.md §6 gates.
- Every row solved independently a second time (blind solve) and its key / final answer matched; a sample of ≥ 10% per chapter
  read by an examiner pass against the rules (copy, CBQ label, step marks, units, figure). Report the counts, the flags you
  replaced, and any pair you asked to allowlist.
