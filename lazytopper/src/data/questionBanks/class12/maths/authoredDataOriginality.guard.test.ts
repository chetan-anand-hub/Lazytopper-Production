// @vitest-environment node
// C12-GUARDS-2 (11 Dec 2026): authored rows must not reuse the DATA of an official row — or duplicate the data of another
// authored row — even in new words.
//
// Examiner reviews of the authored Class 12 Maths batches kept finding copies that authoredOriginality.guard.test.ts (a TEXT
// guard) cannot see: the same lines, vectors, points, matrices, LPP constraint sets, probability triples, Bayes priors and
// likelihoods, curves and regions as an official row, wrapped in a new story or asked with a new task. This guard extracts the
// DATA ATOMS of every row's questionText (KaTeX and Unicode alike) and compares them, up to scale, sign and shift.
//
// Atom types (canonical keys; all exact rationals):
//   dir       a 3-vector written with î ĵ k̂, or the direction of a line, up to scale and sign (2î − 4ĵ + 6k̂ ≡ −î + 2ĵ − 3k̂).
//             Vectors along an axis are ignored; vectors made of 0 and ±1 only (î + ĵ − k̂) are WEAK: they count only next to
//             a substantive vector.
//   line3     a whole 3-D line, Cartesian ((4 − x)/2 = y/6 = (1 − z)/3, x = 2y = −3z) or vector (r = a + λb), as direction up to
//             scale and sign plus a canonical point, so any point of the line and any scaling of its ratios give the same key.
//   pt3       a 3-D point (exact), not made of 0 and ±1 only; ptset3: the shift-invariant shape of three or more 3-D points.
//   pt2set    (pair rule) 2-D points — corners, vertices, lettered vertices such as (k, 0): three or more shared, at least one off
//             the axes or lettered, and the shared points at least three quarters of the smaller set.
//   line2     a straight line in x, y (an equation, an inequality, or "the line through (a, b) and (c, d)"), up to scale, sign and
//             the side of the inequality; compared within its chapter family only (an LPP constraint is not an area boundary).
//   cset      an LPP row's whole set of two-variable constraint lines (x ≥ 0, y ≥ 0 dropped): the "whole constraint set".
//   curve     a curve of degree ≥ 2 in x, y, up to scale and sign; region: the set of curves and lines that bound a region.
//   matrix    a numeric matrix up to scale and sign (strong); matperm: the same up to transpose and row/column permutation
//             (substantive only); a 3-equation system contributes its coefficient matrix as a matperm. Matrices of 0 and ±1, and
//             2×2 matrices with a zero and at most two distinct sizes ([1 2; 0 1]), are commonplace and ignored.
//   midentity a matrix identity A² + pA + qI (= O): strong in a row that states it without a matrix ("If A² − 4A − 5I = O, find
//             A⁻¹" uses the PYQ's identity), substantive when the row gives its own matrix.
//   integral  a definite integral: integrand with its limits; limit: lim_{x→a} with its expression.
//   prior / lik / bayes   probability rows: the first run of 2–4 consecutive values summing to 1 is the prior, the next as many
//             values the likelihoods; each is an atom of its own, and the pair is the full Bayes data.
//   events    a two-event probability space P(A), P(B), P(A ∩ B), SOLVED from whatever P(·) statements the row gives (P(A ∪ B),
//             P(A|B), complements, independence), up to renaming the events: P(A) = 0.6, P(B) = 0.5, P(A ∪ B) = 0.8 is the
//             same data as P(B) = 3/5, P(A|B) = 1/2, P(A ∪ B) = 4/5.
//   pdata     a bare list of 3–4 probabilities (independent solvers, archers) when the row has no P(·) statement; ptriple: any
//             three of its uncommon values (substantive).
//
// Flag rule for an authored row against an OFFICIAL row (NCERT, Exemplar, PYQ, SQP, CBSE material) or the NCERT/Exemplar
// reference fixture: ONE strong atom in common (a whole line, a whole constraint set, a full Bayes prior of three or more parts,
// a solved two-event space, a matrix, a region, a point shape), OR TWO substantive atoms in common (two directions, two
// constraint lines, two points…), OR one substantive direction plus one weak one. A Bayes row whose priors match one row and
// whose likelihoods match another is flagged as ASSEMBLED when either source is official.
// Flag rule between two AUTHORED rows (owner ruling 11 Dec 2026, "similar types so that students can practice and perfect"):
// only an exact or rescaled DUPLICATE — the two rows carry exactly the same data set (every atom equal, up to scale and sign,
// inequality sides included). Rows on one template with genuinely different numbers are intended practice variants, and an
// optional `variantFamily` tag may group them; a shared family never excuses a duplicate.
// Internal-choice siblings ("(iii)(a)" / "(iii)(b)" on one stem) are not compared with each other.
//
// Calibration (11 Dec 2026, __fixtures__/dataOriginalityCalibration.ts, asserted below): every data-level copy of an official
// row that the examiners documented is caught (VEC-107, 3D-093, 3D-116, DET-109, LPP-060, LPP-064, LPP-070, LPP-074, PRB-074,
// PRB-075, PRB-076, and D's MAT-048); the examiner's two "not a copy" notes stay clean (DET-110, LPP-087); of the authored–
// authored findings, the same-data pairs are caught (DET-115/116, DET-119/120, PRB-106/113) and the shared-template pairs are
// left alone as the ruling requires (3D-095/VEC-095, PRB-083/113, VEC-105/3D-079, 3D-108/3D-037, 3D-128/3D-015). Copies with no
// data in the text (VEC-076's 3-5-7 magnitudes, PRB-103's die, PRB-117's coins, DET-122's |P| and |Q|) are out of this guard's
// reach; AUTHORING_RULES.md keeps them as manual rules.
// Prototype scanners this generalises: /home/claude/examV3/overlap*.py, /home/claude/examALG2/{overlap_alg,sysmatch,fixcheck}.py.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { DATA_ORIGINALITY_CALIBRATION } from "./__fixtures__/dataOriginalityCalibration";
import { NCERT_EXEMPLAR_REFERENCE } from "./__fixtures__/ncertExemplarReference";
import { class12MathsBank } from "./index";

/**
 * Pairs the rules flag that are NOT copies, each with the reason. Exact ids, either order. Add an entry only after reading both
 * rows; never allowlist a pair whose data is the same.
 */
export const DATA_ALLOWLIST: ReadonlyArray<{ authored: string; other: string; reason: string }> = [];

// ---------- exact rationals ----------
type Q = [number, number]; // numerator, denominator > 0, reduced
const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const q = (n: number, d = 1): Q => {
  if (d === 0 || !Number.isFinite(n) || !Number.isFinite(d)) throw new Error("bad rational");
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  const r: Q = [n / g, d / g];
  if (Math.abs(r[0]) > 1e12 || r[1] > 1e12) throw new Error("overflow");
  return r;
};
const qadd = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const qmul = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
const qdiv = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
const qneg = (a: Q): Q => [-a[0], a[1]];
const qz = (a: Q) => a[0] === 0;
const qs = (a: Q) => (Number.isNaN(a[0]) ? "?" : a[1] === 1 ? `${a[0]}` : `${a[0]}/${a[1]}`);
const qnum = (s: string): Q => {
  if (s.includes(".")) { const [i, f] = s.split("."); return q(Number(i + f), 10 ** f.length); }
  return q(Number(s));
};

