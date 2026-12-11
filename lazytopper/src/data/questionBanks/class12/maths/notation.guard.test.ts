// @vitest-environment node
// C12-NOTATION-CONVERT-1 (11 Dec 2026): the Class 12 Maths notation guard.
//
// The standard (owner rulings 11 Dec 2026, NOTATION_AUDIT.md §5):
//   * simple maths stays plain Unicode, as in Class 10 (x², sin⁻¹x, √2, π, −, ×, ≤, ∈, ⇒, x₁, f′(x));
//   * structure goes into KaTeX \( … \), written the way the source prints it: matrices, determinants, integrals with limits,
//     limits, piecewise, stacked derivatives, 3D-line fractions, vectors and hats, powers Unicode cannot write.
//   * NON-PYQ rows follow NCERT: P(A|B), log (never ln), complement E′, bold R, integral limits at the side of ∫.
//   * PYQ rows (id C12M-PYQ-*) keep the paper's own notation (P(A/B), Ā, ℝ as blackboard bold, 0·3, ⟹) and the paper's
//     layout (integral limits above and below: \int\limits); only raw structure is converted so it renders.
//
// Every Class 12 Maths string (questionText, options, answer, solutionSteps, finalAnswer), after MathText's own promotions:
//   1. renders every \( … \) / \[ … \] span in KaTeX with throwOnError: true;
//   2. shows NO raw structural notation outside a maths span: `[[`, `_{`, `^{`, `^(`, a bare `^`, a `_` script, a backslash;
//   3. uses U+2212 for minus: no ASCII "-" between two operands or before a number;
//   4. carries no character the PDF text fonts lack outside a maths span (combining marks U+0300–036F / U+20D0–20FF,
//      modifier letters ˣ ʸ ᵗ ᵀ ᵢ ⱼ …, ℝ, ⟹, ⟨⟩, ⋃) — those must be inside KaTeX;
//   5. contains no mojibake (U+00C3, U+00E2 U+20AC, U+00C2, U+FFFD), no `$`, no private-use glyphs;
//   6. NON-PYQ: no P(A/B), no `ln`, no complement bar in probability, no \mathbb, no \int\limits;
//      PYQ: a definite integral uses \int\limits (the paper's layout);
//   7. puts no raw middle dot between digits inside a maths span (decimal point or product? write 0.35 or \cdot);
//   8. keeps each MCQ's answer one of its options;
//   9. glues no sign or number to the outside of a span ("−\(5^{y-x}\)" lets verify.cjs read the key as 5);
//  10. never splits a bracket pair across a span edge ("P(\(\bar{A}/\bar{B}) = P(\bar{A}\)").
// Rows still failing are listed in REVIEW_QUEUE with the reason and their EXACT errors. The queue is a RATCHET: a row in it must fail with exactly those errors (so a
// fixed row has to leave the queue) and no row outside it may fail. Self-tests prove each rule bites.
import { describe, expect, it } from "vitest";
import katex from "katex";
import { preprocessBarePatterns, registerKatex } from "../../../../components/question/MathText";
import { class12MathsBank } from "./index";
import type { CanonicalQuestion } from "../../../predictionTypes";

registerKatex(katex);
const SPAN = /\\\((.+?)\\\)|\\\[(.+?)\\\]/gs;
// characters the PDF text path (pdfTextFonts.ts: Inter subset + Noto Sans Math/Symbols fallbacks) cannot draw as text
const NOT_IN_PDF_FONTS = /[̀-ͯ⃐-⃿ˣʸᵗᵃᵇᵏᵐᵉᵛᵘᵖʰᵀᵠᵢⱼℝℤℕ⟹⟺⟨⟩⋃]/;
type Mode = "ncert" | "pyq";
function bracketsBalanced(tex: string): boolean {
  let d = 0;
  for (const c of tex.replace(/\\[{}]/g, "").replace(/\\(?:left|right|[Bb]igg?)[()[\]]/g, "")) {
    if (c === "(" || c === "[") d++;
    else if ((c === ")" || c === "]") && --d < 0) return false;
  }
  return d === 0;
}
export const modeOf = (id: string): Mode => (id.startsWith("C12M-PYQ-") ? "pyq" : "ncert");

