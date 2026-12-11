// @vitest-environment node
// C12-AMATH-OFFICIAL-1: copy of ../maths/authoredIntervalOptions.guard.test.ts, applied to EVERY 241 row (all are official), so an
// official increasing/decreasing MCQ that offers a second correct (sub-interval) option is caught and its key reviewed.
// C12-AUTHORED-DEDUP-1 round 2 (11 Dec 2026, examiner review D, pattern 5): an interval MCQ whose key is an interval on which
// a function is increasing / decreasing must not offer a distractor that is a SUB-INTERVAL of the key — the function is
// monotonic there too, so that option is also correct (AD-006 offered (1, e) beside the key (1, e²)).
// The check parses every option of an authored MCQ whose stem asks where a function is increasing, decreasing or monotonic
// and whose key is an interval (or a union of intervals), and fails if another option's interval set lies inside the key's.
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { class12AppliedMathsBank } from "./index";

type Iv = { lo: number; hi: number; loC: boolean; hiC: boolean };

/** Value of a bound such as "−∞", "e²", "3π/4", "−1/√3", "2.5". Returns NaN when it cannot be read. */
export function bound(src: string): number {
  const s = src.trim().replace(/−|–/g, "-").replace(/\s+/g, "");
  if (/^[+-]?∞$/.test(s)) return s.startsWith("-") ? -Infinity : Infinity;
  const toks = s.match(/\d+(?:\.\d+)?|π|e|√|[²³]|[-+*/()]/g);
  if (!toks || toks.join("") !== s) return NaN;
  let i = 0;
  const peek = () => toks[i];
  const atom = (): number => {
    const t = toks[i++];
    let v: number;
    if (t === "(") { v = expr(); i++; }
    else if (t === "√") v = Math.sqrt(atom());
    else if (t === "π") v = Math.PI;
    else if (t === "e") v = Math.E;
    else if (t === "-") v = -atom();
    else v = Number(t);
    while (peek() === "²" || peek() === "³") v = v ** (toks[i++] === "²" ? 2 : 3);
    // implicit product: 3π, 2√3, 3e
    if (peek() !== undefined && /^(π|e|√|\d|\()/.test(peek()!) && t !== "(") v *= atom();
    return v;
  };
  const term = (): number => {
    let v = atom();
    while (peek() === "*" || peek() === "/") v = toks[i++] === "*" ? v * atom() : v / atom();
    return v;
  };
  const expr = (): number => {
    let v = term();
    while (peek() === "+" || peek() === "-") v = toks[i++] === "+" ? v + term() : v - term();
    return v;
  };
  const v = expr();
  return i === toks.length ? v : NaN;
}

/** "(1, e²)", "[0, π/2) ∪ (3π/2, 2π]", "x ∈ (1, 3)" → intervals; null when the text is not an interval set. */
export function intervals(text: string): Iv[] | null {
  const s = text.replace(/^\s*[a-z]\s*∈\s*/i, "").trim();
  const parts = s.split("∪").map((p) => p.trim());
  const out: Iv[] = [];
  for (const p of parts) {
    const m = p.match(/^([([])([^,]+),([^,]+)([)\]])$/);
    if (!m) return null;
    const lo = bound(m[2]), hi = bound(m[3]);
    if (Number.isNaN(lo) || Number.isNaN(hi) || lo >= hi) return null;
    out.push({ lo, hi, loC: m[1] === "[", hiC: m[4] === "]" });
  }
  return out;
}

/** every interval of `inner` lies inside some interval of `outer` (end points respected) */
export function inside(inner: Iv[], outer: Iv[]): boolean {
  const eps = 1e-12;
  return inner.every((a) =>
    outer.some((b) => {
      const loOk = a.lo > b.lo + eps || (Math.abs(a.lo - b.lo) <= eps && (b.loC || !a.loC));
      const hiOk = a.hi < b.hi - eps || (Math.abs(a.hi - b.hi) <= eps && (b.hiC || !a.hiC));
      return loOk && hiOk;
    }),
  );
}

const MONO = /increasing|decreasing|monoton/i;
/** ids of options (letters) that are sub-intervals of the key, for one MCQ; [] when the row is not an interval MCQ */
export function subIntervalDistractors(q: CanonicalQuestion): string[] {
  if (!q.options || q.options.length !== 4 || !MONO.test(q.questionText ?? "")) return [];
  const key = intervals(q.answer ?? "");
  if (!key) return [];
  const bad: string[] = [];
  q.options.forEach((o, k) => {
    if (o === q.answer) return;
    const iv = intervals(o);
    if (iv && inside(iv, key)) bad.push(`(${"ABCD"[k]}) ${o}`);
  });
  return bad;
}

describe("Class 12 Applied Maths (241) interval MCQs: no distractor inside the key interval", () => {
  it("no increasing/decreasing MCQ offers a sub-interval of its key as a distractor", () => {
    const bad = class12AppliedMathsBank
      .flatMap((q) => subIntervalDistractors(q).map((o) => `${q.id}: key ${q.answer}, also correct ${o}`));
    expect(bad).toEqual([]);
  });

  it("the check visits the bank's increasing/decreasing MCQs (it is not vacuous)", () => {
    // No official 241 MCQ in the 2022-2026 papers or SQPs is keyed by an interval, so the scan is proved to run over the
    // monotonicity MCQs that exist; any future interval-keyed row is then checked by the test above.
    const visited = class12AppliedMathsBank.filter((q) => q.options && MONO.test(q.questionText ?? ""));
    expect(visited.length).toBeGreaterThan(0);
  });

  it("self-test: AD-006 as first written is flagged; end points and unions are respected", () => {
    const q = (answer: string, options: string[]) =>
      ({ id: "T", questionText: "The function f is strictly increasing in the interval", answer, options }) as unknown as CanonicalQuestion;
    expect(subIntervalDistractors(q("(1, e²)", ["(0, 1)", "(1, e²)", "(e², ∞)", "(1, e)"]))).toEqual(["(D) (1, e)"]);
    expect(subIntervalDistractors(q("(1, e²)", ["(0, 1)", "(1, e²)", "(e², ∞)", "(0, e)"]))).toEqual([]);
    expect(subIntervalDistractors(q("(0, π/2)", ["[0, π/2]", "(0, π/2)", "(π/4, π/2)", "(π/2, π)"]))).toEqual(["(C) (π/4, π/2)"]);
    expect(subIntervalDistractors(q("(−∞, −1) ∪ (1, ∞)", ["(2, 5)", "(−1, 1)", "(−∞, −1) ∪ (1, ∞)", "(−∞, 1)"]))).toEqual(["(A) (2, 5)"]);
    expect(bound("3π/4")).toBeCloseTo((3 * Math.PI) / 4);
    expect(bound("−1/√3")).toBeCloseTo(-1 / Math.sqrt(3));
    expect(bound("e²")).toBeCloseTo(Math.E ** 2);
  });
});
