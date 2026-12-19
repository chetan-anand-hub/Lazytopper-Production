/**
 * Class 12 Chemistry (043) bank rules as PURE functions (CHEM-INFRA-1), used by ./index.test.ts, ./notation.guard.test.ts and
 * ./pipeline.test.ts. Not imported by any served code. No arrays of rows are exported (validateQuestionBanks imports this file).
 */
import type { CanonicalQuestion } from "../../../predictionTypes";
import { CLASS12_CHEMISTRY_BANNED_SUBTOPICS } from "../../../../curriculum/class12ChemistryBanned";
import { C12_CHEM_CHAPTERS, C12_CHEM_PIN_NOTES, C12_CHEM_SECTION_MARKS, type C12CRow } from "./chapters";

const STEP = /^\s*\[(\d+(?:\.\d+)?|\d*½)\s*marks?\]/i;
/** The mark of one "[N mark]" step ("½", "1½", "0.5", "2"), or null when the prefix is missing. */
export function stepMark(step: string): number | null {
  const m = STEP.exec(step);
  if (!m) return null;
  const t = m[1];
  return t.endsWith("½") ? (t.length > 1 ? Number(t.slice(0, -1)) : 0) + 0.5 : Number(t);
}

// Id families the content lanes use (CHEM review, 19 Dec 2026).
export const PYQ_ID = /^C12C-PYQ-(20[12]\d)(-COMPTT)?-([0-9A-Z]+(?:-[0-9A-Z]+)*)-(\d{1,2})[AB]?$/;
export const SQP_ID = /^C12C-SQP-20\d\d-\d\d(?:-Term[12])?-\d{1,2}[AB]?$/;
/** CBSE booklets and practice sets: competency Vol 2 (CBQ-V2-n), question bank (CBQ-QB…), CFPQ, case-study bank, practice questions. */
export const BOOKLET_ID = /^C12C-(?:CBQ-V\d+-\d{1,4}(?:-\d{1,4})?|CBQ-QB[0-9A-Z-]*\d|CBQ-\d{1,4}|CFPQ-[0-9A-Za-z-]*\d|CASE-\d{1,4}|PQ-[0-9A-Za-z-]*\d)[AB]?$/;
/** NCERT textbook (in-text, exercise, example) and NCERT Exemplar (mcq, ar, sa, la, …). */
export const NCERT_ID = /^C12C-(?:NCERT-\d{1,2}-(?:in|ex|eg)-\d{1,3}|EXEMP-\d{1,2}-[a-z]+-\d{1,3})[a-z]?[AB]?$/;
/** Authored: C12C-LT-<CH>-NNN[A|B] and diagram rows C12C-LT-DGM-<CH>-NNN[A|B]. */
export const AUTHORED_ID = /^C12C-LT-(?:DGM-)?([A-Z]{3,4})-\d{3}[AB]?$/;

const BANNED = new Set(CLASS12_CHEMISTRY_BANNED_SUBTOPICS);

/** CHEM-CONTENT-2: a stem that prints an internal choice across its own parts ("Attempt any five of the following", "(any two) (i) …").
 *  Such a row is never pinned on a paper (pinEligible false, pinNote "internal-choice"). "consequences (any two) of …" is content, not
 *  a choice of parts, so the bare "(any N)" form counts only when a part marker follows. */
const N = String.raw`(?:one|two|three|four|five|six|\d)`;
export const INTERNAL_CHOICE = new RegExp(
  String.raw`\b(?:attempt|answer|do)\s+any\s+${N}\b|\bany\s+${N}\s+(?:of the following|questions?\b)|\(\s*(?:do\s+|attempt\s+|answer\s+)?any\s+${N}\s*\.?\s*\)\s*:?\s*\((?:[a-e]|i{1,3}|iv|v|I{1,3})\)|\bany\s+${N}\s*:\s*\(`,
  "i",
);

