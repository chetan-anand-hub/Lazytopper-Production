// @vitest-environment node
// C12-AUTHORED-DEDUP-1 (11 Dec 2026): authored rows must not copy official rows, or each other.
//
// Owner ruling: LazyTopper-authored questions are MODELLED ON official NCERT / Exemplar / PYQ / SQP questions but never
// copy their text, numbers, story or figures. A change of ONE constant counts as a copy. This guard compares every row with
// questionProvenance "authored" against every other Class 12 Maths row (official and authored) after normalisation:
//   norm  = KaTeX wrappers and layout commands stripped, \frac/\vec/\hat… unwrapped, symbols mapped to Unicode,
//           super/subscripts to plain digits, lower-cased, whitespace, brackets and punctuation removed;
//   core  = norm with the English words removed (stems such as "Using integration, find the area of the region bounded
//           by" vanish), dx/dy/dt and the integral sign dropped: what is left is the mathematics;
//   mask  = norm with every number replaced by "#".
// A pair is a copy when ANY rule fires:
//   exact      norm(a) = norm(b);
//   raw        ratio(norm) ≥ 96 AND ratio(core) ≥ 85 (near-identical text whose maths is also near-identical);
//   core=      core(a) = core(b), core ≥ 6 characters with an operator and ≥ 3 non-digits (same maths in other words);
//   core       ratio(core) ≥ 92, cores ≥ 10 characters (one symbol or one short term changed);
//   swap=      one core equals the other after sin↔cos / tan↔cot / sec↔cosec, after x↔y (x-axis↔y-axis), or both
//              (a mirrored copy);
//   oneconst=  mask(a) = mask(b) (≥ 20 characters) and at most ONE number differs (the one-constant rule).
// ratio = rapidfuzz-style Indel similarity, 200·LCS/(|a| + |b|).
// Internal-choice rows ("(iii)(a)" / "(iii)(b)") that share their whole stem are compared on the branch only.
// Calibration (11 Dec 2026): on the original batch-2A rows the rules catch 9 of the examiner's 10 REPLACE copies (all but
// AD-073, a re-worded question, which no text rule can see) and the one-constant examples CD-060, ITF-044 and IN-061; they
// raise no flag on shared stems ("Find the area of the region bounded by …", "Solve the differential equation …").
// The Python mirror used for the calibration is outputs/c12-analysis/dedup1/guardnorm.py + guardsim.py.
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { class12MathsBank } from "./index";

/**
 * Pairs that a rule flags but that are NOT copies, each with the reason. Exact ids, both orders accepted.
 * Add an entry only after reading both rows; never allowlist a pair whose maths is the same.
 */
export const ALLOWLIST: ReadonlyArray<{ authored: string; other: string; reason: string }> = [
  {
    authored: "C12M-LT-IN-022",
    other: "C12M-PYQ-2026-65-7-2-32",
    reason:
      "core 92: ∫₀^{π/2} sin²x/(sin x + cos x) dx vs the PYQ's ∫₀^{π/2} sin²x/(1 + sin x cos x) dx — different denominators, different method (the authored row needs sin x + cos x = √2 sin(x + π/4)); only the symbols overlap",
  },
  {
    authored: "C12M-LT-IN-901",
    other: "C12M-EXEMP-7-33",
    reason:
      "core 92: ∫₀^π x sin x/(3 + cos²x) dx vs the Exemplar's ∫₀^π x sin x cos²x dx — a quotient that needs tan⁻¹ against a product that needs a power rule; only the x sin x … cos²x symbols overlap",
  },
];