// ---------- KaTeX / Unicode → linear maths text ----------
function braceArg(s: string, i: number): [string, number] | null {
  while (s[i] === " ") i++;
  if (s[i] !== "{") return s[i] && /[\w\\]/.test(s[i]) ? (s[i] === "\\" ? (() => { const m = /^\\[a-zA-Z]+/.exec(s.slice(i)); return m ? [m[0], i + m[0].length] as [string, number] : null; })() : [s[i], i + 1]) : null;
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") d++;
    else if (s[j] === "}" && --d === 0) return [s.slice(i + 1, j), j + 1];
  }
  return null;
}
function unfrac(s: string): string {
  for (let guard = 0; guard < 200; guard++) {
    const m = /\\[dt]?frac(?![a-zA-Z])/.exec(s);
    if (!m) return s;
    const a = braceArg(s, m.index + m[0].length);
    const b = a && braceArg(s, a[1]);
    if (!a || !b) return s.slice(0, m.index) + s.slice(m.index + m[0].length);
    s = s.slice(0, m.index) + `((${a[0]})/(${b[0]}))` + s.slice(b[1]);
  }
  return s;
}
function unwrap(s: string, cmd: string, pre: string, post: string): string {
  const re = new RegExp("\\\\" + cmd + "(?![a-zA-Z])");
  for (let guard = 0; guard < 200; guard++) {
    const m = re.exec(s);
    if (!m) return s;
    const a = braceArg(s, m.index + m[0].length);
    if (!a) return s.slice(0, m.index) + s.slice(m.index + m[0].length);
    s = s.slice(0, m.index) + pre + a[0] + post + s.slice(a[1]);
  }
  return s;
}
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUBS = "₀₁₂₃₄₅₆₇₈₉";
export interface Matrix { rows: Q[][] }
/** Matrices are cut out first (their & and \\ would confuse everything else); each is replaced by "Ⓜ". */
function cutMatrices(s: string): [string, Matrix[]] {
  const out: Matrix[] = [];
  const t = s.replace(/\\begin\{([bvpBV]?matrix|array)\}(?:\{[^}]*\})?([\s\S]*?)\\end\{\1\}/g, (_, _k, body: string) => {
    const rows = body.split(/\\\\/).map((r) => r.trim()).filter(Boolean).map((r) => r.split("&").map((c) => c.trim()));
    try {
      const M = rows.map((r) => r.map((c) => { const p = constOf(lin(c)); if (!p) throw new Error("sym"); return p; }));
      if (M.length >= 2 && M.every((r) => r.length === M[0].length) && M[0].length >= 2) out.push({ rows: M });
    } catch { /* symbolic matrix: skipped */ }
    return " Ⓜ ";
  });
  return [t, out];
}
/** Linear maths text: fractions as ((a)/(b)), powers as ^(n), hats as î ĵ ǩ, minus as "-", prose kept. */
export function lin(s: string): string {
  let t = s;
  t = t.replace(/\\[()[\]]/g, " ");
  t = t.replace(/\\(left|right|limits|nolimits|displaystyle|textstyle|big|Big|bigg|Bigg)\b/g, "");
  t = t.replace(/\\[,;:! ]|\\quad|\\qquad|~/g, " ");
  t = t.replace(/\\hat\s*\{\s*\\imath\s*\}|\\hat\s*\{\s*i\s*\}|\\hat\s+i\b|\\hat\s*\\imath|î/g, "î");
  t = t.replace(/\\hat\s*\{\s*\\jmath\s*\}|\\hat\s*\{\s*j\s*\}|\\hat\s+j\b|\\hat\s*\\jmath|ĵ/g, "ĵ");
  t = t.replace(/\\hat\s*\{\s*k\s*\}|\\hat\s+k\b|k̂/g, "ǩ");
  // the reference fixture's PDF text layer writes hats as "i ˆ" or "ˆ j"
  t = t.replace(/\bi\s*ˆ|ˆ\s*i\b/g, "î").replace(/\bj\s*ˆ|ˆ\s*j\b/g, "ĵ").replace(/\bk\s*ˆ|ˆ\s*k\b/g, "ǩ");
  t = unwrap(t, "(?:vec|overrightarrow|overline|bar|mathbf|boldsymbol|mathrm|text|textbf|operatorname|mathit)", "", "");
  t = unfrac(t);
  t = unwrap(t, "sqrt", "√(", ")");
  t = t.replace(/\^\s*\{([^{}]*)\}/g, "^($1)").replace(/_\s*\{([^{}]*)\}/g, "_($1)");
  t = t.replace(/\\cdot/g, "·").replace(/\\times/g, "×").replace(/\\leq?(?![a-z])|\\leqslant/g, "≤").replace(/\\geq?(?![a-z])|\\geqslant/g, "≥");
  t = t.replace(/\\neq?(?![a-z])/g, "≠").replace(/\\lambda/g, "λ").replace(/\\mu(?![a-z])/g, "μ").replace(/\\pi(?![a-z])/g, "π").replace(/\\infty/g, "∞");
  t = t.replace(/\\int(?![a-z])/g, "∫").replace(/\\to(?![a-z])|\\rightarrow/g, "→").replace(/\\in(?![a-z])/g, "∈");
  t = t.replace(/\\([a-zA-Z]+)/g, "$1");
  t = t.replace(/[−–]/g, "-").replace(/[{}]/g, (c) => (c === "{" ? "(" : ")"));
  t = t.replace(/⁻¹/g, "^(-1)");
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^(" + Array.from(m, (c) => SUPS.indexOf(c)).join("") + ")");
  t = t.replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (m) => "_(" + Array.from(m, (c) => SUBS.indexOf(c)).join("") + ")");
  t = t.replace(/[≦]/g, "≤").replace(/[≧]/g, "≥").replace(/ | /g, " ");
  return t;
}

// ---------- polynomials over x, y, z, î, ĵ, ǩ, λ, μ with rational coefficients ----------
type Poly = Map<string, Q>; // monomial key ("x^2·y", "" for the constant) → coefficient
const VARS = new Set(Array.from("xyzîĵǩλμ"));
const mono = (vars: Record<string, number>) => Object.keys(vars).filter((v) => vars[v]).sort().map((v) => (vars[v] === 1 ? v : `${v}^${vars[v]}`)).join("·");
const parseMono = (k: string): Record<string, number> => {
  const r: Record<string, number> = {};
  if (!k) return r;
  for (const p of k.split("·")) { const [v, e] = p.split("^"); r[v] = e ? Number(e) : 1; }
  return r;
};
const padd = (a: Poly, b: Poly): Poly => {
  const r = new Map(a);
  for (const [k, v] of b) { const s = qadd(r.get(k) ?? [0, 1], v); if (qz(s)) r.delete(k); else r.set(k, s); }
  return r;
};
const pscale = (a: Poly, c: Q): Poly => { const r: Poly = new Map(); if (qz(c)) return r; for (const [k, v] of a) r.set(k, qmul(v, c)); return r; };
const pmul = (a: Poly, b: Poly): Poly => {
  let r: Poly = new Map();
  for (const [ka, va] of a) for (const [kb, vb] of b) {
    const ma = parseMono(ka), mb = parseMono(kb);
    for (const [v, e] of Object.entries(mb)) ma[v] = (ma[v] ?? 0) + e;
    r = padd(r, new Map([[mono(ma), qmul(va, vb)]]));
  }
  return r;
};
const constPoly = (c: Q): Poly => (qz(c) ? new Map() : new Map([["", c]]));
export function constOf(text: string): Q | null {
  const p = parsePoly(text);
  if (!p) return null;
  if ([...p.keys()].some((k) => k !== "")) return null;
  return p.get("") ?? [0, 1];
}
const degree = (p: Poly) => Math.max(0, ...[...p.keys()].map((k) => Object.values(parseMono(k)).reduce((a, b) => a + b, 0)));
const varsOf = (p: Poly) => new Set([...p.keys()].flatMap((k) => Object.keys(parseMono(k))));

