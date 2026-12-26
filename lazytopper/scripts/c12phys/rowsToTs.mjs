#!/usr/bin/env node
/**
 * PHYS-INFRA-1 (20 Dec 2026) - Class 12 Physics (042) content rows -> TypeScript bank files. The Physics twin of
 * scripts/c12chem/rowsToTs.mjs (CHEM-INFRA-1 #2166, hardened by C12-CHEM-SAFEGUARD-1 #2197); the solve-time rule and the page-crop
 * renderer (scripts/c12chem/renderFigures.py) are reused from there, not copied.
 *
 *   node lazytopper/scripts/c12phys/rowsToTs.mjs <rows folder | rows file> [...] --src-root <folder of the official QP PDFs>
 *        [--out <bankDir>] [--public <publicDir>] [--figures-ts <file>] [--boxes <figureBoxes.json>] [--aliases <subtopicAliases.json>]
 *        [--no-figures] [--force] [--cbq-overrides <cbqOverrides.json>] [--reprints <reprints.json>]
 *
 * INPUTS. A folder is scanned for `*_rows[_vN].txt|json` (a later _vN of the same paper replaces the earlier file) and the sidecars
 * `*_figs.txt|json` ([{id, figurePage, figureBox, solutionFigure}]). A file may carry text before its JSON array (Gemini output); the
 * first `[` starts it. Adding a paper = dropping its rows file into the folder and re-running. Row fields (coordinator schema):
 *   id, pyqYear, pyqSet, qNo, chapter ("Chapter-3: Current Electricity") | topicKey, subtopic, inSyllabus2026_27, section (as
 *   PRINTED on that paper), marks, format (MCQ | AR | Assertion-Reasoning | VSA | SA | Short | LA | Long | CASE | Case-Based),
 *   difficulty, bloomSkill, questionText, options, answer (letter, "(C) text" or the text), solutionSteps ("[N mark] ..."),
 *   finalAnswer, isCompetencyBased, competencyReason, figure (null | description | {needed, page, description}), figurePage,
 *   solutionFigure, source (board | comptt | sqp | cbse-practice | cbse-cbq | cbse-casebank | ncert | ncert-exemplar | authored),
 *   sourceDoc (booklet / SQP name, for non-board rows), session (SQP), notes, duplicateOf, pinEligible/pinNote, minutes/minutesReason.
 *   AUTHORED rows (PHYS-AUTHORED-INFRA-1; source "authored", id C12P-LT-<CH>-NNN[A|B], files <chapter>_authored_rows.json ->
 *   <chapter>.authored.ts): also competencyReason, variantFamily, solutionFigure, and figureSvg (an .svg under figs/ next to the rows
 *   file: the question figure, sanitised and served as public/figures/c12-phys/<rowId>.svg). Their extra rules: ./authored.mjs.
 *
 * SECTIONS ARE READ FROM CONTENT, NOT FROM THE PRINTED LETTER. Papers before 2024 print another pattern (2023: A 18 x 1, B 7 x 2,
 * C 5 x 3, D 3 x 5 long, E 2 x 4 case), so a row's 2026-27 section comes from its marks (and format): 1 -> A, 2 -> B, 3 -> C,
 * 4 (case) -> D, 5 (long) -> E as the 2026-27 paper prints them, then stored with the repo's slot letters (D = 5-mark, E = 4-mark
 * case; README.md). The printed letter is only checked for consistency with the paper's own pattern.
 *
 * OUTPUTS (rewritten from the inputs, deterministic):
 *   <bankDir>/<chapter>.<pyq|sqp|cbq|ncert|exemplar|authored>.ts   C12PRow[]
 *   <bankDir>/solveTime/<same>.minutes.ts, index.ts, EXCLUDED_ROWS.md, CBQ_REPORT.md
 *   src/data/figures/class12PhysicsFigureVisuals.ts                 id-keyed question-figure bindings (BANK-LEAN-1 placement)
 *   <publicDir>/figures/c12-phys/<rowId>[-n].webp + manifest.json   crops of the official QP page (R4a: the board's own figure)
 *   scripts/c12phys/figureBoxes.json                                boxes findFigures.py finds are ADDED (reviewed: false)
 *
 * THE RUN, in order (any error: nothing is written):
 *   1. normalise (format names, Bloom / difficulty spelling, "(A) " option prefixes, answer letter -> option text, id question
 *      number to two digits, chapter -> topicKey, raw sub-topic -> curriculum `in` via subtopicAliases.json, section from content);
 *   2. validate: ids, chapters, sub-topics (IN, never banned), marks/format, "[N mark]" steps summing to marks (½, 1½, 0.5), four
 *      options and a resolvable key for MCQ / A-R, and each board / SQP paper's pattern (main questions by marks = a known CBSE
 *      pattern, 70 marks; OR alternatives end in B);
 *   3. exclude inSyllabus2026_27 === false rows (EXCLUDED_ROWS.md, with the extraction's note);
 *   4. de-duplicate across papers (one question in two sets: same marks, format and key, normalised stem + options >= 0.92 alike,
 *      or an explicit duplicateOf): the first by id is kept and names every paper in `alsoIn`;
 *   5. question figures (R4a / R5): boxes from figureBoxes.json (a reviewed box with noFigure: true says the extraction's `figure` is
 *      a typeset table the stem already carries: no figure), else findFigures.py on the official PDF (--src-root, figureSource); crops rendered
 *      by scripts/c12chem/renderFigures.py. A row whose stem refers to a figure with none bound stays for practice but is never pinned
 *      (pinEligible false, pinNote "figure-missing");
 *   6. R3: a stem that asks to draw / sketch / plot needs a "[N mark] Diagram: ..." step, else pinNote "diagram-step-missing";
 *   6b. PHYS-CBQ-AUDIT-1: the reviewed CBQ labels in cbqOverrides.json replace the extraction's isCompetencyBased on the rows they
 *      name (non-board rows only; see applyCbqOverrides). The rows files are never edited;
 *   7. C12-CHEM-SAFEGUARD-1: a row the committed bank holds differently, or that would disappear, stops the run (--force overrides);
 *   8. write.
 *
 * SUBJECT PROFILE (BIO-INFRA-1, 26 Dec 2026). Everything that names the subject is in PHYSICS_PROFILE below; the functions that need it
 * take a profile as their LAST argument, Physics by default. scripts/c12bio/rowsToTs.mjs runs this same code with a Biology profile.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ruleMinutes, sanitiseSvg, SOLVE_RULE } from "../c12chem/rowsToTs.mjs";
import { authoredErrors } from "./authored.mjs";
import { fixPhysicsRowText, fixRowSymbols } from "./symbols.mjs";

export { SOLVE_RULE };
const HERE = dirname(fileURLToPath(import.meta.url));
const APP = resolve(HERE, "../..");
export const MARKER = "// GENERATED by lazytopper/scripts/c12phys/rowsToTs.mjs - do not edit by hand.";
export const FIGURES_TS = "src/data/figures/class12PhysicsFigureVisuals.ts";
export const DEFAULT_BANK = "src/data/questionBanks/class12/physics";
export const ID_PREFIX = "C12P-";

/** Chapter key -> authored-id code, in NCERT order (chapter n = index n - 1). Pinned equal to chapters.ts by index.test.ts. */
export const CHAPTER_CODES = {
  "c12-phys-electric-charges-and-fields": ["ECF"],
  "c12-phys-electrostatic-potential-and-capacitance": ["EPC"],
  "c12-phys-current-electricity": ["CUR"],
  "c12-phys-moving-charges-and-magnetism": ["MCM"],
  "c12-phys-magnetism-and-matter": ["MAM"],
  "c12-phys-electromagnetic-induction": ["EMI"],
  "c12-phys-alternating-current": ["ACC"],
  "c12-phys-electromagnetic-waves": ["EMW"],
  "c12-phys-ray-optics": ["ROP"],
  "c12-phys-wave-optics": ["WOP"],
  "c12-phys-dual-nature": ["DUA"],
  "c12-phys-atoms": ["ATM"],
  "c12-phys-nuclei": ["NUC"],
  "c12-phys-semiconductor-electronics": ["SEM"],
};
export const CHAPTER_KEYS = Object.keys(CHAPTER_CODES);
/** 2026-27 printed section by marks (SQP 2026-27: A 1, B 2, C 3, D 4-mark case, E 5-mark long) and the formats each takes. */
export const SECTION_OF_MARKS = { 1: "A", 2: "B", 3: "C", 4: "D", 5: "E" };
export const FORMATS_OF_MARKS = { 1: ["MCQ", "Assertion-Reasoning"], 2: ["VSA"], 3: ["Short"], 4: ["Case-Based"], 5: ["Long"] };
/** Known CBSE 042 patterns, main questions by marks (OR alternatives excluded), each 70 marks. */
export const PAPER_PATTERNS = {
  "2024 onward (SQP 2026-27)": { 1: 16, 2: 5, 3: 7, 4: 2, 5: 3 },
  "2023": { 1: 18, 2: 7, 3: 5, 4: 2, 5: 3 },
};
export const STORED_SECTION = { A: "A", B: "B", C: "C", D: "E", E: "D" };
export const PRINTED_SECTION = { A: "A", B: "B", C: "C", D: "E", E: "D" };
export const FORMAT = { MCQ: "MCQ", AR: "Assertion-Reasoning", "Assertion-Reasoning": "Assertion-Reasoning", "Assertion-Reason": "Assertion-Reasoning", VSA: "VSA", SA: "Short", Short: "Short", LA: "Long", Long: "Long", CASE: "Case-Based", "Case-Based": "Case-Based" };
export const SOURCE_GROUP = { board: "pyq", comptt: "pyq", sqp: "sqp", "cbse-practice": "cbq", "cbse-cbq": "cbq", "cbse-casebank": "cbq", ncert: "ncert", "ncert-exemplar": "exemplar", authored: "authored" };
export const GROUPS = ["pyq", "sqp", "cbq", "ncert", "exemplar", "authored"];
const PAPER_SOURCES = new Set(["board", "comptt", "sqp"]);
/** Why a row is kept off board-pattern papers. Pinned equal to chapters.ts by index.test.ts. The generator sets the last three. */
export const PIN_NOTES = ["internal-choice", "two-correct-options", "figure-missing", "diagram-step-missing", "non-standard-pattern", "multiple-correct", "key-doubtful", "syllabus-depth"];
/** PHYS-INGEST-3: a board paper printed before the 2023 pattern (2018-2022; SQPs before 2022-23). Its 1-mark written answers, 4-mark
 *  long answers and 5-mark case studies are real official shapes that the 2026-27 slots cannot hold, so such a row is kept for practice
 *  (pinNote non-standard-pattern); its standard-shaped rows (MCQ, 2-mark, 3-mark, 5-mark long) are pinnable. */
