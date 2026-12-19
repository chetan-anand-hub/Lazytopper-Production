/**
 * Class 12 Chemistry (043) bank rules as PURE functions (CHEM-INFRA-1), used by ./index.test.ts, ./notation.guard.test.ts and
 * ./pipeline.test.ts. Not imported by any served code. No arrays of rows are exported (validateQuestionBanks imports this file).
 */
import type { CanonicalQuestion } from "../../../predictionTypes";
import { CLASS12_CHEMISTRY_BANNED_SUBTOPICS } from "../../../../curriculum/class12ChemistryBanned";
import { C12_CHEM_CHAPTERS, C12_CHEM_SECTION_MARKS, type C12CRow } from "./chapters";

const STEP = /^\s*\[(\d+(?:\.\d+)?|\d*½)\s*marks?\]/i;
/** The mark of one "[N mark]" step ("½", "1½", "0.5", "2"), or null when the prefix is missing. */
export function stepMark(step: string): number | null {
  const m = STEP.exec(step);
  if (!m) return null;
  const t = m[1];
  return t.endsWith("½") ? (t.length > 1 ? Number(t.slice(0, -1)) : 0) + 0.5 : Number(t);
}

export const PYQ_ID = /^C12C-PYQ-(20(?:1\d|2\d))(-COMPTT)?-([0-9A-Z]+(?:-[0-9A-Z]+)*)-(\d{1,2})[AB]?$/;
export const SQP_ID = /^C12C-SQP-20\d\d-\d\d(?:-Term[12])?-\d{1,2}[AB]?$/;
export const BOOKLET_ID = /^C12C-(?:CBQ|CASE)-\d{1,4}[AB]?$/;
export const AUTHORED_ID = /^C12C-LT-([A-Z]{3})-\d{3}$/;

const BANNED = new Set(CLASS12_CHEMISTRY_BANNED_SUBTOPICS);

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
      if (!q.pyqSet || !q.id.includes(`-${q.pyqSet}-`)) errs.push(`${at}: pyqSet must be the set code in the id`);
    } else {
      if (!SQP_ID.test(q.id) && !BOOKLET_ID.test(q.id) && !auth)
        errs.push(`${at}: id must be C12C-PYQ-<year>[-COMPTT]-<set>-<qno>, C12C-SQP-<session>-<qno>, C12C-CBQ|CASE-<n> or C12C-LT-<CH>-NNN`);
      if (q.pyqYear !== undefined || q.pyqSet !== undefined) errs.push(`${at}: only board-paper rows carry pyqYear / pyqSet`);
    }
    if (auth) {
      if (ch && auth[1] !== ch.code) errs.push(`${at}: authored code ${auth[1]} does not match ${q.topicKey} (${ch.code})`);
      const fam = q.variantFamily;
      if (typeof fam !== "string" || fam.trim() === "") errs.push(`${at}: authored rows carry a variantFamily`);
      if (q.format === "Assertion-Reasoning" && q.isCompetencyBased) errs.push(`${at}: an A-R row is never flagged competency-based`);
    }

    const want = C12_CHEM_SECTION_MARKS[q.section];
    if (want === undefined) errs.push(`${at}: section ${q.section} not A-E`);
    else if (q.marks !== want) errs.push(`${at}: stored section ${q.section} expects ${want} mark(s), has ${q.marks}`);
    if (q.section === "A" && q.format !== "MCQ" && q.format !== "Assertion-Reasoning") errs.push(`${at}: section A must be MCQ/A-R`);
    if (q.section === "E" && q.format !== "Case-Based") errs.push(`${at}: stored section E (4-mark case) must be Case-Based`);
    if (q.section === "D" && q.format !== "Long") errs.push(`${at}: stored section D (5-mark) must be Long`);
    if (q.section === "A") {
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
  for (const m of out.matchAll(/(?<![A-Za-z0-9])((?:[A-Z][a-z]?\d*){2,})(?![a-z])/g)) {
    const tok = m[1];
    if (/\d/.test(tok) && !/^SN[12]$/.test(tok) && allElements(tok)) { errs.push(N_SUB); break; }
  }
  for (const m of out.matchAll(/(?<![A-Za-z])([A-Z][a-z]?)\d*[+−-](?=[\s,.;:)\]]|$)/g)) if (ELEMENTS.has(m[1])) { errs.push(N_CHARGE); break; }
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