/** Parses a linear-text expression as a polynomial; null when it is not one (a function, a stray letter, a non-constant divisor…). */
export function parsePoly(src: string): Poly | null {
  const toks = src.replace(/\s+/g, "").match(/\d+(?:\.\d+)?|[xyzîĵǩλμ]|[-+*×·/^()]|./gu) ?? [];
  let i = 0;
  const peek = () => toks[i];
  const fail = () => { throw new Error("np"); };
  const expr = (): Poly => {
    let r = term();
    while (peek() === "+" || peek() === "-") { const op = toks[i++]; const t = term(); r = padd(r, op === "-" ? pscale(t, [-1, 1]) : t); }
    return r;
  };
  const term = (): Poly => {
    let r = unary();
    for (;;) {
      const p = peek();
      if (p === "*" || p === "×" || p === "·") { i++; r = pmul(r, unary()); }
      else if (p === "/") {
        i++;
        const d = unary();
        if ([...d.keys()].some((k) => k !== "") || !d.get("")) fail();
        r = pscale(r, qdiv([1, 1], d.get("")!));
      } else if (p !== undefined && (/^\d/.test(p) || VARS.has(p) || p === "(")) r = pmul(r, unary());
      else return r;
    }
  };
  const unary = (): Poly => {
    if (peek() === "-") { i++; return pscale(unary(), [-1, 1]); }
    if (peek() === "+") { i++; return unary(); }
    return power();
  };
  const power = (): Poly => {
    const b = atom();
    if (peek() === "^") {
      i++;
      let e: Poly;
      if (peek() === "(") { i++; e = expr(); if (toks[i++] !== ")") fail(); } else e = atom();
      const c = [...e.keys()].every((k) => k === "") ? e.get("") ?? [0, 1] : null;
      if (!c || c[1] !== 1 || c[0] < 0 || c[0] > 6) fail();
      let r: Poly = constPoly([1, 1]);
      for (let k = 0; k < c![0]; k++) r = pmul(r, b);
      return r;
    }
    return b;
  };
  const atom = (): Poly => {
    const t = toks[i++];
    if (t === undefined) fail();
    if (/^\d/.test(t)) return constPoly(qnum(t));
    if (VARS.has(t)) return new Map([[t, [1, 1] as Q]]);
    if (t === "(") { const r = expr(); if (toks[i++] !== ")") fail(); return r; }
    return fail();
  };
  try {
    if (!toks.length) return null;
    const r = expr();
    return i === toks.length ? r : null;
  } catch { return null; }
}

// ---------- canonical keys ----------
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
/** integer primitive vector of rationals (scale-free); sign left as is */
function primitive(v: Q[]): number[] {
  const L = v.reduce((a, x) => lcm(a, x[1]), 1);
  const ints = v.map((x) => (x[0] * L) / x[1]);
  const g = ints.reduce((a, x) => gcd(a, x), 0) || 1;
  return ints.map((x) => x / g);
}
/** up to scale AND sign: first non-zero entry positive */
function dirKey(v: Q[]): string | null {
  if (v.every(qz)) return null;
  let p = primitive(v);
  const f = p.find((x) => x !== 0)!;
  if (f < 0) p = p.map((x) => -x || 0);
  return p.join(",");
}
const polyKey = (p: Poly, order: string[]) => dirKey(order.map((k) => p.get(k) ?? [0, 1]));
function matKey(M: Q[][], perm: boolean): string {
  const perms = (k: number): number[][] => (k === 1 ? [[0]] : perms(k - 1).flatMap((p) => Array.from({ length: k }, (_, i) => [...p.slice(0, i), k - 1, ...p.slice(i)])));
  let best: string | null = null;
  for (const X of perm ? [M, M[0].map((_, j) => M.map((r) => r[j]))] : [M]) {
    for (const P of perm ? perms(X[0].length) : [X[0].map((_, j) => j)]) {
      const flatQ = X.map((r) => P.map((j) => r[j]));
      const prim = primitive(flatQ.flat());
      for (const s of [1, -1]) {
        const rows: number[][] = [];
        for (let i = 0; i < flatQ.length; i++) rows.push(prim.slice(i * flatQ[0].length, (i + 1) * flatQ[0].length).map((x) => s * x || 0));
        const k = `${rows.length}x${rows[0].length}:` + (perm ? rows.map((r) => r.join(",")).sort() : rows.map((r) => r.join(","))).join(";");
        if (best === null || k < best) best = k;
      }
    }
  }
  return best!;
}