export const LEGACY_BEFORE = 2023;
export function legacyPaper(r) {
  if (r.source === "board" || r.source === "comptt") return Number(r.pyqYear) < LEGACY_BEFORE;
  if (r.source === "sqp") return Number(/^(20\d\d)-/.exec(String(r.session ?? sqpSessionOf(r.id) ?? ""))?.[1] ?? LEGACY_BEFORE) < LEGACY_BEFORE - 1;
  return false;
}
/** PHYS-INGEST-3 ruling 1: a row whose official key is physically wrong stores the correct answer and says so in `keyNote`. */
export const KEY_NOTE_PREFIX = "Official CBSE key differs: ";
/** PHYS-NCERT-EXEMP-1: an Exemplar "MCQ II" (more than one correct option). Its key is every correct option's text joined by this
 *  separator; the row is practice-only (pinNote multiple-correct, kept even when another pin rule also applies). */
export const MULTI_KEY_SEP = " | ";
/** The correct options of a multiple-correct key, or null when `answer` is not one (each part an option, at least two). */
export function multiKey(options, answer) {
  if (!Array.isArray(options) || typeof answer !== "string") return null;
  const parts = answer.split(MULTI_KEY_SEP);
  return parts.length >= 2 && parts.every((x) => options.includes(x)) && new Set(parts).size === parts.length ? parts : null;
}
const BLOOM = { remember: "Remembering", remembering: "Remembering", understand: "Understanding", understanding: "Understanding", apply: "Applying", applying: "Applying", analyse: "Analysing", analyze: "Analysing", analysing: "Analysing", analyzing: "Analysing", evaluate: "Evaluating", evaluating: "Evaluating", create: "Creating", creating: "Creating" };
const GROUP_NOTE = {
  pyq: "CBSE board papers (main and compartment). Steps follow the official marking scheme.",
  sqp: "CBSE Sample Question Papers. Steps follow the official marking scheme.",
  cbq: "CBSE practice / competency booklets (CFPQ, APQ, question bank, case-study bank).",
  ncert: "NCERT Class 12 Physics textbook questions.",
  exemplar: "NCERT Exemplar Class 12 Physics questions.",
  authored: "LazyTopper-authored rows, modelled on official questions and never reproducing them.",
};

// ── Content rules (guards.ts imports these, so the generator and the CI guard can never disagree) ──
/** A stem that points at a printed figure (R5). PHYS-OFFICIAL-COVERAGE-1: "the given circuit (LCR)" and "in the given circuit? Give a
 *  reason" name the circuit the stem describes (CFPQ Vol 2 Q92, Q105 print no figure). */
export const FIGURE_REF = /(?<!\b(?:draw(?:ing)?\s+a|show(?:\s+it)?\s+in(?:\s+a)?)\s+)\bfigures?\b|\bfig\s*\.|\bshown\s+(?:in|below|above|here|alongside)\b|(?<!\ba\s+)\b(?:given|following|adjoining)\s+(?:graphs?|diagrams?|circuits?|networks?)\b(?!\s*\((?:LCR|RC|LC|RL)\))(?!\s*\?\s*Give a reason)|\bgraphs?\s+(?:shows?|below|given)\b/i;
/** A stem that asks the student to draw (R3). PHYS-OFFICIAL-COVERAGE-1: "plot" only as a verb ("plot a / the / graphs / V vs I"),
 *  not the noun ("a plot of ... is given"); "draw" not for "draw current / power / conclusions"; adds "depict", "show the variation"
 *  (imperative) and "using the ray / phasor diagram". */