/** Every structural rule for a chemistry row. Empty means PASS. */
export function checkC12CRows(rows: readonly C12CRow[]): string[] {
  const errs: string[] = [];
  const seen = new Set<string>();
  for (const q of rows) {
    const at = q.id;
    if (q.classLevel !== "12") errs.push(`${at}: classLevel must be "12"`);
    if (q.subject !== "Chemistry") errs.push(`${at}: subject must be "Chemistry"`);
    const ch = C12_CHEM_CHAPTERS[q.topicKey];
    if (!ch) errs.push(`${at}: topicKey ${q.topicKey} is not a c12-chem-* chapter`);
    else if (!ch.subtopics.includes(q.subtopic)) errs.push(`${at}: subtopic "${q.subtopic}" is not in ${q.topicKey} (curriculum class12Chemistry.ts)`);
    if (BANNED.has(q.subtopic)) errs.push(`${at}: subtopic "${q.subtopic}" is OUT for 2026-27`);
    if (seen.has(q.id)) errs.push(`${at}: duplicate id`);
    seen.add(q.id);
    if ("duplicateOf" in (q as object)) errs.push(`${at}: a duplicateOf row is never shipped`);
    if (q.competencyVerified !== undefined) errs.push(`${at}: competencyVerified is set only by a verification lane`);

    const pyq = PYQ_ID.exec(q.id);
    const auth = AUTHORED_ID.exec(q.id);
    if (pyq) {
      if (q.pyqYear !== pyq[1]) errs.push(`${at}: pyqYear must be the paper's year ${pyq[1]}`);
      if (!q.pyqSet || q.pyqSet.replace(/[/-]/g, "") !== pyq[3].replace(/-/g, "")) errs.push(`${at}: pyqSet must be the set code in the id`);
      else if (q.pyqSet.includes("-")) errs.push(`${at}: pyqSet uses the slash form ("56/1/1")`);
    } else {
      if (!SQP_ID.test(q.id) && !BOOKLET_ID.test(q.id) && !NCERT_ID.test(q.id) && !auth)
        errs.push(`${at}: id family not recognised (PYQ, SQP, CBQ/CFPQ/CASE/PQ, NCERT, EXEMP, LT)`);
      if (q.pyqYear !== undefined || q.pyqSet !== undefined) errs.push(`${at}: only board-paper rows carry pyqYear / pyqSet`);
    }
    // variantFamily (any row, CHEM-CONTENT-2: near-duplicate official rows share one), checked when present.
    if (q.variantFamily !== undefined && (typeof q.variantFamily !== "string" || q.variantFamily.trim() === ""))
      errs.push(`${at}: variantFamily, when present, is a non-empty string`);
    // pinEligible (CHEM-CONTENT-2): only ever false, always with a known pinNote; never a pinNote alone.
    const pin = (q as { pinEligible?: unknown }).pinEligible;
    if (pin !== undefined && pin !== false) errs.push(`${at}: pinEligible, when present, must be false`);
    if (pin === false && !(C12_CHEM_PIN_NOTES as readonly unknown[]).includes(q.pinNote)) errs.push(`${at}: pinEligible false needs a pinNote (${C12_CHEM_PIN_NOTES.join("|")})`);
    if (q.pinNote !== undefined && pin !== false) errs.push(`${at}: pinNote without pinEligible false`);
    if (pin === false && q.pinNote === "case-5-mark" && !(q.format === "Case-Based" && q.marks === 5)) errs.push(`${at}: case-5-mark is only for a 5-mark Case-Based row`);
    if (pin === false && q.pinNote === "thin-5-mark" && !(q.format === "Long" && q.marks === 5)) errs.push(`${at}: thin-5-mark is only for a 5-mark Long row`);
    if (INTERNAL_CHOICE.test(q.questionText ?? "") && pin !== false) errs.push(`${at}: the stem prints an internal choice ("any N"): needs pinEligible false, pinNote "internal-choice"`);
    // Every 5-mark case study is off the papers: stored D prints as E (long answer) and the 4-mark case slot cannot take it.
    if (q.format === "Case-Based" && q.marks === 5 && !(pin === false && q.pinNote === "case-5-mark")) errs.push(`${at}: a 5-mark Case-Based row needs pinEligible false, pinNote "case-5-mark"`);
    if (auth) {
      if (ch && !ch.codes.includes(auth[1])) errs.push(`${at}: authored code ${auth[1]} does not match ${q.topicKey} (${ch.codes.join("|")})`);
      // variantFamily is OPTIONAL (as the Class 12 Maths guard): checked above, for every row, only when present (ruling 19 Dec 2026).
      if (q.format === "Assertion-Reasoning" && q.isCompetencyBased) errs.push(`${at}: an A-R row is never flagged competency-based`);
    }

    const want = C12_CHEM_SECTION_MARKS[q.section];
    if (want === undefined) errs.push(`${at}: section ${q.section} not A-E`);
    else if (q.marks !== want) errs.push(`${at}: stored section ${q.section} expects ${want} mark(s), has ${q.marks}`);
    if (q.section === "A" && !["MCQ", "Assertion-Reasoning", "VSA"].includes(q.format)) errs.push(`${at}: section A must be MCQ/A-R/VSA`);
    if (q.section === "E" && q.format !== "Case-Based") errs.push(`${at}: stored section E (4-mark case) must be Case-Based`);
    if (q.section === "D" && q.format !== "Long" && q.format !== "Case-Based") errs.push(`${at}: stored section D (5-mark) must be Long or Case-Based`);
    if (q.format === "MCQ" || q.format === "Assertion-Reasoning") {
      if (q.options?.length !== 4) errs.push(`${at}: section A needs 4 options`);
      else if (!q.options.includes(q.answer ?? "")) errs.push(`${at}: answer not among options`);
    }
    if (!q.solutionSteps?.length) errs.push(`${at}: no solutionSteps`);
    else {
      let sum = 0;
      for (const s of q.solutionSteps) {
        const m = stepMark(s);
        if (m === null) errs.push(`${at}: step without [N mark] prefix: ${s.slice(0, 40)}`);
        else sum += m;
      }
      if (Math.abs(sum - q.marks) > 1e-9) errs.push(`${at}: step marks sum ${sum} != marks ${q.marks}`);
    }
  }
  return errs;
}

