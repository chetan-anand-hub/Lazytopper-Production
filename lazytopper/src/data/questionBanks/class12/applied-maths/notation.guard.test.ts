// @vitest-environment node
// Class 12 APPLIED Mathematics (241) notation guard: a copy of ../maths/notation.guard.test.ts (C12-NOTATION-CONVERT-1/2),
// adapted by C12-AMATH-OFFICIAL-1 to class12AppliedMathsBank. Every 241 row is an official paper or SQP row, so every row is
// held to PYQ mode (the paper's own notation is kept, owner ruling); the rules themselves are unchanged.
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
//      as subscripts (and a lone x1 + y1), a single bare unit vector next to a hatted one, number sets written as plain letters.
//  31. NON-PYQ: R, N, Z, Q used as number sets are bold (numberSetHits). N, Z, Q always; R only where the context proves the set of
//      reals (x ∈ R, f : R → R, R × R, "on R", the domain, the range, a lone answer "R"), also in rows that name a relation R.
//  32. a bold letter that is NOT a number set is an error (wrongBoldErrors): followed by = or <, half of a two-letter name (PQ),
//      after "P ×", and in LPP / vector / 3D rows anywhere outside a clear set context (∈ R, f : R → R, R × R).
// `subtopic` is PLAIN TEXT: the app prints it raw (DesktopPracticePage, ExamSimulationPage, TutorCheckCard), so it may carry no
// KaTeX span at all and is held to the plain Unicode rules; the inline Leibniz dy/dx is its proper form, as in the CBSE syllabus.
// Fields a student does not see (diagramDescription, origin, provenance, pyqSet …) get rule 11 (raw ^ / sqrt / _{) and rule 5.
// Prose is NOT flagged: "implies", "the integral of", "points of intersection", "a subset of", "x" as a letter, "in" as a word.
// Rows still failing are listed in REVIEW_QUEUE with their EXACT errors (a ratchet). Self-tests prove each rule bites.
import { describe, expect, it } from "vitest";
import katex from "katex";
import { preprocessBarePatterns, registerKatex } from "../../../../components/question/MathText";
import { class12AppliedMathsBank as class12MathsBank } from "./index";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { C12_AMATH_CHAPTERS } from "./chapters";

