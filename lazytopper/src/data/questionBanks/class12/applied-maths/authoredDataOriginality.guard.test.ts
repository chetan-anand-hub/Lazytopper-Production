// @vitest-environment node
// C12-AMATH-AUTHORED-1 (11 Dec 2026): Applied Mathematics (241) authored rows must not reuse the DATA of an official row (241 or 041)
// — or duplicate the data of another authored row — even in new words. Adapted from ../maths/authoredDataOriginality.guard.test.ts
// to the data that 241 questions carry. Atom types (all compared up to the stated equivalence):
//   lpp     a two-variable constraint line ax + by (≤ ≥ < > =) c, up to scale, sign and side; cset: a row's whole set of such lines.
//   mat     a numeric 2 × 2 or 3 × 3 matrix / determinant, or the coefficient matrix of a 2- or 3-equation system, up to scale, sign,
//           transpose and row/column permutation. Matrices of 0 and ±1, and 2 × 2 matrices with a zero, are commonplace and ignored.
//   fin     a financial tuple: the ₹ amounts (≥ ₹1,000) of a row together with its given power value (1 + i)ⁿ or (1 + i)⁻ⁿ (base and |n|)
//           or, when no power is given, its rates (%).
//   ts      a run of data values from a table ("Label : v₁, v₂, …"), up to shift and scale (an affine copy of official data is the same
//           data). Year lists and arithmetic progressions are ignored.
//   ttest   a one-sample t-test tuple (n, sample mean, μ, s); three of the four equal is the same data.
//   ratio   (C12-AMATH-AUTHORED-2 round 2) numerical-problems rows only: the row's tap/pipe times, speeds, distances, race margins
//           and points, with times brought to one unit (minutes, or seconds where the row has seconds), sorted and divided by the
//           smallest, together with the row's roles (outlet, leak, alternate, race, stream, game, litres). A rescaled, relabelled or
//           unit-changed copy of official data has the same fingerprint (examiner review A, batch 2: 15 such copies passed the
//           number-based checks). Against an OFFICIAL row: the same fingerprint. Between AUTHORED rows: the same fingerprint with
//           three or more values (two-value ratios such as 1 : 1.5 are too common between our own variants to be data).
// Flag rule against an OFFICIAL row: one whole constraint set, or two constraint lines; one non-commonplace matrix; a financial tuple
// that shares an amount AND its power (or, with no power, two amounts and a rate); a run of 4 consecutive data values; a t-test
// tuple with three equal parts. Between two AUTHORED rows (owner ruling 11 Dec 2026, similar practice): only an exact or rescaled
// duplicate of the whole data set. Internal-choice siblings ("(iii)(a)" / "(iii)(b)" on one stem) are not compared with each other.
// Calibration (asserted below): a planted copy of each kind — an official LPP constraint set rescaled, an official 3 × 3 system
// with its rows permuted, an official EMI tuple in a new story, official time-series data shifted by a constant, a t-test tuple,
// and a rescaled duplicate of an authored row — is caught; genuine variants of one family are not.
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { class12MathsBank } from "../maths/index";
import { class12AppliedMathsBank } from "./index";

type Q = [number, number];
const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const frac = (s: string): Q => {
  const t = s.replace(/−/g, "-").replace(/,/g, "");
  if (t.includes("/")) { const [n, d] = t.split("/").map(Number); return [n, d]; }
  if (t.includes(".")) { const [i, f] = t.split("."); const d = 10 ** f.length; return [Number(i + f), d]; }
  return [Number(t), 1];
};
/** primitive integer vector up to scale and sign (first non-zero entry positive) */
function prim(v: Q[]): number[] | null {
  let L = 1;
  for (const [, d] of v) L = (L / gcd(L, d)) * d;
  const ints = v.map(([n, d]) => (n * L) / d);
  if (ints.some((x) => !Number.isFinite(x))) return null;
  let g = 0;
  for (const x of ints) g = gcd(g, x);
  if (!g) return null;
  const r = ints.map((x) => x / g);
  const s = Math.sign(r.find((x) => x !== 0) ?? 1);
  return r.map((x) => x * s + 0);
}
const plain = (t: string) => t.replace(/\\\(|\\\)/g, " ").replace(/−/g, "-").replace(/≤|⩽/g, "<=").replace(/≥|⩾/g, ">=").replace(/(\d),(\d{2}),(\d{3})\b/g, "$1$2$3").replace(/(\d),(\d{3})\b/g, "$1$2").replace(/(\d)·(\d)/g, "$1.$2");

