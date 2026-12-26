# Authoring rules for LazyTopper-authored Class 12 Biology rows

Read this before you write or replace a `C12B-LT-…` row (`<chapter>.authored.ts`). The general rules, the "When a row is a copy" list and the
step-marking rules are the Physics ones: `../physics/AUTHORING_RULES.md` (skip its numericals, ray diagrams and derivations). This file
holds what Biology changes. BIO-AUTHOR-1, 26 Dec 2026.

## What to write

- **Every authored row is competency-based** by Content Standard R2, and only because the question itself is: a new situation, data, a graph,
  a table, a figure or a case. `competencyReason` says which. Naming the parts of a standard NCERT figure, a definition, "explain the
  steps of …" are recall, whatever story is put in front of them. If the story can be deleted and the question still be answered, it is recall.
- **A new question is a new idea**, not a new number, place or name. Write the idea in one line first (`notes: "Idea: …"` in the rows file)
  and read it against the bank and the other authored rows. Rows that share an idea in part carry one `variantFamily`; at most one of a
  family goes on a paper.
- **Every fact is in NCERT 2026-27, or is given in the question, or follows from the two.** A fact from outside (what a test detects, how long
  a stage lasts) is stated in the stem. NCERT's own words are used in the answer (haembound oxygen, anamnestic, aminoacylation).
- **Invented data are labelled**: "(The data are imaginary.)", or a student's experiment. They must be possible in nature. Never a real study, a
  real person's claim or real statistics that are not in NCERT. No official question, coaching or guide book is a source.
- Work out every sequence, length, percentage and generation count in code or twice by hand; check amino acids with the codon table and print
  in the stem every codon meaning the student needs.
- Patients, addiction, HIV and tumours: no names, no blame, no graphic detail.

- **Delete-the-story test** (blind review, 26 Dec 2026): take away the passage or the data; if an NCERT line still answers the question it is recall:
  rewrite or drop it. Hardest on Assertion-Reason and "identify it from the signs".
- **A stem is true in real biology as well as in NCERT.** Where NCERT simplifies, the stem says so ("take lactose itself as the inducer, as in NCERT").
- **Practice families** (owner, 11 Dec 2026): up to three rows on one idea share a `variantFamily` and step from Easy to Hard. Each needs fresh
  reasoning (new situation, reversed question, another unknown, another kind of data). A changed number or name alone is a copy.
- **Difficulty is honest:** Hard only beyond the usual board level.

## Shape

| Marks | Shape | Steps |
|---|---|---|
| 1 | MCQ (four options, one defensible key) or Assertion-Reason (CBSE's four options) | one step: why the key is right and, where useful, why the best distractor is wrong; ends "Correct option: (X)" |
| 2 / 3 | parts (a), (b), (c) with their marks | ½ and 1 mark points |
| 4 | case: one passage, parts (a), (b), (c) = 1 + 1 + 2 or 1 + 2 + 1 | at least four steps |
| 5 | four or five parts on one situation | ½ and 1 mark points |

- **No "OR" inside a row** (coordinator, 26 Dec 2026): the paper builder takes no row with an internal choice. A CBSE choice in the last part is
  two full rows of one passage, `…-NNNA` and `…-NNNB`, each with all its parts, steps, answer and figure. Count passages, not rows.
- "Any two" in a step is followed by every valid NCERT answer; no mark is tied to one item of an open list. No marking-policy text.
- MCQ options are of like length and form. The key is clearly the longest option in at most a quarter of a file's MCQs (guarded).
- An Assertion-Reason key must hold for the Reason as a free-standing statement; use all four keys in turn.

## Figures

- Our own exact drawing from the question's data: `scripts/c12bio/authoredFigures.py` (pen: `authoredFigureKit.py`; Human Health:
  `authoredFiguresHealth.py`), 420 units wide, 11 to 13 unit letters. No image model, no crop or trace of an NCERT or board figure.
- `figure` (stored as `diagramDescription`) gives every number the drawing shows, so the question can be read and graded without it. Neither it nor the
  drawing's title and description gives the answer.
- A label never touches a line, and neither a figure nor a label on it gives the answer away.
- Look at each drawing at phone width (340 px) before it is committed.
- A stem that asks to draw needs a `Diagram:` step, a `Labels:` step and `solutionFigure`; the model drawing itself is the diagrams lane's.

## What the guards see, and what they do not

`authoredOriginality.guard.test.ts` runs the Physics engine (`../physics/authoredRules.ts`: same text, one number changed, same story, same
data) and two Biology rules: `seq`, twelve or more bases of an official sequence used again (as DNA or RNA, either strand, either
direction); `phrase`, a third of the row's seven-word phrases found in one official row. Calibrated on the 2,362 official rows taken as if they
were authored: 38 pairs flagged between different papers, most of them one question printed again, the rest sharing a stock part.

They cannot see the same idea in new words, data that is only in an official figure, or a wrong fact. So: search the bank by hand, then have every
row solved blind by someone else and compared with the key.

## Making the rows

```
python3 lazytopper/scripts/c12bio/authoredFigures.py <rows folder>/figs
cd lazytopper
C12B_AUTHORED_ROWS=<rows folder> pnpm exec vitest run src/data/questionBanks/class12/biology/authored --maxWorkers=1
node scripts/c12bio/rowsToTs.mjs <all rows folders> <rows folder> --src-root <official PDFs>
pnpm exec vitest run src/data/questionBanks/class12/biology --maxWorkers=1
```
