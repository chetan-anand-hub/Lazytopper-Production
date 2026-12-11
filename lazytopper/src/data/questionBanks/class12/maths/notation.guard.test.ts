// @vitest-environment node
// Class 12 Maths notation guard (C12-NOTATION-CONVERT-1, extended by C12-NOTATION-CONVERT-2).
//
// The standard (owner rulings 11 Dec 2026, NOTATION_AUDIT.md §5):
//   * simple maths stays plain Unicode, as in Class 10 (x², sin⁻¹x, √2, π, −, ×, ≤, ∈, ⇒, x₁, f′(x));
//   * structure goes into KaTeX \( … \), written the way the source prints it: matrices, determinants, integrals with limits,
//     limits, piecewise, stacked derivatives, 3D-line fractions, vectors and hats, powers Unicode cannot write.
//   * NON-PYQ rows follow NCERT: P(A|B), log (never ln), complement E′, bold R/N/Z/Q, integral limits at the side of ∫.
//   * PYQ rows (id C12M-PYQ-*) keep the paper's own notation (P(A/B), Ā, ℝ as blackboard bold, 0·3, ⟹, plain R) and the
//     paper's layout (integral limits above and below: \int\limits); only raw structure is converted so it renders.
//
// Owner rulings 11 Dec 2026 10:00 and 10:15 (C12-NOTATION-CONVERT-2): no raw or improvised mathematical symbol may reach a
// student in ANY field. So the guard walks EVERY string field of every row (stringFields), and checks the RAW source text as
// well as the text after MathText's promotions (which used to hide `x^2`, `e^(…)`, `sqrt(…)` from the older rules).
//
// Every student-visible string (questionText, options, answer, solutionSteps, finalAnswer, subtopic):
//   1. renders every \( … \) / \[ … \] span in KaTeX with throwOnError: true;
//   2. shows NO raw structural notation outside a span after MathText's promotions: `[[`, `_{`, `^{`, `^(`, `^`, `_` scripts, `\`;
//   3. uses U+2212 for minus: no ASCII "-" between two operands or before a number;
//   4. carries no character the PDF text fonts lack outside a span (combining marks, modifier letters ˣ ʸ ᵀ ᵢ ⱼ …, ℝ, ⟹, ⟨⟩, ⋃);
//   5. contains no mojibake, `$` or private-use glyph;
//   6. NON-PYQ: no P(A/B), no `ln`, no complement bar in probability, no \mathbb, no \int\limits; PYQ: \int\limits;
//   7. puts no raw middle dot between digits inside a span (write 0.35, or \cdot for a product, or \cdotp for the paper's dot);
//   8. keeps each MCQ's answer one of its options;
//   9. glues no sign or number to the outside of a span ("−\(5^{y-x}\)" lets verify.cjs read the key as 5);
//  10. never splits a bracket pair across a span edge;
//  11-30. outside a span, none of the improvised symbols in IMPROVISED below (powers, roots, subscripts, ASCII relations and
//      operators, "...", written-out Greek / ∞ / degrees / calculus words, vec(), bare unit vectors, set words, ASCII inverse
//      trig, mod()/abs(), d / dx, raw dy/dx, ASCII primes, row-list and semicolon determinants, "[F] from a to b", a1/a2 used
//      as subscripts, number sets written as plain letters (non-PYQ rows that do not name a relation R).
// Fields a student does not see (diagramDescription, origin, provenance, pyqSet …) get rule 11 (raw ^ / sqrt / _{) and rule 5.
// Prose is NOT flagged: "implies", "the integral of", "points of intersection", "a subset of", "x" as a letter, "in" as a word.
// Rows still failing are listed in REVIEW_QUEUE with their EXACT errors (a ratchet). Self-tests prove each rule bites.
import { describe, expect, it } from "vitest";
import katex from "katex";
import { preprocessBarePatterns, registerKatex } from "../../../../components/question/MathText";
import { class12MathsBank } from "./index";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { CLASS12_MATHS } from "../../../../curriculum/class12Maths";