// ---------- LPP lines ----------
function lppLines(text: string): string[] {
  const t = plain(text).replace(/(\d),(\d{3})/g, "$1$2");
  const out = new Set<string>();
  for (const m of t.matchAll(/((?:[-+]?\s*\d*(?:\.\d+)?\s*[xy]\s*)+)(<=|>=|<|>|=)\s*(-?\d+(?:\.\d+)?)(?![\d.]*\s*[xy])/g)) {
    let a: Q = [0, 1], b: Q = [0, 1];
    for (const tm of m[1].matchAll(/([-+]?)\s*(\d*(?:\.\d+)?)\s*([xy])/g)) {
      const c = frac(tm[2] === "" ? "1" : tm[2]); const v: Q = [tm[1] === "-" ? -c[0] : c[0], c[1]];
      if (tm[3] === "x") a = [a[0] * v[1] + v[0] * a[1], a[1] * v[1]]; else b = [b[0] * v[1] + v[0] * b[1], b[1] * v[1]];
    }
    const c = frac(m[3]);
    if ((a[0] === 0 || b[0] === 0) && c[0] === 0) continue; // x ≥ 0, y ≥ 0, x = 0
    const p = prim([a, b, c]);
    if (p && (p[0] !== 0 || p[1] !== 0)) out.add(p.join(","));
  }
  return [...out];
}
// ---------- matrices and systems ----------
function matrices(text: string): number[][][] {
  const out: number[][][] = [];
  for (const m of text.matchAll(/\\begin\{[bvp]?matrix\}(.*?)\\end\{[bvp]?matrix\}/gs)) {
    const rows = m[1].split("\\\\").map((r) => r.trim()).filter(Boolean).map((r) => r.split("&").map((c) => c.trim().replace(/−/g, "-")));
    if (rows.every((r) => r.every((c) => /^-?\d+$/.test(c))) && rows.length >= 2 && rows.every((r) => r.length === rows.length)) out.push(rows.map((r) => r.map(Number)));
  }
  const t = plain(text);
  const eqs = [...t.matchAll(/((?:[-+]?\s*\d*\s*[xyz](?![a-z])\s*)+)=\s*(-?\d+)/g)].map((m) => {
    const co: Record<string, number> = { x: 0, y: 0, z: 0 };
    for (const tm of m[1].matchAll(/([-+]?)\s*(\d*)\s*([xyz])/g)) co[tm[3]] += (tm[1] === "-" ? -1 : 1) * (tm[2] === "" ? 1 : Number(tm[2]));
    return [co.x, co.y, co.z];
  });
  for (const n of [3, 2]) {
    for (let i = 0; i + n <= eqs.length; i++) {
      const blk = eqs.slice(i, i + n).map((r) => r.slice(0, n));
      if (n === 2 && eqs.slice(i, i + n).some((r) => r[2] !== 0)) continue;
      if (blk.every((r) => r.some((x) => x !== 0))) out.push(blk);
    }
  }
  return out;
}
const perms = (n: number): number[][] => (n === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
function matKey(M: number[][]): string | null {
  const flat = M.flat();
  if (flat.every((x) => Math.abs(x) <= 1)) return null;
  if (M.length === 2 && flat.includes(0)) return null;
  let g = 0;
  for (const x of flat) g = gcd(g, x);
  if (!g) return null;
  const S = M.map((r) => r.map((x) => x / g));
  let best: string | null = null;
  for (const T of [S, S[0].map((_, j) => S.map((r) => r[j]))])
    for (const rp of perms(M.length))
      for (const cp of perms(M.length))
        for (const s of [1, -1]) {
          const k = rp.map((r) => cp.map((c) => s * T[r][c] + 0).join(",")).join(";");
          if (best === null || k < best) best = k;
        }
  return `${M.length}:${best}`;
}
// ---------- finance ----------
const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function finAtoms(raw: string): { amounts: string[]; powers: string[]; rates: string[] } {
  const text = raw.replace(/(\d)·(\d)/g, "$1.$2");
  const amounts = [...text.matchAll(/₹\s?(\d{1,3}(?:,\d{2})*,\d{3}|\d+)(?:\.\d+)?/g)].map((m) => Number(m[1].replace(/,/g, ""))).filter((v) => v >= 1000).map(String);
  const powers = [...text.matchAll(/\((\d+\.\d+)\)([⁻]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g)].map((m) => `${Number(m[1])}^${Array.from(m[3], (c) => SUPD.indexOf(c)).join("")}`);
  const rates = [...text.matchAll(/(\d+(?:\.\d+)?)\s?%/g)].map((m) => String(Number(m[1])));
  return { amounts: [...new Set(amounts)].sort(), powers: [...new Set(powers)].sort(), rates: [...new Set(rates)].sort() };
}
// ---------- time-series data runs ----------
function dataRuns(text: string): number[][] {
  const out: number[][] = [];
  for (const m of plain(text).matchAll(/:\s*((?:-?\d+(?:\.\d+)?\s*,\s*){3,}-?\d+(?:\.\d+)?)/g)) {
    const v = m[1].split(",").map((s) => Number(s.trim()));
    const d = v.slice(1).map((x, i) => x - v[i]);
    if (v.every((x) => x >= 1900 && x <= 2100) && d.every((x) => x === d[0])) continue; // a year list
    out.push(v);
  }
  return out;
}
function affineKey(w: number[]): string | null {
  const d = w.slice(1).map((x, i) => Math.round((x - w[i]) * 1000));
  const nz = d.find((x) => x !== 0);
  if (nz === undefined || d.every((x) => x === d[0])) return null;
  let g = 0;
  for (const x of d) g = gcd(g, x);
  return d.map((x) => (x / g) * Math.sign(nz)).join(",");
}
// ---------- numerical-problems ratio fingerprint ----------
export function ratioKey(raw: string): string | null {
  const secs = /second/i.test(raw);
  let t = raw.replace(/½/g, ".5").replace(/−/g, "-").replace(/(\d),(\d{2}),(\d{3})\b/g, "$1$2$3").replace(/(\d),(\d{3})\b/g, "$1$2");
  t = t.replace(/\((?:i|ii|iii|iv|v)\)(?:\((?:a|b)\))?/g, " ").replace(/Case Study\s*[–-]?\s*(?:\d+|[IVX]+)\s*:?/gi, " ").replace(/(\d)\s+\.5/g, "$1.5");
  const vals: number[] = [];
  const unit = secs ? 60 : 1;
  t = t.replace(/(\d+(?:\.\d+)?)\s*hours?\s*(?:and\s*)?(\d+)\s*minutes?/gi, (_m, h, mi) => { vals.push((Number(h) * 60 + Number(mi)) * unit); return " "; });
  t = t.replace(/(\d+)\s*minutes?\s*(?:and\s*)?(\d+)\s*seconds?/gi, (_m, mi, s) => { vals.push(Number(mi) * 60 + Number(s)); return " "; });
  for (const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(hours?|minutes?)?/gi)) {
    let v = Number(m[1]);
    const u = (m[2] ?? "").toLowerCase();
    if (u.startsWith("hour")) v *= 60 * unit; else if (u.startsWith("minute")) v *= unit;
    if (v > 0) vals.push(v);
  }
  if (vals.length < 2) return null;
  vals.sort((a, b) => a - b);
  const tl = t.toLowerCase();
  const ROLES: Array<[string, string[]]> = [["out", ["empties", "emptied", "drain", "outlet", "empty the full", "empty it", "empty a full"]], ["leak", ["leak"]], ["alt", ["alternate"]],
    ["race", ["beat", "start", "race"]], ["stream", ["stream", "current"]], ["game", ["point"]], ["litre", ["litre"]]];
  const roles = ROLES.filter(([, ws]) => ws.some((w) => tl.includes(w))).map(([k]) => k).join("+");
  return `${roles}|${vals.map((v) => (v / vals[0]).toFixed(4)).join(",")}`;
}
// ---------- t-test tuple ----------
function tTuple(text: string): Array<string | null> | null {
  if (!/t-test|\bt\b-?(?:statistic|value)|t₀|t_\{|degrees? of freedom|d\.f\./i.test(text)) return null;
  const t = plain(text);
  const g = (re: RegExp) => { const m = t.match(re); return m ? String(Number(m[1])) : null; };
  const n = g(/(?:sample of|n =|size)\s*(\d+)/i), mean = g(/(?:\bmean\b[^0-9μ]{0,30}?|\\bar\{x\}\s*=\s*)(\d+(?:\.\d+)?)/i);
  const mu = g(/(?:μ₀?|\\mu(?:_\{?0\}?)?)\s*=\s*(\d+(?:\.\d+)?)/), s = g(/(?:standard deviation (?:of|is|=)|\bs\s*=)\s*(\d+(?:\.\d+)?)/i);
  const tup = [n, mean, mu, s];
  return tup.filter((x) => x !== null).length >= 3 ? tup : null;
}

export interface RowData { id: string; authored: boolean; stem: string | null; lpp: string[]; mats: string[]; fin: ReturnType<typeof finAtoms> | null; runs: number[][]; t: Array<string | null> | null; financial: boolean; ratio: string | null }
const stemOf = (s: string) => { const i = s.lastIndexOf("(iii)"); return i > 40 ? s.slice(0, i) : null; };
export function extract(q: CanonicalQuestion): RowData {
  const text = q.questionText ?? "";
  const financial = /emi|perpetuity|bond|cagr|depreciation/.test(q.topicKey);
  return {
    id: q.id, authored: q.questionProvenance === "authored", stem: stemOf(text),
    lpp: /linear-prog/.test(q.topicKey) ? lppLines(text) : [],
    mats: /linear-prog/.test(q.topicKey) ? [] : [...new Set(matrices(text).map(matKey).filter((k): k is string => k !== null))],
    fin: financial ? finAtoms(text) : null, runs: dataRuns(text), t: tTuple(text), financial,
    ratio: /numerical-problems/.test(q.topicKey) ? ratioKey(text) : null,
  };
}
/** lines in both x and y (axis-parallel lines such as x = 3 are too common to count in the pair rule) */
const twoVar = (ls: string[]) => ls.filter((l) => { const [a, b] = l.split(",").map(Number); return a !== 0 && b !== 0; });
const same = (a: string[], b: string[]) => a.length > 0 && a.length === b.length && a.every((x, i) => x === b[i]);
const shared = (a: string[], b: string[]) => a.filter((x) => b.includes(x));
/** Why an authored row x copies the data of an official row y (empty = no copy). */
export function officialCopy(x: RowData, y: RowData): string[] {
  const why: string[] = [];
  if (x.lpp.length >= 2 && same([...x.lpp].sort(), [...y.lpp].sort())) why.push("lpp-cset");
  else if (shared(twoVar(x.lpp), twoVar(y.lpp)).length >= 2) why.push("lpp-2-lines");
  const m = shared(x.mats, y.mats); if (m.length) why.push(`matrix ${m[0]}`);
  if (x.fin && y.fin) {
    const amt = shared(x.fin.amounts, y.fin.amounts), pw = shared(x.fin.powers, y.fin.powers);
    if (amt.length && pw.length) why.push(`fin ₹${amt[0]} with (${pw[0]})`);
    else if (!x.fin.powers.length && amt.length >= 2 && shared(x.fin.rates, y.fin.rates).length) why.push(`fin ₹${amt.join(", ₹")} at ${shared(x.fin.rates, y.fin.rates)[0]}%`);
  }
  // a run of 5 values equal up to shift and scale (with at least 3 different steps, so a plain pattern is not "data"), or 4 values verbatim
  const wins5 = (v: number[]) => v.length < 5 ? [] : v.slice(0, v.length - 4).map((_, i) => v.slice(i, i + 5)).filter((w) => new Set(w.slice(1).map((x, k) => x - w[k])).size >= 3).map(affineKey).filter((k): k is string => k !== null);
  const wins4 = (v: number[]) => v.length < 4 ? [] : v.slice(0, v.length - 3).map((_, i) => v.slice(i, i + 4).join(","));
  const y5 = new Set(y.runs.flatMap(wins5)), y4 = new Set(y.runs.flatMap(wins4));
  for (const r of x.runs) {
    const h5 = wins5(r).find((k) => y5.has(k)), h4 = wins4(r).find((k) => y4.has(k));
    if (h5 || h4) { why.push(h4 ? `ts-run verbatim ${h4}` : `ts-run affine ${h5}`); break; }
  }
  if (x.t && y.t && x.t.filter((v, i) => v !== null && v === y.t![i]).length >= 3) why.push("t-test tuple");
  if (x.ratio && x.ratio === y.ratio) why.push(`ratio ${x.ratio}`);
  return why;
}
/** Between two authored rows only an exact or rescaled duplicate of the whole data set counts. */
export function authoredDuplicate(x: RowData, y: RowData): string[] {
  if (x.stem !== null && x.stem === y.stem) return [];
  const why: string[] = [];
  if (x.lpp.length >= 2 && same([...x.lpp].sort(), [...y.lpp].sort())) why.push("lpp-cset");
  if (x.mats.length && same([...x.mats].sort(), [...y.mats].sort())) why.push("matrix set");
  if (x.fin && y.fin && x.fin.amounts.length && same(x.fin.amounts, y.fin.amounts) && same(x.fin.powers.length ? x.fin.powers : x.fin.rates, y.fin.powers.length ? y.fin.powers : y.fin.rates)) why.push("fin tuple");
  const whole = (v: number[]) => affineKey(v);
  const yr = new Set(y.runs.map(whole).filter(Boolean));
  if (x.runs.some((r) => r.length >= 4 && yr.has(whole(r)))) why.push("ts data");
  if (x.t && y.t && x.t.every((v, i) => v === y.t![i])) why.push("t-test tuple");
  if (x.ratio && x.ratio === y.ratio && x.ratio.split(",").length >= 3) why.push(`ratio ${x.ratio}`);
  return why;
}
export interface DataHit { authored: string; other: string; why: string[] }
export function findDataCopies(rows: readonly CanonicalQuestion[], official: readonly CanonicalQuestion[], otherAuthored: readonly CanonicalQuestion[] = []): DataHit[] {
  const A = rows.filter((q) => q.questionProvenance === "authored").map(extract);
  const O = official.filter((q) => q.questionProvenance !== "authored").map(extract);
  const B = otherAuthored.filter((q) => q.questionProvenance === "authored").map(extract);
  const hits: DataHit[] = [];
  for (const x of A) for (const y of O) { const w = officialCopy(x, y); if (w.length) hits.push({ authored: x.id, other: y.id, why: w }); }
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const w = authoredDuplicate(A[i], A[j]); if (w.length) hits.push({ authored: A[i].id, other: A[j].id, why: w }); }
  // our own bank includes the 041 authored rows: an exact or rescaled duplicate of one is a duplicate too
  for (const x of A) for (const y of B) { const w = authoredDuplicate(x, y); if (w.length) hits.push({ authored: x.id, other: y.id, why: w }); }
  return hits;
}
/** Flagged pairs that were read and are NOT copies, each with its reason. */
export const DATA_ALLOWLIST: ReadonlyArray<{ authored: string; other: string; reason: string }> = [];
const allowed = (h: DataHit) => DATA_ALLOWLIST.some((e) => (e.authored === h.authored && e.other === h.other) || (e.authored === h.other && e.other === h.authored));
const OFFICIAL = [...class12AppliedMathsBank, ...class12MathsBank].filter((q) => q.questionProvenance !== "authored");

describe("Class 12 Applied Maths (241) authored DATA originality guard", () => {
  const hits = findDataCopies(class12AppliedMathsBank, OFFICIAL, class12MathsBank);
  it("no authored row reuses the data of an official 241/041 row, or duplicates the data of another authored row", () => {
    const bad = hits.filter((h) => !allowed(h)).map((h) => `${h.authored} ~ ${h.other} [${h.why.join(", ")}]`);
    expect(bad, `${bad.length} data copies:\n${bad.join("\n")}`).toEqual([]);
  });
  it("every allowlist entry is still flagged and has a reason", () => {
    for (const e of DATA_ALLOWLIST) {
      expect(e.reason.length).toBeGreaterThan(20);
      expect(hits.some((h) => allowed(h) && [h.authored, h.other].includes(e.authored)), `${e.authored} ~ ${e.other} no longer flagged`).toBe(true);
    }
  });
  it("the extractors see the data: authored LPP, determinant, finance and time-series rows all yield atoms", () => {
    const A = class12AppliedMathsBank.filter((q) => q.questionProvenance === "authored").map((q) => [q, extract(q)] as const);
    const share = (ch: string, f: (d: RowData) => boolean) => { const r = A.filter(([q]) => q.topicKey === `c12-amath-${ch}`); return r.filter(([, d]) => f(d)).length / r.length; };
    expect(share("linear-programming", (d) => d.lpp.length > 0)).toBeGreaterThan(0.4);
    expect(share("determinants", (d) => d.mats.length > 0)).toBeGreaterThan(0.4);
    expect(share("emi", (d) => (d.fin?.amounts.length ?? 0) > 0)).toBeGreaterThan(0.4);
    expect(share("perpetuity-and-sinking-fund", (d) => (d.fin?.amounts.length ?? 0) > 0)).toBeGreaterThan(0.4);
    expect(share("time-series", (d) => d.runs.length > 0)).toBeGreaterThan(0.4);
  });
  it("calibration: a planted copy of each kind is caught; genuine family variants pass", () => {
    const base = { classLevel: "12", subject: "Maths", subtopic: "x", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying", answer: "", solutionSteps: [], finalAnswer: "" } as unknown as CanonicalQuestion;
    const off = (id: string, topicKey: string, questionText: string) => ({ ...base, id, topicKey, questionText }) as CanonicalQuestion;
    const auth = (id: string, topicKey: string, questionText: string) => ({ ...base, id, topicKey, questionText, questionProvenance: "authored" }) as CanonicalQuestion;
    const caught = (o: CanonicalQuestion, a: CanonicalQuestion) => findDataCopies([a], [o]).length > 0;
    const L = "c12-amath-linear-programming", Dt = "c12-amath-determinants", E = "c12-amath-emi", T = "c12-amath-time-series", I = "c12-amath-inferential-statistics";
    // the official rows themselves (taken from the bank, so the plant is a real official data set)
    const byId = new Map(OFFICIAL.map((q) => [q.id, q]));
    const lppOff = byId.get("C12A-PYQ-2025-465-29B")!; // Maximise z = 50x + 30y subject to 2x + y ≤ 18, 3x + 2y ≤ 34
    expect(caught(lppOff, auth("P1", L, "A potter makes x jugs and y lamps. Clay: 4x + 2y ≤ 36 kg; kiln time: 6x + 4y ≤ 68 hours. Maximise the profit Z = 70x + 40y."))).toBe(true);
    const sysOff = byId.get("C12A-PYQ-2023-465-SET4-32B")!; // x − y + z = 4, 2x + y − 3z = 0, x + y + z = 2
    expect(caught(sysOff, auth("P2", Dt, "Three friends' purchases give the equations 2x + y − 3z = 7, x + y + z = 9, x − y + z = 1. Solve them by Cramer's rule."))).toBe(true);
    const emiOff = byId.get("C12A-PYQ-2026-465-25")!; // ₹2,00,000 at 15% p.a., 4 years, (1·0125)⁻⁴⁸
    expect(caught(emiOff, auth("P3", E, "Vikram borrows ₹2,00,000 for a shop, repayable monthly over 4 years at 15% p.a. compounded monthly. Find his EMI. [Use (1.0125)⁻⁴⁸ = 0.5509]"))).toBe(true);
    const tsOff = byId.get("C12A-PYQ-2024-COMPTT-465-S-24")!; // production 16, 14, 20, 18, 22, 17, 19, 21, 20
    expect(caught(tsOff, auth("P4", T, "A mill's output was: Year : 2011, 2012, 2013, 2014, 2015, 2016; Output : 26, 24, 30, 28, 32, 27. Find 3-yearly moving averages."))).toBe(true);
    const tOff = off("TOFF", I, "A random sample of 10 bulbs has a mean life of 1,200 hours. Test at 5% whether the population mean μ = 1250 hours, given s = 60 (t-test).");
    expect(caught(tOff, auth("P5", I, "A sample of 10 phones has mean battery life 1200 minutes; s = 60. Using a t-test, test μ = 1250."))).toBe(true);
    // a rescaled duplicate between two authored rows is caught; a genuine variant is not
    const v1 = auth("V1", L, "Maximise Z = 4x + 5y subject to 3x + 6y ≤ 54, 5x + 4y ≤ 60, x ≥ 0, y ≥ 0.");
    expect(findDataCopies([v1, auth("V2", L, "A bakery: maximise profit Z = 9x + 2y subject to x + 2y ≤ 18, 10x + 8y ≤ 120, x ≥ 0, y ≥ 0.")], []).length).toBe(1);
    expect(findDataCopies([v1, auth("V3", L, "Maximise Z = 4x + 5y subject to 3x + 5y ≤ 45, 6x + y ≤ 36, x ≥ 0, y ≥ 0.")], []).length).toBe(0);
    // shared stems and generic numbers are not copies
    expect(caught(emiOff, auth("N1", E, "Meena borrows ₹3,40,000 at 9% p.a. compounded monthly for 3 years. Find the EMI. [Use (1.0075)⁻³⁶ = 0.7641]"))).toBe(false);
    // a duplicate of a 041 authored row's matrix is caught (our own bank)
    const m041 = { ...auth("M041", "c12-math-determinants", "Find the inverse of \\(\\begin{bmatrix} 1 & 2 & 0 \\\\ -1 & 1 & 3 \\\\ 2 & 0 & 1 \\end{bmatrix}\\).") } as CanonicalQuestion;
    expect(findDataCopies([auth("M241", Dt, "Using cofactors, find A⁻¹ for A = \\(\\begin{bmatrix} 2 & 0 & 1 \\\\ 1 & 2 & 0 \\\\ -1 & 1 & 3 \\end{bmatrix}\\).")], [], [m041]).length).toBe(1);
    expect(caught(tsOff, auth("N2", T, "Year : 2011, 2012, 2013, 2014, 2015; Sales : 31, 35, 33, 40, 44. Fit a trend line."))).toBe(false);
  });
  it("calibration (ratio, round 2): NP-081 as first written (SQP 2023-24-36A × 2, relabelled) is caught; the fixed row and a genuine variant pass", () => {
    const base = { classLevel: "12", subject: "Maths", subtopic: "Pipes and cisterns", section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying", answer: "", solutionSteps: [], finalAnswer: "" } as unknown as CanonicalQuestion;
    const NP = "c12-amath-numerical-problems";
    const auth = (id: string, questionText: string) => ({ ...base, id, topicKey: NP, questionText, questionProvenance: "authored" }) as CanonicalQuestion;
    const off = OFFICIAL.find((q) => q.id === "C12A-SQP-2023-24-36A")!; // A+B 6 h, B+C 10 h, A+C 7½ h
    const before = auth("NP081-r1", "Pipes A and B together fill a tank in 12 hours, B and C together in 15 hours, and A and C together in 20 hours. How long will A, B and C take together?");
    const after = class12AppliedMathsBank.find((q) => q.id === "C12A-LT-NP-081")!;
    expect(findDataCopies([before], [off]).map((h) => h.why.join()).join()).toMatch(/^ratio /);
    expect(findDataCopies([after], [off])).toEqual([]);
    expect(after.questionText).toMatch(/9 hours.*12 hours.*18 hours/);
    // unit change and relabelling do not hide a copy; a different ratio is not flagged
    expect(findDataCopies([auth("U1", "Pipes P and Q together fill a cistern in 450 minutes, Q and R in 6 hours, and P and R in 10 hours. Find the time all three take.")], [off]).length).toBe(1);
    expect(findDataCopies([auth("U2", "Pipes A and B together fill a tank in 20 minutes, B and C in 30 minutes, and A and C in 36 minutes. How long do all three take?")], [off]).length).toBe(0);
    // a rescaled race (600 m, 30 m or 6 s against 1,000 m, 50 m or 10 s) is caught
    const race = { ...base, id: "R-OFF", topicKey: NP, questionText: "In a 1000 m race, A beats B by 50 m or 10 seconds. Find A's time." } as CanonicalQuestion;
    expect(findDataCopies([auth("R1", "In a 600 m race, A beats B by 30 m or 6 seconds. A's time for the race is")], [race]).length).toBe(1);
    expect(findDataCopies([auth("R2", "In a 600 m race, A beats B by 30 m or 5 seconds. A's time for the race is")], [race]).length).toBe(0);
  });
});
