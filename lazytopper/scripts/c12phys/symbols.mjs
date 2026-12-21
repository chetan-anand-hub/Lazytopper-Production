/**
 * PHYS-SYMBOLS-1 (20 Dec 2026) - ONE place that says how a Class 12 Physics symbol is written in the bank, and the function that
 * brings a row's text to that form. Used by:
 *   - rowsToTs.mjs normaliseRow (every future ingest is cleaned on the way in), and
 *   - fixSymbols.mjs (the one-shot pass over the committed generated bank files; writes a before/after CSV), and
 *   - guards.symbols.test.ts (the guard imports PATTERNS from here, so the fixer and the guard can never disagree).
 *
 * What it repairs (each was a real hit in the 3,507-row bank; the rest of the bank was already clean Unicode - no mojibake, no
 * replacement characters, no ASCII Greek stand-ins):
 *   1. U+00B5 micro sign -> Greek small mu U+03BC (one code point for one symbol; search and the grader compare strings).
 *   2. ASCII-digit subscripts on a physical symbol (mu0, eps0, V0, I1, R2, C3, E4) -> Unicode subscripts (mu0 -> mu-zero).
 *   3. Subscripts the shorthand renderer (MathText) leaves as literal "X_L" / "lambda_p" text: written as `\(X_{L}\)` KaTeX spans
 *      (a student must never see an underscore). Subscripts MathText already promotes are left exactly as they are.
 *   4. Lost subscripts on the AC reactances / voltages the extraction typed flat (XL, XC, VL, VC, VR) -> X_L ... (then 3).
 *   5. Characters outside every PDF face (Inter, Noto Sans Math, Noto Sans Symbols 2) and outside most phone fonts: subscript /
 *      modifier letters (i r y), "nth" / "2nd", limits of integrals, z-hat -> forms every face has, or a KaTeX span.
 *   6. "ohm" / "kilo-ohm" after a number -> the ohm sign; the word "theta" -> theta; "x" as a times sign -> the times sign.
 *   7. Hyphen-minus and en dash used as a MINUS SIGN (-27.2 eV, = -E0/16, (2 - 1.996)) -> U+2212. En dash stays a RANGE / connector
 *      dash (0-5 s, I-V, A-B).
 *   8. LaTeX-shaped residue: `^{3/2}`, `_{i,max}` outside a span.
 * It never touches text inside an existing `\(...)\` / `\[...\]` span, and never changes a number or a unit.
 */

export const MICRO_SIGN = "\u00b5";
export const SUB_DIGIT = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
const SUB_LETTER = { ₐ: "a", ₑ: "e", ₕ: "h", ᵢ: "i", ⱼ: "j", ₖ: "k", ₗ: "l", ₘ: "m", ₙ: "n", ₒ: "o", ₚ: "p", ᵣ: "r", ₛ: "s", ₜ: "t", ᵤ: "u", ᵥ: "v", ₓ: "x" };
const RARE_SUB = { ᵢ: "i", ᵣ: "r", ᵧ: "y", ᵤ: "u", ᵥ: "v", ₓ_: "x" };

/** Characters that no PDF face carries and that a phone's default font may not (guard: none may be in a Physics row). */
export const RARE_GLYPHS = "\u1d62\u1d63\u1d67\u1d2c\u1d22\u1d57\u02b0\u1d48\u1d43\u1d3f\u1d40\u1d38\u02b3\u1e91";

/** Spans that are already maths: never edited. */
const SPAN = /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g;

const GREEK = "α-ωΑ-Ω";
const SYMBOL_LETTER = `A-Za-z${GREEK}`;