const SYM: Array<[string, string]> = [
  ["\\pi", "π"], ["\\theta", "θ"], ["\\alpha", "α"], ["\\beta", "β"], ["\\gamma", "γ"], ["\\lambda", "λ"], ["\\mu", "μ"],
  ["\\infty", "∞"], ["\\cdot", "·"], ["\\times", "×"], ["\\leq", "≤"], ["\\le", "≤"], ["\\geq", "≥"], ["\\ge", "≥"],
  ["\\neq", "≠"], ["\\ne", "≠"], ["\\in", "∈"], ["\\rightarrow", "→"], ["\\to", "→"], ["\\int", "∫"], ["\\sqrt", "√"],
  ["\\pm", "±"], ["\\cap", "∩"], ["\\cup", "∪"], ["\\imath", "i"], ["\\jmath", "j"], ["\\phi", "φ"], ["\\omega", "ω"],
  ["\\sigma", "σ"], ["\\delta", "δ"], ["\\Delta", "δ"],
];
const SUP_FROM = "⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿ₀₁₂₃₄₅₆₇₈₉";
const SUP_TO = "0123456789-+n0123456789";
const STOP = new Set(
  ("a an the of to in on at by for with and or is are be as if then that this these those its it from into find evaluate show " +
    "prove write express determine compute calculate obtain using use given such which where when whose what how hence also " +
    "following value values equal equals equation integral integrals integrate respect simplest form function functions " +
    "definite indefinite property properties differentiate derivative area region bounded enclosed curve curves line lines " +
    "parabola circle ellipse between axis lies interval intervals point points answer question questions based information above below").split(" "),
);
const KEEP = new Set("sin cos tan cot sec cosec log ln exp adj det max min lim".split(" "));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function plain(s: string): string {
  let t = s.replace(/\\[()[\]]/g, "");
  t = t.replace(/\\(left|right|limits|nolimits|displaystyle|big|Big|bigg|Bigg|quad|qquad)\b/g, "");
  t = t.replace(/\\[,;:! ]/g, " ");
  t = t.replace(/\\(mathbf|mathrm|mathit|boldsymbol|text|textbf|operatorname|vec|hat|bar|overline|overrightarrow)\b/g, "");
  t = t.replace(/\\d?frac\b/g, "");
  for (const [k, v] of SYM) t = t.replace(new RegExp(esc(k) + "(?![a-zA-Z])", "g"), v);
  t = t.replace(/\\([a-zA-Z]+)/g, "$1");
  t = Array.from(t, (c) => {
    const i = SUP_FROM.indexOf(c);
    return i >= 0 ? SUP_TO[i] : c;
  }).join("");
  t = t.replace(/−/g, "-").replace(/–/g, "-").replace(/∣/g, "|").replace(/ˆ/g, "").replace(/̂/g, "");
  t = t.replace(/\^/g, "").replace(/_/g, "");
  return t.toLowerCase();
}
export function norm(s: string): string {
  return plain(s).replace(/[\s{}()[\],.:;?!'"`]/gu, "");
}
export function core(s: string): string {
  const toks = plain(s).replace(/x-axis/g, "ẋ").replace(/y-axis/g, "ẏ").match(/[a-z]+|[^a-z\s]/gu) ?? [];
  const out: string[] = [];
  for (const tk of toks) {
    if (/^[a-z]+$/.test(tk)) {
      if (KEEP.has(tk)) { out.push(tk); continue; }
      if (STOP.has(tk) || tk.length >= 3) continue;
      if (tk === "dx" || tk === "dy" || tk === "dt") continue;
    }
    out.push(tk);
  }
  return out.join("").replace(/[{}()[\],.:;?!'"`]/gu, "").replace(/∫\//g, "∫1/").replace(/∫/g, "");
}
const OPS = new Set(Array.from("=+/|√<>≤≥×·∈"));
/** a core worth comparing for equality: carries an operator and ≥ 3 non-digits ("cos⁻¹x" or "A = {1, 2, 3}" alone is not maths enough) */
const hasOp = (c: string) => Array.from(c).some((ch) => OPS.has(ch)) && c.replace(/\d/g, "").length >= 3;
const TRIG: Array<[string, string]> = [["cosec", "\u0001"], ["sec", "\u0002"], ["cos", "\u0003"], ["sin", "\u0004"], ["cot", "\u0005"], ["tan", "\u0006"]];
const TRIG_BACK: Array<[string, string]> = [["\u0001", "sec"], ["\u0002", "cosec"], ["\u0003", "sin"], ["\u0004", "cos"], ["\u0005", "tan"], ["\u0006", "cot"]];
const tTrig = (c: string) => {
  let t = c;
  for (const [a, b] of TRIG) t = t.split(a).join(b);
  for (const [a, b] of TRIG_BACK) t = t.split(a).join(b);
  return t;
};
const XY: Record<string, string> = { x: "y", y: "x", ẋ: "ẏ", ẏ: "ẋ" };
const tXY = (c: string) => Array.from(c, (ch) => XY[ch] ?? ch).join("");
/** mirrors of a core: sin↔cos, tan↔cot, sec↔cosec; x↔y (with the x- and y-axis); both */
const swaps = (c: string) => [tTrig(c), tXY(c), tTrig(tXY(c))];

/** rapidfuzz `fuzz.ratio`: Indel similarity in [0, 100] on code points. */
export function ratio(a: string, b: string): number {
  const A = Array.from(a), B = Array.from(b);
  if (A.length + B.length === 0) return 100;
  let prev = new Array<number>(B.length + 1).fill(0);
  for (let i = 1; i <= A.length; i++) {
    const cur = new Array<number>(B.length + 1).fill(0);
    for (let j = 1; j <= B.length; j++) cur[j] = A[i - 1] === B[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return (200 * prev[B.length]) / (A.length + B.length);
}
/** Upper bound on ratio from character counts alone (LCS ≤ Σ min counts); lets the guard skip most pairs cheaply. */
function histBound(ha: Map<string, number>, la: number, hb: Map<string, number>, lb: number): number {
  let common = 0;
  for (const [c, n] of ha) common += Math.min(n, hb.get(c) ?? 0);
  return la + lb === 0 ? 100 : (200 * common) / (la + lb);
}
const hist = (s: string) => {
  const m = new Map<string, number>();
  for (const c of Array.from(s)) m.set(c, (m.get(c) ?? 0) + 1);
  return m;
};

interface Feat { n: string; c: string; nm: string; stem: string | null; branch: string; nl: number; cl: number; nh: Map<string, number>; ch: Map<string, number> }
function feats(q: string): Feat {
  const n = norm(q), c = core(q);
  const i = n.lastIndexOf("iii");
  return {
    n, c, nm: n.replace(/\d+/g, "#"), stem: i > 40 ? n.slice(0, i) : null, branch: i > 40 ? n.slice(i) : n,
    nl: Array.from(n).length, cl: Array.from(c).length, nh: hist(n), ch: hist(c),
  };
}
export const RAW = 96, RAWCORE = 85, CORE = 92, MINC = 10, MINEQ = 6;

/** The rules that fire for one pair (empty = not a copy). */
export function judge(a: Feat, b: Feat): string[] {
  if (a.stem !== null && a.stem === b.stem) return a.branch === b.branch ? ["pair-identical-branch"] : [];
  if (a.n === b.n) return ["exact"];
  const why: string[] = [];
  const minN = Math.min(a.nl, b.nl), maxN = Math.max(a.nl, b.nl);
  const minC = Math.min(a.cl, b.cl), maxC = Math.max(a.cl, b.cl);
  // ratio ≤ 200·min/(min+max), so length alone rules most pairs out before any LCS is computed
  const rawPossible = (200 * minN) / (minN + maxN) >= RAW && histBound(a.nh, a.nl, b.nh, b.nl) >= RAW;
  const corePossible = (200 * minC) / (minC + maxC) >= Math.min(RAWCORE, CORE) && histBound(a.ch, a.cl, b.ch, b.cl) >= Math.min(RAWCORE, CORE);
  const cr = corePossible ? ratio(a.c, b.c) : 0;
  if (rawPossible && cr >= RAWCORE) {
    const r = ratio(a.n, b.n);
    if (r >= RAW) why.push(`raw${r.toFixed(0)}+core${cr.toFixed(0)}`);
  }
  if (minC >= MINEQ && a.c === b.c && hasOp(a.c)) why.push("core=");
  else if (minC >= MINC && cr >= CORE) why.push(`core${cr.toFixed(0)}`);
  if (minC >= MINEQ && a.c !== b.c && hasOp(a.c) && swaps(b.c).includes(a.c)) why.push("swap=");
  if (a.nl >= 20 && a.nm === b.nm) {
    const x = a.n.match(/\d+/g) ?? [], y = b.n.match(/\d+/g) ?? [];
    if (x.filter((v, k) => v !== y[k]).length <= 1) why.push("oneconst=");
  }
  return why;
}

export interface Hit { authored: string; other: string; rules: string[] }
/** Every (authored row, other row) pair that a rule flags; authored–authored pairs are reported once. */
export function findCopies(rows: readonly CanonicalQuestion[]): Hit[] {
  const F = rows.map((q) => feats(q.questionText ?? ""));
  const hits: Hit[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].questionProvenance !== "authored") continue;
    for (let j = 0; j < rows.length; j++) {
      if (j === i) continue;
      if (rows[j].questionProvenance === "authored" && j < i) continue; // authored pair already seen from the other side
      const rules = judge(F[i], F[j]);
      if (rules.length) hits.push({ authored: rows[i].id, other: rows[j].id, rules });
    }
  }
  return hits;
}
const allowed = (h: Hit) =>
  ALLOWLIST.some((e) => (e.authored === h.authored && e.other === h.other) || (e.authored === h.other && e.other === h.authored));

describe("Class 12 Maths authored originality guard", () => {
  const hits = findCopies(class12MathsBank);

  it("no authored row copies an official row or another authored row (exact, near-copy, mirrored or one-constant)", () => {
    const bad = hits.filter((h) => !allowed(h)).map((h) => `${h.authored} ~ ${h.other} [${h.rules.join(", ")}]`);
    expect(bad, `${bad.length} copies:\n${bad.join("\n")}`).toEqual([]);
  });

  it("every allowlist entry names two real rows, has a reason, and is still flagged (a stale entry must be removed)", () => {
    const ids = new Set(class12MathsBank.map((q) => q.id));
    for (const e of ALLOWLIST) {
      expect(ids.has(e.authored) && ids.has(e.other), `${e.authored} / ${e.other} not in the bank`).toBe(true);
      expect(e.reason.length).toBeGreaterThan(20);
      expect(hits.some((h) => allowed(h) && [h.authored, h.other].includes(e.authored) && [h.authored, h.other].includes(e.other)), `${e.authored} ~ ${e.other} no longer flagged`).toBe(true);
    }
  });

  it("self-test: planted copies fail and legitimate shared stems pass", () => {
    const base = { classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "x", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying", answer: "", solutionSteps: [], finalAnswer: "", isCompetencyBased: false } as unknown as CanonicalQuestion;
    const off = (id: string, questionText: string) => ({ ...base, id, questionText }) as CanonicalQuestion;
    const auth = (id: string, questionText: string) => ({ ...base, id, questionText, questionProvenance: "authored" }) as CanonicalQuestion;
    const flagged = (o: string, a: string) => findCopies([off("OFF", o), auth("AUTH", a)]).length > 0;
    // verbatim, re-worded stem around the same maths, KaTeX vs Unicode
    expect(flagged("Evaluate : \\(\\int\\limits_{-1}^{2} |x^{3} - x|\\,dx\\)", "Evaluate \\(\\int_{-1}^{2} |x^{3} - x|\\,dx\\).")).toBe(true);
    expect(flagged("Find the integral of 1/(sin x cos³x) with respect to x.", "Find: ∫ dx/(sin x cos³x)")).toBe(true);
    // one constant changed; a mirrored copy (sin ↔ cos); x and y swapped
    expect(flagged("Find \\(\\frac{dy}{dx}\\) if x² + xy + y² = 100.", "Find \\(\\frac{dy}{dx}\\) if x² + xy + y² = 7.")).toBe(true);
    expect(flagged("Using the properties of definite integrals, evaluate \\(\\int_{0}^{\\pi /2} \\cos ^{2}x\\,dx\\).", "Using a property of definite integrals, evaluate \\(\\int_{0}^{\\pi/2} \\sin^{2} x\\,dx\\).")).toBe(true);
    expect(flagged("If x = \\(e^{t}\\) sin t and y = \\(e^{t}\\) cos t, find \\(\\frac{d^{2}y}{dx^{2}}\\) at t = 0.", "If \\(x = e^{t} \\cos t\\) and \\(y = e^{t} \\sin t\\), find \\(\\frac{d^{2}y}{dx^{2}}\\) at t = 0.")).toBe(true);
    // shared stems with different maths are NOT copies
    expect(flagged("Using integration, find the area of the region bounded by the parabola y² = 8x and the line x = 2.", "Using integration, find the area of the region bounded by the parabola x² = 6y and the line y = 3x.")).toBe(false);
    expect(flagged("Solve the differential equation : y dx + (x − y²) dy = 0.", "Solve the differential equation \\((y + \\sqrt{xy})\\,dx = x\\,dy\\).")).toBe(false);
    expect(flagged("The integrating factor of the differential equation \\(\\frac{dy}{dx}\\) + (2/x)y = 0, x ≠ 0 is :", "The integrating factor of the differential equation sin x cos x \\(\\frac{dy}{dx}\\) + y = tan²x is")).toBe(false);
    expect(flagged("Using integration, find the area of the region in the first quadrant bounded by the parabola x² = 2y, the line x + y = 4 and the x-axis.", "Using integration, find the area of the region in the first quadrant bounded by the parabola y² = 2x, the line x + y = 4 and the x-axis.")).toBe(false); // not a mirror: the axis does not swap
    expect(flagged("Let A = {1, 2, 3}. Then the number of equivalence relations containing (1, 2) is", "Let A = {1, 2, 3}. Find the number of symmetric relations on A that contain the ordered pair (1, 2).")).toBe(false);
    // internal-choice pair: same stem, different (iii) branch is legitimate; an identical branch is not
    const stem = "A shop sells pens at ₹x and pencils at ₹y. Monday's sales of 3 pens and 4 pencils earned ₹50 and Tuesday's sales of 2 pens and 5 pencils earned ₹47. (i) Form the equations. (ii) Find |A|. ";
    const pair = [auth("P-a", stem + "(iii)(a) Find A⁻¹."), auth("P-b", stem + "(iii)(b) Find x and y.")];
    expect(findCopies(pair)).toEqual([]);
    expect(findCopies([auth("Q-a", stem + "(iii)(a) Find A⁻¹."), auth("Q-b", stem + "(iii)(a) Find A⁻¹.")]).length).toBe(1);
    // the allowlist does not hide a real copy
    expect(allowed({ authored: "AUTH", other: "OFF", rules: ["exact"] })).toBe(false);
  });
});