registerKatex(katex);
const SPAN = /\\\((.+?)\\\)|\\\[(.+?)\\\]/gs;
// characters the PDF text path (pdfTextFonts.ts: Inter subset + Noto Sans Math/Symbols fallbacks) cannot draw as text
const NOT_IN_PDF_FONTS = /[\u0300-\u036F\u20D0-\u20FFˣʸᵗᵃᵇᵏᵐᵉᵛᵘᵖʰᵀᵠᵢⱼℝℤℕ⟹⟺⟨⟩⋃]/;
const MOJIBAKE = /\u00C3|\u00E2\u20AC|\u00C2(?!\w)|\uFFFD|[\uE000-\uF8FF]/;
type Mode = "ncert" | "pyq";
export const modeOf = (id: string): Mode => (/^C12A-(?:PYQ|SQP)-/.test(id) ? "pyq" : "ncert");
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
  return /\^|\bsqrt\b|\bcbrt\b|(?<![A-Za-z])root\(|\*\*|_\{/.test(outside) ? [RAW_SHORTHAND] : [];
}

export const RAW_DYDX = "raw dy/dx outside a span";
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
  [RAW_DYDX, /(?<![A-Za-z])d[²³]?[A-Za-zθ]\/d[a-zθ][²³]?(?![A-Za-z])/],
  ["vector written as vec() / a-> / i-hat / i^", /\bvec\s?\(|\b[ijk]-hat\b|(?<![A-Za-z])[ijk]\^/],
  ["set operation written as a word between sets", /\b[A-Z] (?:union|intersection) [A-Z]\b|\b[A-Z] belongs to [A-Z]\b/],
  ["inverse trig written sin^-1 / sin-1 / arcsin", /\b(?:sin|cos|tan|cot|sec|cosec)\s?-1(?![0-9])|\barc(?:sin|cos|tan)\b/],
  ["modulus written mod() / abs()", /\babs\s?\(|\bmod\s?\(|\bmod [a-z]\b/],
  ["ASCII apostrophe as a prime (f'(x), y'')", /(?<![A-Za-z'‘’])[A-Za-z]'+(?=\()|(?<![A-Za-z'‘’])y'+(?![A-Za-z'])/],
  ["determinant written as row lists or with semicolons", /\|\s?\[[^\]|]*\],\s?\[|\| ?[−-]?[0-9a-z+]+(?: [−-]?[0-9a-z+]+)+ ?(?:; ?[−-]?[0-9a-z+]+(?: [−-]?[0-9a-z+]+)+ ?)+\|/],
  ['bracket evaluation written "[F] from a to b"', /\]\s?from\s\S+\sto\s/],
];
/** a1, a2 (b1, b2 …) used as subscripts: a letter that appears with both 1 and 2 outside spans, or two letters that share the
 *  same digit (a lone "x1 + y1", "(x1, y1)"). */
export function digitSubscriptErrors(outside: string): string[] {
  for (const m of outside.matchAll(/(?<![A-Za-z0-9_'.])([a-z])1(?![0-9.])/g))
    if (new RegExp(`(?<![A-Za-z0-9_'.])${m[1]}2(?![0-9.])`).test(outside)) return ["a1 / a2 written for a₁ / a₂"];
  const byDigit = new Map<string, Set<string>>();
  for (const m of outside.matchAll(/(?<![A-Za-z0-9_'.])([a-z])([0-9])(?![0-9.])/g)) {
    if (!byDigit.has(m[2])) byDigit.set(m[2], new Set());
    byDigit.get(m[2])!.add(m[1]);
  }
  return [...byDigit.values()].some((letters) => letters.size >= 2) ? ["a1 / a2 written for a₁ / a₂"] : [];
}
/** Bare unit vectors in a ± chain (vectors and 3D rows): 2i + 3j − k. */
const UNIT_CHAIN = /(?<![A-Za-z\\{])(?:\(?[−-]?[0-9/√.]*\s?)[ijk](?:\s?[+−-]\s?(?:\(?[−-]?[0-9/√.]*\s?)[ijk])+(?![A-Za-z₀-₉])/g;
export function unitVectorErrors(outside: string, topicKey: string): string[] {
  if (!/c12-math-(?:vectors|three-dimensional-geometry)/.test(topicKey)) return [];
  for (const m of outside.matchAll(UNIT_CHAIN)) if (new Set(m[0].match(/(?<![A-Za-z])[ijk](?![A-Za-z])/g)).size >= 2) return ["unit vectors i, j, k without hats"];
  return [];
}
/** A single bare unit vector joined by + or − to a hatted one (2î + 3j, \(2\hat{\imath}\) − k): unambiguous, since a scalar is never
 *  added to a unit vector. A bare k on its own ("k + 2 = 0", "3k") is a scalar and is not flagged. */
export const LONE_UNIT = "a bare unit vector next to a hatted one";
export function loneUnitVectorErrors(text: string, topicKey: string): string[] {
  if (!/c12-math-(?:vectors|three-dimensional-geometry)/.test(topicKey)) return [];
  const masked = text.replace(SPAN, (m) => (/\\hat\{/.test(m) ? " ⟦H⟧ " : " ⟦S⟧ "));
  const HAT = String.raw`(?:⟦H⟧|[0-9]*\s?(?:[îĵ]|k̂))`;
  const BARE = String.raw`(?<![A-Za-z\\{(])[0-9/√.]*\s?[ijk](?![A-Za-z0-9₀-₉̂′(])`;
  return new RegExp(`${HAT}\\s*[+−-]\\s*${BARE}|${BARE}\\s*[+−-]\\s*${HAT}`).test(masked) ? [LONE_UNIT] : [];
}
/** Rows that name a relation R: there "(a, b) ∈ R" is the relation, never the set of reals. */
export const RELATION_ROW = /(?<![A-Za-z])R\s?=\s?\{|relation R\b|\([^()]+,[^()]+\)\s?∈\s?R(?![A-Za-z₀-₉])|\ba R b\b|\bR is (?:reflexive|symmetric|transitive|an equivalence)/;
export const NUMBER_SET = "number set as a plain letter (NCERT prints bold R, N, Z, Q)";
export const WRONG_BOLD = "bold letter that is not a number set (a point, matrix, objective function or half a name)";
/** LPP, vector and 3D rows name points, matrices and the objective function with these letters: bold only in a clear set context. */
const STRICT_SET_TOPIC = /c12-math-(?:linear-programming|vectors|three-dimensional-geometry)/;
const BOLD_SET = String.raw`\\\(\\mathbf\{[RNZQ]\}(?:\^\{[^}]*\})?\\\)`;
const SET_TOKEN = String.raw`(?:${BOLD_SET}|(?<![A-Za-z])[RNZQ](?![A-Za-z]))`;
const SET_RE = {
  pairBefore: /\([^()]*,[^()]*\)\s?[∈∉]\s?$/,
  elem: /[∈∉]\s?$/,
  map: /(?:^|[\s{(,])[a-z]\s?:\s?$/,
  mapTo: new RegExp(String.raw`(?<![A-Za-z])[a-z]\s?:\s?${SET_TOKEN}[*⁺]?(?:\s?[−-]\s?\{[^}]*\})?\s?→\s?$`),
  fromTo: new RegExp(String.raw`\bfrom\s${SET_TOKEN}\s(?:to|into)\s$`),
  fromPost: /^\s(?:to|into)\s(?:\\\(\\mathbf|[RNZQ](?![A-Za-z]))/,
  crossPre: new RegExp(String.raw`${SET_TOKEN}\s?×\s?$`),
  crossPost: new RegExp(String.raw`^\s?×\s?${SET_TOKEN}`),
  named: /\b(?:numbers|integers|reals|set|subset of)\s$/,
  namedPost: /^\s(?:be|is|denotes?)\s(?:the\s)?set\sof\b/,
  domain: /\b(?:[Oo]n|[Ii]n|over)\s$/,
  relDomain: /\brelation\s(?:R\s)?(?:[Oo]n|[Ii]n)\s$/,
  range: /\b(?:onto|all of|domain(?: is)?|range(?: is| =)?)\s$|\(domain\s$|≠\s$/,
  minus: /^\s?[−-]\s?[{(\[]/,
  star: /^[*⁺⁻](?![⁰¹²³⁴⁵⁶⁷⁸⁹])/,
  notSet: /^\s?[=<>≤≥]/,
};
/**
 * Plain R, N, Z, Q that NCERT prints bold, in a NON-PYQ student string (outside spans). N, Z, Q: any set context. R: only where
 * the context proves the reals, also in a row that names a relation R ("(a, b) ∈ R" and "pairs in R" are the relation).
 * LPP / vector / 3D rows: ∈, f : X → X, X × X, X − {…} and a lone answer only. `answerField` allows the lone form "R", "(A) R".
 */
export function numberSetHits(text: string, topicKey: string, relationRow: boolean, answerField: boolean): Array<{ i: number; L: string; sup: string }> {
  const strict = STRICT_SET_TOPIC.test(topicKey);
  const hits: Array<{ i: number; L: string; sup: string }> = [];
  const parts = text.split(/(\\\(.+?\\\)|\\\[.+?\\\])/s);
  let off = 0;
  for (let k = 0; k < parts.length; k++) {
    const p = parts[k];
    if (k % 2 === 0)
      for (const m of p.matchAll(/(?<![A-Za-z0-9_\\{₀-₉′(|])([RNZQ])(?![A-Za-z0-9₀-₉′(]|\.[A-Z])/g)) {
        const i = off + m.index!, L = m[1], pre = text.slice(0, i), post = text.slice(i + 1);
        if (SET_RE.notSet.test(post)) continue;
        const elem = SET_RE.elem.test(pre) && !SET_RE.pairBefore.test(pre);
        const map = SET_RE.map.test(pre) || SET_RE.mapTo.test(pre) || (!strict && (SET_RE.fromTo.test(pre) || (/\bfrom\s$/.test(pre) && SET_RE.fromPost.test(post))));
        const cross = SET_RE.crossPre.test(pre) || SET_RE.crossPost.test(post);
        const named = SET_RE.named.test(pre) || SET_RE.namedPost.test(post);
        const domain = SET_RE.domain.test(pre) && (L !== "R" || !relationRow || SET_RE.relDomain.test(pre));
        const range = SET_RE.range.test(pre);
        const minus = SET_RE.minus.test(post);
        const star = SET_RE.star.test(post) && /(?:^|[\s(,])$/.test(pre);
        const lone = answerField && new RegExp(`^(?:\\([A-Da-d]\\) )?${L}[*⁺⁻]?(?:$|, )`).test(text) && i === text.search(/[RNZQ]/);
        const ok = strict ? elem || map || cross || named || minus || lone : elem || map || cross || named || domain || range || minus || star || lone;
        if (ok) hits.push({ i, L, sup: (post.match(SET_RE.star) ?? [""])[0] });
      }
    off += p.length;
  }
  return hits;
}
/** Bold \mathbf{X} that is not a number set: followed by = or <, half of a two-letter name, after "P ×", or (LPP / vector / 3D
 *  rows) outside a clear set context (owner review 11 Dec 2026: R the point, Q the matrix, Z the objective function, PQ). */
export function wrongBoldErrors(text: string, topicKey: string): string[] {
  const strict = STRICT_SET_TOPIC.test(topicKey);
  const errs: string[] = [];
  for (const m of text.matchAll(/\\\(((?:(?!\\\)).)*?\\mathbf\{([A-Z])\}(?:(?!\\\)).)*?)\\\)/gs)) {
    const inner = m[1], pre = text.slice(0, m.index), post = text.slice(m.index! + m[0].length);
    const bad =
      /[A-Za-z]\\mathbf\{|\\mathbf\{[A-Z]\}\s?[A-Za-z]/.test(inner) || /[A-Z]$/.test(pre) || /^[A-Z]/.test(post) ||
      /^\s?[=<]/.test(post) || (/×\s?$/.test(pre) && !SET_RE.crossPre.test(pre)) ||
      (strict && !(SET_RE.elem.test(pre) || SET_RE.map.test(pre) || SET_RE.mapTo.test(pre) || SET_RE.crossPre.test(pre) || SET_RE.crossPost.test(post) || SET_RE.minus.test(post)));
    if (bad) errs.push(m[0]);
  }
  return errs;
}

export function notationErrors(text: string, mode: Mode = "ncert", topicKey = "", relationRow = false, field = "questionText"): string[] {
  const errs: string[] = rawShorthandErrors(text);
  const rawOutside = text.replace(SPAN, " ");
  for (const [name, re] of IMPROVISED) if (re.test(rawOutside)) errs.push(name);
  errs.push(...digitSubscriptErrors(rawOutside), ...unitVectorErrors(rawOutside, topicKey), ...loneUnitVectorErrors(text, topicKey));
  if (mode === "ncert" && field !== "subtopic" && numberSetHits(text, topicKey, relationRow, /^(options|answer|finalAnswer)/.test(field)).length) errs.push(NUMBER_SET);
  if (wrongBoldErrors(text, topicKey).length) errs.push(WRONG_BOLD);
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
 * `subtopic` is a verbatim key into the curriculum registry (src/curriculum/class12Maths.ts `syllabus.in`). A key that still carries
 * improvised notation may be listed here until the registry and the rows are renamed together. EMPTY since C12-NOTATION-CONVERT-2
 * renamed "Determinant up to 3 × 3, …" and "The listed standard forms (x² ± a², √ forms, …)" in the registry, the trends data and
 * every row; "Linear DEs dy/dx + py = q and dx/dy + px = q" is already proper plain text (PLAIN_FIELD below).
 */
export const CURRICULUM_KEY_EXEMPT = new Set<string>();
/** Fields the app prints as plain text (DesktopPracticePage, ExamSimulationPage, TutorCheckCard; never MathText): no KaTeX span
 *  may appear, and the inline Leibniz dy/dx is the proper plain form there (the CBSE syllabus prints "dy/dx + py = q"). */
const PLAIN_FIELD = /^subtopic$/;
export const PLAIN_SPAN = "KaTeX span in a plain-text field (the app prints subtopic raw)";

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
  // R names something other than the reals in this row: a relation R, or the Reason (R) of an assertion-reason item
  const relationRow = fields.some(([, v]) => RELATION_ROW.test(v) || /\bReason\s?\(R\)/.test(v));
  const out: string[] = [];
  for (const [f, v] of fields) {
    if (f === "subtopic" && CURRICULUM_KEY_EXEMPT.has(v)) continue;
    const errs = PLAIN_FIELD.test(f)
      ? [...notationErrors(v, mode, q.topicKey, relationRow, f).filter((e) => e !== RAW_DYDX), ...(/\\[()[\]]|\\[A-Za-z]/.test(v) ? [PLAIN_SPAN] : [])]
      : STUDENT_FIELD.test(f)
        ? notationErrors(v, mode, q.topicKey, relationRow, f)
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

describe("Class 12 Applied Maths (241) notation guard", () => {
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
  it("every string field is walked (metadata too), and each curriculum-key exemption is still needed and still used", () => {
    const row = { ...class12MathsBank[0], diagramDescription: "curve y = x^2", origin: "sqrt(2)" } as unknown as CanonicalQuestion;
    expect(rowErrors(row).filter((e) => e.includes("diagramDescription") || e.includes("origin"))).toHaveLength(2);
    expect(stringFields(row).map(([f]) => f)).toEqual(expect.arrayContaining(["id", "subtopic", "questionText", "diagramDescription", "origin"]));
    for (const key of CURRICULUM_KEY_EXEMPT) {
      expect(Object.values(C12_AMATH_CHAPTERS).some((c) => c.subtopics.includes(key)), `registry renamed "${key}": rename the rows and drop the exemption`).toBe(true);
      expect(notationErrors(key), `"${key}" no longer needs an exemption`).not.toEqual([]);
      expect(class12MathsBank.some((q) => q.subtopic === key), `no row uses the exempt subtopic "${key}": drop it`).toBe(true);
    }
    // subtopic is plain text: a span there is an error, and the inline dy/dx is its proper form
    const sub = (subtopic: string) => rowErrors({ ...class12MathsBank[0], subtopic } as CanonicalQuestion).filter((e) => e.includes(" subtopic: "));
    expect(sub("Linear DEs dy/dx + py = q and dx/dy + px = q")).toEqual([]);
    expect(sub("Determinant up to \\(3 \\times 3\\)").join()).toContain(PLAIN_SPAN);
    expect(sub("Determinant up to 3x3").join()).toContain('ASCII "x" as a times sign between numbers');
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
      "a² + 3a + 6 has no real root (discriminant 9 − 24 < 0).",
    ]) expect(notationErrors(prose), prose).toEqual([]);
    // C12-NOTATION-CONVERT-2 review: lone x1 + y1, a single bare unit vector, number sets in relation rows, wrong bold
    expect(notationErrors("the point (x1, y1) and x1 + y1 = 3")).toContain("a1 / a2 written for a₁ / a₂");
    expect(notationErrors("the point (x₁, y₁); 2x + 3y = 6 and h1 alone")).toEqual([]);
    expect(notationErrors("a = \\(2\\hat{\\imath}\\) + 3j", "ncert", "c12-math-vectors")).toContain(LONE_UNIT);
    expect(notationErrors("a = 2î − k", "ncert", "c12-math-vectors")).toContain(LONE_UNIT);
    expect(notationErrors("k + 2 = 0, so 3k = −6 and \\(\\vec{a} = 2\\hat{\\imath} + 3\\hat{\\jmath}\\)", "ncert", "c12-math-vectors")).toEqual([]);
    const REL = "c12-math-relations-and-functions";
    expect(notationErrors("Let a relation R in R be defined as aRb if a ≥ b.", "ncert", REL, true)).toContain(NUMBER_SET);
    expect(notationErrors("A relation R on Z is defined by a R b; for all a ∈ Z.", "ncert", REL, true)).toContain(NUMBER_SET);
    expect(notationErrors("(a, b) ∈ R ⇒ (b, a) ∈ R, the pairs in R; R is symmetric. Reason (R): R is true.", "ncert", REL, true)).toEqual([]);
    expect(notationErrors("f is onto R, so its range is R.", "ncert", REL)).toContain(NUMBER_SET);
    expect(notationErrors("(A) R", "ncert", "", false, "finalAnswer")).toContain(NUMBER_SET);
    expect(notationErrors("(A) \\(\\mathbf{R}\\)", "ncert", "", false, "finalAnswer")).toEqual([]);
    expect(notationErrors("Q", "ncert", "c12-math-matrices", false, "questionText")).toEqual([]);
    expect(notationErrors("Maximise Z = 3x + 2y; the maximum of Z is 12 at Q(3, 2).", "ncert", "c12-math-linear-programming")).toEqual([]);
    expect(notationErrors("the line r = a + λb, λ ∈ \\(\\mathbf{R}\\); the points P, Q and R", "ncert", "c12-math-three-dimensional-geometry")).toEqual([]);
    for (const [bad, topic] of [
      ["\\(\\mathbf{Z}\\) = 2x + 3y", "c12-math-linear-programming"],
      ["Reason (R) : \\(\\mathbf{Z}\\) is a linear function", "c12-math-linear-programming"],
      ["no feasible point lies in \\(\\mathbf{Z}\\) < 14", "c12-math-linear-programming"],
      ["\\(P\\mathbf{Q}\\) × RS", "c12-math-vectors"],
      ["the matrix P × \\(\\mathbf{Q}\\) is", "c12-math-matrices"],
      ["in the direction \\(\\mathbf{Q}\\) → P", "c12-math-three-dimensional-geometry"],
      ["\\(\\mathbf{R}\\) = (2Q + P)/3", "c12-math-vectors"],
    ]) expect(notationErrors(bad, "ncert", topic), bad).toContain(WRONG_BOLD);
    expect(notationErrors("f : \\(\\mathbf{N}\\) × \\(\\mathbf{N}\\) → \\(\\mathbf{N}\\); k ∈ \\(\\mathbf{R}\\) − {2}", "ncert", REL)).toEqual([]);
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
