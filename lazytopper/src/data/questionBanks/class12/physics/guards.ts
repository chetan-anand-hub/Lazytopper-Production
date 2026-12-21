/**
 * Class 12 Physics (042) bank rules as PURE functions (PHYS-INFRA-1), used by ./index.test.ts and ./pipeline.test.ts. Not imported
 * by any served code. No arrays of rows are exported (validateQuestionBanks imports this file). The content patterns below are the
 * generator's (scripts/c12phys/rowsToTs.mjs); pipeline.test.ts pins each pair equal, so the generator and this guard never disagree.
 */
import { CLASS12_PHYSICS_BANNED_SUBTOPICS } from "../../../../curriculum/class12PhysicsBanned";
import { C12_PHYS_CHAPTERS, C12_PHYS_MULTI_KEY_SEP, C12_PHYS_PIN_NOTES, C12_PHYS_SECTION_MARKS, type C12PRow } from "./chapters";

/** A stem that points at a printed figure (R5). PHYS-OFFICIAL-COVERAGE-1: "the given circuit (LCR)" and "in the given circuit? Give a
 *  reason" name the circuit the stem describes (CFPQ Vol 2 Q92, Q105 print no figure). */
export const FIGURE_REF = /(?<!\b(?:draw(?:ing)?\s+a|show(?:\s+it)?\s+in(?:\s+a)?)\s+)\bfigures?\b|\bfig\s*\.|\bshown\s+(?:in|below|above|here|alongside)\b|(?<!\ba\s+)\b(?:given|following|adjoining)\s+(?:graphs?|diagrams?|circuits?|networks?)\b(?!\s*\((?:LCR|RC|LC|RL)\))(?!\s*\?\s*Give a reason)|\bgraphs?\s+(?:shows?|below|given)\b/i;
/** A stem that asks the student to draw (R3). PHYS-OFFICIAL-COVERAGE-1: "plot" only as a verb ("plot a / the / graphs / V vs I"),
 *  not the noun ("a plot of ... is given"); "draw" not for "draw current / power / conclusions"; adds "depict", "show the variation"
 *  (imperative) and "using the ray / phasor diagram". */