// ── Notation ────────────────────────────────────────────────────────────────
const ELEMENTS = new Set(
  ("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd " +
    "Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac " +
    "Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr").split(" "),
);
const MONO_CHARGE = new Set(["H", "Li", "Na", "K", "Rb", "Cs", "Ag", "Cu", "F", "Cl", "Br", "I"]);
const SPAN = /\\\((.+?)\\\)|\\\[(.+?)\\\]/gs;
const allElements = (tok: string) => [...tok.matchAll(/[A-Z][a-z]?/g)].every((m) => ELEMENTS.has(m[0]));

export const N_RAW = 'raw "^" or "_" (write Unicode super/subscripts)';
export const N_ARROW = 'ASCII arrow ("->", "<=>", "=>"): write →, ⇌, ⇒';
export const N_SUB = "formula with ASCII digits (write H₂SO₄, not H2SO4)";
export const N_CHARGE = "ion charge in ASCII (write Cu²⁺, Cl⁻)";
export const N_POW = "power of ten in ASCII (write 10⁻³)";
export const N_GLYPH = "mojibake / $ / private-use glyph";

/** Notation problems in one student-visible string (outside any KaTeX span). */
export function notationErrors(text: string): string[] {
  const errs: string[] = [];
  const out = text.replace(SPAN, " ");
  if (/[\^_]/.test(out)) errs.push(N_RAW);
  if (/<=>|<->|-->|->|<-(?!\d)|=>/.test(out)) errs.push(N_ARROW);
  // Same token pattern as FORMULA / isAsciiFormula in scripts/c12chem/rowsToTs.mjs, which converts these (pinned by pipeline.test.ts).
  for (const m of out.matchAll(/(?<![A-Za-z])((?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*){2,})(?![a-z])/g)) {
    const tok = m[1];
    if (/[A-Za-z)]\d/.test(tok) && !/^SN[12]$/.test(tok) && (tok.match(/\(|[A-Z][a-z]?/g) ?? []).length >= 2 && allElements(tok)) { errs.push(N_SUB); break; }
  }
  // Same rule as toUnicodeCharges in scripts/c12chem/rowsToTs.mjs: a digit charge on any element, a bare sign only on MONO_CHARGE.
  for (const m of out.matchAll(/(?<![A-Za-z0-9])([A-Z][a-z]?)(\d*)[+−-](?=[\s,.;:)\]]|$)/g))
    if (ELEMENTS.has(m[1]) && (m[2] !== "" || MONO_CHARGE.has(m[1]))) { errs.push(N_CHARGE); break; }
  if (/[×x*]\s?10\s?(?:\*\*|[−-])\s?\d/.test(out)) errs.push(N_POW);
  if (/\u00C3|\u00E2\u20AC|\uFFFD|[\uE000-\uF8FF]|\$/.test(text)) errs.push(N_GLYPH);
  return errs;
}

const STUDENT_FIELD = /^(questionText|options\[\d+\]|answer|solutionSteps\[\d+\]|finalAnswer|subtopic)$/;
/** Notation errors for every student-visible field of a row, as "<id> <field>: <error>". */
export function rowNotationErrors(q: CanonicalQuestion): string[] {
  const fields: Array<[string, string]> = [];
  for (const [k, v] of Object.entries(q)) {
    if (typeof v === "string") fields.push([k, v]);
    else if (Array.isArray(v)) v.forEach((x, i) => typeof x === "string" && fields.push([`${k}[${i}]`, x]));
  }
  return fields.filter(([f]) => STUDENT_FIELD.test(f)).flatMap(([f, v]) => notationErrors(v).map((e) => `${q.id} ${f}: ${e}`));
}
