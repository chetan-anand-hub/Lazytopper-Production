/**
 * Binding of a COMPUTED figure to one served question (DIAGRAMS-1 PR-2).
 *
 * The registry is id-keyed and lives here, not in a bank file: no question row is
 * edited to attach a figure. Each binding carries its own evidence:
 *   - `provenance`: for every number the figure is drawn from, the EXACT substring of
 *     the served row it was read from. A test re-reads the row and fails if a quote is
 *     gone (a later text edit to the row must re-confirm the figure, never silently
 *     keep a figure the row no longer supports).
 *   - `expect`: the row's OWN final answer(s). A test builds the figure and asserts the
 *     solved geometry gives that answer — proof that the template and its reading of
 *     the question are right, not only the numbers.
 */
import type { HdLabels, HdParams } from "../builders/heightsDistances";
import type { CircleDraw, CircleParams } from "../builders/circleTangents";
import type { BptParams } from "../builders/triangleBpt";
import type { CoordDraw, CoordParams } from "../builders/coordinatePlot";
import type { SectorDraw, SectorParams } from "../builders/circleSector";
import type { OpticsCaseParams, OpticsImageParams } from "../builders/optics";

export type FigureSlot = "solution" | "question";

export type ProvenanceField = "questionText" | "solutionSteps" | "finalAnswer" | "answer";

export interface FigureProvenance {
  /** The param this quote supports, e.g. "theta", "h", "near". */
  param: string;
  field: ProvenanceField;
  /** An exact substring of that field of the served row. */
  quote: string;
  /** Set when the param is COMPUTED from the quote rather than read off it (e.g. "30° + 15°"). */
  derived?: string;
}

export interface FigureExpectation {
  /** A key of the builder's solved model. */
  quantity: string;
  /** The row's own answer for that quantity (times `factor`, when the answer is a multiple of it). */
  value: number;
  /** Relative tolerance, percent (rows round, e.g. √3 = 1.73). */
  tolPct: number;
  factor?: number;
  /** Where the answer was read. */
  quote: string;
}

interface ComputedFigureBindingBase {
  kind: "computed";
  /** Exact served row id. */
  questionId: string;
  slot: FigureSlot;
  /** Set when the figure covers one part / one alternative of the row. */
  part?: string;
  caption?: string;
  provenance: FigureProvenance[];
  expect: FigureExpectation[];
  /** Who read the row against the rendered figure, and when. */
  confirmedBy: string;
}

export interface HdFigureBinding extends ComputedFigureBindingBase {
  builder: "heightsDistances";
  params: HdParams;
  /** Point letters matching the row's own solution, and unknown-length letters ("q.h"). */
  labels?: HdLabels;
}

/**
 * Geometry figures (DIAGRAMS-1 PR-2d). `params` holds ONLY numbers read from the row
 * (each one quoted in `provenance`, plus template/unit/scaleFree); `draw` holds display
 * choices that are not numbers (which segments, which region is shaded).
 */
export interface CircleFigureBinding extends ComputedFigureBindingBase {
  builder: "circleTangents";
  params: CircleParams;
  draw?: CircleDraw;
  labels?: Record<string, string>;
}
export interface TriangleFigureBinding extends ComputedFigureBindingBase {
  builder: "triangleBpt";
  params: BptParams;
  labels?: Record<string, string>;
}
export interface CoordinateFigureBinding extends ComputedFigureBindingBase {
  builder: "coordinatePlot";
  params: CoordParams;
  draw?: CoordDraw;
  labels?: Record<string, string>;
}
export interface SectorFigureBinding extends ComputedFigureBindingBase {
  builder: "circleSector";
  params: SectorParams;
  draw?: SectorDraw;
  labels?: Record<string, string>;
}

/** Ray optics (PR-2b). */
export interface OpticsImageFigureBinding extends ComputedFigureBindingBase {
  builder: "opticsImage";
  params: OpticsImageParams;
}
export interface OpticsCaseFigureBinding extends ComputedFigureBindingBase {
  builder: "opticsCase";
  params: OpticsCaseParams;
}