export const DRAW_ASK = /(?<!\b(?:conclusions?|inferences?)\s+(?:that\s+)?(?:(?:do|can|would)\s+)?you\s+(?:can\s+)?)\b(?:draw|sketch|redraw)\b(?!\s+(?:initially|lesser|less|more|(?:a\s+)?current|power|(?:\w+\s+)?(?:conclusions?|inferences?))\b)|\bplot\s+(?:a|an|the|suitable|graphs?|curves?|['‘"]?\w+['’"]?\s+(?:vs\.?|versus|against))(?!\w)|\bshow\b[^.?]{0,30}\b(?:on|in)\s+a\s+plot\b|(?:^|[.?!:;,)]\s*)show\s+(?:the\s+)?variations?\b|(?<!\b(?:diagrams?|figures?|graphs?)(?:\s+\w+){0,2}\s+)\bdepict\b|\b(?:using|with)\s+the\s+(?:necessary\s+|relevant\s+|suitable\s+)?(?:ray|phasor|circuit|labell?ed)\s+diagrams?\b|\btrace the path\b|\bshow graphically\b|\b(?:with the help of|using|on the basis of)\s+(?:a\s+|an\s+)?(?:neat\s+|labell?ed\s+|circuit\s+|ray\s+|energy\s+band\s+|suitable\s+)*(?:diagrams?|graphs?)\b|\blabell?ed\s+(?:ray\s+)?diagram\b|\bdrawing\s+a\s+(?:figure|diagram)\b|\bshow(?:\s+it)?\s+in\s+(?:a\s+)?figure\b/i;
/** A "[N mark] Diagram: ..." step; part labels may stand before "Diagram:" ("[1 mark] (i) Diagram: ..."). */
export const DIAGRAM_STEP = /^\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*Diagram\s*:/i;
/** What the generator needs to know about a subject (Physics here; Biology in ../c12bio/rowsToTs.mjs). @type {any} */
export const PHYSICS_PROFILE = {
  subject: "Physics",
  code: "042",
  lane: "PHYS-INFRA-1",
  dir: "scripts/c12phys",
  marker: MARKER,
  idPrefix: ID_PREFIX,
  keyPrefix: "c12-phys-",
  rowType: "C12PRow",
  constPrefix: "C12P",
  bankConst: "class12PhysicsBank",
  curriculum: "class12Physics",
  figureSlug: "phys",
  figuresConst: "CLASS12_PHYS_FIGURE_VISUALS",
  figuresGetter: "getClass12PhysFiguresForQuestion",
  figuresNote: "PHYS-PAPERS-1 wires it as CHEM-PAPERS-1 did.",
  bank: DEFAULT_BANK,
  figuresTs: FIGURES_TS,
  home: HERE,
  chapterCodes: CHAPTER_CODES,
  paperPatterns: PAPER_PATTERNS,
  groupNote: GROUP_NOTE,
  figureRef: FIGURE_REF,
  drawAsk: DRAW_ASK,
  fixRow: fixRowSymbols,
  fixText: fixPhysicsRowText,
  /** Extra subject errors: here the authored-row rules (PHYS-AUTHORED-INFRA-1). */
  extraErrors: (rows) => authoredErrors(rows, CHAPTER_CODES, { DRAW_ASK, DIAGRAM_STEP, FIGURE_REF }),
  /** A subject's own figure sources, tried first: (rows file name, has) -> source | null | undefined. */
  extraFigureSource: null,
  bookPdf: (book, ch) => bookPdf(book, ch),
  reportIntro: [
    "`isCompetencyBased` is the extraction rubric's call, except on the CBSE APQ / SQP / CFPQ rows reviewed in PHYS-CBQ-AUDIT-1 against",
    "the C12-CHEM-CBQ-1 (#2195) rubric: `scripts/c12phys/cbqOverrides.json` records each relabel with its reason. Board rows are as",
    "delivered. No label is changed to reach a target. Owner ruling",
    `20 Dec 2026: Physics papers carry >= 50% CBQ; the papers lane's floor is 39 of 70 marks (55%, as Chemistry's`,
    "`C12_FM_MIN_CBQ_MARKS_OF.chemistry`). Generated by `scripts/c12phys/rowsToTs.mjs`; `index.test.ts` checks it against the bank.",
  ],
  /** More report lines: (stored rows, bands) -> string[]. */
  reportExtra: null,
};
const N = String.raw`(?:one|two|three|four|five|six|\d)`;
/** "Attempt any N" printed inside one stem (the Chemistry guard's pattern). */
export const INTERNAL_CHOICE = new RegExp(
  String.raw`\b(?:attempt|answer|do)\s+any\s+${N}\b|\bany\s+${N}\s+(?:of the following|questions?\b)|\(\s*(?:do\s+|attempt\s+|answer\s+)?any\s+${N}\s*\.?\s*\)\s*:?\s*\((?:[a-e]|i{1,3}|iv|v|I{1,3})\)|\bany\s+${N}\s*:\s*\(`,
  "i",
);
const STEP = /^\s*\[(\d+(?:\.\d+)?|\d*\s*½)\s*marks?\]/i;
/** The mark of one "[N mark]" step ("½", "1½", "0.5", "2"), or null when the prefix is missing. */
export function stepMark(step) {
  const m = STEP.exec(String(step));
  if (!m) return null;
  const t = m[1].replace(/\s+/g, "");
  return t.endsWith("½") ? (t.length > 1 ? Number(t.slice(0, -1)) : 0) + 0.5 : Number(t);
}

// ── Reading ──
const present = (v) => v !== undefined && v !== null && v !== "";
const byId = new Intl.Collator("en", { numeric: true }).compare;
const squash = (t) => String(t).replace(/\s+/g, " ").trim();
/** The JSON array in a lane file (text before the first "[" is ignored). */
export function parseRowsText(text, where = "rows") {
  const s = text.indexOf("[");
  if (s < 0) throw new Error(`${where}: no JSON array`);
  const data = JSON.parse(text.slice(s, text.lastIndexOf("]") + 1));
  if (!Array.isArray(data)) throw new Error(`${where}: expected a JSON array`);
  return data;
}
const ROWS_FILE = /^(.*?)_rows(?:_v(\d+))?\.(?:txt|json)$/;
const FIGS_FILE = /^(.*?)_figs\.(?:txt|json)$/;
/** Inputs from files and folders: { rows: [path], figs: Map<base, path> }; the highest _vN of a paper wins. */
export function collectInputs(paths) {
  const rows = new Map();
  const figs = new Map();
  const explicit = [];
  for (const p of paths) {
    if (statSync(p).isDirectory()) {
      for (const n of readdirSync(p).sort()) {
        const m = ROWS_FILE.exec(n);
        const f = FIGS_FILE.exec(n);
        if (m) {
          const v = Number(m[2] ?? 1);
          if (!rows.has(m[1]) || rows.get(m[1]).v < v) rows.set(m[1], { v, path: join(p, n) });
        } else if (f) figs.set(f[1], join(p, n));
      }
    } else if (FIGS_FILE.test(basename(p))) figs.set(FIGS_FILE.exec(basename(p))[1], p);
    else {
      explicit.push(p);
      const m = ROWS_FILE.exec(basename(p));
      if (m && existsSync(join(dirname(p), `${m[1]}_figs.txt`))) figs.set(m[1], join(dirname(p), `${m[1]}_figs.txt`));
    }
  }
  return { rows: [...[...rows.values()].map((x) => x.path), ...explicit].sort(), figs };
}

// ── Booklet / SQP provenance (PHYS-INGEST-2) ──
/** The CBSE booklet a row id names, in words: its `sourceDoc` when the extraction left it out (cbse-practice rows need one). */
export function bookletDocOf(id, P = PHYSICS_PROFILE) {
  const apq = new RegExp(`^${P.idPrefix}APQ-(20\\d\\d-\\d\\d)(?:-S(\\d))?-`).exec(String(id));
  if (apq) return `CBSE Additional Practice Questions ${apq[1]}${apq[2] ? ` · Set ${apq[2]}` : ""}`;
  if (String(id).startsWith(`${P.idPrefix}CFPQ1-`)) return "CBSE Competency Focused Practice Questions Vol 1 (2023)";
  if (String(id).startsWith(`${P.idPrefix}CFPQ2-`)) return "CBSE Competency Focused Practice Questions Vol 2";
  return null;
}
/** The session an SQP row id names ("C12P-SQP-2026-27-07" -> "2026-27"). */
export const sqpSessionOf = (id, P = PHYSICS_PROFILE) => new RegExp(`^${P.idPrefix}SQP-(20\\d\\d-\\d\\d)(?:T[12])?-`).exec(String(id))?.[1] ?? null;
/** Written-answer formats are named by their marks (2 VSA, 3 Short, 5 Long); the printed label is only the booklet's. */
const WRITTEN = new Set(["VSA", "Short", "Long"]);
const WRITTEN_OF_MARKS = { 2: "VSA", 3: "Short", 5: "Long" };
const stepSum = (steps) => (Array.isArray(steps) ? steps.reduce((a, x) => a + (stepMark(x) ?? NaN), 0) : NaN);

// ── Normalisation (mechanical, never changes meaning) ──
const OPT_PREFIX = /^\s*\(([A-D])\)\s*/;
/** The extraction's provenance marker on a step it wrote itself (removed from the text; see normaliseRow). */
export const AUTHORED_MARK = /\s*\(authored\)/i;
export function normaliseRow(r, aliases = {}, P = PHYSICS_PROFILE) {
  // PHYS-SYMBOLS-1: every symbol is written the house way on the way in (scripts/c12phys/symbols.mjs); guards.symbols.test.tsx pins it.
  const q = P.fixRow({ ...r });
  // C12P-PYQ-2026-55-1-1-1 -> ...-01: every paper the same width (sorting, the guard's id pattern).
  q.id = String(q.id ?? "").replace(new RegExp(`^(${P.idPrefix}(?:PYQ|SQP)-.*-)(\\d)([AB]?)$`), "$10$2$3");
  if (!present(q.topicKey) && typeof q.chapter === "string") {
    const n = /Chapter\s*-?\s*(\d+)/i.exec(q.chapter);
    if (n) q.topicKey = Object.keys(P.chapterCodes)[Number(n[1]) - 1];
  }
  if (typeof q.subtopic === "string") {
    q.subtopicRaw = q.subtopic.trim();
    q.subtopic = aliases[q.topicKey]?.[q.subtopicRaw] ?? q.subtopicRaw;
  }
  // "(authored)" marks a step the extraction wrote where the marking scheme printed only the key. It is provenance, never
  // student-visible text: it leaves the step and the step's index is kept in `authoredStepIdx` (coordinator ruling 20 Dec 2026).
  if (Array.isArray(q.solutionSteps)) {
    const idx = [];
    q.solutionSteps = q.solutionSteps.map((st, i) => {
      if (typeof st !== "string" || !AUTHORED_MARK.test(st)) return st;
      idx.push(i);
      return st.replace(new RegExp(AUTHORED_MARK.source, "gi"), "").replace(/\s+$/, "");
    });
    if (idx.length) q.authoredStepIdx = idx;
  }
  if (typeof q.format === "string" && FORMAT[q.format.trim()]) q.format = FORMAT[q.format.trim()];
  // PHYS-INGEST-2. Booklet provenance the extraction left out: sourceDoc from the id (APQ / CFPQ), the SQP session from the id.
  if (!present(q.sourceDoc) && q.source !== "board" && q.source !== "comptt" && q.source !== "sqp" && bookletDocOf(q.id, P)) q.sourceDoc = bookletDocOf(q.id, P);
  if (q.source === "sqp" && !present(q.session) && sqpSessionOf(q.id, P)) q.session = sqpSessionOf(q.id, P);
  // A booklet that prints marks outside 1-5 (CFPQ Vol 1 Q33: "6") while its marking scheme's steps sum to a standard value: the row
  // carries the scheme's marks (the steps are what a student is marked on) and keeps the printed value in printedMarks.
  if (!SECTION_OF_MARKS[q.marks] && SECTION_OF_MARKS[stepSum(q.solutionSteps)]) {
    q.printedMarks = q.marks;
    q.marks = stepSum(q.solutionSteps);
  }
  // Classify by content: a written answer's format is named by its marks (APQ 2022-23 Q26 is a 2-mark question printed in Section C).
  if (WRITTEN.has(q.format) && WRITTEN_OF_MARKS[q.marks]) q.format = WRITTEN_OF_MARKS[q.marks];
  // Off the 2024-26 slot pattern (A1 B2 C3 D4-case E5-long): a 4-mark long answer, a 1-mark written answer, printed marks not 1-5.
  // Kept for practice, never pinned (pinNote non-standard-pattern).
  q.nonStandard = present(q.printedMarks) || !(FORMATS_OF_MARKS[q.marks] ?? []).includes(q.format);
  q.printedSection = q.section;
  if (SECTION_OF_MARKS[q.marks]) q.section = SECTION_OF_MARKS[q.marks];
  if (typeof q.difficulty === "string") q.difficulty = q.difficulty.trim().replace(/^(.)(.*)$/, (_, a, b) => a.toUpperCase() + b.toLowerCase());
  if (typeof q.bloomSkill === "string" && BLOOM[q.bloomSkill.trim().toLowerCase()]) q.bloomSkill = BLOOM[q.bloomSkill.trim().toLowerCase()];
  if (Array.isArray(q.options) && q.options.length === 4 && q.options.every((o, i) => OPT_PREFIX.exec(String(o))?.[1] === "ABCD"[i]))
    q.options = q.options.map((o) => String(o).replace(OPT_PREFIX, ""));
  if (Array.isArray(q.options) && typeof q.answer === "string" && !q.options.includes(q.answer) && q.pinNote !== "multiple-correct") {
    const m = /^\s*\(?([A-Da-d])(?:\)|\.|$)\s*(.*)$/s.exec(q.answer);
    if (m) {
      const opt = q.options["ABCD".indexOf(m[1].toUpperCase())];
      if (opt !== undefined && (m[2].trim() === "" || squash(m[2]).replace(/\.$/, "") === squash(opt).replace(/\.$/, ""))) q.answer = opt;
    }
  }
  if (typeof q.finalAnswer === "string" && Array.isArray(q.options)) {
    const m = OPT_PREFIX.exec(q.finalAnswer);
    if (m && squash(q.finalAnswer.replace(OPT_PREFIX, "")) === squash(q.options["ABCD".indexOf(m[1])] ?? "")) q.finalAnswer = q.finalAnswer.replace(OPT_PREFIX, "");
  }
  const pyq = new RegExp(`^${P.idPrefix}PYQ-(20\\d\\d)(?:-COMPTT)?-(\\d+(?:-[0-9A-Z]+)+)-\\d{2}[AB]?$`).exec(q.id);
  if (pyq) {
    q.pyqYear = String(present(q.pyqYear) ? q.pyqYear : pyq[1]);
    q.pyqSet = String(present(q.pyqSet) ? q.pyqSet : pyq[2]).replace(/-/g, "/");
  } else {
    delete q.pyqYear;
    delete q.pyqSet;
  }
  // The figure the QUESTION shows: { description, page hint } (a row-level figurePage is a hint too).
  const f = q.figure;
  if (typeof f === "string" && f.trim()) q.figure = { description: squash(f), page: q.figurePage ?? null };
  else if (f && typeof f === "object" && f.needed !== false) q.figure = { description: squash(f.description ?? f.caption ?? "Figure"), page: f.page ?? q.figurePage ?? null };
  else q.figure = null;
  return q;
}

// ── PHYS-CBQ-AUDIT-1 (20 Dec 2026): reviewed CBQ labels ──
/**
 * The extraction labelled `isCompetencyBased` too generously on the CBSE booklet / SQP rows, so a human review against the C12-CHEM-CBQ-1
 * (#2195) rubric is recorded in scripts/c12phys/cbqOverrides.json ({ overrides: { rowId: { cbq, reason } } }) and applied here, after
 * normalisation. The rows files stay as delivered. Board rows (source board / comptt, C12P-PYQ- ids) are never overridden.
 * A map that matches NO input row is not this bank's (a fixture run) and is ignored; once any id matches, every id must match an
 * input row, be a non-board row and actually change the delivered label - otherwise the run stops (a stale override is an error).
 * Pure: returns the rows (overridden copies) and the problems found.
 */
export function applyCbqOverrides(rows, overrides) {
  const map = overrides?.overrides ?? {};
  const ids = Object.keys(map);
  const byId = new Map(rows.map((r) => [r.id, r]));
  if (!ids.some((id) => byId.has(id))) return { rows, applied: 0, errors: [] };
  const errors = [];
  for (const id of ids) {
    const o = map[id];
    const r = byId.get(id);
    if (!r) errors.push(`${id}: cbqOverrides.json names a row that is not in the inputs`);
    else if (r.source === "board" || r.source === "comptt" || /^C12[A-Z]-PYQ-/.test(id)) errors.push(`${id}: board rows keep the delivered CBQ label`);
    else if (typeof o?.cbq !== "boolean" || typeof o?.reason !== "string" || !o.reason.trim()) errors.push(`${id}: an override needs cbq (true/false) and a reason`);
    else if (r.isCompetencyBased === o.cbq) errors.push(`${id}: the override does not change the delivered label (stale)`);
  }
  if (errors.length) return { rows, applied: 0, errors };
  return { rows: rows.map((r) => (r.id in map ? { ...r, isCompetencyBased: map[r.id].cbq } : r)), applied: ids.length, errors };
}

/** Where the row was printed, in words ("CBSE Board 2025 · 55/6/1 · Q17"); the id carries the same facts. */
export function sourcePaperOf(q) {
  const qn = String(q.qNo ?? "").replace(/\s*\(?OR\)?\s*$/i, " OR").replace(/^\s*Q\s*/i, "").trim();
  const qs = qn ? ` · Q${qn}` : "";
  if (q.source === "board" || q.source === "comptt") return `CBSE ${q.source === "comptt" ? "Compartment" : "Board"} ${q.pyqYear} · ${q.pyqSet}${qs}`;
  if (q.source === "sqp") return `CBSE Sample Question Paper ${q.session ?? q.sourceDoc ?? ""}`.trim() + qs;
  return `${q.sourceDoc ?? (q.source === "authored" ? "LazyTopper" : q.source)}${qs}`;
}
/**
 * PHYS-NCERT-EXEMP-1: an NCERT / Exemplar row's sourceDoc names the question ("NCERT Physics Part 1, Ch 3, Exercise 3.7",
 * "NCERT Exemplar Physics Class 12, Ch 6, Q6.30 (LA)"). Its chapter ("NCERT Physics Part 1, Ch 3") is the "paper" for
 * de-duplication (two questions of one chapter are never one question), and its book ("NCERT Physics", "NCERT Exemplar Physics
 * Class 12") the line of CBQ_REPORT.md's per-source table.
 */
const BOOK_SOURCES = new Set(["ncert", "ncert-exemplar"]);
export const bookChapterOf = (r) => (BOOK_SOURCES.has(r.source) && typeof r.sourceDoc === "string" ? r.sourceDoc.replace(/,\s*(?:Example|Exercise|Q)[^,]*$/, "") : r.sourceDoc);
export const bookOf = (r) => (BOOK_SOURCES.has(r.source) && typeof r.sourceDoc === "string" ? bookChapterOf(r).replace(/(?:\s+Part\s+\d)?,\s*Ch\s+\d+$/, "") : r.sourceDoc);
/** The paper (or booklet) a row was printed in: two rows of one paper are never duplicates of each other. */
export const paperKey = (r) =>
  r.source === "board" || r.source === "comptt" ? `${r.pyqYear} ${r.pyqSet}` : r.source === "sqp" ? `SQP ${r.session ?? r.sourceDoc ?? r.__file}` : `${r.source}: ${bookChapterOf(r) ?? r.__file}`;

// ── Validation ──
export function structuralErrors(rows, chapters, P = PHYSICS_PROFILE) {
  const errs = [];
  const ids = new Map();
  for (const r of rows) {
    const at = `${r.id || "<no id>"} (${r.__file ?? "?"})`;
    if (!String(r.id).startsWith(P.idPrefix)) errs.push(`${at}: id must start with ${P.idPrefix}`);
    if (ids.has(r.id)) errs.push(`${at}: duplicate id (also in ${ids.get(r.id)})`);
    ids.set(r.id, r.__file);
    if (!(r.source in SOURCE_GROUP)) errs.push(`${at}: source ${r.source} not one of ${Object.keys(SOURCE_GROUP).join("|")}`);
    if (!PAPER_SOURCES.has(r.source) && r.source !== "authored" && !present(r.sourceDoc)) errs.push(`${at}: a ${r.source} row needs sourceDoc (the booklet's name: its provenance)`);
    const ch = chapters[r.topicKey];
    if (!ch) errs.push(`${at}: chapter "${r.chapter ?? r.topicKey}" is not one of the ${Object.keys(P.chapterCodes).length} ${P.keyPrefix}* chapters`);
    else if (r.inSyllabus2026_27 !== false) {
      if (!ch.in.includes(r.subtopic))
        errs.push(`${at}: sub-topic "${r.subtopicRaw}" is not an IN sub-topic of ${r.topicKey}; map it in ${P.dir}/subtopicAliases.json to one of: ${ch.in.join(" | ")}`);
      if (chapters.__banned.has(r.subtopic) || chapters.__banned.has(r.subtopicRaw)) errs.push(`${at}: sub-topic "${r.subtopicRaw}" is OUT for 2026-27 (${P.curriculum}Banned.ts) but inSyllabus2026_27 is not false`);
    }
    const fm = FORMATS_OF_MARKS[r.marks];
    if (!fm) errs.push(`${at}: marks ${r.marks} not 1-5`);
    else if (!fm.includes(r.format) && !(r.nonStandard && Object.values(FORMAT).includes(r.format) && (!PAPER_SOURCES.has(r.source) || legacyPaper(r))))
      errs.push(`${at}: a ${r.marks}-mark question must be ${fm.join("/")}, is ${r.format}`);
    if (!["Easy", "Medium", "Hard"].includes(r.difficulty)) errs.push(`${at}: difficulty ${r.difficulty}`);
    if (!Object.values(BLOOM).includes(r.bloomSkill)) errs.push(`${at}: bloomSkill ${r.bloomSkill}`);
    if (typeof r.isCompetencyBased !== "boolean") errs.push(`${at}: isCompetencyBased must be true or false (the rubric's call)`);
    if (typeof r.questionText !== "string" || !r.questionText.trim()) errs.push(`${at}: empty questionText`);
    if (!Array.isArray(r.solutionSteps) || !r.solutionSteps.length) errs.push(`${at}: solutionSteps must be a non-empty array`);
    else {
      let sum = 0;
      for (const s of r.solutionSteps) {
        const m = stepMark(s);
        if (m === null) errs.push(`${at}: step without a "[N mark]" prefix: ${String(s).slice(0, 50)}`);
        else sum += m;
      }
      if (Math.abs(sum - r.marks) > 1e-9) errs.push(`${at}: step marks sum to ${sum}, the question carries ${r.marks}`);
    }
    if (r.format === "MCQ" || r.format === "Assertion-Reasoning") {
      if (!Array.isArray(r.options) || r.options.length !== 4) errs.push(`${at}: an MCQ / A-R needs four options`);
      else if (r.pinNote === "multiple-correct" ? !multiKey(r.options, r.answer) : !r.options.includes(r.answer))
        errs.push(`${at}: the answer "${r.answer}" is not ${r.pinNote === "multiple-correct" ? `two or more options joined by "${MULTI_KEY_SEP}"` : "one of the options (give the letter or the option text)"}`);
    }
    if (present(r.keyNote) && (typeof r.keyNote !== "string" || !r.keyNote.startsWith(KEY_NOTE_PREFIX) || r.keyNote.length <= KEY_NOTE_PREFIX.length))
      errs.push(`${at}: keyNote must read "${KEY_NOTE_PREFIX}<the official key>"`);
    if (present(r.minutes) && (!Number.isInteger(r.minutes) || r.minutes <= 0)) errs.push(`${at}: minutes must be a positive whole number`);
    if (present(r.pinEligible) && r.pinEligible !== false) errs.push(`${at}: pinEligible, when present, must be false`);
    if (r.pinEligible === false && !PIN_NOTES.includes(r.pinNote)) errs.push(`${at}: pinEligible false needs pinNote, one of ${PIN_NOTES.join("|")}`);
  }
  for (const r of rows) {
    if (!present(r.duplicateOf)) continue;
    const t = rows.find((x) => x.id === r.duplicateOf);
    if (!t) errs.push(`${r.id}: duplicateOf ${r.duplicateOf} is not a row of the inputs`);
    else if (present(t.duplicateOf)) errs.push(`${r.id}: duplicateOf ${r.duplicateOf}, itself a duplicate`);
  }
  // PHYS-AUTHORED-INFRA-1: the authored-row rules (C12P-LT ids, worked solution, no derivation ask, Diagram / Labels steps, SVG figures).
  errs.push(...P.extraErrors(rows));
  // Paper pattern: a WHOLE board / SQP paper's main questions by marks must be a known CBSE pattern. PHYS-INGEST-3: the official-paper
  // lanes transcribed set x/1 of each region in full and only the NEW questions of the other sets, so a set may be partial: its counts
  // must fit inside a known pattern. Papers before the 2023 pattern (legacyPaper) are not checked.
  const papers = new Map();
  for (const r of rows) if (PAPER_SOURCES.has(r.source) && !/B$/.test(r.id) && !legacyPaper(r)) {
    const k = paperKey(r);
    if (!papers.has(k)) papers.set(k, []);
    papers.get(k).push(r);
  }
  for (const [k, list] of papers) {
    const got = Object.fromEntries([1, 2, 3, 4, 5].map((m) => [m, list.filter((r) => r.marks === m).length]));
    // A whole paper must match a known pattern; a set the lane cut short (its reprints merged away) must fit inside one (a paper of
    // the pattern's size that fits inside it IS the pattern).
    const known = Object.values(P.paperPatterns).some((p) => [1, 2, 3, 4, 5].every((m) => got[m] <= p[m]));
    if (!known) errs.push(`${k}: main questions by marks ${JSON.stringify(got)} match no known ${P.code} pattern (${JSON.stringify(P.paperPatterns)}); OR alternatives end in B`);
    // The printed letters must be the paper's own: one letter per mark value.
    const letters = new Map();
    for (const r of list) {
      if (!letters.has(r.marks)) letters.set(r.marks, new Set());
      letters.get(r.marks).add(r.printedSection);
    }
    for (const [m, s] of letters) if (s.size > 1) errs.push(`${k}: ${m}-mark questions are printed under more than one section (${[...s].join(", ")})`);
  }
  return errs;
}

// ── De-duplication across papers ──
const normText = (t) => String(t ?? "").normalize("NFKC").toLowerCase().replace(/^\s*\d{1,2}\s*\.\s*/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const signature = (r) => `${normText(r.questionText)} ${(r.options ?? []).map(normText).join(" ")}`.trim();
/** Word-level similarity in [0, 1]: 2 * LCS / (|a| + |b|). */
export function similarity(a, b) {
  const x = a.split(" "), y = b.split(" ");
  if (!a || !b) return 0;
  const prev = new Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i++) {
    let diag = 0;
    for (let j = 1; j <= y.length; j++) {
      const tmp = prev[j];
      prev[j] = x[i - 1] === y[j - 1] ? diag + 1 : Math.max(prev[j], prev[j - 1]);
      diag = tmp;
    }
  }
  return (2 * prev[y.length]) / (x.length + y.length);
}
export const DUP_SIMILARITY = 0.9;
/** The numbers a row prints in its stem and options, as a sorted list (digits only; "1·5" and "1.5" read alike). */
export const numbersOf = (r) =>
  [...`${r.questionText ?? ""} ${(r.options ?? []).join(" ")}`.normalize("NFKC").replace(/[·⋅]/g, ".").matchAll(/\d+(?:\.\d+)?/g)].map((m) => String(Number(m[0]))).sort().join(",");
/** Which copy of a reused question is kept: the board paper's, then the SQP's, then a booklet's (then the first by id). */
const KEEP_RANK = { board: 0, comptt: 1, sqp: 2 };
const keepRank = (r) => KEEP_RANK[r.source] ?? 3;
/** [{ keep, drop, score }]: rows of DIFFERENT papers that are one question (board > SQP > booklet, then the first by id, is kept). */
export function findDuplicates(rows, P = PHYSICS_PROFILE) {
  const out = [];
  const sorted = [...rows].sort((a, b) => keepRank(a) - keepRank(b) || byId(a.id, b.id));
  const sig = new Map(sorted.map((r) => [r.id, signature(r)]));
  const dropped = new Set();
  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i];
    if (dropped.has(a.id)) continue;
    for (let j = i + 1; j < sorted.length; j++) {
      const b = sorted[j];
      if (dropped.has(b.id) || paperKey(a) === paperKey(b) || a.marks !== b.marks || a.format !== b.format) continue;
      if ((a.format === "MCQ" || a.format === "Assertion-Reasoning") && normText(a.answer) !== normText(b.answer)) continue;
      const s = similarity(sig.get(a.id), sig.get(b.id));
      // PHYS-INGEST-3 ruling 4: a changed number is a NEW question, however alike the words (55/4/1 and 55/4/3 print one stem with
      // 2 L0 and 1.5 L0). Rows whose stems and options do not carry the same numbers are never merged.
      // A subject may also say when two alike stems ask opposite things (Biology: limited / unlimited resources). Physics sets none.
      if (P.opposite?.(a, b)) continue;
      if (s >= DUP_SIMILARITY && numbersOf(a) === numbersOf(b)) {
        out.push({ keep: a.id, drop: b.id, score: Math.round(s * 1000) / 1000 });
        dropped.add(b.id);
      }
    }
  }
  return out;
}

