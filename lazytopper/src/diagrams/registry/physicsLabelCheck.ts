/**
 * PHYS-SOLUTION-FIGURES-1 - GUARD-TEST helper (never imported by the app): does a bound Physics drawing show what its row's marking
 * steps name? Compares the letters drawn with the letters in the row's "Diagram:" and "Labels:" steps, and the numbers drawn with the
 * row's own numbers.
 */
export interface PhysRow {
  topicKey?: string;
  questionText?: string;
  solutionSteps?: string[];
  finalAnswer?: string;
  solutionFigureSpec?: string;
  diagramDescription?: string;
}

const SUBS: Record<string, string> = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₊": "+", "₋": "-", "ₑ": "e", "ₒ": "o", "ₙ": "n", "ₘ": "m", "ₓ": "x", "ₐ": "a", "ᵢ": "i", "ₚ": "p", "ₛ": "s", "ₜ": "t", "ᵣ": "r", "ₕ": "h", "ₖ": "k", "ₗ": "l" };
/** One spelling for a label: \(V_{L}\), Vₗ, V_L -> V_L; f₀, fₒ -> f_o; A' -> A′. */
export function plain(s: string): string {
  let t = s
    .replace(/\\\(|\\\)/g, "")
    .replace(/\\(?:mathrm|vec|text)\{([^{}]*)\}/g, "$1")
    .replace(/\\(?:mathrm|vec|text)\{([^{}]*)\}/g, "$1")
    .replace(/[{}\u20d7\u0302]/g, "")
    .replace(/''/g, "″")
    .replace(/'/g, "′")
    .replace(/′′/g, "″");
  t = t.replace(/[₀-₉₊₋ₐ-ₜᵢᵣ]+/gu, (m) => `_${[...m].map((c) => SUBS[c] ?? c).join("")}`);
  return t.replace(/\b([fFuv])_0(?![0-9])/g, "$1_o").replace(/ϕ/g, "φ");
}
/** Prose that looks like a letter: the article "a", "x-axis", "U-shaped"; a part mark "(a)" in front. */
const prose = (s: string) => s.replace(/^\s*(?:\((?:[a-e]|[ivIV]+)\)\s*)+/, " ").replace(/(?<![\w′])a (?=[A-Za-zα-ω(])/g, " ").replace(/(?<![\w′])[A-Za-z](?=-(?:axis|axes|shaped|intercept|direction|V |I ))/g, " ").replace(/\([xyz]\)/g, " ");
/** The letters a text names: single letters with a subscript or primes (A′, f_o, δ_m, i) and the points of runs such as AB, PQRS. */
export function lettersIn(text: string): string[] {
  const out = new Set<string>();
  for (const m of prose(plain(text)).matchAll(/(?<![A-Za-zα-ωΑ-Ω0-9_√/])([A-Z][′″]*(?:[A-Z][′″]*)*|[a-zα-ωΔ])(?:_([A-Za-z0-9]+))?([′″]*)(?![A-Za-zα-ω0-9])/gu)) {
    const [, run, subs, tail] = m;
    if (subs || !/[A-Z]/.test(run[0])) out.add(`${run}${tail}${subs ? `_${subs}` : ""}`);
    else for (const p of run.matchAll(/[A-Z][′″]*/gu)) out.add(p[0]);
  }
  return [...out];
}
const numbersIn = (s: string): string[] => [...plain(s).replace(/·/g, ".").matchAll(/(?<![A-Za-z_0-9.])\d+(?:\.\d+)?/g)].map((m) => m[0]);

/** Letters the steps use in prose or in a formula, not as a label of the drawing: [row id, letters, why]. Every entry was read. */
export const NOT_LABELS: Record<string, readonly [string, string]> = {
  "C12P-PYQ-2020-55-5-1-35A": ["f R", "the result f = R/2 derived in the same step"],
  "C12P-PYQ-2023-55-1-1-35": ["i_c", "the critical angle 24.5° the drawn 60° is compared with"],
  "C12P-PYQ-2023-COMPTT-55-C-3-33A": ["f", "'between f and 2f' is between F and C, both drawn"],
  "C12P-PYQ-2025-55-5-1-33B": ["u", "the object distance, drawn as u_o"],
  "C12P-PYQ-2025-55-6-1-20": ["i_c n", "the critical angle and index the drawn angles are compared with"],
  "C12P-APQ-2023-24-S2-32B": ["F′_e", "the focus of the eyepiece on the object side, drawn as F_e"],
};

/** Every disagreement between a row and its drawings ([] = the drawings are the row's). */
export function physicsRowProblems(id: string, row: PhysRow, bound: readonly { step?: number; drawing: string; filePath: string }[], covered: readonly number[], labelsOf: (drawing: string) => readonly string[]): string[] {
  const out: string[] = [];
  const steps = row.solutionSteps ?? [];
  const folder = `/figures/solutions/c12-physics/${String(row.topicKey ?? "").replace("c12-phys-", "")}/`;
  const need = new Set<string>();
  const angles = new Set<string>();
  steps.forEach((s, i) => {
    const d = /\bDiagram:/.exec(s);
    if (d && !covered.includes(i + 1)) out.push(`step ${i + 1} is a Diagram: step with no drawing`);
    if (!d && covered.includes(i + 1)) out.push(`step ${i + 1} is not a Diagram: step`);
    const l = /\bLabels?:/.exec(s);
    const from = d ?? l;
    if (!from) return;
    // "i = 60°": the angle itself has to be drawn; the letter need not be.
    const named = plain(s.slice(from.index + from[0].length)).replace(/(?<![\w′])[a-zα-ω](?:_\w+)? = (\d+(?:\.\d+)?)°/g, (_, v: string) => {
      angles.add(v);
      return " ";
    });
    for (const x of lettersIn(named)) need.add(x);
  });
  const drawn = new Set<string>();
  const drawnNumbers = new Set<string>();
  const text = plain([row.questionText, ...steps, row.finalAnswer, row.solutionFigureSpec, row.diagramDescription].join(" ")).replace(/·/g, ".");
  const rowNumbers = new Set(numbersIn(text));
  for (const b of bound) {
    if (!b.filePath.startsWith(folder)) out.push(`${b.filePath} is not in the row's chapter folder`);
    for (const lab of labelsOf(b.drawing)) {
      for (const x of lettersIn(lab)) drawn.add(x);
      for (const x of numbersIn(lab)) drawnNumbers.add(x);
      for (const x of numbersIn(lab)) if (!rowNumbers.has(x)) out.push(`${b.drawing} draws the number ${x}, which the row does not give`);
    }
  }
  for (const v of angles) if (!drawnNumbers.has(v)) out.push(`the steps give the angle ${v}°, which is not drawn`);
  const waived = new Set((NOT_LABELS[id]?.[0] ?? "").split(" "));
  const missing = [...need].filter((x) => !drawn.has(x) && !waived.has(x));
  if (missing.length) out.push(`named by the steps but not drawn: ${missing.join(" ")}`);
  for (const w of waived) if (w && (!need.has(w) || drawn.has(w))) out.push(`NOT_LABELS lists ${w}, which the steps do not name or the drawing shows`);
  return out;
}