export function notationErrors(text: string, mode: Mode = "ncert", topicKey = ""): string[] {
  const errs: string[] = [];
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
  if (/\u00C3|\u00E2\u20AC|\u00C2(?!\w)|\uFFFD|\$|[\uE000-\uF8FF]/.test(text)) errs.push("mojibake / $ / private-use glyph");
  if (mode === "ncert") {
    if (/P\(\s?[A-Z][₁-₉]?[′̄]?\s?\/\s?[A-Z]/.test(text)) errs.push("P(A/B): NCERT writes P(A|B)");
    if (/(?<![A-Za-z\\])ln(?![A-Za-z])/.test(text)) errs.push("ln: NCERT writes log");
    if (topicKey === "c12-math-probability" && /[A-Z]̄|[ĀĒȲ]|\\bar\{[A-Z]\}/.test(text)) errs.push("complement bar: NCERT writes E′");
  }
  return errs;
}

export function rowErrors(q: CanonicalQuestion): string[] {
  const mode = modeOf(q.id);
  const fields: Array<[string, unknown]> = [["questionText", q.questionText], ["answer", q.answer], ["finalAnswer", q.finalAnswer]];
  (q.options ?? []).forEach((o, i) => fields.push([`options[${i}]`, o]));
  (q.solutionSteps ?? []).forEach((s, i) => fields.push([`solutionSteps[${i}]`, s]));
  const out: string[] = [];
  for (const [f, v] of fields) if (typeof v === "string") for (const e of notationErrors(v, mode, q.topicKey)) out.push(`${q.id} ${f}: ${e}`);
  if (q.format === "MCQ" && q.options && q.answer && !q.options.includes(q.answer)) out.push(`${q.id}: answer not among options`);
  return out;
}

/**
 * Rows the converter left for a human (ambiguous or not mechanically convertible), each with the EXACT errors it is allowed
 * to have. A queued row may not gain a new error, and a fixed row must leave the queue (the ratchet test below).
 */
export const REVIEW_QUEUE: Record<string, { why: string; errors: string[] }> = {
  "C12M-EXEMP-5-61": {
    why: "nested exponent tower (cos x)^((cos x)^(…∞)): needs hand-written KaTeX",
    errors: ["C12M-EXEMP-5-61 questionText: raw structural notation outside maths"],
  },
  "C12M-PYQ-2022-65-3-2-12": {
    why: "∫_√3² reads as limits √3 to 2 or as √3 squared: check the paper",
    errors: ["C12M-PYQ-2022-65-3-2-12 solutionSteps[1]: raw structural notation outside maths"],
  },
  "C12M-PYQ-2025-65-4-1-38": {
    why: "e^(−0·03t): the paper's raised dot is a decimal point here; keep the paper's glyph by hand",
    errors: [
      "C12M-PYQ-2025-65-4-1-38 solutionSteps[3]: digit·digit inside maths",
      "C12M-PYQ-2025-65-4-1-38 solutionSteps[3]: sign or number glued outside a span", // MathText's own promotion of 60e^(…)
      "C12M-PYQ-2025-65-4-1-38 solutionSteps[4]: digit·digit inside maths",
      "C12M-PYQ-2025-65-4-1-38 solutionSteps[4]: digit·digit inside maths",
    ],
  },
  "C12M-PYQ-2023-65-5-2-4": {
    why: "matrix entries 0·0 + 1·1 (paper's raised dot as a product): hand-write the matrix",
    errors: ["C12M-PYQ-2023-65-5-2-4 solutionSteps[0]: raw structural notation outside maths"],
  },
  "C12M-PYQ-2024-65-4-2-34": {
    why: "column vector [0·6 + 3 + 4, …]ᵀ: is 0·6 a product or a decimal? check the marking scheme",
    errors: ["C12M-PYQ-2024-65-4-2-34 solutionSteps[3]: character the PDF text fonts lack, outside maths"],
  },
  "C12M-PYQ-2025-65-6-3-2": {
    why: "matrix entry 4·3: decimal or product? check the paper",
    errors: ["C12M-PYQ-2025-65-6-3-2 questionText: raw structural notation outside maths"],
  },
};

describe("Class 12 Maths notation guard", () => {
  it("no row outside the review queue breaks the notation standard", () => {
    const errs = class12MathsBank.filter((q) => !(q.id in REVIEW_QUEUE)).flatMap(rowErrors);
    expect(errs, `${errs.length} notation errors:\n${errs.join("\n")}`).toEqual([]);
  });
  it("ratchet: each review-queue row is still in the bank and fails with EXACTLY its listed errors (no new error hides there)", () => {
    const byId = new Map(class12MathsBank.map((q) => [q.id, q]));
    for (const [id, { errors }] of Object.entries(REVIEW_QUEUE)) {
      expect(byId.has(id), `${id} is no longer in the bank: remove it from REVIEW_QUEUE`).toBe(true);
      expect(rowErrors(byId.get(id)!), `${id}: fix → remove it from REVIEW_QUEUE; new error → fix the row`).toEqual(errors);
    }
  });
  it("self-test: each rule bites, and the standard passes", () => {
    expect(notationErrors("Evaluate \\(\\int_{0}^{\\pi/2} \\sin x\\,dx\\) and \\(\\begin{bmatrix} 1 & -2 \\\\ 3 & 4 \\end{bmatrix}\\); x² − 1, sin⁻¹x, P(A|B), 2·3.")).toEqual([]);
    expect(notationErrors("\\(\\int\\limits_{0}^{1} x\\,dx\\), P(A/B) = 0·3, \\(\\mathbb{R}\\), Ā", "pyq", "c12-math-probability")).toEqual([]);
    expect(notationErrors("\\(\\frac{1}{\\)")[0]).toMatch(/katex/);
    expect(notationErrors("A = [[1, 2], [3, 4]]")).toContain("raw structural notation outside maths");
    expect(notationErrors("∫_{0}^{1} x dx")).toContain("raw structural notation outside maths");
    expect(notationErrors("x^(4/3)")).toEqual([]); // MathText promotes this one itself
    expect(notationErrors("(1 + x)^(5/2)")).toContain("raw structural notation outside maths");
    expect(notationErrors("x = 2 - 3")).toContain("ASCII hyphen used as minus");
    expect(notationErrors("[[-1, 2]]")).toContain("ASCII hyphen used as minus");
    expect(notationErrors("a⃗ + b⃗")).toContain("character the PDF text fonts lack, outside maths");
    expect(notationErrors("yˣ")).toContain("character the PDF text fonts lack, outside maths");
    expect(notationErrors("p ⟹ q", "pyq")).toContain("character the PDF text fonts lack, outside maths");
    expect(notationErrors("\u00C3\u00A9")).toContain("mojibake / $ / private-use glyph");
    expect(notationErrors("P(A/B) = 0.3")).toContain("P(A/B): NCERT writes P(A|B)");
    expect(notationErrors("y = ln x")).toContain("ln: NCERT writes log");
    expect(notationErrors("P(Ā) = 0.4", "ncert", "c12-math-probability")).toContain("complement bar: NCERT writes E′");
    expect(notationErrors("\\(e^{-0·03t}\\)")).toContain("digit·digit inside maths");
    expect(notationErrors("\\(\\mathbb{R}\\)")).toContain("paper notation (\\mathbb / \\int\\limits) in a non-PYQ row");
    expect(notationErrors("\\(\\int_{0}^{1} x\\,dx\\)", "pyq")[0]).toMatch(/PYQ definite integral/);
    expect(notationErrors("one-one and onto; 2023-24")).toEqual([]); // hyphenated words are not minus signs
    expect(notationErrors("y = −\\(5^{y - x}\\)")).toContain("sign or number glued outside a span");
    expect(notationErrors("y = \\(-5^{y - x}\\)")).toEqual([]);
    expect(notationErrors("P(\\(\\bar{A}/\\bar{B}) = P(\\bar{A}\\) ∩ B)", "pyq")).toContain("span splits a bracket pair");
    expect(notationErrors("\\(\\Big[ x^{2} \\Big]_{0}^{1}\\)")).toEqual([]);
    expect(notationErrors("orange juice - vitamin C; all - (i) and (ii)")).toEqual([]); // prose dashes are not minus signs
    expect(notationErrors("y = x - 1")).toContain("ASCII hyphen used as minus");
  });
});