// ── Stored shape ──
export function toStored(r, P = PHYSICS_PROFILE) {
  const out = {
    id: r.id,
    classLevel: "12",
    subject: P.subject,
    topicKey: r.topicKey,
    subtopic: r.subtopic,
    section: STORED_SECTION[r.section],
    marks: r.marks,
    ...(present(r.printedMarks) ? { printedMarks: r.printedMarks } : {}),
    format: r.format,
    difficulty: r.difficulty,
    bloomSkill: r.bloomSkill,
    questionText: r.questionText,
  };
  if (present(r.options)) out.options = r.options;
  if (present(r.answer)) out.answer = r.answer;
  out.solutionSteps = r.solutionSteps;
  if (r.authoredStepIdx?.length) out.authoredStepIdx = r.authoredStepIdx;
  if (present(r.finalAnswer)) out.finalAnswer = r.finalAnswer;
  out.isCompetencyBased = r.isCompetencyBased;
  if (present(r.pyqYear)) out.pyqYear = String(r.pyqYear);
  if (present(r.pyqSet)) out.pyqSet = String(r.pyqSet);
  out.sourcePaper = sourcePaperOf(r);
  if (r.alsoIn?.length) out.alsoIn = r.alsoIn;
  if (r.figure) {
    out.requiresDiagram = true;
    out.diagramDescription = P.fixText(r.figure.description);
  }
  if (present(r.solutionFigure)) out.solutionFigureSpec = P.fixText(squash(r.solutionFigure));
  if (present(r.variantFamily)) out.variantFamily = r.variantFamily;
  if (present(r.keyNote)) out.keyNote = r.keyNote;
  if (r.pinEligible === false) {
    out.pinEligible = false;
    out.pinNote = r.pinNote;
  }
  return out;
}

