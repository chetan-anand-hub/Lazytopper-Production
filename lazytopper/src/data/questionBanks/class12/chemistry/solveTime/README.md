# Class 12 Chemistry (043) solve times

One map per bank file: `../<stem>.ts` → `./<stem>.minutes.ts`, written by `scripts/c12chem/rowsToTs.mjs`. Every value is
`estimateSolveMinutes` (`src/lib/solveTime/estimate.ts`) for the row's STORED section (D = 5-mark, E = 4-mark case), marks and
difficulty; a value off the rule needs a one-line reason (`minutesReason` in the row JSON → `SOLVE_MINUTES_OVERRIDES`).
`./solveTime.guard.test.ts` enforces this and pins the generator's copy of the rule table to the library's.
