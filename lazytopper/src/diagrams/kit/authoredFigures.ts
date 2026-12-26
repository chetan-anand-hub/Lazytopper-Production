/**
 * SOLUTION-DIAGRAMS-1 — the GENERATOR SOURCE of every kit-authored reference diagram. NOT imported by the app (the app
 * only reads the committed file through its binding in registry/assetSolutionFigures.ts).
 *
 * solutionFigureAssets.guard.test.ts renders every entry here and requires the committed file to be byte-identical, and
 * runs the kit's own check against the row (for "lpp": the computed corner points = the corner points the row's Diagram
 * step names; each "through (p, q)" intercept lies on its line; each constraint is quoted from the question text).
 * Regenerate after an edit: LT_WRITE_SOLUTION_FIGURES=1 npx vitest run src/diagrams/registry/solutionFigureAssets.guard.test.ts
 */
import { drawBiology } from "../registry/biologyFigures";
import { BIOLOGY_HELP_FIGURES, BIOLOGY_SOLUTION_FIGURES } from "../registry/biologySolutionFigures";
import { drawPhysics } from "../registry/physicsFigures";
import { PHYSICS_SOLUTION_FIGURES } from "../registry/physicsSolutionFigures";
import { renderLpp, type LppFigureSpec } from "./lpp";

export type AuthoredFigure = { questionId: string; filePath: string; kit: "lpp"; spec: LppFigureSpec };
/** PHYS-SOLUTION-FIGURES-1 - a Class 12 Physics drawing (registry/physicsFigures/) for one binding of registry/physicsSolutionFigures.ts. */
export type AuthoredPhysicsFigure = { questionId: string; filePath: string; kit: "physics"; spec: { drawing: string; title: string; desc: string } };
/** BIO-SOLUTION-FIGURES-1 - a Class 12 Biology drawing (registry/biologyFigures/) for one binding of registry/biologySolutionFigures.ts. */
export type AuthoredBiologyFigure = { questionId: string; filePath: string; kit: "biology"; spec: { drawing: string; title: string; desc: string } };

const W = 380;
const H = 300;