registerKatex(katex);
const SPAN = /\\\((.+?)\\\)|\\\[(.+?)\\\]/gs;
// characters the PDF text path (pdfTextFonts.ts: Inter subset + Noto Sans Math/Symbols fallbacks) cannot draw as text
const NOT_IN_PDF_FONTS = /[\u0300-\u036F\u20D0-\u20FFˣʸᵗᵃᵇᵏᵐᵉᵛᵘᵖʰᵀᵠᵢⱼℝℤℕ⟹⟺⟨⟩⋃]/;
const MOJIBAKE = /\u00C3|\u00E2\u20AC|\u00C2(?!\w)|\uFFFD|[\uE000-\uF8FF]/;
type Mode = "ncert" | "pyq";
export const modeOf = (id: string): Mode => (id.startsWith("C12M-PYQ-") ? "pyq" : "ncert");
function bracketsBalanced(tex: string): boolean {
  let d = 0;
  for (const c of tex.replace(/\\[{}]/g, "").replace(/\\(?:left|right|[Bb]igg?)[()[\]]/g, "")) {
    if (c === "(" || c === "[") d++;
    else if ((c === ")" || c === "]") && --d < 0) return false;
  }
  return d === 0;
}

/** Rule 11, on the RAW source, every field: a power, root or subscript written in ASCII shorthand outside a span. */
export const RAW_SHORTHAND = 'raw "^" / "sqrt" / "_{" outside a span';
export function rawShorthandErrors(text: string): string[] {
  const outside = text.replace(SPAN, " ");
  return /\^|\bsqrt\b|\bcbrt\b|(?<![A-Za-z])root\s?\(|\*\*|_\{/.test(outside) ? [RAW_SHORTHAND] : [];
}

/** Rules 12-30: improvised symbols in the raw text outside spans (owner ruling 11 Dec 2026, 10:15). Each name is the error. */
export const IMPROVISED: Array<[string, RegExp]> = [
  ["ASCII relation (>=, <=, !=, ==, =>, ->, <-, ~=)", /(?:>=|<=|!=|=\/=|~=|==|=>|->|<-)/],
  ['"*" as a times sign', /[0-9)\]]\s?\*\s?[0-9(]|(?<![A-Za-z])[a-z]\s\*\s[a-z](?![A-Za-z])/],
  ['ASCII "x" as a times sign between numbers', /(?<![A-Za-z])[0-9]+\s?x\s?[0-9]+(?![A-Za-z0-9])/],
  ['"+-" or "+/-"', /\+-|\+\/-/],
  ['"..." for an ellipsis', /\.\.\./],
  ["Greek letter written out", /\b(?:pi|theta|alpha|beta|gamma|lambda|mu|sigma|phi|omega|delta)\b/],
  ["infinity written out as a symbol", /\binf\b|[([,]\s?[−-]?\s?infinity|infinity\s?[)\],]|(?:→|=)\s?infinity/],
  ['"deg" / "degrees" after a number', /[0-9]\s?(?:deg|degrees?)\b/],
  ["calculus written out (lim x->, sum(, d / dx)", /\blim\s?[a-z]\s?->|\bsum\s?\(|\bd\s\/\s?d[a-z]\b|\bd\/\sd[a-z]\b/],
  ["raw dy/dx outside a span", /(?<![A-Za-z])d[²³]?[A-Za-zθ]\/d[a-zθ][²³]?(?![A-Za-z])/],
  ["vector written as vec() / a-> / i-hat / i^", /\bvec\s?\(|\b[ijk]-hat\b|(?<![A-Za-z])[ijk]\^/],
  ["set operation written as a word between sets", /\b[A-Z] (?:union|intersection) [A-Z]\b|\b[A-Z] belongs to [A-Z]\b/],
  ["inverse trig written sin^-1 / sin-1 / arcsin", /\b(?:sin|cos|tan|cot|sec|cosec)\s?-1(?![0-9])|\barc(?:sin|cos|tan)\b/],
  ["modulus written mod() / abs()", /\babs\s?\(|\bmod\s?\(|\bmod [a-z]\b/],
  ["ASCII apostrophe as a prime (f'(x), y'')", /(?<![A-Za-z'‘’])[A-Za-z]'+(?=\()|(?<![A-Za-z'‘’])y'+(?![A-Za-z'])/],
  ["determinant written as row lists or with semicolons", /\|\s?\[[^\]|]*\],\s?\[|\| ?[−-]?[0-9a-z+]+(?: [−-]?[0-9a-z+]+)+ ?(?:; ?[−-]?[0-9a-z+]+(?: [−-]?[0-9a-z+]+)+ ?)+\|/],
  ['bracket evaluation written "[F] from a to b"', /\]\s?from\s\S+\sto\s/],
];
/** a1, a2 (b1, b2 …) used as subscripts: a letter that appears with both 1 and 2 outside spans. */
export function digitSubscriptErrors(outside: string): string[] {
  for (const m of outside.matchAll(/(?<![A-Za-z0-9_'.])([a-z])1(?![0-9.])/g))
    if (new RegExp(`(?<![A-Za-z0-9_'.])${m[1]}2(?![0-9.])`).test(outside)) return ["a1 / a2 written for a₁ / a₂"];
  return [];
}
/** Bare unit vectors in a ± chain (vectors and 3D rows): 2i + 3j − k. */
const UNIT_CHAIN = /(?<![A-Za-z\\{])(?:\(?[−-]?[0-9/√.]*\s?)[ijk](?:\s?[+−-]\s?(?:\(?[−-]?[0-9/√.]*\s?)[ijk])+(?![A-Za-z₀-₉])/g;
export function unitVectorErrors(outside: string, topicKey: string): string[] {
  if (!/c12-math-(?:vectors|three-dimensional-geometry)/.test(topicKey)) return [];
  for (const m of outside.matchAll(UNIT_CHAIN)) if (new Set(m[0].match(/(?<![A-Za-z])[ijk](?![A-Za-z])/g)).size >= 2) return ["unit vectors i, j, k without hats"];
  return [];
}
/** Number sets as plain letters (non-PYQ rows that do not name a relation R; "Reason (R)" is never a set). */
export const RELATION_ROW = /(?<![A-Za-z])R\s?=\s?\{|relation R\b|\([^()]+,[^()]+\)\s?∈\s?R(?![A-Za-z₀-₉])|\ba R b\b|\bR is (?:reflexive|symmetric|transitive|an equivalence)/;
const SET_CONTEXT = /(?<=(?:∈|∉|⊂|\bon|\bin|\bover|:|→|×)\s)[RNZQ](?!\s(?:is|are)\s(?:true|false|not|the|also|correct))(?=[\s,.;)→×−⁺*]|$)|[RNZQ](?=\s?(?:→|×\s?[RNZQ]|−\s?\{))|(?<![A-Za-z])[RNZQ](?=[*⁺])/;

export function notationErrors(text: string, mode: Mode = "ncert", topicKey = "", relationRow = false): string[] {
  const errs: string[] = rawShorthandErrors(text);
  const rawOutside = text.replace(SPAN, " ");
  for (const [name, re] of IMPROVISED) if (re.test(rawOutside)) errs.push(name);
  errs.push(...digitSubscriptErrors(rawOutside), ...unitVectorErrors(rawOutside, topicKey));
  if (mode === "ncert" && !relationRow && SET_CONTEXT.test(rawOutside)) errs.push("number set as a plain letter (NCERT prints bold R, N, Z, Q)");
  const pre = preprocessBarePatterns(text);
  let outside = "";
  let last = 0;
  for (const m of pre.matchAll(SPAN)) {
    outside += pre.slice(last, m.index) + " ";
    const tex = (m[1] ?? m[2]).trim();
    try {
      katex.renderToString(tex, { throwOnError: true, strict: "ignore", output: "html" });
    } catch (e) {
      errs.push(`katex: ${(e as Error).message.slice(0, 80)}`);
    }
    if (/[0-9]·[0-9]/.test(tex)) errs.push("digit·digit inside maths");
    if (!bracketsBalanced(tex)) errs.push("span splits a bracket pair");
    if (mode === "ncert" && /\\mathbb\{|\\int\\limits/.test(tex)) errs.push("paper notation (\\mathbb / \\int\\limits) in a non-PYQ row");
    if (mode === "pyq" && /\\int_/.test(tex)) errs.push("PYQ definite integral must keep the paper's layout (\\int\\limits)");
    last = m.index! + m[0].length;
  }
  outside += pre.slice(last);
  if (/[−+±\-0-9]\\\(/.test(pre)) errs.push("sign or number glued outside a span");
  if (/\[\[|_\{|\^\{|\^\(|\^(?!\d)|\^\d+[A-Za-z(]|[A-Za-z0-9)\]]_(?![_\d])|\\/.test(outside)) errs.push("raw structural notation outside maths");
  // operand = digit, closing bracket or a lone letter (a variable); "juice - vitamin" and "all - (i)" are prose dashes
  if (/(?:(?<=[0-9)\]])|(?<=(?<![A-Za-z])[a-z])) - (?=[0-9(\[]|[a-z](?![A-Za-z]))|(?:(?<=[[,(=])|(?<=[[,(=] ))-(?=\d)/.test(outside)) errs.push("ASCII hyphen used as minus");
  if (NOT_IN_PDF_FONTS.test(outside)) errs.push("character the PDF text fonts lack, outside maths");
  if (MOJIBAKE.test(text) || /\$/.test(text)) errs.push("mojibake / $ / private-use glyph");
  if (mode === "ncert") {
    if (/P\(\s?[A-Z][₁-₉]?[′\u0304]?\s?\/\s?[A-Z]/.test(text)) errs.push("P(A/B): NCERT writes P(A|B)");
    if (/(?<![A-Za-z\\])ln(?![A-Za-z])/.test(text)) errs.push("ln: NCERT writes log");
    if (topicKey === "c12-math-probability" && /[A-Z]\u0304|[ĀĒȲ]|\\bar\{[A-Z]\}/.test(text)) errs.push("complement bar: NCERT writes E′");
  }
  return errs;
}

/** Fields a student (and the grader) reads; every other string field is metadata. */
const STUDENT_FIELD = /^(questionText|options\[\d+\]|answer|solutionSteps\[\d+\]|finalAnswer|subtopic)$/;
/**
 * `subtopic` is a verbatim key into the curriculum registry (src/curriculum/class12Maths.ts `syllabus.in`, outside this
 * bank). These registry strings carry improvised notation; renaming them here alone would break the row → syllabus link, so
 * they are exempt until the registry is renamed in its own lane (then rename the rows in the same PR and delete the entry).
 */
export const CURRICULUM_KEY_EXEMPT = new Set([
  "The listed standard forms (x^2±a^2, sqrt forms, ax^2+bx+c, (px+q)/... , sqrt(a^2±x^2) ...)",
  "Linear DEs dy/dx + py = q and dx/dy + px = q",
  "Determinant up to 3x3, minors, cofactors",
]);

/** Every string field of a row, at any depth, with its path. */
export function stringFields(q: CanonicalQuestion): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (v: unknown, path: string) => {
    if (typeof v === "string") out.push([path, v]);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(q, "");
  return out;
}

export function rowErrors(q: CanonicalQuestion): string[] {
  const mode = modeOf(q.id);
  const fields = stringFields(q);
  const relationRow = fields.some(([, v]) => RELATION_ROW.test(v));
  const out: string[] = [];
  for (const [f, v] of fields) {
    if (f === "subtopic" && CURRICULUM_KEY_EXEMPT.has(v)) continue;
    const errs = STUDENT_FIELD.test(f)
      ? notationErrors(v, mode, q.topicKey, relationRow)
      : [...rawShorthandErrors(v), ...(MOJIBAKE.test(v) ? ["mojibake / private-use glyph"] : [])];
    for (const e of errs) out.push(`${q.id} ${f}: ${e}`);
  }
  if (q.format === "MCQ" && q.options && q.answer && !q.options.includes(q.answer)) out.push(`${q.id}: answer not among options`);
  return out;
}

/**
 * Rows left for a human (ambiguous or not mechanically convertible), each with the EXACT errors it is allowed to have. A
 * queued row may not gain a new error, and a fixed row must leave the queue (the ratchet test below).
 */
export const REVIEW_QUEUE: Record<string, { why: string; errors: string[] }> = {};

describe("Class 12 Maths notation guard", () => {
  it("no row outside the review queue breaks the notation standard (every string field)", () => {
    const errs = class12MathsBank.filter((q) => !(q.id in REVIEW_QUEUE)).flatMap(rowErrors);
    expect(errs, `${errs.length} notation errors:\n${errs.join("\n")}`).toEqual([]);
  });
  it("ratchet: each review-queue row is still in the bank and fails with EXACTLY its listed errors", () => {
    const byId = new Map(class12MathsBank.map((q) => [q.id, q]));
    for (const [id, { errors }] of Object.entries(REVIEW_QUEUE)) {
      expect(byId.has(id), `${id} is no longer in the bank: remove it from REVIEW_QUEUE`).toBe(true);
      expect(rowErrors(byId.get(id)!), `${id}: fix → remove it from REVIEW_QUEUE; new error → fix the row`).toEqual(errors);
    }
  });
  it("every string field is walked (metadata too), and each curriculum-key exemption is still needed", () => {
    const row = { ...class12MathsBank[0], diagramDescription: "curve y = x^2", origin: "sqrt(2)" } as unknown as CanonicalQuestion;
    expect(rowErrors(row).filter((e) => e.includes("diagramDescription") || e.includes("origin"))).toHaveLength(2);
    expect(stringFields(row).map(([f]) => f)).toEqual(expect.arrayContaining(["id", "subtopic", "questionText", "diagramDescription", "origin"]));
    for (const key of CURRICULUM_KEY_EXEMPT) {
      expect(CLASS12_MATHS.chapters.some((c) => c.syllabus.in.includes(key)), `registry renamed "${key}": rename the rows and drop the exemption`).toBe(true);
      expect(notationErrors(key), `"${key}" no longer needs an exemption`).not.toEqual([]);
    }
  });
  it("self-test: each improvised-symbol rule fails on a bad example and passes on the proper form", () => {
    const cases: Array<[string, string, string, Mode?, string?]> = [
      // [rule, bad, proper, mode, topicKey]
      [RAW_SHORTHAND, "y = x^2 + sqrt(x)", "y = x² + √x"],
      [RAW_SHORTHAND, "y = cbrt(x) and x**2", "y = ∛x and x²"],
      [RAW_SHORTHAND, "a_{ij}", "\\(a_{ij}\\)"],
      ["ASCII relation (>=, <=, !=, ==, =>, ->, <-, ~=)", "x >= 2 and y != 0, so f -> 1", "x ≥ 2 and y ≠ 0, so f → 1"],
      ['"*" as a times sign', "2 * 3 = 6", "2 × 3 = 6"],
      ['ASCII "x" as a times sign between numbers', "a 2 x 3 matrix", "a 2 × 3 matrix"],
      ['"+-" or "+/-"', "x = +-2", "x = ±2"],
      ['"..." for an ellipsis', "1 + x + x² + ...", "1 + x + x² + …"],
      ["Greek letter written out", "angle theta = pi/3", "angle θ = π/3"],
      ["infinity written out as a symbol", "on (−infinity, 0)", "on (−∞, 0)"],
      ['"deg" / "degrees" after a number', "an angle of 30 degrees", "an angle of 30°"],
      ["calculus written out (lim x->, sum(, d / dx)", "lim x->0 of sin x/x", "\\(\\lim\\limits_{x\\to 0}\\) sin x/x"],
      ["raw dy/dx outside a span", "dy/dx = 2x", "\\(\\frac{dy}{dx}\\) = 2x"],
      ["vector written as vec() / a-> / i-hat / i^", "vec(a) = 2 i-hat", "\\(\\vec{a} = 2\\hat{\\imath}\\)"],
      ["set operation written as a word between sets", "A union B", "A ∪ B"],
      ["inverse trig written sin^-1 / sin-1 / arcsin", "y = arcsin x and tan-1 x", "y = sin⁻¹x and tan⁻¹x"],
      ["modulus written mod() / abs()", "y = abs(x)", "y = |x|"],
      ["ASCII apostrophe as a prime (f'(x), y'')", "f'(x) = 0 and y'' + y = 0", "f′(x) = 0 and y″ + y = 0"],
      ["determinant written as row lists or with semicolons", "|2 4; 5 1| = 2 and |[1, 2], [3, 4]|", "\\(\\begin{vmatrix} 2 & 4 \\\\ 5 & 1 \\end{vmatrix}\\) = 2"],
      ['bracket evaluation written "[F] from a to b"', "[x²/2] from 0 to 2 = 2", "\\(\\Big[ x^{2}/2 \\Big]_{0}^{2}\\) = 2"],
      ["a1 / a2 written for a₁ / a₂", "f(a1) = f(a2)", "f(a₁) = f(a₂)"],
      ["unit vectors i, j, k without hats", "a = 2i + 3j − k", "\\(\\vec{a} = 2\\hat{\\imath} + 3\\hat{\\jmath} - \\hat{k}\\)", "ncert", "c12-math-vectors"],
      ["number set as a plain letter (NCERT prints bold R, N, Z, Q)", "f : R → R, n ∈ N and R* is the set", "f : \\(\\mathbf{R}\\) → \\(\\mathbf{R}\\) and n ∈ \\(\\mathbf{N}\\)"],
      ["character the PDF text fonts lack, outside maths", "a\u20D7 + b\u20D7", "\\(\\vec{a} + \\vec{b}\\)"],
      ["mojibake / $ / private-use glyph", "\u00C3\u00A9 and \uFFFD", "é"],
    ];
    for (const [rule, bad, good, mode = "ncert", topic = ""] of cases) {
      expect(notationErrors(bad, mode, topic), `${rule}: bad example`).toContain(rule);
      expect(notationErrors(good, mode, topic), `${rule}: proper form`).not.toContain(rule);
    }
    // prose is not flagged
    for (const prose of [
      "Differentiability implies continuity.",
      "Find the integral of sin x; the points of intersection are (0, 0) and (1, 1).",
      "A is a subset of B, and x is in the interval [0, 1].",
      "Find the values of 'a' and 'b'; Reason (R): R is true.",
      "Let x be the number of chairs; one-one and onto; 2023-24.",
      "The cube root of the rate of change.",
    ]) expect(notationErrors(prose), prose).toEqual([]);
    // relations: in a row that names a relation R, "(a, b) ∈ R" is the relation, never the set of reals
    expect(notationErrors("(1, 2) ∈ R", "ncert", "", true)).toEqual([]);
    // PYQ rows keep the paper's notation
    expect(notationErrors("\\(\\int\\limits_{0}^{1} x\\,dx\\), P(A/B) = 0·3, \\(\\mathbb{R}\\), Ā, x ∈ R", "pyq", "c12-math-probability")).toEqual([]);
    expect(notationErrors("\\(60e^{-0\\cdotp 03t}\\)", "pyq")).toEqual([]); // the paper's raised decimal dot, written \cdotp
  });
  it("self-test: the earlier rules still bite", () => {
    expect(notationErrors("Evaluate \\(\\int_{0}^{\\pi/2} \\sin x\\,dx\\) and \\(\\begin{bmatrix} 1 & -2 \\\\ 3 & 4 \\end{bmatrix}\\); x² − 1, sin⁻¹x, P(A|B), 2·3.")).toEqual([]);
    expect(notationErrors("\\(\\frac{1}{\\)")[0]).toMatch(/katex/);
    expect(notationErrors("A = [[1, 2], [3, 4]]")).toContain("raw structural notation outside maths");
    expect(notationErrors("x^(4/3)")).toContain(RAW_SHORTHAND); // MathText would promote it; the source may not carry it
    expect(notationErrors("x = 2 - 3")).toContain("ASCII hyphen used as minus");
    expect(notationErrors("yˣ")).toContain("character the PDF text fonts lack, outside maths");
    expect(notationErrors("p ⟹ q", "pyq")).toContain("character the PDF text fonts lack, outside maths");
    expect(notationErrors("P(A/B) = 0.3")).toContain("P(A/B): NCERT writes P(A|B)");
    expect(notationErrors("y = ln x")).toContain("ln: NCERT writes log");
    expect(notationErrors("P(Ā) = 0.4", "ncert", "c12-math-probability")).toContain("complement bar: NCERT writes E′");
    expect(notationErrors("\\(e^{-0·03t}\\)")).toContain("digit·digit inside maths");
    expect(notationErrors("\\(\\mathbb{R}\\)")).toContain("paper notation (\\mathbb / \\int\\limits) in a non-PYQ row");
    expect(notationErrors("\\(\\int_{0}^{1} x\\,dx\\)", "pyq")).toContain("PYQ definite integral must keep the paper's layout (\\int\\limits)");
    expect(notationErrors("y = −\\(5^{y - x}\\)")).toContain("sign or number glued outside a span");
    expect(notationErrors("P(\\(\\bar{A}/\\bar{B}) = P(\\bar{A}\\) ∩ B)", "pyq")).toContain("span splits a bracket pair");
    expect(notationErrors("orange juice - vitamin C; all - (i) and (ii)")).toEqual([]);
    expect(notationErrors("y = x - 1")).toContain("ASCII hyphen used as minus");
  });
});
