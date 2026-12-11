// @vitest-environment node
// C12-AMATH-AUTHORED-1 (11 Dec 2026): Applied Mathematics (241) authored rows must not copy official rows (241 PYQ/SQP, every 041
// row — NCERT, Exemplar, PYQ, SQP and the 041 authored rows — and the NCERT/Exemplar solved-example fixture), or each other.
// The rules and their thresholds are those of ../maths/authoredOriginality.guard.test.ts (C12-AUTHORED-DEDUP-1), copied here so
// that importing that test file does not re-run its suites: exact, raw ≥ 96 with core ≥ 85, core=, core ≥ 92, swap=, oneconst=,
// identity=, domain= and lettered= (see the header there and AUTHORING_RULES.md for each rule). The 041 files are read only.
// 241-specific: only rows of this folder whose questionProvenance is "authored" are checked (the 041 authored rows have their own
// guard); internal-choice siblings ("(iii)(a)" / "(iii)(b)") that share their whole stem are compared on the branch only.
// Calibration (asserted below): a verbatim official 241 question, the same question with one constant changed, and an official
// question re-dressed in KaTeX are caught; shared 241 stems ("Fit a straight-line trend by the method of least squares …",
// "Calculate the EMI …") with different data are not.
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { NCERT_EXEMPLAR_REFERENCE } from "../maths/__fixtures__/ncertExemplarReference";
import { class12MathsBank } from "../maths/index";
import { class12AppliedMathsBank } from "./index";

/** Pairs that a rule flags but that are NOT copies, each with the reason (exact ids, both orders accepted). */
export const ALLOWLIST: ReadonlyArray<{ authored: string; other: string; reason: string }> = [];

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
export function findCopies(rows: readonly CanonicalQuestion[], reference: ReadonlyArray<{ src: string; core: string }> = [], mine: (q: CanonicalQuestion) => boolean = (q) => q.questionProvenance === "authored"): Hit[] {
  const F = rows.map((q) => feats(q.questionText ?? ""));
  const R = reference.map((r) => feats(r.core));
  const hits: Hit[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (!mine(rows[i])) continue;
    for (let j = 0; j < R.length; j++) {
      const rules = judgeRef(F[i], R[j]);
      if (rules.length) hits.push({ authored: rows[i].id, other: reference[j].src, rules });
    }
  }
  for (let i = 0; i < rows.length; i++) {
    if (!mine(rows[i])) continue;
    for (let j = 0; j < rows.length; j++) {
      if (j === i) continue;
      if (mine(rows[j]) && j < i) continue; // authored pair already seen from the other side
      const rules = judge(F[i], F[j]);
      if (rules.length) hits.push({ authored: rows[i].id, other: rows[j].id, rules });
    }
  }
  return hits;
}
const allowed = (h: Hit) =>
  ALLOWLIST.some((e) => (e.authored === h.authored && e.other === h.other) || (e.authored === h.other && e.other === h.authored));
const isMine = (q: CanonicalQuestion) => q.questionProvenance === "authored" && q.id.startsWith("C12A-LT-");

describe("Class 12 Applied Maths (241) authored originality guard (text)", () => {
  const rows = [...class12AppliedMathsBank, ...class12MathsBank];
  const hits = findCopies(rows, NCERT_EXEMPLAR_REFERENCE, isMine);

  it("no 241 authored row copies an official 241 row, a 041 row, an NCERT/Exemplar solved example or another authored row", () => {
    const bad = hits.filter((h) => !allowed(h)).map((h) => `${h.authored} ~ ${h.other} [${h.rules.join(", ")}]`);
    expect(bad, `${bad.length} copies:\n${bad.join("\n")}`).toEqual([]);
    expect(rows.filter(isMine).length).toBeGreaterThan(400);
  });

  it("every allowlist entry is still flagged and has a reason", () => {
    for (const e of ALLOWLIST) {
      expect(e.reason.length).toBeGreaterThan(20);
      expect(hits.some((h) => allowed(h) && [h.authored, h.other].includes(e.authored) && [h.authored, h.other].includes(e.other))).toBe(true);
    }
  });

  it("calibration: planted copies of official 241 rows are caught; shared 241 stems with new data pass", () => {
    const byId = new Map(class12AppliedMathsBank.map((q) => [q.id, q]));
    const auth = (id: string, questionText: string, topicKey = "c12-amath-emi") =>
      ({ id, questionText, topicKey, classLevel: "12", subject: "Maths", subtopic: "x", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying", questionProvenance: "authored" }) as unknown as CanonicalQuestion;
    const flagged = (offId: string, text: string, topic?: string) => findCopies([byId.get(offId)!, auth("C12A-LT-EMI-999", text, topic)], [], isMine).length > 0;
    // verbatim (official 2025 Q31) and one constant changed (7.5% → 8.5%)
    expect(flagged("C12A-PYQ-2025-465-31", "Calculate EMI under Flat-Rate System for a loan of ₹ 5,00,000 with 7.5% annual interest rate for 5 years.")).toBe(true);
    expect(flagged("C12A-PYQ-2025-465-31", "Calculate EMI under Flat-Rate System for a loan of ₹ 5,00,000 with 8.5% annual interest rate for 5 years.")).toBe(true);
    // an official determinant re-dressed (2026 Q4, |1 2 3; 4 5 6; 7 8 9|)
    expect(flagged("C12A-PYQ-2026-465-4", "Evaluate \\(\\begin{vmatrix} 1 & 2 & 3 \\\\ 4 & 5 & 6 \\\\ 7 & 8 & 9 \\end{vmatrix}\\).", "c12-amath-determinants")).toBe(true);
    // shared stems with new data are not copies
    expect(flagged("C12A-PYQ-2025-465-31", "Calculate the EMI under the flat-rate system for a loan of ₹ 3,60,000 at 9% annual interest for 3 years, after a down payment of ₹40,000.")).toBe(false);
    expect(flagged("C12A-PYQ-2022-465-SET4-8", "Fit a straight line trend by the method of least squares and find the trend value for the year 2027 for the following data : Year : 2018, 2019, 2020, 2021, 2022; Sales : 41, 45, 44, 50, 53", "c12-amath-time-series")).toBe(false);
  });
});