const constName = (stem, group, P) => `${P.constPrefix}_${stem.replace(/-/g, "_").toUpperCase()}_${group.toUpperCase()}`;
/** An authored row's question figure is an exact SVG (kind "svg"); every other figure is a page crop (WebP). */
export const assetName = (rowId, i, kind) => `${rowId}${i ? `-${i + 1}` : ""}.${kind === "svg" ? "svg" : "webp"}`;

// ── CBQ report (owner ruling 20 Dec 2026: Physics papers carry >= 50% CBQ; the papers floor is 39 of 70, as Chemistry's) ──
export const PHYS_MIN_CBQ_MARKS = 39;
export const FULL_PAPERS = 50;
/** C12_FM_MAX_PAPERS_PER_ROW (src/lib/testSeriesC12/c12Catalogue.ts) = floor(50 / 4) = 12; pinned by index.test.ts. */
export const MAX_PAPERS_PER_ROW = 12;
const SLOTS = { A: 16, B: 5, C: 7, D: 2, E: 3 };
const MARKS_OF_PRINTED = { A: 1, B: 2, C: 3, D: 4, E: 5 };
/**
 * UPPER BOUND on the 70-mark full papers that can each carry >= 39 CBQ marks from `rows` (STORED rows): a paper takes one row per
 * family (an OR pair is one family), a row sits on at most 12 papers, every slot (16 x 1, 5 x 2, 7 x 3, 2 x 4, 3 x 5) and every unit
 * band (16 / 17 / 18 / 12 / 7 marks) is filled. Necessary conditions only; the papers lane's assembler must still find the papers.
 * `bands`: topicKey -> [band, band marks].
 */
export function cbqCapacity(rows, bands) {
  const fam = new Map();
  for (const r of rows.filter((x) => x.pinEligible !== false)) {
    const k = r.id.replace(/[AB]$/, "");
    const v = { printed: PRINTED_SECTION[r.section], marks: r.marks, cbq: r.isCompetencyBased === true, band: bands[r.topicKey]?.[0] };
    const cur = fam.get(k);
    if (!cur || (v.cbq && !cur.cbq)) fam.set(k, v);
  }
  const fams = [...fam.values()];
  const bySection = Object.fromEntries(Object.keys(SLOTS).map((sec) => {
    const f = fams.filter((x) => x.printed === sec);
    const c = f.filter((x) => x.cbq);
    return [sec, { families: f.length, cbqFamilies: c.length, cbqMarks: c.reduce((a, x) => a + x.marks, 0) }];
  }));
  const bandMarks = Object.fromEntries(Object.values(bands).map(([b, m]) => [b, m]));
  const ok = (n) => {
    for (const s of Object.keys(SLOTS)) if (fams.filter((f) => f.printed === s).length * MAX_PAPERS_PER_ROW < n * SLOTS[s]) return false;
    const bySec = Object.keys(SLOTS).reduce((a, s) => a + Math.min(n * SLOTS[s] * MARKS_OF_PRINTED[s], fams.filter((f) => f.printed === s && f.cbq).length * MARKS_OF_PRINTED[s] * MAX_PAPERS_PER_ROW), 0);
    const byBand = Object.keys(bandMarks).reduce((a, b) => a + Math.min(n * bandMarks[b], fams.filter((f) => f.band === b && f.cbq).reduce((x, f) => x + f.marks, 0) * MAX_PAPERS_PER_ROW), 0);
    return Math.min(bySec, byBand) >= n * PHYS_MIN_CBQ_MARKS;
  };
  let n = 0;
  while (n < FULL_PAPERS && ok(n + 1)) n++;
  // Headroom: how far past the 50 papers the same necessary conditions still hold.
  let headroom = n;
  if (n === FULL_PAPERS) while (headroom < 10 * FULL_PAPERS && ok(headroom + 1)) headroom++;
  return { families: fams.length, cbqFamilies: fams.filter((f) => f.cbq).length, cbqFamilyMarks: fams.filter((f) => f.cbq).reduce((a, f) => a + f.marks, 0), maxPapers: n, headroom, bySection };
}

/** The CBQ_REPORT.md text from the stored rows; `perPaper`: [[paper, main questions, marks, CBQ marks]] from the inputs. */
export function cbqReport(stored, perPaper, bands, titles, P = PHYSICS_PROFILE) {
  const L = [`<!-- ${P.marker.slice(3)} -->`, `# Class 12 ${P.subject} (${P.code}): CBQ marks in the bank`, "", ...P.reportIntro];
  L.push("", "## Per source paper (main questions; an OR alternative is not counted)", "", "| Paper | Main questions | Marks | CBQ marks | CBQ % |", "|---|---|---|---|---|");
  for (const [k, n, m, c] of perPaper) L.push(`| ${k} | ${n} | ${m} | ${c} | ${m ? Math.round((100 * c) / m) : 0}% |`);
  L.push("", "## Bank rows (after syllabus exclusion and de-duplication; OR alternatives are rows)", "");
  L.push("| Section (2026-27 printed) | Rows | CBQ rows | CBQ marks | Not pinnable |", "|---|---|---|---|---|");
  for (const s of ["A", "B", "C", "D", "E"]) {
    const list = stored.filter((r) => PRINTED_SECTION[r.section] === s);
    const cbq = list.filter((r) => r.isCompetencyBased);
    L.push(`| ${s} (${MARKS_OF_PRINTED[s]} mark${s === "A" ? "" : "s"}) | ${list.length} | ${cbq.length} | ${cbq.reduce((a, r) => a + r.marks, 0)} | ${list.filter((r) => r.pinEligible === false).length} |`);
  }
  L.push("", "| Chapter | Band | Rows | CBQ rows | CBQ marks |", "|---|---|---|---|---|");
  for (const key of Object.keys(P.chapterCodes)) {
    const list = stored.filter((r) => r.topicKey === key);
    const cbq = list.filter((r) => r.isCompetencyBased);
    L.push(`| ${titles[key] ?? key} | ${bands[key]?.[0]} | ${list.length} | ${cbq.length} | ${cbq.reduce((a, r) => a + r.marks, 0)} |`);
  }
  const cap = cbqCapacity(stored, bands);
  L.push("", "## Full papers that can reach the CBQ floor", "");
  L.push("CBQ question groups (pinnable families; an OR pair is one, counted CBQ when either alternative is) by 2026-27 printed section:", "");
  L.push("| Section | Slots per paper | Families | CBQ families | CBQ family marks |", "|---|---|---|---|---|");
  for (const sec of Object.keys(SLOTS)) L.push(`| ${sec} (${MARKS_OF_PRINTED[sec]} mark${sec === "A" ? "" : "s"}) | ${SLOTS[sec]} | ${cap.bySection[sec].families} | ${cap.bySection[sec].cbqFamilies} | ${cap.bySection[sec].cbqMarks} |`);
  L.push("");
  L.push(`Pinnable families (an OR pair is one): ${cap.families}; CBQ families: ${cap.cbqFamilies} (${cap.cbqFamilyMarks} marks).`);
  L.push(`Upper bound on 70-mark full papers with >= ${PHYS_MIN_CBQ_MARKS} CBQ marks (a row on at most ${MAX_PAPERS_PER_ROW} papers, every slot and unit band filled): **${cap.maxPapers} of ${FULL_PAPERS}**.`);
  if (cap.maxPapers === FULL_PAPERS) L.push(`The same conditions hold up to ${cap.headroom} papers (headroom).`);
  L.push("Necessary conditions only: the papers lane's assembler must still find them (board, SQP and CBSE APQ / CFPQ booklet rows).");
  if (P.reportExtra) L.push(...P.reportExtra(stored, bands));
  return `${L.join("\n")}\n`;
}

