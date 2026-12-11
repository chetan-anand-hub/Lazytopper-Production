/**
 * C12-SOLVE-TIME-1 — the Class 12 Maths solve-time index.
 *
 * Aggregates every `questionBanks/class12/maths/solveTime/*.minutes.ts` map (one per bank
 * file) with an eager `import.meta.glob`, so a lane that adds a bank file and its map never
 * edits this file. Design: questionBanks/class12/maths/solveTime/README.md.
 *
 * It lives OUTSIDE questionBanks/ on purpose: scripts/validateQuestionBanks imports every .ts
 * under questionBanks/ with tsx, where `import.meta.glob` does not exist. Vite and vitest only.
 *
 * NOTHING served imports this yet (no Class 12 surface exists); the display lane wires it with
 * the Class 12 surfaces [FU-C12-SOLVETIME-UI]. Until then it adds 0 bytes to any bundle.
 */
import { solveMinutesFor, type SolveTimeInput } from "../../lib/solveTime/estimate";

type MinutesModule = { SOLVE_MINUTES: Readonly<Record<string, number>> };

const MAPS = import.meta.glob<MinutesModule>("../questionBanks/class12/maths/solveTime/*.minutes.ts", { eager: true });

export const C12_MATHS_SOLVE_MINUTES: Readonly<Record<string, number>> = Object.freeze(
  Object.assign({}, ...Object.values(MAPS).map((m) => m.SOLVE_MINUTES)) as Record<string, number>,
);

/** The stored value, else the rule's estimate (a row whose map is missing still gets a time). */
export function getC12MathsSolveMinutes(q: SolveTimeInput & { id: string }): number {
  return solveMinutesFor({ ...q, challenge: q.challenge ?? q.id.startsWith("C12M-CH-") }, C12_MATHS_SOLVE_MINUTES);
}