/**
 * One computed figure. `builder` picks the pure builder; `params` is that builder's
 * input (a discriminated union, so a binding can never hand one builder another's params).
 *   - "heightsDistances": Trigonometry heights & distances (PR-2a).
 *   - "opticsImage": a mirror / lens ray diagram from the row's own f, u, v, m (PR-2b).
 *   - "opticsCase": the standard ray diagram for an object position the row STATES
 *     (no numbers) — captioned as a standard construction, never as "from the numbers".
 *   - "circleTangents" / "triangleBpt" / "coordinatePlot" / "circleSector": geometry (PR-2d).
 */
export type ComputedFigureBinding =
  | HdFigureBinding
  | OpticsImageFigureBinding
  | OpticsCaseFigureBinding
  | CircleFigureBinding
  | TriangleFigureBinding
  | CoordinateFigureBinding
  | SectorFigureBinding;

/**
 * An OFFICIAL raster crop bound to a solution (NCERT / CBSE answer figures). Never a
 * lookalike: the crop must be of THIS question's own figure, eye-confirmed.
 * File rules (enforced by computedFigures.provenance.test.ts): under
 * /figures/solutions/, WebP, at most 80 KB, row served.
 */
export interface CropFigureBinding {
  kind: "crop";
  questionId: string;
  slot: FigureSlot;
  /** Public path, e.g. "/figures/solutions/life-processes/NCERT-LP-001.webp". */
  filePath: string;
  /** Alt text: what the figure shows. */
  alt: string;
  source: { file: string; page: number; figure: string };
  /** What was matched against the row (labels, values, orientation). */
  eyeConfirm: string;
  part?: string;
  caption?: string;
  confirmedBy: string;
}

/**
 * SOLUTION-DIAGRAMS-1 (owner rulings 20 Dec 2026) — where a REFERENCE DIAGRAM in a model solution came from.
 *   - "ncert":    the NCERT textbook / exemplar figure itself (ref names it, e.g. "NCERT Physics XII Part 1, Fig 4.3").
 *   - "cbse-ms":  the figure in an official CBSE marking scheme / sample-paper solution (ref names the paper and question).
 *   - "authored": drawn EXACTLY by LazyTopper with the diagram kit (src/diagrams/kit) from the row's own data — a generator
 *                 regenerates the file byte-for-byte in solutionFigureAssets.guard.test.ts and checks it against the row
 *                 (`kit` names the kit module, e.g. "lpp"). Never an image-model drawing.
 * A source figure is used wherever one exists; "authored" only when none does.
 */
export type SolutionFigureSource =
  | { kind: "ncert"; ref: string }
  | { kind: "cbse-ms"; ref: string }
  | { kind: "authored"; kit: string };

/**
 * SOLUTION-DIAGRAMS-1 — a reference diagram FILE bound to one question's model solution, for any class and subject
 * (Class 10 and Class 12; Maths, Science, Physics, Chemistry, ...). Id-keyed like every other binding: no bank row is edited.
 * File rules (solutionFigureAssets.guard.test.ts): under /figures/solutions/, .svg / .png / .webp, at most 80 KB; an SVG has
 * width, height and viewBox and no script or external reference.
 */
export interface AssetFigureBinding {
  kind: "asset";
  /** Exact bank row id. */
  questionId: string;
  slot: FigureSlot;
  /** Public path, e.g. "/figures/solutions/c12-maths/linear-programming/C12M-NCERT-12-1-5.svg". */
  filePath: string;
  /** Alt text: what the figure shows, in words (screen readers; the PDF's text layer). */
  alt: string;
  /** One line under the figure, e.g. "Feasible region and corner points". */
  caption: string;
  source: SolutionFigureSource;
  /** An authored figure added only to make the answer clearer: the question does not ask for a drawing, so its first caption line says so. */
  help?: true;
  /** 1-based index into the row's solutionSteps of the step the figure illustrates (a "Diagram:" step). */
  step?: number;
  /** Set when the figure covers one part / one alternative of the row. */
  part?: string;
  /** What was checked, by whom, when (e.g. "kit:lpp corners recomputed = row's Diagram step, 2026-12-20"). */
  verifiedBy: string;
}

export type SolutionFigureBinding = ComputedFigureBinding | CropFigureBinding | AssetFigureBinding;
