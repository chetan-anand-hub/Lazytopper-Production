# Class 12 Maths — approximate solve time (C12-SOLVE-TIME-1)

Every Class 12 Maths question carries an approximate solve time in whole minutes, a
guideline students will see as one value ("~6 min"). Source: SHAPE_PLAN_2 Part F.
No surface shows it yet; the display lane wires it with the Class 12 surfaces
(FU-C12-SOLVETIME-UI).

## The pieces

| What | Where |
|---|---|
| The rule (pure, imports nothing) | `src/lib/solveTime/estimate.ts` (`estimateSolveMinutes`, `solveMinutesBounds`, `solveMinutesFor`, `formatSolveMinutes`) |
| One map per bank file | `solveTime/<stem>.minutes.ts` for `../<stem>.ts` (this folder) |
| The index | `src/data/solveTime/class12Maths.ts` (`C12_MATHS_SOLVE_MINUTES`, `getC12MathsSolveMinutes`) |
| The generator | `lazytopper/scripts/genC12SolveTime.ts` (`pnpm run gen:c12-solve-time`) |
| The guard | `solveTime/solveTime.guard.test.ts` |

`predictionTypes.ts` is restricted, so the minutes are a side map keyed by question id,
not a field on the row.

## The rule (whole minutes)

| Form | Easy | Medium | Hard |
|---|---|---|---|
| A · 1-mark MCQ | 1 | 1 | 2 |
| A · Assertion-Reason | 2 | 2 | 3 |
| B · 2 marks | 2 | 3 | 4 |
| C · 3 marks | 4 | 5 | 6 |
| D · 5 marks | 6 | 8 | 10 |
| E · 4-mark case | 5 | 6 | 8 |

Part F's half-minute table, rounded half-up. The one exception is the Medium MCQ, which
is 1 min, not 2, so that an all-Medium paper sums to 117 min (plan: 120 = 1.5 × 80).
Challenge rows (`C12M-CH-*`) are × 1.3, rounded. Section A uses `format` to tell MCQ from
Assertion-Reason. Every other section goes by `section`, so a Section D row stored as
Case-Based is timed as D.

## Why one map per bank file

Four writing lanes are adding `*.authored3.ts` files at the same time. Each one adds
its own new map file and edits nothing that is shared. The index picks up every
`*.minutes.ts` with `import.meta.glob`, so it never needs editing either. Two lanes
can only touch the same map if they edit the same bank file.

The index lives outside `questionBanks/` because `scripts/validateQuestionBanks`
imports every `.ts` under `questionBanks/` with tsx, and `import.meta.glob` does not
exist under tsx. The map files are plain object literals, so validateQuestionBanks
can import them safely and skips them, because they export no arrays.

## A writing lane adding `<chapter>.authored3.ts`

1. Spread the new array into `../index.ts` as usual.
2. From `lazytopper/`, run `pnpm run gen:c12-solve-time`. This writes
   `solveTime/<chapter>.authored3.minutes.ts` with the rule's value for every row, and
   changes no other file. (Or write the file by hand. The guard's error message gives
   the exact line to add for each missing id.)
3. Read your rows. Where the rule is clearly off (a long table to read, a 3×3 inverse
   inside a 3-mark question, an MCQ that needs a full determinant), change the value
   and add a one-line reason under that id in `SOLVE_MINUTES_OVERRIDES`. The plan's
   `solveMinutes` range for the shape is the guide. Keep values inside the bounds in
   `SOLVE_MINUTES_BOUNDS`.
4. Run `vitest run src/data/questionBanks/class12/maths/solveTime`.

The generator never overwrites an existing value. `-- --check` exits 1 if any map
would change.

## What the guard checks

- Every `class12MathsBank` row has an entry, in the map named after its own bank file.
- Every entry's id is a bank row of that file: no orphan, no misfiled id, no
  duplicate, and no map without a bank file.
- Every value is a positive whole number within the bounds for its slot
  (A 1–3, B 2–5, C 3–8, D 5–13, E 4–10; Challenge rows may go higher).
- A value off the rule has a reason, and a reason appears only on a value that is
  off the rule.
- The index equals the union of the maps.
- A self-test shows that each check catches a fault.

No file is exempt.

## Class 10 later

The lib has no bank or class in it. Class 10 is also 80 marks in 3 h, so the same
table holds. To add it:

- Add `questionBanks/class10/<subject>/solveTime/<stem>.minutes.ts` maps, with a
  generator and guard that copy these. The guard's `solveTimeErrors` is
  bank-agnostic.
- Add an index `src/data/solveTime/class10.ts` that globs them.
- Until a subject is backfilled, a surface can call
  `solveMinutesFor(q, map)` with an empty map. It returns the rule's estimate.
- Science may want its own table later (for diagrams and long answers). Add that
  as a second table in `estimate.ts`, keyed by subject, not as a fork of the lib.

## Challenge rows

When the challenge bank (`class12/maths/challenge/`) lands, its lane does three
things:

- adds `challenge/solveTime/<chapter>.challenge.minutes.ts` maps;
- widens the index glob and the generator to that folder;
- adds those rows to the guard.

The rule already applies × 1.3 to any `C12M-CH-*` id.