/** The subscript rules MathText ALREADY promotes (MathText.tsx promotePowersAndSubscripts). A match here renders; leave it. */
function mathTextPromotes(text, start, end, base, sub) {
  const before = text[start - 1] ?? "";
  const after = text[end] ?? "";
  if (/^[A-Za-z]$/.test(base) && /^[a-z]$/.test(sub)) return !/[A-Za-z_]/.test(before) && !/[A-Za-z_]/.test(after);
  if (/^[A-Z]$/.test(base) && /^[a-z]{2,9}$/.test(sub) && !/^([a-z])\1+$/.test(sub))
    return !/[A-Za-z0-9_/\\.]/.test(before) && !/[A-Za-z0-9_]/.test(after) && !(after === "." && /[A-Za-z0-9]/.test(text[end + 1] ?? ""));
  return false;
}

/** The part of a flat run after "_" that IS the subscript. "V_pI_p" means V_p I_p (first letter only); "I_rmsR" means I_rms R; "R_AB",
 *  "V_Rm", "n_Cu", "d1", "max" are whole. The rest of the run is left as ordinary text after the span. */
export function subscriptPart(sub) {
  if (/^[α-ωΑ-Ω]$/.test(sub)) return sub;
  if (/^[A-Za-z]+\d+$|^\d+[a-z]?$/.test(sub)) return sub;
  if (/^[A-Z]{2,}$/.test(sub) || /^(Cu|Al|Fe|Si|Ge|Au|Ag)$/.test(sub) || /^[A-Z]m$/.test(sub)) return sub;
  if (/^[a-z]{2,}$/.test(sub)) return sub;
  const lead = /^([a-z]{3,})[A-Z]/.exec(sub);
  if (lead) return lead[1];
  return sub[0];
}

function wrapSubscript(base0, sub) {
  const base = base0.endsWith("\u20d7") ? `\\vec{${base0[0]}}` : base0.endsWith("′") ? `${base0[0]}^{\\prime}` : base0;
  const body = /^[A-Za-z0-9]$|^[0-9]+[a-z]?$/.test(sub) || /^[α-ωΑ-Ω]$/.test(sub) ? sub : `\\mathrm{${sub}}`;
  return `\\(${base}_{${body}}\\)`;
}

