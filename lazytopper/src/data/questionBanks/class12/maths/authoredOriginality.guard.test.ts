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
//   identity=  rule 4: one core equals (or, ratio ≥ 92, nearly equals) the other after ONE identity rewrite that leaves the
//              mathematics unchanged: tan² ↔ sec² − 1, cot² ↔ cosec² − 1, sin² ↔ 1 − cos², cos⁻¹ ↔ sin⁻¹, cot⁻¹ ↔ tan⁻¹,
//              cosec⁻¹ ↔ sec⁻¹ (the π/2 complement), 1 + tan² → sec², sec² − 1 → tan² … (see IDENTITIES);
//   domain=    rule 2 (interval only): the cores are equal once domain clauses ("0 < x < π/2", "x > 0", "x ∈ R") and a
//              leading "y =" are removed, so only the interval differs;
//   lettered=  rule 4: the other row states a LETTERED general result (parameters a, b, c, k, m, n, p, q, λ) and this row is
//              that result with numbers put in for the letters (letters and numbers both masked, the masks equal).
// ratio = rapidfuzz-style Indel similarity, 200·LCS/(|a| + |b|).
//
// ROUND 2 (11 Dec 2026, examiner review D): the official rows in the bank are exercises, PYQs and SQPs, so NCERT and
// Exemplar SOLVED EXAMPLES were invisible to this guard, and four copies came from them. Every authored row is now ALSO
// compared with __fixtures__/ncertExemplarReference.ts (the maths core of every NCERT solved example and exercise and every
// Exemplar solved example; test-only, never imported by a served path) under the same rules. Because the fixture is a
// machine-extracted core without prose, the comparison runs on "flat" cores (the core with "/" removed, since the PDF text
// layer loses fraction bars) and the raw-text rule does not apply. Rule 4 is mechanical only where a string rewrite can
// express it; the rest of rule 4 is written down in AUTHORING_RULES.md next to this file.
// Internal-choice rows ("(iii)(a)" / "(iii)(b)") that share their whole stem are compared on the branch only.
// Calibration (11 Dec 2026): on the original batch-2A rows the rules catch 9 of the examiner's 10 REPLACE copies (all but
// AD-073, a re-worded question, which no text rule can see) and the one-constant examples CD-060, ITF-044 and IN-061; they
// raise no flag on shared stems ("Find the area of the region bounded by …", "Solve the differential equation …").
// The Python mirror used for the calibration is outputs/c12-analysis/dedup1/guardnorm.py + guardsim.py.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { NCERT_EXEMPLAR_COVERAGE, NCERT_EXEMPLAR_REFERENCE } from "./__fixtures__/ncertExemplarReference";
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
    authored: "C12M-LT-IN-022",
    other: "NCERT-7-10-2",
    reason:
      "fixture core 97 (the PDF text layer drops the radicals): NCERT 7.10-2 is ∫₀^{π/2} √sin x/(√sin x + √cos x) dx (bank row C12M-NCERT-7-10-2), where 2I = ∫ 1 dx; the authored row's sin²x/(sin x + cos x) gives 2I = ∫ dx/(sin x + cos x), a different integral and method",
  },
  {
    authored: "C12M-LT-ITF-002",
    other: "C12M-NCERT-5-5.3-9",
    reason:
      "domain=: same expression sin⁻¹(2x/(1 + x²)), different task — the authored MCQ asks for the DOMAIN (|2x/(1 + x²)| ≤ 1 for all real x), NCERT 5.3-9 asks for dy/dx; no step of the NCERT solution answers the authored question",
  },
  {
    authored: "C12M-LT-ITF-002",
    other: "NCERT-5-3-9",
    reason: "the fixture copy of NCERT 5.3-9 (same pair as C12M-NCERT-5-5.3-9 above): domain question vs derivative question",
  },
  {
    authored: "C12M-LT-ITF-002",
    other: "C12M-NCERT-5-5.3-13",
    reason:
      "identity= (sin⁻¹ ↔ cos⁻¹): NCERT 5.3-13 differentiates cos⁻¹(2x/(1 + x²)); the authored MCQ asks for the domain of sin⁻¹(2x/(1 + x²)) — a different task, not the NCERT item rewritten",
  },
  {
    authored: "C12M-LT-ITF-002",
    other: "NCERT-5-3-13",
    reason: "the fixture copy of NCERT 5.3-13 (same pair as C12M-NCERT-5-5.3-13 above): domain question vs derivative question",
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
/** The maths tokens of a text, in order (English words, dx/dy/dt dropped). `keepA` keeps the letter "a" where it stands next
 *  to a symbol (a parameter, as in "a² + b²"), not where it is the article; the plain core drops it everywhere. */
function coreToks(s: string, keepA = false): string[] {
  const toks = plain(s).replace(/x-axis/g, "ẋ").replace(/y-axis/g, "ẏ").match(/[a-z]+|[^a-z\s]/gu) ?? [];
  const out: string[] = [];
  toks.forEach((tk, k) => {
    if (/^[a-z]+$/.test(tk)) {
      if (KEEP.has(tk)) { out.push(tk); return; }
      if (keepA && tk === "a" && [toks[k - 1], toks[k + 1]].some((n) => n !== undefined && /[=+\-−^/()·×≤≥<>|√\d]/.test(n))) { out.push(tk); return; }
      if (STOP.has(tk) || tk.length >= 3) return;
      if (tk === "dx" || tk === "dy" || tk === "dt") return;
    }
    out.push(tk);
  });
  return out;
}
const tidy = (j: string) => j.replace(/[{}()[\],.:;?!'"`]/gu, "").replace(/∫\//g, "∫1/").replace(/∫/g, "");
export function core(s: string): string {
  return tidy(coreToks(s).join(""));
}
/** core without fraction bars: the PDF text layer of the reference fixture loses them, so fixture comparisons use this */
export const flat = (c: string) => c.replace(/\//g, "");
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

/** Rule 4 (mechanical part): rewrites that leave the mathematics unchanged. Each is applied ONCE to a core (every occurrence). */
export const IDENTITIES: ReadonlyArray<[RegExp, string]> = [
  [/1\+tan2/g, "sec2"], [/sec2-1/g, "tan2"], [/1\+cot2/g, "cosec2"], [/cosec2-1/g, "cot2"],
  [/1-sin2/g, "cos2"], [/1-cos2/g, "sin2"],
  [/(?<!co)tan2/g, "sec2"], [/(?<!co)sec2/g, "tan2"], [/cot2/g, "cosec2"], [/cosec2/g, "cot2"],
  [/sin-1/g, "cos-1"], [/cos-1/g, "sin-1"], [/tan-1/g, "cot-1"], [/cot-1/g, "tan-1"], [/(?<!co)sec-1/g, "cosec-1"], [/cosec-1/g, "sec-1"],
];
/** Rule 2 (interval only): the flat core with its DOMAIN clauses removed, and a leading "y =" / "f(x) =". A domain clause is
 *  a clause (cut at commas, brackets and prose words) made only of numbers, π, signs, an inequality or ∈ and ONE variable:
 *  "0 < x < π/2", "x > 0", "|x| < 1", "x ∈ R". A constraint such as "3x + 2y ≥ 12" (two variables) is kept. */
export function undomain(s: string): string {
  const toks = plain(s).match(/[a-z]+|[^a-z\s]/gu) ?? [];
  const parts: string[] = [];
  for (const tk of toks) {
    if (/^[a-z]+$/.test(tk) && !KEEP.has(tk) && (STOP.has(tk) || tk.length >= 3)) parts.push("¦");
    else if (tk === "dx" || tk === "dy" || tk === "dt") continue;
    else parts.push(/^[,;:()[\]{}]$/.test(tk) ? "¦" : tk);
  }
  const keep = parts.join("").split("¦").filter((c) => {
    const v = c.replace(/[.!?'"`]/g, "");
    return !(/[<>≤≥≠∈]/.test(v) && /^[-+\dπ./|<>≤≥≠∈xytr]+$/.test(v) && new Set(v.match(/[xyt]/g) ?? []).size === 1);
  });
  return tidy(keep.join("")).replace(/\//g, "").replace(/^(y|fx)=/, "");
}
const rewrites = (c: string) => IDENTITIES.map(([re, to]) => c.replace(re, to)).filter((v) => v !== c);
/** Rule 4 (lettered result): numbers and parameter letters masked alike. Returns [mask, number of letters masked]. */
const PARAM = /^[abcmnpqλ]$/; // not k (k̂), i, j
function letteredMask(s: string): [string, number] {
  const letters = new Set<string>();
  // a single capital letter names a matrix, a point or an event, never a parameter
  const m = coreToks(s.replace(/(?<![A-Za-z\\])[A-Z](?![A-Za-z])/g, "Ⓜ"), true).map((tk) => {
    if (/^\d+$/.test(tk)) return "#";
    if (PARAM.test(tk)) { letters.add(tk); return "#"; }
    if (/^[abcmnpq][xyzt]$/.test(tk)) { letters.add(tk[0]); return "#" + tk[1]; } // "ax" in e^{ax}
    return tk;
  });
  return [tidy(m.join("")).replace(/\//g, "").replace(/#+/g, "#"), letters.size];
}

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

interface Feat {
  n: string; c: string; nm: string; stem: string | null; branch: string; nl: number; cl: number; nh: Map<string, number>; ch: Map<string, number>;
  f: string; fl: number; fh: Map<string, number>; rw: string[]; lm: string; ln: number; ud: string;
}
function feats(q: string): Feat {
  const n = norm(q), c = core(q), f = flat(c);
  const i = n.lastIndexOf("iii");
  const [lm, ln] = letteredMask(q);
  return {
    n, c, nm: n.replace(/\d+/g, "#"), stem: i > 40 ? n.slice(0, i) : null, branch: i > 40 ? n.slice(i) : n,
    nl: Array.from(n).length, cl: Array.from(c).length, nh: hist(n), ch: hist(c),
    f, fl: Array.from(f).length, fh: hist(f), rw: [...rewrites(f), ...rewrites(undomain(q))], lm, ln, ud: undomain(q),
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
  why.push(...rule4(a, b));
  return why;
}

/** worth an identity comparison: an operator, or a function applied to more than a bare variable ("x tan²x", not "sec⁻¹x") */
const mathy = (c: string) => hasOp(c) || c.replace(/(cosec|sec|sin|cos|tan|cot|log)(-1|\d)?/g, "").length >= 2;
/** Rule 4 for a pair (either side may be the rewritten or the lettered one). */
function rule4(a: Feat, b: Feat): string[] {
  const why: string[] = [];
  if (a.f !== b.f && Math.min(a.fl, b.fl) >= MINEQ) {
    const hit = (x: Feat, y: Feat) => x.rw.some((v) => v === y.f || v === y.ud || (Array.from(v).length >= MINC && y.fl >= MINC && ratio(v, y.f) >= CORE));
    if (mathy(a.f) && (hit(a, b) || hit(b, a))) why.push("identity=");
  }
  // a general RESULT carries at least two parameters (a "find k" question with one unknown letter is not a lettered result)
  const lett = (x: Feat, y: Feat) => x.ln >= 2 && x.ln > y.ln && x.lm === y.lm && Array.from(x.lm).length >= 12 && hasOp(x.lm);
  if (a.f !== b.f && (lett(a, b) || lett(b, a))) why.push("lettered=");
  if (a.f !== b.f && a.ud === b.ud && Array.from(a.ud).length >= MINEQ && mathy(a.ud) && (a.ud !== a.f || b.ud !== b.f)) why.push("domain=");
  return why;
}

/** The rules that fire for an authored row against a reference-fixture core (no prose on that side, so no raw rule). */
export function judgeRef(a: Feat, r: Feat): string[] {
  const why: string[] = [];
  const minF = Math.min(a.fl, r.fl), maxF = Math.max(a.fl, r.fl);
  if (minF >= MINEQ && a.f === r.f && hasOp(a.f)) why.push("ref-core=");
  else if (minF >= MINC && (200 * minF) / (minF + maxF) >= CORE && histBound(a.fh, a.fl, r.fh, r.fl) >= CORE) {
    const cr = ratio(a.f, r.f);
    if (cr >= CORE) why.push(`ref-core${cr.toFixed(0)}`);
  }
  if (minF >= MINEQ && a.f !== r.f && hasOp(a.f) && swaps(r.f).includes(a.f)) why.push("ref-swap=");
  if (a.fl >= 12 && a.f !== r.f && a.f.replace(/\d/g, "").length >= 6 && hasOp(a.f) && a.f.replace(/\d+/g, "#") === r.f.replace(/\d+/g, "#")) {
    const x = a.f.match(/\d+/g) ?? [], y = r.f.match(/\d+/g) ?? [];
    if (x.length === y.length && x.filter((v, k) => v !== y[k]).length <= 1) why.push("ref-oneconst=");
  }
  why.push(...rule4(a, r).map((w) => "ref-" + w));
  return why;
}

export interface Hit { authored: string; other: string; rules: string[] }
/** Every (authored row, other row or reference core) pair that a rule flags; authored–authored pairs are reported once. */
export function findCopies(rows: readonly CanonicalQuestion[], reference: ReadonlyArray<{ src: string; core: string }> = []): Hit[] {
  const F = rows.map((q) => feats(q.questionText ?? ""));
  const R = reference.map((r) => feats(r.core));
  const hits: Hit[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].questionProvenance !== "authored") continue;
    for (let j = 0; j < R.length; j++) {
      const rules = judgeRef(F[i], R[j]);
      if (rules.length) hits.push({ authored: rows[i].id, other: reference[j].src, rules });
    }
  }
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
  const hits = findCopies(class12MathsBank, NCERT_EXEMPLAR_REFERENCE);

  it("no authored row copies an official row or another authored row (exact, near-copy, mirrored or one-constant)", () => {
    const bad = hits.filter((h) => !allowed(h)).map((h) => `${h.authored} ~ ${h.other} [${h.rules.join(", ")}]`);
    expect(bad, `${bad.length} copies:\n${bad.join("\n")}`).toEqual([]);
  });

  it("every allowlist entry names two real rows, has a reason, and is still flagged (a stale entry must be removed)", () => {
    const ids = new Set([...class12MathsBank.map((q) => q.id), ...NCERT_EXEMPLAR_REFERENCE.map((r) => r.src)]);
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

  it("rule 4 self-test: identity rewrites and lettered general results are copies; an honest second change is not", () => {
    const base = { classLevel: "12", subject: "Maths", topicKey: "c12-math-integrals", subtopic: "x", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying", answer: "", solutionSteps: [], finalAnswer: "", isCompetencyBased: false } as unknown as CanonicalQuestion;
    const off = (id: string, questionText: string) => ({ ...base, id, questionText }) as CanonicalQuestion;
    const auth = (id: string, questionText: string) => ({ ...base, id, questionText, questionProvenance: "authored" }) as CanonicalQuestion;
    const flagged = (o: string, a: string) => findCopies([off("OFF", o), auth("AUTH", a)]).length > 0;
    // tan² = sec² − 1 (the IN-015 disguise of NCERT 7.6-12); cos⁻¹u = π/2 − sin⁻¹u
    expect(flagged("Find ∫ x sec²x dx.", "Find ∫ x tan²x dx.")).toBe(true);
    expect(flagged("Find ∫ x sec²x dx.", "Find ∫ x tan²x dx, 0 < x < π/2.")).toBe(true);
    // only the interval changed (rule 2)
    expect(flagged("Write cos⁻¹((1 − x²)/(1 + x²)), 0 < x < 1, in the simplest form.", "Write cos⁻¹((1 − x²)/(1 + x²)), x < 0, in the simplest form.")).toBe(true);
    expect(flagged("Find ∫ (1 + tan²x)/(1 + tan x) dx.", "Find ∫ sec²x/(1 + tan x) dx.")).toBe(true);
    expect(flagged("If y = sin⁻¹(3x − 4x³), find dy/dx for −1/2 < x < 1/2.", "If y = cos⁻¹(3x − 4x³), find dy/dx for −1/2 < x < 1/2.")).toBe(true);
    // a lettered result with numbers put in
    expect(flagged("If y = a e^{mx} + b e^{−mx}, show that d²y/dx² − m²y = 0.", "If y = 2e^{3x} + 5e^{−3x}, show that d²y/dx² − 9y = 0.")).toBe(true);
    expect(flagged("Prove that y = a cos(log x) + b sin(log x) satisfies x²y₂ + xy₁ + y = 0.", "Prove that y = 3 cos(log x) + 4 sin(log x) satisfies x²y₂ + xy₁ + y = 0.")).toBe(true);
    // not copies: a second, independent change
    expect(flagged("Find ∫ x sec²x dx.", "Find ∫ x² tan x sec²x dx.")).toBe(false);
    expect(flagged("If y = a e^{mx} + b e^{−mx}, show that d²y/dx² − m²y = 0.", "If y = 2e^{3x} + 5e^{−x}, show that d²y/dx² − 2 dy/dx − 3y = 0.")).toBe(false);
    // a "find k" question is not a lettered result
    expect(flagged("Find k if the system kx + 3y = 5, 4x + 6y = 7 has a unique solution.", "Solve the system 2x + 3y = 5, 4x + 6y = 7.")).toBe(false);
  });

  it("reference fixture: the solved-example copies of round 1 are caught, and the fixture is test-only", () => {
    const base = { classLevel: "12", subject: "Maths", topicKey: "c12-math-differential-equations", subtopic: "x", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying", answer: "", solutionSteps: [], finalAnswer: "", isCompetencyBased: false, questionProvenance: "authored" } as unknown as CanonicalQuestion;
    const auth = (questionText: string) => [{ ...base, id: "AUTH", questionText } as CanonicalQuestion];
    // the round-1 DE-010: verbatim NCERT Chapter 9 Example 14 (not a bank row)
    expect(findCopies(auth("Find the general solution of \\(\\frac{dy}{dx}\\) − y = cos x."), NCERT_EXEMPLAR_REFERENCE).map((h) => h.other)).toContain("NCERT-9-Ex14");
    // NCERT Chapter 9 Example 16, x ↔ y mirrored
    expect(findCopies(auth("Find the general solution of x dy − (y + 2x²) dx = 0."), NCERT_EXEMPLAR_REFERENCE).map((h) => h.other)).toContain("NCERT-9-Ex16");
    // every chapter is present; stored never exceeds found
    expect(NCERT_EXEMPLAR_COVERAGE.length).toBe(13);
    for (const c of NCERT_EXEMPLAR_COVERAGE) {
      for (const k of ["ncertExamples", "ncertExercises", "exemplarExamples"] as const) expect(c[k][1]).toBeLessThanOrEqual(c[k][0]);
    }
    expect(new Set(NCERT_EXEMPLAR_REFERENCE.map((r) => r.src)).size).toBe(NCERT_EXEMPLAR_REFERENCE.length);
    // no served (non-test) source file imports the fixture
    const SRC = join(__dirname, "..", "..", "..", "..");
    const importers: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) { if (name !== "node_modules") walk(p); }
        else if (/\.(ts|tsx|mts|js|jsx)$/.test(name) && !/\.test\.tsx?$/.test(name) && /ncertExemplarReference/.test(readFileSync(p, "utf8")) && !/ncertExemplarReference\.ts$/.test(name))
          importers.push(relative(SRC, p));
      }
    };
    walk(SRC);
    expect(importers).toEqual([]);
  });
});