// ── Planning ──
/** Pure: normalised input rows (+ figure boxes per row id) -> every output file. `figs`: Map<rowId, [{pdf, page, bbox}]>. */
export function plan(rows, ctx) {
  const { chapters, bands, figs, profile: P = PHYSICS_PROFILE } = ctx;
  const warnings = [];
  const excluded = rows.filter((r) => r.inSyllabus2026_27 === false);
  const inRows = rows.filter((r) => r.inSyllabus2026_27 !== false);
  for (const r of excluded) if (!chapters.__banned.has(r.subtopic) && !chapters.__banned.has(r.subtopicRaw))
    warnings.push(`${r.id}: out of syllabus per the extraction, but "${r.subtopicRaw}" is not in ${P.curriculum}Banned.ts (listed in EXCLUDED_ROWS.md; coordinator to rule)`);
  const explicitDup = inRows.filter((r) => present(r.duplicateOf));
  const cand = inRows.filter((r) => !present(r.duplicateOf));
  const dups = findDuplicates(cand, P);
  const dropIds = new Set([...dups.map((d) => d.drop), ...explicitDup.map((r) => r.id)]);
  const kept = cand.filter((r) => !dropIds.has(r.id)).map((r) => ({ ...r, alsoIn: [] }));
  const byKeep = new Map(kept.map((r) => [r.id, r]));
  for (const [keep, drop] of [...dups.map((x) => [x.keep, x.drop]), ...explicitDup.map((r) => [r.duplicateOf, r.id])]) {
    const k = byKeep.get(keep);
    const d = inRows.find((r) => r.id === drop);
    if (k && d) k.alsoIn.push(sourcePaperOf(d));
  }
  // PHYS-INGEST-3: reprints the transcription lanes merged themselves (a question printed again in another set was not re-transcribed),
  // recorded in scripts/c12phys/reprints.json { rowId: ["CBSE Board 2019 · 55/1/3 · Q5", ...] }: named in the kept row's alsoIn too.
  // A map that names no kept row is not this bank's (a fixture run) and is ignored, as cbqOverrides.json.
  const reprints = Object.entries(ctx.reprints ?? {});
  for (const [id, papers] of reprints.some(([id]) => byKeep.has(id)) ? reprints : []) {
    const k = byKeep.get(id);
    if (!k) {
      warnings.push(`${id}: reprints.json names a row that is not a bank row; ignored`);
      continue;
    }
    for (const x of papers) if (x !== sourcePaperOf(k) && !k.alsoIn.includes(x)) k.alsoIn.push(x);
  }
  for (const r of kept) r.alsoIn.sort();
  kept.sort((a, b) => byId(a.id, b.id));

  // A reviewed box marked noFigure: the extraction's `figure` is a typeset table whose data the stem already carries (PHYS-INGEST-2).
  for (const r of kept) if (ctx.noFigure?.has(r.id) && !P.figureRef.test(r.questionText)) r.figure = null;
  // Pinning rules the generator owns (R5, R3, internal choice); an input pinNote stays when none of them applies.
  for (const r of kept) {
    if (!r.figure && P.figureRef.test(r.questionText)) r.figure = { description: "Figure printed on the question paper" };
    const reasons = [];
    if (r.nonStandard) reasons.push("non-standard-pattern");
    if (r.figure && !(figs.get(r.id) ?? []).length) reasons.push("figure-missing");
    if (P.drawAsk.test(r.questionText) && !r.solutionSteps.some((s) => DIAGRAM_STEP.test(s))) reasons.push("diagram-step-missing");
    if (INTERNAL_CHOICE.test(r.questionText)) reasons.push("internal-choice");
    if (r.pinNote === "multiple-correct") reasons.unshift("multiple-correct");
    // PHYS-INGEST-3b: an official question that computes what the 2026-27 list treats qualitatively only stays off papers first.
    if (r.pinNote === "syllabus-depth") reasons.unshift("syllabus-depth");
    if (reasons.length) {
      r.pinEligible = false;
      r.pinNote = reasons[0];
    }
  }

  const groups = new Map();
  const minutes = new Map();
  const figures = [];
  for (const r of kept) {
    const stem = r.topicKey.slice(P.keyPrefix.length);
    const key = `${stem}.${SOURCE_GROUP[r.source]}`;
    if (!groups.has(key)) groups.set(key, []);
    const s = toStored(r, P);
    groups.get(key).push(s);
    const rule = ruleMinutes(s);
    let v = rule;
    let why;
    if (present(r.minutes) && r.minutes !== rule) {
      if (typeof r.minutesReason === "string" && r.minutesReason.trim()) {
        v = r.minutes;
        why = squash(r.minutesReason);
      } else warnings.push(`${r.id}: minutes ${r.minutes} differs from the rule (${rule}) with no minutesReason; the rule's value is used`);
    }
    if (!minutes.has(key)) minutes.set(key, { values: [], reasons: [] });
    minutes.get(key).values.push([r.id, v]);
    if (why) minutes.get(key).reasons.push([r.id, why]);
    if (r.figure) (figs.get(r.id) ?? []).forEach((f, i) => figures.push({ rowId: r.id, topicKey: r.topicKey, index: i, ...(f.kind === "svg" ? { kind: "svg", file: f.file } : { pdf: f.pdf, page: f.page, bbox: f.bbox }) }));
  }
  const order = [...groups.keys()].sort((a, b) => {
    const [sa, ga] = a.split("."), [sb, gb] = b.split(".");
    return sa === sb ? GROUPS.indexOf(ga) - GROUPS.indexOf(gb) : sa < sb ? -1 : 1;
  });
  const files = new Map();
  for (const key of order) {
    const [stem, group] = key.split(".");
    files.set(
      `${key}.ts`,
      `${P.marker}\n// Class 12 ${P.subject} (${P.code}) - ${P.groupNote[group]} Chapter: ${P.keyPrefix}${stem}.\n` +
        `// Sections are the repo's slot letters (D = 5-mark long answer, E = 4-mark case-based); see ./README.md.\n` +
        `import type { ${P.rowType} } from "./chapters";\n\nexport const ${constName(stem, group, P)}: ${P.rowType}[] = ${JSON.stringify(groups.get(key), null, 2)};\n`,
    );
    const m = minutes.get(key);
    const lines = (pairs) => pairs.map(([id, v]) => `  ${JSON.stringify(id)}: ${JSON.stringify(v)},`).join("\n");
    files.set(
      `solveTime/${key}.minutes.ts`,
      `${P.marker}\n/** Solve-time minutes for every row of ../${key}.ts. Rule: estimateSolveMinutes (src/lib/solveTime/estimate.ts); a value\n` +
        ` *  off the rule carries a one-line reason (row JSON field \`minutesReason\`). See ../README.md. */\n` +
        `export const SOLVE_MINUTES: Readonly<Record<string, number>> = {\n${lines(m.values)}\n};\n\n` +
        `export const SOLVE_MINUTES_OVERRIDES: Readonly<Record<string, string>> = {${m.reasons.length ? `\n${lines(m.reasons)}\n` : ""}};\n`,
    );
  }
  const imports = order.map((k) => `import { ${constName(...k.split("."), P)} } from "./${k}";`).join("\n");
  const spreads = order.map((k) => `  ...${constName(...k.split("."), P)},`).join("\n");
  files.set(
    "index.ts",
    `${P.marker}\n/**\n * Class 12 ${P.subject} (${P.code}) question bank (${P.lane}). Rows: classLevel "12", subject "${P.subject}", id prefix ${P.idPrefix}, topicKey\n` +
      ` * ${P.keyPrefix}*. NEVER spread this array into \`canonicalQuestionBank\`; served only through the Class 12 Test Series. See ./README.md.\n */\n` +
      `import type { ${P.rowType} } from "./chapters";\n${imports ? `${imports}\n` : ""}\nexport const ${P.bankConst}: ${P.rowType}[] = [${spreads ? `\n${spreads}\n` : ""}];\n`,
  );
  const cell = (t) => squash(t).replace(/\|/g, "/");
  const exLines = [
    ...excluded.map((r) => [r.id, `| ${r.id} | ${sourcePaperOf(r)} | out of the 2026-27 syllabus: ${cell(r.notes || r.subtopicRaw || "")} |`]),
    ...explicitDup.map((r) => [r.id, `| ${r.id} | ${sourcePaperOf(r)} | duplicate of ${r.duplicateOf} (explicit) |`]),
    ...dups.map((d) => [d.drop, `| ${d.drop} | ${sourcePaperOf(inRows.find((r) => r.id === d.drop))} | duplicate of ${d.keep} (similarity ${d.score}) |`]),
  ].sort((a, b) => byId(a[0], b[0]));
  files.set(
    "EXCLUDED_ROWS.md",
    `<!-- ${P.marker.slice(3)} -->\n# Class 12 ${P.subject} (${P.code}): delivered rows that are not bank rows\n\n` +
      "Out-of-syllabus rows (`inSyllabus2026_27: false`) are never rows. A question printed in two papers is ONE row whose `alsoIn`\n" +
      "names the other paper(s); the copy is listed here.\n\n| Id | Source | Reason |\n|---|---|---|\n" +
      exLines.map((x) => x[1]).join("\n") + (exLines.length ? "\n" : ""),
  );
  const perPaperMap = new Map();
  for (const r of rows) {
    if (/B$/.test(r.id)) continue;
    const k = PAPER_SOURCES.has(r.source) ? `${r.source === "sqp" ? "" : "CBSE "}${paperKey(r)}` : bookOf(r) ?? r.source;
    if (!perPaperMap.has(k)) perPaperMap.set(k, [0, 0, 0]);
    const t = perPaperMap.get(k);
    t[0]++;
    t[1] += r.marks;
    if (r.isCompetencyBased) t[2] += r.marks;
  }
  const perPaper = [...perPaperMap.entries()].sort(([a], [b]) => byId(a, b)).map(([k, t]) => [k, ...t]);
  const stored = [...groups.values()].flat();
  files.set("CBQ_REPORT.md", cbqReport(stored, perPaper, bands, Object.fromEntries(Object.entries(chapters).map(([k, c]) => [k, c.title])), P));
  return { files, figures: figures.sort((a, b) => byId(a.rowId, b.rowId) || a.index - b.index), warnings, rowCount: kept.length, excluded: excluded.length, duplicates: dups, stored, perPaper };
}

export function figuresTs(figs, P = PHYSICS_PROFILE) {
  const entries = figs.map((f) =>
    `  { id: ${JSON.stringify(`${P.figureSlug}-c12-${f.rowId.toLowerCase()}${f.index ? `-${f.index + 1}` : ""}`)}, title: "Figure", chapter: ${JSON.stringify(f.topicKey)}, ` +
    `subject: "science", filePath: ${JSON.stringify(`/figures/c12-${P.figureSlug}/${assetName(f.rowId, f.index, f.kind)}`)}, keywords: [], isInteractive: false, questionId: ${JSON.stringify(f.rowId)} },`,
  );
  return (
    `${P.marker}\n// Question figures for Class 12 ${P.subject} rows (${P.lane}), id-keyed, the entry shape of class12ChemistryFigureVisuals.ts.\n` +
    `// Each is the board's own figure cropped from the official CBSE question paper (R4a: never redrawn, never AI-drawn); the boxes are\n` +
    `// in ${P.dir}/figureBoxes.json. Assets: public/figures/c12-${P.figureSlug}/<rowId>[-n].webp, pinned by manifest.json (sha256).\n` +
    `// DARK: not yet spread into getFiguresForQuestion() (src/data/visualConceptRegistry.ts); ${P.figuresNote}\n` +
    `// Lives in src/data/figures/, NOT in the bank folder, so the registry never pulls in a question bank (bankReach.guard, BANK-LEAN-1).\n` +
    `import type { VisualConcept } from "../visualConceptRegistry";\n\n` +
    `export const ${P.figuresConst}: VisualConcept[] = [${entries.length ? `\n${entries.join("\n")}\n` : ""}];\n\n` +
    `/** Exact, id-keyed lookup; never heuristic. A row may have several figures (a case study prints one per part), in order. */\n` +
    `export function ${P.figuresGetter}(questionId: string | undefined | null): VisualConcept[] {\n` +
    `  if (!questionId) return [];\n  return ${P.figuresConst}.filter((f) => f.questionId === questionId);\n}\n`
  );
}