export const AUTHORED_FIGURES: readonly AuthoredFigure[] = [
  {
    questionId: "C12M-NCERT-12-1-5",
    filePath: "/figures/solutions/c12-maths/linear-programming/C12M-NCERT-12-1-5.svg",
    kit: "lpp",
    spec: {
      constraints: ["x + 2y ≤ 10", "3x + y ≤ 15", "x, y ≥ 0"],
      corners: ["O(0, 0)", "(5, 0)", "(4, 3)", "(0, 5)"],
      frame: { x: [0, 11], y: [0, 16], w: W, h: H, xStep: 1, yStep: 2 },
      lineLabels: { "x + 2y ≤ 10": { at: 0.86, dy: -8 }, "3x + y ≤ 15": { at: 0.22, dy: 0, dx: 42 } },
      cornerOffsets: {
        "O(0, 0)": { dx: -4, dy: 16, anchor: "end" },
        "(5, 0)": { dx: 4, dy: -6 },
        "(4, 3)": { dx: 7, dy: -4 },
        "(0, 5)": { dx: 7, dy: -6 },
      },
      title: "Feasible region: x + 2y ≤ 10, 3x + y ≤ 15, x, y ≥ 0",
      desc: "The lines x + 2y = 10 and 3x + y = 15 meet at (4, 3). The shaded feasible region on the origin side of both lines has corner points O(0, 0), (5, 0), (4, 3) and (0, 5).",
    },
  },
  {
    questionId: "C12M-PYQ-2024-65-4-2-30",
    filePath: "/figures/solutions/c12-maths/linear-programming/C12M-PYQ-2024-65-4-2-30.svg",
    kit: "lpp",
    spec: {
      constraints: ["x + 2y ≤ 200", "x + y ≤ 150", "y ≤ 75", "x, y ≥ 0"],
      corners: ["E(0, 0)", "D(150, 0)", "C(100, 50)", "B(50, 75)", "A(0, 75)"],
      frame: { x: [0, 210], y: [0, 160], w: W, h: H, xStep: 25, yStep: 25 },
      lineLabels: { "x + 2y ≤ 200": { at: 0.9, dy: -8 }, "x + y ≤ 150": { at: 0.12, dy: 0, dx: 44 }, "y ≤ 75": { at: 0.88, dy: -6 } },
      cornerOffsets: {
        "E(0, 0)": { dx: -4, dy: 16, anchor: "end" },
        "D(150, 0)": { dx: 4, dy: -6 },
        "C(100, 50)": { dx: 7, dy: 2 },
        "B(50, 75)": { dx: 5, dy: -8 },
        "A(0, 75)": { dx: 7, dy: 14 },
      },
      title: "Feasible region: x + 2y ≤ 200, x + y ≤ 150, y ≤ 75, x, y ≥ 0",
      desc: "The lines x + 2y = 200, x + y = 150 and y = 75 bound the shaded feasible region with corner points E(0, 0), D(150, 0), C(100, 50), B(50, 75) and A(0, 75).",
    },
  },
  {
    questionId: "C12M-PYQ-2026-65-4-3-29",
    filePath: "/figures/solutions/c12-maths/linear-programming/C12M-PYQ-2026-65-4-3-29.svg",
    kit: "lpp",
    spec: {
      constraints: ["x + 2y ≤ 28", "3x + y ≤ 24", "x ≥ 2", "y ≥ 0"],
      corners: ["A(2, 0)", "B(8, 0)", "C(4, 12)", "D(2, 13)"],
      frame: { x: [0, 30], y: [0, 26], w: W, h: H, xStep: 4, yStep: 4 },
      lineLabels: { "x + 2y ≤ 28": { at: 0.86, dy: -8 }, "3x + y ≤ 24": { at: 0.3, dy: 0, dx: 44 }, "x ≥ 2": { at: 0.95, dy: 0, dx: 22 } },
      cornerOffsets: {
        "A(2, 0)": { dx: 3, dy: -6 },
        "B(8, 0)": { dx: 4, dy: -6 },
        "C(4, 12)": { dx: 7, dy: 2 },
        "D(2, 13)": { dx: 6, dy: -8 },
      },
      title: "Feasible region: x + 2y ≤ 28, 3x + y ≤ 24, x ≥ 2, y ≥ 0",
      desc: "The lines x + 2y = 28, 3x + y = 24 and x = 2 bound the shaded feasible region with corner points A(2, 0), B(8, 0), C(4, 12) and D(2, 13).",
    },
  },
  {
    questionId: "C12M-PYQ-2025-65-1-3-26",
    filePath: "/figures/solutions/c12-maths/linear-programming/C12M-PYQ-2025-65-1-3-26.svg",
    kit: "lpp",
    spec: {
      constraints: ["2x + 3y ≤ 6", "3x − 2y ≤ 6", "y ≤ 1", "x ≥ 0", "y ≥ 0"],
      corners: ["O(0, 0)", "D(2, 0)", "C(30/13, 6/13)", "B(3/2, 1)", "A(0, 1)"],
      frame: { x: [0, 3.5], y: [0, 2.5], w: W, h: H, xStep: 0.5, yStep: 0.5 },
      lineLabels: { "2x + 3y ≤ 6": { at: 0.14, dy: -6 }, "3x − 2y ≤ 6": { at: 0.84, dy: 0 }, "y ≤ 1": { at: 0.9, dy: -6 } },
      cornerOffsets: {
        "O(0, 0)": { dx: -4, dy: 16, anchor: "end" },
        "D(2, 0)": { dx: -4, dy: -6, anchor: "end" },
        "C(30/13, 6/13)": { dx: 7, dy: 4 },
        "B(3/2, 1)": { dx: 5, dy: -8 },
        "A(0, 1)": { dx: 7, dy: 14 },
      },
      title: "Feasible region: 2x + 3y ≤ 6, 3x − 2y ≤ 6, y ≤ 1, x ≥ 0, y ≥ 0",
      desc: "The lines 2x + 3y = 6, 3x − 2y = 6 and y = 1 bound the shaded feasible region with corner points O(0, 0), D(2, 0), C(30/13, 6/13), B(3/2, 1) and A(0, 1).",
    },
  },
];

export const AUTHORED_PHYSICS_FIGURES: readonly AuthoredPhysicsFigure[] = PHYSICS_SOLUTION_FIGURES.map((b) => ({
  questionId: b.questionId,
  filePath: b.filePath,
  kit: "physics",
  spec: { drawing: b.drawing, title: b.caption, desc: b.alt },
}));

export const AUTHORED_BIOLOGY_FIGURES: readonly AuthoredBiologyFigure[] = [...BIOLOGY_SOLUTION_FIGURES, ...BIOLOGY_HELP_FIGURES].map((b) => ({
  questionId: b.questionId,
  filePath: b.filePath,
  kit: "biology",
  spec: { drawing: b.drawing, title: b.caption, desc: b.alt },
}));

/** The exact bytes of one authored figure. */
export function renderAuthored(f: AuthoredFigure | AuthoredPhysicsFigure | AuthoredBiologyFigure): string {
  if (f.kit === "biology") return drawBiology(f.spec.drawing, f.spec.title, f.spec.desc).toString();
  return f.kit === "physics" ? drawPhysics(f.spec.drawing, f.spec.title, f.spec.desc).toString() : renderLpp(f.spec);
}