export const DRAW_ASK = /(?<!\b(?:conclusions?|inferences?)\s+(?:that\s+)?(?:(?:do|can|would)\s+)?you\s+(?:can\s+)?)\b(?:draw|sketch|redraw)\b(?!\s+(?:initially|lesser|less|more|(?:a\s+)?current|power|(?:\w+\s+)?(?:conclusions?|inferences?))\b)|\bplot\s+(?:a|an|the|suitable|graphs?|curves?|['‘"]?\w+['’"]?\s+(?:vs\.?|versus|against))(?!\w)|\bshow\b[^.?]{0,30}\b(?:on|in)\s+a\s+plot\b|(?:^|[.?!:;,)]\s*)show\s+(?:the\s+)?variations?\b|(?<!\b(?:diagrams?|figures?|graphs?)(?:\s+\w+){0,2}\s+)\bdepict\b|\b(?:using|with)\s+the\s+(?:necessary\s+|relevant\s+|suitable\s+)?(?:ray|phasor|circuit|labell?ed)\s+diagrams?\b|\btrace the path\b|\bshow graphically\b|\b(?:with the help of|using|on the basis of)\s+(?:a\s+|an\s+)?(?:neat\s+|labell?ed\s+|circuit\s+|ray\s+|energy\s+band\s+|suitable\s+)*(?:diagrams?|graphs?)\b|\blabell?ed\s+(?:ray\s+)?diagram\b|\bdrawing\s+a\s+(?:figure|diagram)\b|\bshow(?:\s+it)?\s+in\s+(?:a\s+)?figure\b/i;
/** A "[N mark] Diagram: ..." step; part labels may stand before "Diagram:". */
export const DIAGRAM_STEP = /^\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*Diagram\s*:/i;
const N = String.raw`(?:one|two|three|four|five|six|\d)`;
/** "Attempt any N" printed inside one stem. */
export const INTERNAL_CHOICE = new RegExp(
  String.raw`\b(?:attempt|answer|do)\s+any\s+${N}\b|\bany\s+${N}\s+(?:of the following|questions?\b)|\(\s*(?:do\s+|attempt\s+|answer\s+)?any\s+${N}\s*\.?\s*\)\s*:?\s*\((?:[a-e]|i{1,3}|iv|v|I{1,3})\)|\bany\s+${N}\s*:\s*\(`,
  "i",
);
const STEP = /^\s*\[(\d+(?:\.\d+)?|\d*\s*½)\s*marks?\]/i;
/** The mark of one "[N mark]" step ("½", "1½", "0.5", "2"), or null when the prefix is missing. */
export function stepMark(step: string): number | null {
  const m = STEP.exec(step);
  if (!m) return null;
  const t = m[1].replace(/\s+/g, "");
  return t.endsWith("½") ? (t.length > 1 ? Number(t.slice(0, -1)) : 0) + 0.5 : Number(t);
}
export const PYQ_ID = /^C12P-PYQ-(20[12]\d)(-COMPTT)?-(\d+(?:-[0-9A-Z]+)+)-(\d{2})[AB]?$/;
/** SQP ids; the two 2021-22 term papers carry T1 / T2 (PHYS-INGEST-3). */
export const SQP_ID = /^C12P-SQP-20\d\d-\d\d(?:T[12])?-\d{2}[AB]?$/;
/** PHYS-INGEST-3: a board paper printed before the 2023 pattern (2018-2022), or an SQP before 2022-23 (rowsToTs.mjs legacyPaper). */
export const LEGACY_BEFORE = 2023;
export function isLegacyPaper(id: string): boolean {
  const pyq = PYQ_ID.exec(id);
  if (pyq) return Number(pyq[1]) < LEGACY_BEFORE;
  const sqp = /^C12P-SQP-(20\d\d)-/.exec(id);
  return sqp ? Number(sqp[1]) < LEGACY_BEFORE - 1 : false;
}
export const KEY_NOTE_PREFIX = "Official CBSE key differs: ";
/** CBSE booklets: CFPQ, APQ, question bank, case-study bank. */
export const BOOKLET_ID = /^C12P-(?:CFPQ\d*|APQ|CBQ|CASE|PQ)-[0-9A-Za-z-]*\d[AB]?$/;
/** NCERT (in-text, exercise, example) and Exemplar ids; an Exemplar kind may carry a digit ("mcq1", "mcq2": PHYS-NCERT-EXEMP-1). */
export const NCERT_ID = /^C12P-(?:NCERT-\d{1,2}-(?:in|ex|eg)-\d{1,3}|EXEMP-\d{1,2}-[a-z]+\d?-\d{1,3})[a-z]?[AB]?$/;
/** The correct options of a multiple-correct key (pinNote "multiple-correct"): every part an option, at least two, none twice. */
export function multiKey(options: readonly string[] | undefined, answer: string | undefined): string[] | null {
  if (!options || typeof answer !== "string") return null;
  const parts = answer.split(C12_PHYS_MULTI_KEY_SEP);
  return parts.length >= 2 && parts.every((x) => options.includes(x)) && new Set(parts).size === parts.length ? parts : null;
}
export const AUTHORED_ID = /^C12P-LT-(?:DGM-)?([A-Z]{3})-\d{3}[AB]?$/;

const BANNED = new Set(CLASS12_PHYSICS_BANNED_SUBTOPICS);
export const refersToFigure = (q: Pick<C12PRow, "questionText">): boolean => FIGURE_REF.test(q.questionText ?? "");
export const asksToDraw = (q: Pick<C12PRow, "questionText">): boolean => DRAW_ASK.test(q.questionText ?? "");
export const hasDiagramStep = (q: Pick<C12PRow, "solutionSteps">): boolean => (q.solutionSteps ?? []).some((s) => DIAGRAM_STEP.test(s));

/**
 * Every structural and content rule for a physics row. Empty means PASS. `figureCount(id)` = question figures bound to the row.
 *   R3  a stem that asks to draw has a "[N mark] Diagram: ..." step, or is kept off pinned papers (pinNote diagram-step-missing);
 *   R5  a stem that refers to a figure (or a row marked requiresDiagram) has a bound figure, or is kept off (figure-missing);
 *   R8  steps carry "[N mark]" prefixes summing to the marks; an MCQ / A-R has four options with the key among them;
 *   provenance: a board row carries pyqYear / pyqSet matching its id and a sourcePaper.
 */
export function checkC12PRows(rows: readonly C12PRow[], figureCount: (id: string) => number = () => 0): string[] {
  const errs: string[] = [];
  const seen = new Set<string>();
  for (const q of rows) {
    const at = q.id;
    if (q.classLevel !== "12") errs.push(`${at}: classLevel must be "12"`);
    if (q.subject !== "Physics") errs.push(`${at}: subject must be "Physics"`);
    const ch = C12_PHYS_CHAPTERS[q.topicKey];
    if (!ch) errs.push(`${at}: topicKey ${q.topicKey} is not a c12-phys-* chapter`);
    else if (!ch.subtopics.includes(q.subtopic)) errs.push(`${at}: subtopic "${q.subtopic}" is not in ${q.topicKey} (curriculum class12Physics.ts)`);
    if (BANNED.has(q.subtopic)) errs.push(`${at}: subtopic "${q.subtopic}" is OUT for 2026-27`);
    if (seen.has(q.id)) errs.push(`${at}: duplicate id`);
    seen.add(q.id);
    if ("duplicateOf" in (q as object)) errs.push(`${at}: a duplicateOf row is never shipped`);
    if (q.competencyVerified !== undefined) errs.push(`${at}: competencyVerified is set only by a verification lane`);
    if (typeof q.isCompetencyBased !== "boolean") errs.push(`${at}: isCompetencyBased must be set (the rubric's call)`);
    if (typeof q.sourcePaper !== "string" || !q.sourcePaper.trim()) errs.push(`${at}: no sourcePaper (provenance)`);
    // The extraction's "(authored)" provenance marker is never student-visible (it lives in authoredStepIdx).
    for (const [f, v] of [["questionText", q.questionText], ["finalAnswer", q.finalAnswer], ["answer", q.answer], ...(q.solutionSteps ?? []).map((x, i) => [`solutionSteps[${i}]`, x]), ...(q.options ?? []).map((x, i) => [`options[${i}]`, x])] as [string, string | undefined][])
      if (typeof v === "string" && /\(\s*authored\s*\)/i.test(v)) errs.push(`${at}: ${f} shows the "(authored)" marker (keep it in authoredStepIdx)`);
    if (q.authoredStepIdx !== undefined) {
      const n = q.solutionSteps?.length ?? 0;
      const ok = Array.isArray(q.authoredStepIdx) && q.authoredStepIdx.length > 0 && q.authoredStepIdx.every((i, k, a) => Number.isInteger(i) && i >= 0 && i < n && (k === 0 || i > a[k - 1]));
      if (!ok) errs.push(`${at}: authoredStepIdx must be ascending indexes of solutionSteps`);
    }
    if (q.alsoIn !== undefined && (!Array.isArray(q.alsoIn) || !q.alsoIn.length || q.alsoIn.some((s) => typeof s !== "string" || !s.trim())))
      errs.push(`${at}: alsoIn, when present, is a non-empty list of papers`);

    const pyq = PYQ_ID.exec(q.id);
    const auth = AUTHORED_ID.exec(q.id);
    if (pyq) {
      if (q.pyqYear !== pyq[1]) errs.push(`${at}: pyqYear must be the paper's year ${pyq[1]}`);
      if (!q.pyqSet || q.pyqSet !== pyq[3].replace(/-/g, "/")) errs.push(`${at}: pyqSet must be the set code in the id, slash form`);
    } else {
      if (!SQP_ID.test(q.id) && !BOOKLET_ID.test(q.id) && !NCERT_ID.test(q.id) && !auth) errs.push(`${at}: id family not recognised (PYQ, SQP, CFPQ/APQ/CBQ/CASE/PQ, NCERT, EXEMP, LT)`);
      if (q.pyqYear !== undefined || q.pyqSet !== undefined) errs.push(`${at}: only board-paper rows carry pyqYear / pyqSet`);
    }
    if (auth && ch && !ch.codes.includes(auth[1])) errs.push(`${at}: authored code ${auth[1]} does not match ${q.topicKey}`);
    if (q.variantFamily !== undefined && (typeof q.variantFamily !== "string" || !q.variantFamily.trim())) errs.push(`${at}: variantFamily, when present, is a non-empty string`);

    const want = C12_PHYS_SECTION_MARKS[q.section];
    if (want === undefined) errs.push(`${at}: section ${q.section} not A-E`);
    else if (q.marks !== want) errs.push(`${at}: stored section ${q.section} expects ${want} mark(s), has ${q.marks}`);
    // A practice-only booklet row off the slot pattern (pinNote non-standard-pattern) keeps its marks' section with its own format.
    const offPattern = q.pinNote === "non-standard-pattern";
    if (!offPattern) {
      if (q.section === "A" && !["MCQ", "Assertion-Reasoning"].includes(q.format)) errs.push(`${at}: section A must be MCQ / A-R`);
      if (q.section === "B" && q.format !== "VSA") errs.push(`${at}: section B must be VSA`);
      if (q.section === "C" && q.format !== "Short") errs.push(`${at}: section C must be Short`);
      if (q.section === "E" && q.format !== "Case-Based") errs.push(`${at}: stored section E (4-mark case) must be Case-Based`);
      if (q.section === "D" && q.format !== "Long") errs.push(`${at}: stored section D (5-mark) must be Long`);
    } else if ((pyq || SQP_ID.test(q.id)) && !isLegacyPaper(q.id))
      errs.push(`${at}: only a booklet row or a pre-2023 paper's row may be non-standard-pattern (a 2023+ board / SQP paper is the pattern)`);
    if (q.keyNote !== undefined && (typeof q.keyNote !== "string" || !q.keyNote.startsWith(KEY_NOTE_PREFIX) || q.keyNote.length <= KEY_NOTE_PREFIX.length))
      errs.push(`${at}: keyNote must read "${KEY_NOTE_PREFIX}<the official key>"`);
    if (q.printedMarks !== undefined && (q.pinNote !== "non-standard-pattern" || !Number.isInteger(q.printedMarks) || q.printedMarks === q.marks))
      errs.push(`${at}: printedMarks (marks printed outside 1-5) needs pinNote non-standard-pattern and differs from marks`);
    if (q.format === "MCQ" || q.format === "Assertion-Reasoning") {
      if (q.options?.length !== 4) errs.push(`${at}: needs 4 options`);
      else if (q.pinNote === "multiple-correct" ? !multiKey(q.options, q.answer) : !q.options.includes(q.answer ?? ""))
        errs.push(`${at}: answer not among options${q.pinNote === "multiple-correct" ? ` (multiple-correct: options joined by "${C12_PHYS_MULTI_KEY_SEP}")` : ""}`);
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

    // Pinning: only ever false with a known note; the generator's rules re-checked here (R3, R5, internal choice).
    const pin = (q as { pinEligible?: unknown }).pinEligible;
    if (pin !== undefined && pin !== false) errs.push(`${at}: pinEligible, when present, must be false`);
    if (pin === false && !(C12_PHYS_PIN_NOTES as readonly unknown[]).includes(q.pinNote)) errs.push(`${at}: pinEligible false needs a pinNote (${C12_PHYS_PIN_NOTES.join("|")})`);
    if (q.pinNote !== undefined && pin !== false) errs.push(`${at}: pinNote without pinEligible false`);
    const figs = figureCount(q.id);
    if ((refersToFigure(q) || q.requiresDiagram) && !q.requiresDiagram) errs.push(`${at}: the stem refers to a figure but requiresDiagram is not set (R5)`);
    if (q.requiresDiagram && figs === 0 && pin !== false) errs.push(`${at}: R5 - the question shows a figure and none is bound: needs pinEligible false, pinNote "figure-missing"`);
    if (q.pinNote === "figure-missing" && figs > 0) errs.push(`${at}: pinNote figure-missing, but a figure is bound`);
    if (figs > 0 && !q.requiresDiagram) errs.push(`${at}: a figure is bound but requiresDiagram is not set`);
    if (asksToDraw(q) && !hasDiagramStep(q) && pin !== false) errs.push(`${at}: R3 - the stem asks to draw and no "[N mark] Diagram: ..." step: needs pinEligible false, pinNote "diagram-step-missing"`);
    if (q.pinNote === "diagram-step-missing" && hasDiagramStep(q)) errs.push(`${at}: pinNote diagram-step-missing, but a Diagram step is stored`);
    if (INTERNAL_CHOICE.test(q.questionText ?? "") && pin !== false) errs.push(`${at}: the stem prints an internal choice ("any N"): needs pinEligible false, pinNote "internal-choice"`);
  }
  return errs;
}