// ---------- two-event probability spaces ----------
/** P(A), P(B), P(A ∩ B) solved from the statements P(·) = v in a text, up to renaming the two events; null if not determined. */
export function events2(t: string): { key: string; show: string } | null {
  const u = t.replace(/\bcap\b/g, "∩").replace(/\bcup\b/g, "∪").replace(/\bmid\b/g, "|").replace(/\^\(prime\)|\^\(′\)|'|’/g, "′").replace(/\s+/g, "");
  const st: Array<[string, Q]> = [];
  for (const m of u.matchAll(/P\(([A-Z]′?)(?:([∩∪|/])([A-Z]′?))?\)=(\d+(?:\.\d+)?(?:\/\d+)?|\(\(\d+\)\/\(\d+\)\))/g)) {
    const v = constOf(m[4]);
    if (v) st.push([m[1] + (m[2] ?? "") + (m[3] ?? ""), v]);
  }
  if (st.length < 2) return null;
  const letters = [...new Set(st.flatMap(([e]) => e.match(/[A-Z]/g) ?? []))];
  if (letters.length !== 2) return null;
  const [X, Y] = letters;
  // unknowns a = P(X), b = P(Y), c = P(X ∩ Y); each statement is one equation
  let a: Q | null = null, b: Q | null = null, c: Q | null = null;
  const one: Q = [1, 1], sub = (p: Q, r: Q) => qadd(p, qneg(r));
  const indep = /independent/i.test(t);
  for (let pass = 0; pass < 6; pass++) {
    for (const [e, v] of st) {
      const P = (L: string) => (L === X ? a : b), setP = (L: string, w: Q) => { if (L === X) a = a ?? w; else b = b ?? w; };
      let m: RegExpMatchArray | null;
      if ((m = e.match(/^([A-Z])$/))) setP(m[1], v);
      else if ((m = e.match(/^([A-Z])′$/))) setP(m[1], sub(one, v));
      else if (/^[A-Z]∩[A-Z]$/.test(e)) c = c ?? v;
      else if (/^[A-Z]′∩[A-Z]′$/.test(e)) { if (a && b) c = c ?? qadd(sub(v, one), qadd(a, b)); }
      else if ((m = e.match(/^([A-Z])∩([A-Z])′$/))) { const p = P(m[1]); if (p) c = c ?? sub(p, v); else if (c) setP(m[1], qadd(c, v)); }
      else if ((m = e.match(/^([A-Z])′∩([A-Z])$/))) { const p = P(m[2]); if (p) c = c ?? sub(p, v); else if (c) setP(m[2], qadd(c, v)); }
      else if ((m = e.match(/^([A-Z])∪([A-Z])$/))) { if (a && b) c = c ?? sub(qadd(a, b), v); else if (c && (a || b)) { if (a) b = b ?? sub(qadd(v, c), a); else a = a ?? sub(qadd(v, c), b!); } }
      else if ((m = e.match(/^([A-Z])[|/]([A-Z])$/))) { const pg = P(m[2]); if (pg) c = c ?? qmul(v, pg); else if (c && !qz(v)) setP(m[2], qdiv(c, v)); else { const pa = P(m[1]); if (pa && !qz(v) && indep) setP(m[2], pa); } }
    }
    if (indep && a && b) c = c ?? qmul(a, b);
    if (indep && c && a && !b && !qz(a)) b = qdiv(c, a);
  }
  if (!a || !b || !c) return null;
  const pair = [qs(a), qs(b)].sort();
  return { key: `${pair.join(",")}|${qs(c)}`, show: `P = ${pair.join(", ")}, both ${qs(c)}` };
}

// ---------- atoms ----------
/** a run cut out of prose can carry an unmatched bracket at either end ("x + 2y = 10 (through"): drop unmatched ones */
function balance(r: string): string {
  const keep = Array.from(r, () => true), st: number[] = [];
  Array.from(r).forEach((c, i) => { if (c === "(") st.push(i); else if (c === ")") { if (st.length) st.pop(); else keep[i] = false; } });
  for (const i of st) keep[i] = false;
  return Array.from(r).filter((_, i) => keep[i]).join("").replace(/^[[\]]+|[[\]]+$/g, "");
}
export type Strength = "strong" | "sub" | "weak" | "cand" | "sig";
export interface Atom { kind: string; key: string; strength: Strength; show: string }

const NUM = String.raw`-?(?:\(\(\d+(?:\.\d+)?\)\/\(\d+\)\)|\d+(?:\.\d+)?(?:\/\d+)?)`;
const PNUM = String.raw`(?:${NUM}|[a-wA-W])`;
const POINT_RE = new RegExp(String.raw`\((${PNUM}),(${PNUM})(?:,(${PNUM}))?\)`, "g");
const HATVEC = String.raw`(?:[+-]?(?:\(\(\d+(?:\.\d+)?\)\/\(\d+\)\)|\d+(?:\.\d+)?(?:\/\d+)?|√\(\d+\))?[îĵǩ])+`;
const qOf = (s: string): Q => constOf(s)!;

function vecOf(s: string): Q[] | null {
  const p = parsePoly(s.replace(/√\((\d+)\)/g, "§$1"));
  if (!p) return null;
  const keys = [...p.keys()];
  if (!keys.length || keys.some((k) => !["î", "ĵ", "ǩ"].includes(k))) return null;
  return ["î", "ĵ", "ǩ"].map((k) => p.get(k) ?? [0, 1]);
}
const smallVec = (p: number[]) => Math.max(...p.map(Math.abs)) <= 1 || p.filter((x) => x !== 0).length <= 1;

export interface Extract { atoms: Atom[]; probs: Q[]; priors: Q[] | null; liks: Q[] | null; pts2: string[] }

/** Data atoms of one text. `probTopic` turns on the probability reading of %, decimals and fractions. */
export function extract(raw: string, topic = ""): Extract {
  const probTopic = topic === "prob";
  const atoms: Atom[] = [];
  const add = (kind: string, key: string, strength: Strength, show: string) => atoms.push({ kind, key: `${kind}:${key}`, strength, show });
  const [noMat, mats] = cutMatrices(raw);
  for (const M of mats) {
    const vals = M.rows.flat();
    const big = vals.filter((v) => Math.abs(v[0] / v[1]) > 1 || v[1] !== 1).length;
    if (big === 0) continue; // a 0/±1 matrix (I, a permutation…) is commonplace
    // a 2×2 with a zero entry and at most two distinct non-zero sizes ([1 2; 0 1], [2 0; 0 3]) is commonplace too
    if (M.rows.length === 2 && M.rows[0].length === 2 && vals.some(qz) && new Set(vals.filter((v) => !qz(v)).map((v) => qs([Math.abs(v[0]), v[1]]))).size <= 2) continue;
    const show = "[" + M.rows.map((r) => r.map(qs).join(" ")).join("; ") + "]";
    add("matrix", matKey(M.rows, false), "strong", show);
    add("matperm", matKey(M.rows, true), "sub", show);
  }
  const t = lin(noMat);
  const flat = t.replace(/\s+/g, "");

  // 3-D points (exact) and 2-D points
  const p3: Q[][] = [], p2: Q[][] = [];
  for (const m of flat.matchAll(POINT_RE)) {
    try {
      const raw3 = [m[1], m[2], m[3]].filter((x) => x !== undefined);
      if (raw3.filter((x) => /^[a-wA-W]$/.test(x)).length > 1) continue; // (a, b): an interval or a pair of unknowns
      const v = raw3.map((x) => (/^[a-wA-W]$/.test(x) ? ([NaN, 1] as Q) : qOf(x)));
      (v.length === 3 ? p3 : p2).push(v);
    } catch { /* not a point */ }
  }
  const uniq = (P: Q[][]) => [...new Map(P.map((v) => [v.map(qs).join(","), v])).values()];
  for (const v of uniq(p3)) if (!v.every((x) => Number.isNaN(x[0]) || Math.abs(x[0] / x[1]) <= 1)) add("pt3", v.map(qs).join(","), "sub", `(${v.map(qs).join(", ")})`);
  const U3 = uniq(p3);
  if (U3.length >= 3 && U3.every((v) => v.every((x) => !Number.isNaN(x[0])))) {
    // shift-invariant shape of the point set: sorted pairwise differences (both orders)
    const diffs: string[] = [];
    for (const a of U3) for (const b of U3) if (a !== b) diffs.push(a.map((x, i) => qs(qadd(x, qneg(b[i])))).join(","));
    add("ptset3", diffs.sort().join("|"), "strong", U3.map((v) => `(${v.map(qs).join(", ")})`).join(" "));
  }
  const U2 = topic === "rel" ? [] : uniq(p2);
  if (U2.length >= 3) for (let a = 0; a < U2.length; a++) for (let b = a + 1; b < U2.length; b++) for (let c = b + 1; c < U2.length; c++) {
    const T = [U2[a], U2[b], U2[c]];
    const tri = T.map((v) => v.map(qs).join(",")).sort();
    // a triple of 2-D points is only an index entry (a candidate pair); the pair rule pt2set decides. Triples with every point
    // on an axis ((0, 0), (4, 0), (0, 4)) are commonplace and not indexed.
    const off = T.filter((v) => v.every((x) => x[0] !== 0)).length, lettered = T.some((v) => v.some((x) => Number.isNaN(x[0])));
    if (off >= 1 || lettered) add("pt2x3", tri.join("|"), "cand", tri.map((s) => `(${s})`).join(" "));
  }

  // vectors written with hats, and vector-form lines r = a + λb
  const seenDir = new Set<string>(), linePoints = new Set<string>();
  // vector-form lines first: their position vector is a point, not a direction
  for (const m of flat.matchAll(new RegExp(String.raw`(?:=|\()\(?(${HATVEC})\)?\+[λμst]\(?(${HATVEC})\)?`, "g"))) {
    const a = vecOf(m[1]), b = vecOf(m[2]);
    if (a && b) { linePoints.add(m[1].replace(/^\+/, "")); lineAtom(a, b, `${m[1]} + λ(${m[2]})`); }
  }
  for (const m of flat.matchAll(new RegExp(HATVEC, "g"))) {
    if (linePoints.has(m[0].replace(/^\+/, ""))) continue;
    const v = vecOf(m[0]);
    if (!v) continue;
    const k = dirKey(v);
    if (!k || seenDir.has(k)) continue;
    seenDir.add(k);
    const p = k.split(",").map(Number);
    if (p.filter((x) => x !== 0).length >= 2) add("dir", k, smallVec(p) ? "weak" : "sub", m[0]);
  }
  function lineAtom(pt: Q[], d: Q[], show: string) {
    const k = dirKey(d);
    if (!k) return;
    const prim = k.split(",").map(Number);
    // canonical point: the point of the line where the first non-zero direction coordinate's coordinate is 0
    const j = prim.findIndex((x) => x !== 0);
    const tpar = qdiv(qneg(pt[j]), q(prim[j]));
    const p0 = pt.map((x, i) => qadd(x, qmul(tpar, q(prim[i]))));
    add("line3", `${k}@${p0.map(qs).join(",")}`, "strong", show);
    if (!seenDir.has(k)) { seenDir.add(k); if (prim.filter((x) => x !== 0).length >= 2) add("dir", k, smallVec(prim) ? "weak" : "sub", show); }
  }

  const ineqLines: string[] = [], eqLines: string[] = [], curves: string[] = [], senses: string[] = [];
  // "the line (L₁) through (a, b) and (c, d)": a straight line given by two points
  for (const m of flat.matchAll(new RegExp(String.raw`line(?:[A-Z](?:_\(\d\))?)?(?:passing)?through(?:the(?:points?)?)?\((${NUM}),(${NUM})\)and\((${NUM}),(${NUM})\)`, "g"))) {
    try {
      const [x1, y1, x2, y2] = [m[1], m[2], m[3], m[4]].map(qOf);
      // (y2 − y1)x − (x2 − x1)y + (x2 − x1)y1 − (y2 − y1)x1 = 0
      const A = qadd(y2, qneg(y1)), Bq = qneg(qadd(x2, qneg(x1))), C = qadd(qmul(qadd(x2, qneg(x1)), y1), qneg(qmul(qadd(y2, qneg(y1)), x1)));
      const key = dirKey([A, Bq, C]);
      if (key) eqLines.push(key);
    } catch { /* not numeric */ }
  }
  // relations in maths runs
  // a maths run ends at punctuation or at any word of two or more letters that is not a product of x, y, z ("xy")
  const runs = t.replace(/[A-Za-z]{2,}/g, (w) => (/^[xyz]+$/.test(w) ? w : "¦")).split(/[,;:?¦]|\.(?!\d)/);
  const eq3: Q[][] = [];
  for (const run of runs) {
    const r = balance(run.replace(/\s+/g, ""));
    if (!/[=≤≥<>]/.test(r)) continue;
    const parts = r.split(/([=≤≥<>])/);
    const sides = parts.filter((_, i) => i % 2 === 0), ops = parts.filter((_, i) => i % 2 === 1);
    // Cartesian line: three sides, each linear in a different one of x, y, z
    if (sides.length >= 3 && ops.every((o) => o === "=")) {
      const P = sides.slice(-3).map(parsePoly);
      if (P.every((p) => p && degree(p) === 1 && varsOf(p).size === 1)) {
        const vs = P.map((p) => [...varsOf(p!)][0]);
        if (new Set(vs).size === 3 && vs.every((v) => "xyz".includes(v))) {
          const pt: Q[] = [[0, 1], [0, 1], [0, 1]], d: Q[] = [[0, 1], [0, 1], [0, 1]];
          P.forEach((p, i) => {
            const v = vs[i], idx = "xyz".indexOf(v);
            const a = p!.get(v)!, b = p!.get("") ?? [0, 1];
            pt[idx] = qdiv(qneg(b), a);
            d[idx] = qdiv([1, 1], a);
          });
          lineAtom(pt, d, sides.slice(-3).join(" = "));
          continue;
        }
      }
    }
    for (let k = 0; k + 1 < sides.length; k++) {
      const L = parsePoly(sides[k]), R = parsePoly(sides[k + 1]);
      if (!L || !R) continue;
      const P = padd(L, pscale(R, [-1, 1]));
      const vs = varsOf(P);
      if (!vs.size || [...vs].some((v) => !"xyz".includes(v))) continue;
      const deg = degree(P);
      if (deg === 1 && !vs.has("z")) {
        const key = polyKey(P, ["x", "y", ""]);
        if (!key) continue;
        (ops[k] === "=" ? eqLines : ineqLines).push(key);
        if (ops[k] !== "=") {
          // the side of the line, for the authored-duplicate signature only (a flipped inequality is a different region)
          const first = ["x", "y", ""].map((v) => P.get(v)).find((c) => c && !qz(c))!;
          const le = ops[k] === "<" || ops[k] === "≤";
          senses.push(`${key}${(first[0] > 0) === le ? "≤" : "≥"}`);
        }
      } else if (deg === 1 && vs.has("z") && ops[k] === "=") {
        eq3.push(["x", "y", "z"].map((v) => P.get(v) ?? [0, 1]));
      } else if (deg >= 2 && !vs.has("z") && ops[k] === "=") {
        const order = [...P.keys()].sort();
        const key = order.map((m) => m).join("+") + "|" + polyKey(P, order);
        curves.push(key);
      }
    }
  }
  const nontrivLine = (k: string) => { const [a, b, c] = k.split(",").map(Number); return !(c === 0 && (a === 0 || b === 0)); };
  const twoVar = (k: string) => { const [a, b] = k.split(",").map(Number); return a !== 0 && b !== 0; };
  const lines2 = [...new Set([...ineqLines, ...eqLines])];
  // a straight line is compared only within its chapter family (an LPP constraint is not an area boundary)
  for (const k of lines2) if (twoVar(k)) add("line2", `${topic === "lpp" ? "lpp" : "xy"}|${k}`, "sub", k);
  for (const k of new Set(curves)) add("curve", k, "sub", k);
  const cset = [...new Set(ineqLines)].filter(nontrivLine).sort();
  if (topic === "lpp" && cset.length >= 1 && cset.some(twoVar)) add("cset", cset.join("|"), "strong", cset.join(" | "));
  if (senses.length) add("sides", [...new Set(senses)].sort().join("|"), "sig", "");
  const region = [...new Set([...eqLines.filter(nontrivLine), ...curves])].sort();
  if (curves.length && region.length >= 2) add("region", region.join("|"), "strong", region.join(" | "));
  if (eq3.length >= 3) for (let i = 0; i + 3 <= eq3.length; i++) {
    const M = eq3.slice(i, i + 3);
    add("matperm", matKey(M, true), "strong", "system " + M.map((r) => r.map(qs).join(" ")).join("; "));
  }

  // matrix identity A² + pA + qI = O
  for (const m of flat.matchAll(/([A-Z])\^\(?2\)?([+-]\d*)\1([+-]\d*)I(?![a-zA-Z])/g)) add("midentity", `${m[2]}|${m[3]}`, mats.length ? "sub" : "strong", m[0]); // with its own matrix the identity is that matrix's

  // definite integrals with limits; limits
  for (const m of flat.matchAll(/∫_\(?([^()^]*|\([^()]*\))\)?\^\(?([^()]*?|\([^()]*\))\)?((?:(?!d[xtθy](?![a-z])).){3,80}?)d([xtθy])(?![a-z])/g)) {
    const body = m[3].replace(/^\(?(\d+)\)?(?=[a-z(√])/, "").replace(/[()]/g, "");
    if (body.length >= 4) add("integral", `${m[1]}..${m[2]}:${body}`, "strong", `∫_${m[1]}^${m[2]} ${m[3]} d${m[4]}`);
  }
  for (const m of flat.matchAll(/lim_\(?([a-z]→[^()]*?)\)?([^=]{4,60}?)(?:=|is|$)/g)) add("limit", `${m[1]}:${m[2]}`, "strong", `lim ${m[1]} ${m[2]}`);

  // probabilities
  let probs: Q[] = [], priors: Q[] | null = null, liks: Q[] | null = null;
  if (probTopic) {
    const vals: Array<[number, Q]> = [];
    for (const m of t.matchAll(/(\d+(?:\.\d+)?)\s*%/g)) vals.push([m.index!, qdiv(qnum(m[1]), [100, 1])]);
    for (const m of t.matchAll(/(?<![\d.])(0\.\d+)(?!\d|\s*%)/g)) vals.push([m.index!, qnum(m[1])]);
    for (const m of t.matchAll(/\(\((\d+)\)\/\((\d+)\)\)|(?<![\d.(])(\d+)\/(\d+)(?![\d.])/g)) {
      const a = Number(m[1] ?? m[3]), b = Number(m[2] ?? m[4]);
      if (b > 0 && a < b && a > 0) vals.push([m.index!, q(a, b)]);
    }
    for (const m of t.matchAll(/ratio\s*(\d+)\s*:\s*(\d+)(?:\s*:\s*(\d+))?/g)) {
      const r = [m[1], m[2], m[3]].filter(Boolean).map(Number), s = r.reduce((a, b) => a + b, 0);
      r.forEach((x, i) => vals.push([m.index! + i * 0.01, q(x, s)]));
    }
    vals.sort((a, b) => a[0] - b[0]);
    probs = vals.map((v) => v[1]);
    // Bayes: the first run of 2–4 consecutive values that sums to 1 is the prior; the next as many values are the likelihoods
    outer: for (let i = 0; i < probs.length; i++) for (const k of [4, 3, 2]) {
      if (i + 2 * k > probs.length) continue;
      const w = probs.slice(i, i + k);
      const s = w.reduce((a, b) => qadd(a, b), [0, 1] as Q);
      if (s[0] === 1 && s[1] === 1 && w.every((x) => !qz(x))) { priors = w; liks = probs.slice(i + k, i + 2 * k); break outer; }
    }
    const ms = (v: Q[]) => v.map(qs).sort().join(",");
    const ev = events2(t);
    if (priors && liks) {
      const uniform = new Set(priors.map(qs)).size === 1;
      if (!uniform) add("prior", ms(priors), priors.length >= 3 ? "strong" : "sub", "priors " + priors.map(qs).join(", "));
      add("lik", ms(liks), "sub", "likelihoods " + liks.map(qs).join(", "));
      add("bayes", ms(priors) + "/" + ms(liks), "strong", "priors " + priors.map(qs).join(", ") + "; likelihoods " + liks.map(qs).join(", "));
    } else if (ev) {
      add("events", ev.key, "strong", ev.show);
    } else if (!/P\s*\(/.test(t)) {
      // independent trials or solvers given as a bare list of probabilities ("with probabilities 1/2, 2/5 and 3/4")
      if (probs.length >= 3 && probs.length <= 4) add("pdata", ms(probs), "strong", "probabilities " + probs.map(qs).join(", "));
      const COMMON = new Set(["1/2", "1/3", "2/3", "1/4", "3/4", "1/5", "1/6", "5/6", "1/10"]);
      const nt = [...new Set(probs.map(qs))].filter((v) => !COMMON.has(v)).sort();
      if (nt.length >= 3 && nt.length <= 10) for (let a = 0; a < nt.length; a++) for (let b = a + 1; b < nt.length; b++) for (let c = b + 1; c < nt.length; c++)
        add("ptriple", `${nt[a]},${nt[b]},${nt[c]}`, "sub", `probabilities ${nt[a]}, ${nt[b]}, ${nt[c]}`);
    }
  }
  // one atom per key
  const seen = new Map<string, Atom>();
  for (const a of atoms) if (!seen.has(a.key) || (a.strength === "strong" && seen.get(a.key)!.strength === "sub")) seen.set(a.key, a);
  return { atoms: [...seen.values()], probs, priors, liks, pts2: U2.map((v) => v.map(qs).join(",")) };
}

// ---------- pairs ----------
interface RowIn { id: string; text: string; topic: string; authored: boolean; family?: string }
export interface DataHit { authored: string; other: string; rules: string[] }
const topicOf = (t: string) => (/probab/.test(t) ? "prob" : /linear-prog/.test(t) ? "lpp" : /relations/.test(t) ? "rel" : "");
const FIXTURE_TOPIC: Record<string, string> = { "13": "probability", "12": "linear-programming", "1": "relations-and-functions" };
/** the stem shared by internal-choice siblings ("(iii)(a)" / "(iii)(b)"), or null */
const stemOf = (s: string) => { const i = s.lastIndexOf("(iii)"); return i > 40 ? s.slice(0, i) : null; };
const sigOf = (x: Extract) => new Set(x.atoms.filter((a) => a.strength !== "weak" && a.strength !== "cand").map((a) => a.key));

/** Every (authored row, other row) pair whose data coincide under the flag rules above. */
export function findDataCopies(rows: readonly RowIn[]): DataHit[] {
  const X = rows.map((r) => extract(r.text, topicOf(r.topic)));
  const idx = new Map<string, number[]>();
  X.forEach((x, i) => x.atoms.forEach((a) => { const l = idx.get(a.key) ?? []; l.push(i); idx.set(a.key, l); }));
  const hits: DataHit[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (!rows[i].authored) continue;
    const per = new Map<number, Atom[]>();
    for (const a of X[i].atoms) for (const j of idx.get(a.key)!) {
      if (j === i || (rows[j].authored && j < i)) continue;
      const si = stemOf(rows[i].text);
      if (si && si === stemOf(rows[j].text)) continue;
      (per.get(j) ?? per.set(j, []).get(j)!).push(a);
    }
    for (const [j, as] of per) {
      if (as.some((a) => a.kind === "pt2x3")) {
        const P = new Set(X[i].pts2), Qs = new Set(X[j].pts2), sh = [...P].filter((p) => Qs.has(p));
        if (sh.length >= 3 && sh.length >= 0.75 * Math.min(P.size, Qs.size)) as.push({ kind: "pt2set", key: "pt2set", strength: "strong", show: sh.map((p) => `(${p})`).join(" ") });
      }
      const strong = as.filter((a) => a.strength === "strong"), sub = as.filter((a) => a.strength === "sub"), weak = as.filter((a) => a.strength === "weak");
      let hit = strong.length > 0 || sub.length >= 2 || (sub.length === 1 && sub[0].kind === "dir" && weak.length >= 1);
      let why = (strong.length ? strong : [...sub, ...weak]).map((a) => `${a.kind} ${a.show}`);
      if (hit && rows[j].authored) {
        const a = sigOf(X[i]), b = sigOf(X[j]);
        hit = a.size === b.size && [...a].every((k) => b.has(k));
        why = ["same data set: " + why.join(" ; ")];
      }
      if (hit) hits.push({ authored: rows[i].id, other: rows[j].id, rules: why });
    }
    const pr = X[i].atoms.find((a) => a.kind === "prior"), lk = X[i].atoms.find((a) => a.kind === "lik");
    if (pr && lk) {
      const P = (idx.get(pr.key) ?? []).filter((j) => j !== i), L = (idx.get(lk.key) ?? []).filter((j) => j !== i);
      const official = (js: number[]) => js.some((j) => !rows[j].authored);
      if (P.length && L.length && !P.some((j) => L.includes(j)) && (official(P) || official(L)))
        hits.push({ authored: rows[i].id, other: `${rows[P[0]].id} + ${rows[L[0]].id}`, rules: [`assembled: priors of ${rows[P[0]].id}, likelihoods of ${rows[L[0]].id}`] });
    }
  }
  return hits;
}
const allowedData = (h: DataHit) =>
  DATA_ALLOWLIST.some((e) => (e.authored === h.authored && e.other === h.other) || (e.authored === h.other && e.other === h.authored));
const familyOf = (q: CanonicalQuestion) => (q as CanonicalQuestion & { variantFamily?: unknown }).variantFamily;
export const bankRows = (bank: readonly CanonicalQuestion[]): RowIn[] => [
  ...bank.map((q) => ({ id: q.id, text: q.questionText ?? "", topic: q.topicKey ?? "", authored: q.questionProvenance === "authored", family: typeof familyOf(q) === "string" ? (familyOf(q) as string) : undefined })),
  ...NCERT_EXEMPLAR_REFERENCE.map((r) => ({ id: r.src, text: r.core, topic: FIXTURE_TOPIC[/^(?:NCERT|EXEMP)-(\d+)-/.exec(r.src)?.[1] ?? ""] ?? "", authored: false })),
];

describe("Class 12 Maths authored DATA originality guard", () => {
  const hits = findDataCopies(bankRows(class12MathsBank));

  it("no authored row reuses the data of an official row, or duplicates the data of another authored row", () => {
    const bad = hits.filter((h) => !allowedData(h)).map((h) => `${h.authored} ~ ${h.other} [${h.rules.join(" ; ")}]`);
    expect(bad, `${bad.length} data copies:\n${bad.join("\n")}`).toEqual([]);
  });

  it("every allowlist entry names two real rows, has a reason, and is still flagged", () => {
    const ids = new Set([...class12MathsBank.map((q) => q.id), ...NCERT_EXEMPLAR_REFERENCE.map((r) => r.src)]);
    for (const e of DATA_ALLOWLIST) {
      expect(ids.has(e.authored) && ids.has(e.other), `${e.authored} / ${e.other} not in the bank`).toBe(true);
      expect(e.reason.length).toBeGreaterThan(20);
      expect(hits.some((h) => allowedData(h) && [h.authored, h.other].includes(e.authored)), `${e.authored} ~ ${e.other} no longer flagged`).toBe(true);
    }
  });

  it("a variantFamily tag, where present, is a non-empty string on an authored row", () => {
    for (const q of class12MathsBank) {
      const f = familyOf(q);
      if (f === undefined) continue;
      expect(typeof f === "string" && f.trim().length > 0 && q.questionProvenance === "authored", `${q.id} variantFamily`).toBe(true);
    }
  });

  it("calibration: the examiners' documented examples (official copies caught, ruled variants and passes left alone)", () => {
    for (const c of DATA_ORIGINALITY_CALIBRATION) {
      const got = findDataCopies([
        { id: "OTHER", text: c.other, topic: c.otherTopic, authored: c.bothAuthored },
        { id: "AUTH", text: c.text, topic: c.topic, authored: true },
      ]).length > 0;
      expect(got, c.name).toBe(c.expect);
    }
  });

  it("self-test: planted copies (scaled, sign-flipped, shifted, re-dressed) fail; generic coincidences and variants pass", () => {
    const off = (text: string, topic = "") => ({ id: "OFF", text, topic, authored: false });
    const auth = (text: string, topic = "", id = "AUTH") => ({ id, text, topic, authored: true });
    const flagged = (o: RowIn, a: RowIn) => findDataCopies([o, a]).length > 0;
    // a line in another Cartesian form: (2 − x)/(−4) … is (x − 2)/4 …, the point moved along the line, ratios doubled
    expect(flagged(off("Find the angle between the line \\(\\frac{x - 2}{2} = \\frac{y + 1}{3} = \\frac{z - 4}{6}\\) and the x-axis."),
      auth("A cable runs along \\(\\frac{4 - x}{-4} = \\frac{y - 2}{6} = \\frac{z - 10}{12}\\). Find the foot of the perpendicular from (1, 1, 1)."))).toBe(true);
    // the same line in vector form
    expect(flagged(off("Find the angle between the line \\(\\frac{x - 2}{2} = \\frac{y + 1}{3} = \\frac{z - 4}{6}\\) and the x-axis."),
      auth("Show that the point (6, 5, 16) lies on \\(\\vec{r} = (2\\hat{\\imath} - \\hat{\\jmath} + 4\\hat{k}) + \\lambda(2\\hat{\\imath} + 3\\hat{\\jmath} + 6\\hat{k})\\)."))).toBe(true);
    // a vector pair, one scaled and one sign-flipped
    expect(flagged(off("If \\(\\vec{a} = 3\\hat{\\imath} + 2\\hat{\\jmath} - 4\\hat{k}\\) and \\(\\vec{b} = 5\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k}\\), find |a × b|."),
      auth("Forces \\(6\\hat{\\imath} + 4\\hat{\\jmath} - 8\\hat{k}\\) and \\(-5\\hat{\\imath} + \\hat{\\jmath} - 2\\hat{k}\\) act on a particle. Find the angle between them."))).toBe(true);
    // a constraint set re-dressed as a story, inequalities flipped and scaled
    expect(flagged(off("Maximise Z = 3x + 2y subject to x + 2y ≤ 10, 3x + y ≤ 15, x, y ≥ 0.", "c12-math-linear-programming"),
      auth("A bakery's ovens limit it to 2x + 4y ≥ 20 and 6x + 2y ≥ 30, x ≥ 0, y ≥ 0. Minimise the cost C = 5x + 4y.", "c12-math-linear-programming"))).toBe(true);
    // Bayes: the official priors in a new order and a new story
    expect(flagged(off("Machines A, B and C make 50%, 30% and 20% of the bolts; 3%, 4% and 2% are defective. Find P(A | defective).", "c12-math-probability"),
      auth("A courier uses vans V₁, V₂, V₃ for 20%, 50% and 30% of parcels; 5%, 1% and 6% arrive late. Find P(V₂ | late).", "c12-math-probability"))).toBe(true);
    // Bayes assembled: official priors + another row's likelihoods
    const asm = findDataCopies([
      off("Machines A and B make 70% and 30% of the output; 2% and 5% of their items are defective.", "c12-math-probability"),
      auth("Routes P and Q are taken on 40% and 60% of days; the bus is late on 6% and 9% of them.", "c12-math-probability", "A2"),
      auth("A clinic's two doctors see 70% and 30% of patients; 6% and 9% of their diagnoses need revision.", "c12-math-probability"),
    ]);
    expect(asm.some((h) => h.authored === "AUTH")).toBe(true);
    // a two-event space with the events swapped and one value given as a conditional
    expect(flagged(off("If P(B) = 3/5, P(A | B) = 1/2 and P(A ∪ B) = 4/5, find P(A).", "c12-math-probability"),
      auth("If P(A) = 0.6, P(B) = 0.5 and P(A ∪ B) = 0.8, find P(A′ | B′).", "c12-math-probability"))).toBe(true);
    // a matrix scaled by −2; a 3×3 coefficient matrix given as a system
    expect(flagged(off("If A = \\(\\begin{bmatrix} 2 & -3 \\\\ 4 & 7 \\end{bmatrix}\\), find A⁻¹."), auth("For P = \\(\\begin{bmatrix} -4 & 6 \\\\ -8 & -14 \\end{bmatrix}\\), find adj P."))).toBe(true);
    expect(flagged(off("Solve x + 2y − z = 3, 2x − y + 3z = 1, 3x + y + z = 5 by the matrix method."),
      auth("Is A = \\(\\begin{bmatrix} 1 & 2 & -1 \\\\ 2 & -1 & 3 \\\\ 3 & 1 & 1 \\end{bmatrix}\\) invertible? A shop's prices satisfy x + 2y − z = 4, 2x − y + 3z = 9, 3x + y + z = 7."))).toBe(true);
    // a region: the same parabola and line, the line written the other way round
    expect(flagged(off("Find the area of the region bounded by y² = 9x and the line y = 3x."), auth("Using integration, find the area enclosed between the line 3x − y = 0 and the parabola 2y² = 18x."))).toBe(true);
    // a triangle's lettered vertices
    expect(flagged(off("Find k if the area of the triangle with vertices (k, 0), (4, 0), (0, 2) is 4."), auth("The triangle (0, 2), (k, 0), (4, 0) has area 4 square units. Find k."))).toBe(true);
    // a shifted point set (every point moved by (1, 1, 1)) is the same configuration
    expect(flagged(off("Show that A(1, 2, 7), B(2, 6, 3) and C(3, 10, −1) are collinear."), auth("Check whether P(2, 3, 8), Q(3, 7, 4) and R(4, 11, 0) are collinear."))).toBe(true);
    // the PYQ matrix identity
    expect(flagged(off("If A = \\(\\begin{bmatrix} 1 & 2 \\\\ 2 & 1 \\end{bmatrix}\\), show that A² − 2A − 3I = O."), auth("If A² − 2A − 3I = O, express A⁻¹ in terms of A."))).toBe(true);
    // NOT copies: one shared small vector; one shared constraint line; a shared curve with a different region; a shared prior pair
    expect(flagged(off("If \\(\\vec{a} = \\hat{\\imath} + \\hat{\\jmath} + \\hat{k}\\) and \\(\\vec{b} = 2\\hat{\\imath} - \\hat{\\jmath} + 3\\hat{k}\\), find a · b."),
      auth("Find the projection of \\(\\hat{\\imath} + \\hat{\\jmath} + \\hat{k}\\) on \\(4\\hat{\\imath} + \\hat{\\jmath} - 5\\hat{k}\\)."))).toBe(false);
    expect(flagged(off("Maximise Z = 3x + 2y subject to x + 2y ≤ 10, 3x + y ≤ 15, x, y ≥ 0.", "c12-math-linear-programming"),
      auth("Minimise Z = x + y subject to x + 2y ≥ 10, 2x + 5y ≤ 30, x ≥ 2.", "c12-math-linear-programming"))).toBe(false);
    expect(flagged(off("Find the area of the region bounded by y² = 4x and the line x = 3."), auth("Find the area of the region bounded by y² = 4x and the line y = x."))).toBe(false);
    expect(flagged(off("Bags I and II are chosen with probabilities 0.6 and 0.4; they hold 3 red and 2 red balls of 5.", "c12-math-probability"),
      auth("A student takes route P or Q with probabilities 0.6 and 0.4; he is late with probabilities 0.1 and 0.25.", "c12-math-probability"))).toBe(false);
    // corner points all on the axes are commonplace
    expect(flagged(off("The corner points of a region are (0, 0), (4, 0) and (0, 4)."), auth("The corner points are (0, 0), (4, 0), (0, 4) and nothing else."))).toBe(false);
    // the allowlist does not hide a real copy
    expect(allowedData({ authored: "AUTH", other: "OFF", rules: [] })).toBe(false);
  });

  it("owner ruling (similar practice): authored variants with new numbers pass; an exact or rescaled duplicate fails, family or not", () => {
    const a = (id: string, text: string, family?: string) => ({ id, text, topic: "c12-math-three-dimensional-geometry", authored: true, family });
    const L1 = "Find the shortest distance between \\(\\vec{r} = (\\hat{\\imath} + \\hat{k}) + \\lambda(\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k})\\) and \\(\\vec{r} = (2\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}) + \\mu(2\\hat{\\imath} + \\hat{\\jmath} - 2\\hat{k})\\).";
    // same template and the same direction pair, but new points: a variant (the working differs)
    const V = "Find the shortest distance between \\(\\vec{r} = (3\\hat{\\imath} - \\hat{\\jmath}) + \\lambda(\\hat{\\imath} + 2\\hat{\\jmath} + 2\\hat{k})\\) and \\(\\vec{r} = (\\hat{\\jmath} + 4\\hat{k}) + \\mu(2\\hat{\\imath} + \\hat{\\jmath} - 2\\hat{k})\\).";
    expect(findDataCopies([a("T1", L1, "3D-SD-vector"), a("T2", V, "3D-SD-vector")])).toEqual([]);
    // the same lines with the direction ratios doubled: a duplicate, in or out of a family
    const D = "Find the shortest distance between \\(\\vec{r} = (\\hat{\\imath} + \\hat{k}) + \\lambda(2\\hat{\\imath} + 4\\hat{\\jmath} + 4\\hat{k})\\) and \\(\\vec{r} = (2\\hat{\\imath} + \\hat{\\jmath} - \\hat{k}) + \\mu(-2\\hat{\\imath} - \\hat{\\jmath} + 2\\hat{k})\\).";
    expect(findDataCopies([a("T1", L1, "3D-SD-vector"), a("T3", D, "3D-SD-vector")]).length).toBe(1);
    expect(findDataCopies([a("T1", L1), a("T3", D)]).length).toBe(1);
  });

  it("the calibration fixture is test-only", () => {
    const SRC = join(__dirname, "..", "..", "..", "..");
    const importers: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) { if (name !== "node_modules") walk(p); }
        else if (/\.(ts|tsx|mts|js|jsx)$/.test(name) && !/\.test\.tsx?$/.test(name) && /dataOriginalityCalibration/.test(readFileSync(p, "utf8")) && !/dataOriginalityCalibration\.ts$/.test(name))
          importers.push(relative(SRC, p));
      }
    };
    walk(SRC);
    expect(importers).toEqual([]);
  });
});
