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
    .replace(/[{}]|\u20d7|\u0302/g, "")
    .replace(/''/g, "″")
    .replace(/'/g, "′")
    .replace(/′′/g, "″");
  t = t.replace(/[₀-₉₊₋ₐ-ₜᵢᵣ]+/gu, (m) => `_${[...m].map((c) => SUBS[c] ?? c).join("")}`);
  return t.replace(/\b([fFuv])_0(?![0-9])/g, "$1_o").replace(/ϕ/g, "φ").replace(/\bE_c(?![a-z])/g, "E_C").replace(/\bE_v(?![a-z])/g, "E_V").replace(/\bRL\b/g, "R_L");
}
/** Prose that looks like a letter, taken out before the letters are read: part marks in front, quotation marks, the article "a",
 *  axes and planes ("x-axis", "x–y plane"), "p-n junction", "n-type", units, nuclide symbols, abbreviations. */
const PROSE: readonly [RegExp, string][] = [
  [/^\s*(?:\((?:[a-eA-E]|[ivIV]+)\)\s*)+/, " "],
  [/(?<=^|[\s(])[′″]([^′″]+)[′″](?=[\s.,;:)]|$)/g, " $1 "],
  [/(?<![\w′])a (?![=≈<>])/g, " "],
  [/[xyz]\s*[–-]\s*[xyz] plane/g, " "],
  [/[+−-]?\b[xyzXYZ][ -]?(?:axis|axes|direction)/g, " "],
  [/(?<![\w′])[A-Za-z](?=-(?:shaped|intercept|V |I ))/g, " "],
  [/\([xyz]\)|\b(?:e\.g|i\.e|B\.E)\.?/g, " "],
  [/\bp[-–]?n (?=junction|diode)|\b[pn][- ]?(?:type|side|end|region)\b/g, " "],
  [/α-particles?|\b(?:EM|MS|LCR|LRC|AC|DC|OR|UV|IR)\b/g, " "],
  [/\d\s*K\b|\brad\/s|\bm\/s/g, " "],
  [/[⁰¹²³⁴-⁹]+[A-Z][a-z]?/g, " "],
  [/π\/2/g, " "],
];
const prose = (s: string) => PROSE.reduce((t, [re, to]) => t.replace(re, to), s);
/** The letters a text names: single letters with a subscript or primes (A′, f_o, δ_m, i) and the points of runs such as AB, PQRS. */
export function lettersIn(text: string): string[] {
  const out = new Set<string>();
  for (const m of prose(plain(text)).matchAll(/(?<![A-Za-zα-ωΑ-Ω0-9√])(?:([A-Za-zα-ω][′″]*)_([A-Za-z]+|[0-9]+)|([A-Z][′″]*(?:[A-Z][′″]*)*|[a-zα-ωΔ][′″]*)(?![A-Za-zα-ω0-9_]))/gu)) {
    const [, base, subs, run] = m;
    if (base) out.add(`${base}_${subs}`);
    else if (!/[A-Z]/.test(run[0])) out.add(run);
    else for (const p of run.matchAll(/[A-Z][′″]*/gu)) out.add(p[0]);
  }
  return [...out];
}
/** Numbers other than 0 (an origin or a zero mark) and exponents (l^2, 10^−6, ^56Fe). */
const numbersIn = (s: string): string[] => [...plain(s).replace(/·/g, ".").replace(/\^[−\d]+/g, " ").matchAll(/(?<![A-Za-z_0-9.])\d+(?:\.\d+)?/g)].map((m) => m[0]).filter((x) => x !== "0");

/** Numbers a drawing may show that a row need not give: tick marks of a scale and names of media, not data of the question. */
export const SCALE_NUMBERS: Record<string, readonly [string, string]> = {
  "be-curve": ["2 4 6 8 10 50 100 150 200 250", "ticks of the two axes"],
  "n-theta": ["90 180", "ticks of the angle axis"],
  "n-theta-log": ["90 180", "ticks of the angle axis"],
  "nucleon-u-mev": ["1 2 3 100", "ticks of the two axes"],
  "flux-0-5s": ["2 3", "ticks of the time axis"],
  "emf-0-5s": ["2 3", "ticks of the time axis"],
  "slit-phase": ["2 4", "ticks at multiples of 2π"],
  "ac-lead-t": ["2 3 4", "ticks at quarters of the period"],
  "ac-lag-t": ["2 3 4", "ticks at quarters of the period"],
  "ac-lead-wt": ["2 3", "ticks at multiples of π/2"],
  "ac-lead-v-i": ["2 3", "ticks at multiples of π/2"],
  "ac-lead-eps": ["2 3", "ticks at multiples of π/2"],
  "ac-lag-wt": ["2 3", "ticks at multiples of π/2"],
  "front-refract-denser": ["1 2", "names of the two media"],
  "orbit-wave-n": ["4", "the drawing says which n it is drawn for"],
};

