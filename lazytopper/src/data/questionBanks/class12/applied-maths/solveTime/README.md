# Applied Mathematics (241) solve times

One map per bank file: `../<stem>.ts` -> `./<stem>.minutes.ts`, same shape as the Class 12
Maths maps (`../../maths/solveTime/README.md`). Every value is `estimateSolveMinutes`
(`src/lib/solveTime/estimate.ts`) for the row's section, marks and difficulty; a value off the rule
needs a one-line reason in `SOLVE_MINUTES_OVERRIDES`. `./solveTime.guard.test.ts` enforces this.

Not yet done (follow-up FU-C12-AMATH-SOLVETIME-INDEX): there is no index under `src/data/solveTime/`
and `scripts/genC12SolveTime.ts` only knows the `maths/` folder. Both live outside this lane's allowed
files. Until then, a lane that adds a bank file writes its map by hand at the rule's value; the guard
names the exact line to add.