// ── Safeguard (C12-CHEM-SAFEGUARD-1, same contract) ──
/** The rows of one generated bank file, or null if `text` is not one. */
export function bankFileRows(text, P = PHYSICS_PROFILE) {
  if (!text.startsWith(P.marker)) return null;
  const m = new RegExp(`: ${P.rowType}\\[\\] = ([\\s\\S]*);\\n?$`).exec(text);
  return m ? JSON.parse(m[1]) : null;
}
const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}` : JSON.stringify(v));
const ROW_FILE = new RegExp(`^[^/\\\\]+\\.(?:${GROUPS.join("|")})\\.ts$`);
/** Every row the bank in `outDir` holds that the planned `files` would change or drop: [{ id, file, change }]. */
export function bankOverwrites(outDir, files, P = PHYSICS_PROFILE) {
  const planned = new Map();
  for (const [rel, text] of files) if (ROW_FILE.test(rel)) for (const r of bankFileRows(text, P) ?? []) planned.set(r.id, canon(r));
  const out = [];
  if (!existsSync(outDir)) return out;
  for (const n of readdirSync(outDir).filter((x) => ROW_FILE.test(x)).sort())
    for (const r of bankFileRows(readFileSync(join(outDir, n), "utf8"), P) ?? []) {
      const next = planned.get(r.id);
      if (next === undefined) out.push({ id: r.id, file: n, change: "removed" });
      else if (next !== canon(r)) out.push({ id: r.id, file: n, change: "changed" });
    }
  return out;
}

// ── Curriculum: read from the TypeScript registry (its literal arrays parse as JSON); index.test.ts pins this reading to the module ──
export function readCurriculum(app = APP, P = PHYSICS_PROFILE) {
  const src = readFileSync(join(app, `src/curriculum/${P.curriculum}.ts`), "utf8");
  const banned = readFileSync(join(app, `src/curriculum/${P.curriculum}Banned.ts`), "utf8");
  const unitMarks = Object.fromEntries([...src.matchAll(/\{ unit: "([^"]+)", name: [^\n]*?, marks: (\d+) \}/g)].map((m) => [m[1], Number(m[2])]));
  const chapters = {};
  const bands = {};
  for (const m of src.matchAll(new RegExp(`key: "(${P.keyPrefix}[a-z-]+)",\\s*title: ("[^"\\n]*"),\\s*unit: "([^"]+)"[\\s\\S]*?in: \\[([\\s\\S]*?)\\],\\s*out:`, "g"))) {
    chapters[m[1]] = { title: JSON.parse(m[2]), in: JSON.parse(`[${m[4].replace(/(",)\s*\/\/[^\n]*/g, "$1").replace(/^\s*\/\/.*$/gm, "").trim().replace(/,$/, "")}]`) };
    bands[m[1]] = [m[3], unitMarks[m[3]]];
  }
  const body = /BANNED_SUBTOPICS: readonly string\[\] = \[([\s\S]*?)\];/.exec(banned)[1].split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").trim().replace(/,$/, "");
  Object.defineProperty(chapters, "__banned", { value: new Set(JSON.parse(`[${body}]`)), enumerable: false });
  return { chapters, bands };
}

function parseArgs(argv, P) {
  const a = { inputs: [], out: join(APP, P.bank), pub: join(APP, "public"), figuresTs: null, srcRoot: null, figures: true, force: false, boxes: join(P.home, "figureBoxes.json"), aliases: join(P.home, "subtopicAliases.json"), reprints: join(P.home, "reprints.json"), cbqOverrides: join(P.home, "cbqOverrides.json") };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--out") a.out = resolve(argv[++i]);
    else if (x === "--public") a.pub = resolve(argv[++i]);
    else if (x === "--figures-ts") a.figuresTs = resolve(argv[++i]);
    else if (x === "--src-root") a.srcRoot = resolve(argv[++i]);
    else if (x === "--boxes") a.boxes = resolve(argv[++i]);
    else if (x === "--aliases") a.aliases = resolve(argv[++i]);
    else if (x === "--no-figures") a.figures = false;
    else if (x === "--cbq-overrides") a.cbqOverrides = resolve(argv[++i]);
    else if (x === "--reprints") a.reprints = resolve(argv[++i]);
    else if (x === "--force") a.force = true;
    else a.inputs.push(resolve(x));
  }
  if (!a.figuresTs) a.figuresTs = a.out === join(APP, P.bank) ? join(APP, P.figuresTs) : join(a.out, "figures.ts");
  return a;
}
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const readJson = (p, dflt) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : dflt);

/** The official QP of a board row under --src-root: a PDF named with the year and the set ("55-6-1"), not a marking scheme. */
export function qpFile(srcRoot, r) {
  if (!srcRoot || !existsSync(srcRoot) || !present(r.pyqSet)) return null;
  const set = String(r.pyqSet).replace(/\//g, "-");
  return readdirSync(srcRoot).filter((n) => /\.pdf$/i.test(n) && n.includes(String(r.pyqYear)) && n.includes(set) && !/(^|[_-])MS([_-]|\.)/i.test(n)).sort()[0] ?? null;
}

/**
 * PHYS-INGEST-2: CBSE Competency Focused Practice Questions Vol 1 (2023) was extracted in per-chapter chunks (CFPQ1_cNN_*.pdf, one
 * rows file per chunk, figurePage = the page within the chunk). Crops are taken from the WHOLE official booklet: chunk cNN page p is
 * booklet page CFPQ1_CHUNK_START[cNN] + p (1-based; checked page by page, the chunk text equals the booklet's).
 */
export const CFPQ1_BOOKLET = "C12_Physics_CFPQ_Vol1_2023.pdf";
export const CFPQ1_CHUNK_START = { c01: 3, c02: 18, c03: 32, c04: 47, c05: 61, c06: 77, c07: 88, c08: 109, c09: 123, c10: 137, c11: 145, c12: 166 };
/** CFPQ Vol 2, extracted the same way (CFPQ2_cNN.pdf; each chunk carries one overlap page at its end): chunk page p = booklet page
 *  CFPQ2_CHUNK_START[cNN] + p (checked page by page). */
export const CFPQ2_BOOKLET = "CBSE_Competency_XII_Physics_Vol2.pdf";
export const CFPQ2_CHUNK_START = { c01: 3, c02: 28, c03: 46, c04: 72, c05: 95, c06: 113 };
/**
 * PHYS-NCERT-EXEMP-1: the NCERT book PDF of a 2026-27 chapter (1-14, the books' own order): NCERT Physics Part 1 chapters 1-8 are
 * leph101-leph108, Part 2 chapters 9-14 are leph201-leph206; NCERT Exemplar Physics chapters are leep101-leep114 (leep115,
 * Communication Systems, is out of the syllabus).
 */
export function bookPdf(book, ch) {
  if (book === "exemplar") return `leep1${String(ch).padStart(2, "0")}.pdf`;
  return ch <= 8 ? `leph10${ch}.pdf` : `leph20${ch - 8}.pdf`;
}
/**
 * The official PDF a row's question figure is cropped from, under --src-root: { find, store, offset, layout } (findFigures.py reads
 * `find`; the box is stored against `store`, its page + `offset`), or null. Board rows: the QP named with the year and set. Booklet
 * and SQP rows (by their rows file): APQ -> C12_Physics_APQ_<session>[_Set<n>].pdf, SQP -> SQP_<session>.pdf, CFPQ Vol 1 chunk cNN ->
 * CFPQ1_cNN_*.pdf, stored against the whole booklet. These print one question per table row ("booklet" layout), never bilingual.
 * NCERT / Exemplar rows -> bookPdf() ("book" layout: the figure is found by the caption the stem names).
 */
export function figureSource(srcRoot, r, P = PHYSICS_PROFILE) {
  if (!srcRoot || !existsSync(srcRoot)) return null;
  if (r.source === "board" || r.source === "comptt") {
    const f = qpFile(srcRoot, r);
    return f ? { find: f, store: f, offset: 0, layout: "board" } : null;
  }
  const names = readdirSync(srcRoot).filter((n) => /\.pdf$/i.test(n) && !/(^|[_-])MS([_-]|\.)/i.test(n)).sort();
  const file = String(r.__file ?? "");
  const has = (n) => (names.includes(n) ? n : null);
  let m = P.extraFigureSource?.(file, has);
  if (m) return m;
  if ((m = /_apq_(20\d\d-\d\d(?:T2)?)(?:_s(\d))?_rows/.exec(file))) {
    const f = has(`C12_${P.subject}_APQ_${m[1]}${m[2] ? `_Set${m[2]}` : ""}.pdf`);
    return f ? { find: f, store: f, offset: 0, layout: "booklet" } : null;
  }
  if ((m = /_sqp_(20\d\d-\d\d(?:T[12])?)_rows/.exec(file))) {
    const f = has(`SQP_${m[1]}.pdf`);
    return f ? { find: f, store: f, offset: 0, layout: "booklet" } : null;
  }
  if ((m = /_cfpq1_(c\d\d)_rows/.exec(file)) && CFPQ1_CHUNK_START[m[1]] !== undefined) {
    const f = names.find((n) => n.startsWith(`CFPQ1_${m[1]}_`));
    return f && has(CFPQ1_BOOKLET) ? { find: f, store: CFPQ1_BOOKLET, offset: CFPQ1_CHUNK_START[m[1]], layout: "booklet" } : null;
  }
  // PHYS-NCERT-EXEMP-1: NCERT and Exemplar chapters (rows files ncert_cNN_rows / exemplar_cNN_rows, NN = 2026-27 chapter).
  if ((m = /(?:^|_)(ncert|exemplar)_c(\d\d)_rows/.exec(file))) {
    const f = has(P.bookPdf(m[1], Number(m[2])));
    return f ? { find: f, store: f, offset: 0, layout: "book" } : null;
  }
  if ((m = /_cfpq2_(c\d\d)_rows/.exec(file)) && CFPQ2_CHUNK_START[m[1]] !== undefined) {
    const f = has(`CFPQ2_${m[1]}.pdf`);
    return f && has(CFPQ2_BOOKLET) ? { find: f, store: CFPQ2_BOOKLET, offset: CFPQ2_CHUNK_START[m[1]], layout: "booklet" } : null;
  }
  return null;
}

/** ATOMIC: plan, render every figure into a staging folder and check it, and only then write. */
export function run(argv, P = PHYSICS_PROFILE) {
  const a = parseArgs(argv, P);
  if (!a.inputs.length) throw new Error("rowsToTs: give the rows folder (or files)");
  const { chapters, bands } = readCurriculum(APP, P);
  const aliases = readJson(a.aliases, {});
  const boxes = readJson(a.boxes, {});
  const { rows: files, figs: sidecars } = collectInputs(a.inputs);
  let rows = [];
  for (const f of files) {
    const m = ROWS_FILE.exec(basename(f));
    const side = m && sidecars.has(m[1]) ? Object.fromEntries(parseRowsText(readFileSync(sidecars.get(m[1]), "utf8"), sidecars.get(m[1])).map((x) => [x.id, x])) : {};
    for (const raw of parseRowsText(readFileSync(f, "utf8"), f)) {
      const s = side[raw.id] ?? {};
      const row = { ...normaliseRow({ ...raw, figurePage: raw.figurePage ?? s.figurePage }, aliases, P), __file: basename(f) };
      if (typeof row.figureSvg === "string" && row.figureSvg && !isAbsolute(row.figureSvg)) row.figureSvg = resolve(dirname(f), row.figureSvg);
      if (!present(row.solutionFigure) && present(s.solutionFigure)) row.solutionFigure = s.solutionFigure;
      rows.push(row);
    }
  }
  const cbq = applyCbqOverrides(rows, readJson(a.cbqOverrides, {}));
  if (cbq.errors.length) throw new Error(`rowsToTs: cbqOverrides.json: ${cbq.errors.length} problem(s), nothing written:\n${cbq.errors.join("\n")}`);
  rows = cbq.rows;
  const errs = structuralErrors(rows, chapters, P);
  if (errs.length) {
    const e = new Error(`rowsToTs: ${errs.length} structural error(s), nothing written:\n${errs.join("\n")}`);
    e.errors = errs;
    throw e;
  }

  // Question figures: reviewed boxes first; findFigures.py proposes the rest (recorded unreviewed).
  // Only rows that will be bank rows: a merged duplicate's copy gets no box (the kept row carries the figure).
  const inSyl = rows.filter((r) => r.inSyllabus2026_27 !== false);
  const dropped = new Set([...findDuplicates(inSyl.filter((r) => !present(r.duplicateOf)), P).map((d) => d.drop), ...inSyl.filter((r) => present(r.duplicateOf)).map((r) => r.id)]);
  const need = inSyl.filter((r) => !dropped.has(r.id) && (r.figure || P.figureRef.test(r.questionText)) && !boxes[r.id] && figureSource(a.srcRoot, r, P));
  const found = {};
  if (need.length) {
    const src = new Map(need.map((r) => [r.id, figureSource(a.srcRoot, r, P)]));
    const job = {
      jobs: need.map((r) => ({ rowId: r.id, pdf: join(a.srcRoot, src.get(r.id).find), layout: src.get(r.id).layout, qNo: r.qNo, stem: r.questionText, pageHint: r.figure?.page ?? r.figurePage ?? null })),
    };
    const res = spawnSync(process.env.PYTHON ?? "python3", ["-I", join(HERE, "findFigures.py")], { input: JSON.stringify(job), encoding: "utf8", maxBuffer: 1 << 26 });
    if (res.status !== 0) throw new Error(`findFigures.py failed (nothing written):\n${res.stderr || res.stdout}`);
    const out = JSON.parse(res.stdout);
    for (const r of need) {
      const s = src.get(r.id);
      const figures = (out[r.id]?.figures ?? []).map((f) => ({ ...f, page: f.page + s.offset }));
      found[r.id] = { pdf: s.store, figures, reviewed: false, note: out[r.id]?.error ?? out[r.id]?.method ?? "" };
    }
  }
  const allBoxes = { ...boxes, ...found };
  const figMap = new Map(Object.entries(allBoxes).map(([id, b]) => [id, (b.figures ?? []).map((f) => ({ ...f, pdf: b.pdf }))]));
  // PHYS-AUTHORED-INFRA-1: an authored row's question figure is its own exact SVG (sanitised below), never a crop.
  for (const r of rows) if (r.source === "authored" && r.figureSvg) figMap.set(r.id, [{ kind: "svg", file: r.figureSvg }]);

  const noFigure = new Set(Object.entries(allBoxes).filter(([, b]) => b.noFigure === true).map(([id]) => id));
  const p = plan(rows, { chapters, bands, figs: figMap, noFigure, reprints: readJson(a.reprints, {}).reprints ?? {}, profile: P });
  const over = a.force ? [] : bankOverwrites(a.out, p.files, P);
  if (over.length) {
    const list = over.slice(0, 40).map((o) => `  ${o.id} (${o.file}): ${o.change}`);
    const e = new Error(
      `rowsToTs: ${over.length} row(s) the bank already holds would be changed or removed - nothing written. The bank .ts files are the ` +
        `source of truth; edit them by hand, or pass --force if these inputs are newer:\n${list.join("\n")}${over.length > 40 ? `\n  ... and ${over.length - 40} more` : ""}`,
    );
    e.overwrites = over;
    throw e;
  }

  const stage = mkdtempSync(join(tmpdir(), `c12${P.figureSlug}-figs-`));
  try {
    for (const f of p.figures.filter((x) => x.kind === "svg")) {
      if (!existsSync(f.file)) throw new Error(`${f.rowId}: figureSvg not found: ${f.file}`);
      writeFileSync(join(stage, assetName(f.rowId, f.index, "svg")), sanitiseSvg(readFileSync(f.file, "utf8"), `${f.rowId} (${f.file})`));
    }
    const toRender = a.figures ? p.figures.filter((f) => f.kind !== "svg") : [];
    if (toRender.length) {
      if (!a.srcRoot) throw new Error("rowsToTs: question figures are cropped from the official QP PDFs; pass --src-root <folder> (or --no-figures)");
      const missing = [...new Set(toRender.filter((f) => !existsSync(join(a.srcRoot, f.pdf))).map((f) => f.pdf))];
      if (missing.length) throw new Error(`rowsToTs: QP PDF(s) not under --src-root: ${missing.join(", ")}`);
      const job = { outDir: stage, jobs: toRender.map((f) => ({ rowId: f.rowId, kind: "page-crop", file: join(a.srcRoot, f.pdf), page: f.page, bbox: f.bbox, out: assetName(f.rowId, f.index) })) };
      const res = spawnSync(process.env.PYTHON ?? "python3", ["-I", join(HERE, "../c12chem/renderFigures.py")], { input: JSON.stringify(job), encoding: "utf8", maxBuffer: 1 << 26 });
      if (res.status !== 0) throw new Error(`renderFigures.py failed (nothing written):\n${res.stderr || res.stdout}`);
      const empty = toRender.filter((f) => !existsSync(join(stage, assetName(f.rowId, f.index))) || statSync(join(stage, assetName(f.rowId, f.index))).size === 0);
      if (empty.length) throw new Error(`rowsToTs: missing or empty figure(s), nothing written: ${empty.map((f) => f.rowId).join(", ")}`);
    }

    mkdirSync(join(a.out, "solveTime"), { recursive: true });
    const GEN = new RegExp(`\\.(?:${GROUPS.join("|")})\\.(?:minutes\\.)?ts$`);
    for (const d of [a.out, join(a.out, "solveTime")])
      for (const n of readdirSync(d)) if (GEN.test(n) && readFileSync(join(d, n), "utf8").startsWith(P.marker)) rmSync(join(d, n));
    for (const [rel, text] of p.files) writeFileSync(join(a.out, rel), text);
    mkdirSync(dirname(a.figuresTs), { recursive: true });
    writeFileSync(a.figuresTs, figuresTs(p.figures, P));
    if (Object.keys(found).length) writeFileSync(a.boxes, `${JSON.stringify(Object.fromEntries(Object.entries(allBoxes).sort(([x], [y]) => byId(x, y))), null, 1)}\n`);

    const figDir = join(a.pub, `figures/c12-${P.figureSlug}`);
    mkdirSync(figDir, { recursive: true });
    const wanted = new Set(p.figures.map((f) => assetName(f.rowId, f.index, f.kind)));
    if (a.figures) for (const n of readdirSync(figDir)) if (n.startsWith(P.idPrefix) && /\.(?:webp|svg)$/.test(n) && !wanted.has(n)) rmSync(join(figDir, n));
    for (const f of [...p.figures.filter((x) => x.kind === "svg"), ...toRender]) copyFileSync(join(stage, assetName(f.rowId, f.index, f.kind)), join(figDir, assetName(f.rowId, f.index, f.kind)));
    const manifest = {
      generator: `lazytopper/${P.dir}/rowsToTs.mjs + scripts/c12chem/renderFigures.py (page crops of the official CBSE QP, 200 dpi WebP)`,
      entries: p.figures.map((f) => {
        const file = `/figures/c12-${P.figureSlug}/${assetName(f.rowId, f.index, f.kind)}`;
        const abs = join(figDir, assetName(f.rowId, f.index, f.kind));
        if (f.kind === "svg") return { rowId: f.rowId, kind: "svg", file, sourceSvg: `figs/${basename(f.file)}`, sha256: existsSync(abs) ? sha(abs) : null };
        return { rowId: f.rowId, kind: "page-crop", file, sourcePdf: f.pdf, page: f.page, bbox: f.bbox, sha256: existsSync(abs) ? sha(abs) : null };
      }),
    };
    writeFileSync(join(figDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  return { ...p, inputFiles: files, found, cbqOverridden: cbq.applied };
}

/** The command line, for any profile (scripts/c12bio/rowsToTs.mjs calls it too). */
export function cli(P = PHYSICS_PROFILE) {
  try {
    const p = run(process.argv.slice(2), P);
    for (const w of p.warnings) process.stderr.write(`warning: ${w}\n`);
    for (const d of p.duplicates) process.stdout.write(`duplicate: ${d.drop} = ${d.keep} (${d.score})\n`);
    for (const [id, b] of Object.entries(p.found)) process.stdout.write(`figure: ${id}: ${b.figures.length} found, UNREVIEWED (${b.note}) - check the crop, set reviewed: true\n`);
    process.stdout.write(
      `rowsToTs: ${p.rowCount} row(s) from ${p.inputFiles.length} file(s); ${p.excluded} out of syllabus, ${p.duplicates.length} duplicate(s) merged; ` +
        `${p.figures.length} question figure(s); ${p.stored.filter((r) => r.pinEligible === false).length} row(s) not pinnable; ` +
        `${p.cbqOverridden} CBQ label(s) from cbqOverrides.json\n`,
    );
  } catch (e) {
    process.stderr.write(`${e.message}\n`);
    process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) cli();