/** Letters the steps use in prose or in a formula, not as a label of the drawing: [row id, letters, why]. Every entry was read. */
export const NOT_LABELS: Record<string, readonly [string, string]> = {
  "C12P-PYQ-2020-55-5-1-35A": ["f R", "the result f = R/2 derived in the same step"],
  "C12P-PYQ-2023-55-1-1-35": ["i_c", "the critical angle 24.5° the drawn 60° is compared with"],
  "C12P-PYQ-2023-COMPTT-55-C-3-33A": ["f", "'between f and 2f' is between F and C, both drawn"],
  "C12P-PYQ-2025-55-5-1-33B": ["u", "the object distance, drawn as u_o"],
  "C12P-PYQ-2025-55-6-1-20": ["i_c n", "the critical angle and index the drawn angles are compared with"],
  "C12P-PYQ-2019-55-1-1-16A": ["t", "the time in BC = vt, drawn as the length vt"],
  "C12P-PYQ-2019-55-1-1-16B": ["t", "the time in BC = v₁t, drawn as the length v_1t"],
  "C12P-PYQ-2024-55-5-1-33A": ["τ", "the time in BC = v₁τ, drawn as the length v_1τ"],
  "C12P-PYQ-2025-55-5-2-25": ["τ", "the time in BC = vτ, drawn as the length vτ"],
  "C12P-SQP-2023-24-31B": ["I", "'Medium I (denser)' is drawn as 'denser'"],
  "C12P-PYQ-2025-55-5-1-22": ["T", "the condition T = 0 K: the bands are drawn filled and empty as at 0 K"],
  "C12P-APQ-2023-24-S1-29": ["b", "the '(b)' of the alternative answer quoted in the step"],
  "C12P-PYQ-2019-55-1-1-25A": ["X_L X_C", "the formula for Z in the same step"],
  "C12P-PYQ-2020-55-1-3-32": ["V_R V_C", "drawn by their peak values V_Rm and V_Cm, as the step defines them"],
  "C12P-SQP-2022-23-28": ["t", "the time axis is drawn as ωt, as the row's figure spec says"],
  "C12P-SQP-2023-24-33B": ["i", "the '(i)' that names the curve for R₁"],
  "C12P-EXEMP-7-vsa-18": ["I", "the line I = I_max/√2, drawn at 0.7 on the I_max axis"],
  "C12P-PYQ-2019-55-4-1-13": ["R", "the external resistance of the circuit, not part of the graph"],
  "C12P-PYQ-2020-55-3-1-28": ["d", "the subscript of v_d in the formula J = nev_d"],
  "C12P-PYQ-2025-55-7-1-17": ["ε", "the step allows ε or E; E is drawn, as in the question"],
  "C12P-PYQ-2025-COMPTT-55-S-2-27": ["V_A V_B", "the formula V_A − V_B = ε₁ − Ir₁"],
  "C12P-PYQ-2026-55-4-3-27": ["V_B V_D", "the balance condition V_B = V_D; the points B and D are drawn"],
  "C12P-PYQ-2025-COMPTT-55-S-1-31B": ["L", "the formulas |ε| = L dI/dt and U = ½LI²"],
  "C12P-CFPQ1-086": ["a", "'larger than in part (a)'"],
  "C12P-EXEMP-6-la-32": ["m", "in the slope 2μ₀nNπb²m, which is drawn"],
  "C12P-PYQ-2019-55-4-1-25A": ["V", "the formula E = −dV/dx"],
  "C12P-SQP-2020-21-19B": ["Z", "the axis Z, drawn as z"],
  "C12P-SQP-2025-26-31A": ["Q", "the assumption of constant charge Q"],
  "C12P-APQ-2023-24-S2-31B": ["q_1 q_2", "q₁ + q₂ = 0, drawn as +q and −q as the step says"],
  "C12P-CFPQ1-037": ["t", "'at t = 0', the start of the time axis"],
  "C12P-PYQ-2019-55-3-1-25A": ["μ_0", "the formula for dB"],
  "C12P-PYQ-2024-55-3-1-23": ["B", "the field at each conductor, drawn as B_a and B_b"],
  "C12P-PYQ-2024-55-5-1-24B": ["μ_0 r", "the formula B = μ₀I/2πr with r = 0.1 m, which is drawn"],
  "C12P-PYQ-2026-55-2-1-28": ["μ_0", "the formula for dB"],
  "C12P-CFPQ1-071": ["y I", "the directions ±y, drawn as up and down, and the name 'Region I'"],
  "C12P-PYQ-2019-55-3-3-24": ["m", "the pole strength, drawn in the force mB"],
  "C12P-PYQ-2024-55-3-2-26": ["E_n", "the formula E_n = −13·6/n² eV; each level's value is drawn"],
  "C12P-PYQ-2019-55-1-2-11": ["h", "the formula λ = h/√(2mqV)"],
  "C12P-PYQ-2023-55-3-2-26": ["h", "the formula λ = h/√(2mqV)"],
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
      if (v !== "0") angles.add(v);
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
    const scale = new Set((SCALE_NUMBERS[b.drawing]?.[0] ?? "").split(" "));
    for (const lab of labelsOf(b.drawing)) {
      for (const x of lettersIn(lab)) drawn.add(x);
      for (const x of numbersIn(lab)) drawnNumbers.add(x);
      for (const x of numbersIn(lab)) if (!rowNumbers.has(x) && !scale.has(x)) out.push(`${b.drawing} draws the number ${x}, which the row does not give`);
    }
  }
  for (const v of angles) if (!drawnNumbers.has(v)) out.push(`the steps give the angle ${v}°, which is not drawn`);
  const waived = new Set((NOT_LABELS[id]?.[0] ?? "").split(" "));
  const missing = [...need].filter((x) => !drawn.has(x) && !waived.has(x));
  if (missing.length) out.push(`named by the steps but not drawn: ${missing.join(" ")}`);
  for (const w of waived) if (w && (!need.has(w) || drawn.has(w))) out.push(`NOT_LABELS lists ${w}, which the steps do not name or the drawing shows`);
  return out;
}