function fixGap(s) {
  let t = s;
  // 1. micro sign
  t = t.replaceAll(MICRO_SIGN, "μ");
  // 5. rare glyphs
  t = t.replace(/nᵗʰ/g, "nth").replace(/2ⁿᵈ/g, "2nd").replace(/\u1e91/g, "z\u0302");
  // a whole Unicode-subscript word is ONE subscript ("Iᵣₘₛ" -> I_{rms}, "Pₒᵤₜ" -> P_{out}); split letter by letter it printed as I_r + a stray "ₘₛ"
  t = t.replace(/([A-Za-zα-ωΑ-Ω])(?=[ₐ-ₜᵢᵣᵤᵥ]*[ᵢᵣ])([ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ]{2,})/g, (_, b, run) => `\\(${b}_{\\mathrm{${[...run].map((c) => SUB_LETTER[c]).join("")}}}\\)`);
  t = t.replace(/([A-Za-zα-ωΑ-Ω])([ᵢᵣᵧ])/g, (_, b, c) => `\\(${b}_{${RARE_SUB[c]}}\\)`);
  // 2. ASCII-digit subscripts on a physical symbol. Greek letters (mu0, eps0, Phi0) anywhere; Latin letters as a whole token only.
  t = t.replace(/([α-ωΦΩΘ])([0-3])(?![\d.π]|[A-Za-z]{2})/g, (_, g, d) => g + SUB_DIGIT[d]);
  t = t.replace(/(?<![A-Za-z0-9_.\\/'’{])((?:[A-Za-z][0-9]){1,4})(?![0-9π]|\.\d|_)/g, (m, run, off, str) => {
    const pairs = run.length / 2;
    if (pairs === 1 && /[a-z]/.test(str[off + m.length] ?? "")) return m;
    if (/^Q\d/.test(run) && /\bin $/.test(str.slice(Math.max(0, off - 3), off))) return m; // quadrant label "in Q1"
    return run.replace(/[0-9]/g, (d) => SUB_DIGIT[d]);
  });
  // 6. words and a times sign
  t = t.replace(/(?<=[\d⁰-⁹])([\s-])ohms?\b/g, "$1Ω").replace(/(\d)\s+kilo-ohms?\b/g, "$1 kΩ").replace(/\bkilo-ohms?\b/g, "kΩ");
  t = t.replace(/\btheta\b/g, "θ");
  t = t.replace(/(?<=\d)\s+x\s+(?=\d)/g, " × ").replace(/(?<=\d) x (?=10)/g, " × ");
  // 7. minus signs
  t = t.replace(/(?<![\w)\]¹²³⁰-⁹₀-₉.°α-ωΑ-Ωℓ′])-(?=\d)/g, "−");
  t = t.replace(/(−\d[\d.]*)(V|mV|kV)(?=$|[\s.,;)])/g, "$1 $2");
  t = t.replace(/(?<![\w)\]¹²³\u2070-\u209f.°α-ωΑ-Ωℓ′])–(?=[\dA-Za-zα-ωΔμΦ(\[])/g, "−");
  t = t.replace(/^–(?= (?:\d|[xyz]-axis))/, "−"); // a spaced leading minus ("– 8 V", "– z-axis")
  // 4. lost subscripts on AC symbols typed flat
  t = t.replace(/(?<![A-Za-z0-9_])X([LC])(?![A-Za-z0-9_])/g, "X_$1").replace(/(?<![A-Za-z0-9_])V([LCR])(?![A-Za-z0-9_])/g, "V_$1");
  t = t.replace(/(?<![A-Za-z_])([KICVRεrv])['′]?(max|min|rms|eq)(?![A-Za-z0-9_])/g, (m, b, w) => `${b}${m.includes("'") || m.includes("′") ? "′" : ""}_${w}`);
  // 8. LaTeX braces outside a span
  t = t.replace(/\^\{([^{}]+)\}/g, "^($1)");
  // 3. underscore shorthand MathText leaves literal -> an explicit span. A Greek base with braces is wrapped too.
  t = t.replace(new RegExp(`(?<!\\\\\\()([${GREEK}])_\\{([^{}]+)\\}`, "g"), (_, b, sub) => wrapSubscript(b, sub));
  t = t.replace(new RegExp(`([${SYMBOL_LETTER}ℓ][\u20d7′]?)_([A-Za-z0-9]+(?!_)|[${GREEK}])`, "g"), (m, base, rawSub, off, str) => {
    const sub = subscriptPart(rawSub);
    const end = off + base.length + 1 + sub.length;
    if (!/[\u20d7′]$/.test(base) && mathTextPromotes(str, off, end, base, sub)) return m;
    return wrapSubscript(base, sub) + rawSub.slice(sub.length);
  });
  t = t.replace(/(?<=[\d)\]₀-₉²³]) – (?=[\d(\[A-Za-zα-ωΔμΦ\\])/g, (m, off, str) => {
    // a range or a sentence dash keeps its en dash: a meter range "(0 – 1 A)", "step 2 – compute" (a lowercase word that is not a function)
    if (/\(0$/.test(str.slice(0, off))) return m;
    const right = str.slice(off + 3).match(/^[a-z]{3,}/)?.[0];
    if (right && !/^(cos|sin|tan|log|exp)$/.test(right)) return m;
    return " − ";
  });
  return t;
}

/** One string, brought to the house form. Idempotent. */
export function fixPhysicsText(text) {
  if (typeof text !== "string" || !text) return text;
  let out = "";
  let pos = 0;
  for (const m of text.matchAll(SPAN)) {
    out += fixGap(text.slice(pos, m.index)) + m[0];
    pos = m.index + m[0].length;
  }
  return out + fixGap(text.slice(pos));
}

/** Row-specific repairs the general rules cannot make (nuclide notation, limits of integrals, flat subscript runs). Keyed by an exact
 *  substring, applied before the general pass. */
export const EXACT = [
  // word labels the extraction joined with an underscore: written as words
  [/\bMass_(proton|neutron)\b/g, "Mass of $1"],
  [/\bArea_Rectangle\b/g, "Area of the rectangle"],
  // nuclide notation with symbolic A, Z: the extraction wrote modifier letters / "A_Z" (C12P-CFPQ1-184, C12P-CFPQ2-125)
  [/ᴬ([¹²³])₍Z([₁₂₃])₎([A-Z])/g, (_, a, z, x) => `\\(^{A_{${"¹²³".indexOf(a) + 1}}}_{Z_{${"₁₂₃".indexOf(z) + 1}}}\\mathrm{${x}}\\)`],
  [/ᴬ₂([A-Z])/g, "\\(^{A}_{2}\\mathrm{$1}\\)"],
  [/ᴬ⁻¹_\{Z−1\} ?([A-Z])/g, "\\(^{A-1}_{Z-1}\\mathrm{$1}\\)"],
  [/ᴬ⁻¹_Z ?([A-Z])/g, "\\(^{A-1}_{Z}\\mathrm{$1}\\)"],
  [/ᴬ_Z ?([A-Z])\b/g, "\\(^{A}_{Z}\\mathrm{$1}\\)"],
  [/ᴢ₋₁ᴬ⁻¹([A-Z])/g, "\\(^{A-1}_{Z-1}\\mathrm{$1}\\)"],
  [/ᴢᴬ⁻¹([A-Z])/g, "\\(^{A-1}_{Z}\\mathrm{$1}\\)"],
  [/ᴢᴬ([A-Z])/g, "\\(^{A}_{Z}\\mathrm{$1}\\)"],
  // limits of integrals written with modifier letters
  [/\]₀ᴿ/g, "\\(\\Big]_{0}^{R}\\)"],
  [/∫₀²πᵃ/g, "\\(\\int_{0}^{2\\pi a}\\)"],
  [/∫₀([ᴿᵀᴸᵃʳ])/g, (_, c) => `\\(\\int_{0}^{${{ ᴿ: "R", ᵀ: "T", ᴸ: "L", ᵃ: "a", ʳ: "r" }[c]}}\\)`],
  [/∫₀\^([A-Za-z])/g, "\\(\\int_{0}^{$1}\\)"],
  [/([A-Za-z])₀([ₓᵧ])/g, (_, v, c) => `\\(${v}_{0${c === "ₓ" ? "x" : "y"}}\\)`],
  [/I₀ᵈ/g, "\\(I_{0}^{d}\\)"],
  // E1y, E2y: components of a field
  [/([EB])([₁₂])ᵧ/g, (_, v, d) => `\\(${v}_{${d === "₁" ? 1 : 2}y}\\)`],
  // sum over charges q_i, r_ip
  [/qᵢ r̂ᵢp\/rᵢp²/g, "\\(q_{i}\\,\\hat{r}_{ip}/r_{ip}^{2}\\)"],
];

export function fixPhysicsRowText(text) {
  if (typeof text !== "string" || !text) return text;
  let t = text;
  for (const [re, to] of EXACT) t = t.replace(re, to);
  return fixPhysicsText(t);
}

/** The text fields of a row that carry symbols. `subtopic`, ids and provenance are curriculum / catalogue strings and are never edited. */
export const TEXT_FIELDS = ["questionText", "finalAnswer", "keyNote", "diagramDescription", "solutionFigureSpec", "answer"];
export const LIST_FIELDS = ["options", "solutionSteps"];

/** A copy of the row with every symbol-bearing text field fixed (same keys, same order). */
export function fixRowSymbols(row) {
  const q = { ...row };
  for (const k of TEXT_FIELDS) if (typeof q[k] === "string") q[k] = fixPhysicsRowText(q[k]);
  for (const k of LIST_FIELDS) if (Array.isArray(q[k])) q[k] = q[k].map((x) => (typeof x === "string" ? fixPhysicsRowText(x) : x));
  return q;
}
