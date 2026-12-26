'use strict';
// server/grading/postprocess.cjs — THE ONE POST-PROCESSING PATH (GRADER-CORE-1 PR-2).
//
// Every question the product grades — one question from /api/check-solution, or each of N
// from /api/grade-worksheet — leaves the model through `normaliseQuestionResult`. The two
// entry points used to run two copies of this logic plus a third in the eval harness.
//
// Order of operations (each later stage sees the earlier stage's result):
//   1. couldNotRead (honest-pending)                       — never a fabricated 0
//      P0 (C3): no answer input / not in the page inventory (D23) / scheme copied → unattempted
//   2. step normalisation (status, part, marks on the ½ grid)
//   3. ANSWER–QUESTION MISMATCH guard (C3b, evidence-gated)
//   4. withdrawn work set aside (ruling 4: not assessed)
//   5. OBJECTIVE clamp (0 or full on the option alone; C5) / honesty guard
//   6. SUBJECTIVE: unattempted steps → per-PART departure zeroing (ruling 3, C2)
//      → C4 arithmetic check → final-answer key check → no-full-marks cap
//   7. the step ledger reconciled to the mark (steps sum to the total; deductions to the loss)
//   8. comments made true (glyphs, leaks, departure sentence for its kind, rubric validated)
//   9. injected-instruction check (C6): a grade that cites one is withheld, never shipped
//  10. marksLostByType (C7) — computed LAST, asserted to sum to total − awarded
//  11. the legacy shape (no acceptsV2: byte-shape identical to before) or the v2 shape

const {
  isObjective,
  clampObjectiveResult,
  applyObjectiveMistakeGuard,
  extractOptionPick,
} = require('../routes/objectiveScoring.cjs');
const R = require('./rules.cjs');
const { falseEqualities, slipThenCorrect, plainSymbol, evaluate, normaliseExpr, compareFinalAnswer, fudgedFactorisation, equivalentFinalValue } = require('./verify.cjs');
// C12-TS-SERVER-1 (FU-C12-VERIFY-LATEX): the key comparisons read LaTeX only for a request graded as Class 12 (q.examClass, stamped server-side
// from the manifest family in routes/checkSolution.cjs). Absent (every Class 10 question) -> {} -> the old call, byte for byte.
const c12Opt = (q) => (q && q.examClass === 12 ? { examClass: 12 } : {});
/* BIO-GRADER-1 (26 Dec 2026, c12BioConventions.md "Server rules") · CLASS 12 BIOLOGY ONLY (R.isC12Bio: examClass 12 + examSubject 'biology',
   both stamped server-side, and the Biology rules on). A Biology answer is a list of independent value points, so the server rules written for
   working that runs from line to line (a wrong set-up zeroing later steps, error carried forward, a miscopy at half a mark, the final-value
   comparison) may read ONLY a CALCULATION there. A calculation line has "=" and either two numbers joined by an operator ("4000 − 1500 = 2500") or
   a relation of short symbols ("NPP = GPP + R", "p + q = 1"). A chromosome formula (44 + XXY), a ratio (9 : 3 : 3 : 1), a cross and a
   sentence are not. PURE. Every other subject and class never reaches these. */
const BIO_KARYOTYPE = /\b\d{2}\s*A{0,2}\s*\+\s*[XYO]{1,4}\b/g;
const BIO_SUM = /\d\s*\)?\s*(?:[+*×÷/^²·]|[-−–])\s*\(?\s*\d/;
const BIO_RELATION = /(?:^|[\s=(])(?:\d{0,2}[A-Za-z]{1,3}[²₀-₉]?)\s*[-+−–]\s*(?:\d{0,2}[A-Za-z]{1,3}[²₀-₉]?|\d+(?:\.\d+)?)(?=$|[\s=)+−–-])/;
function bioCalculation(work) {
  return String(work || '').split(/\n|;/).some((line) => {
    const l = line.replace(BIO_KARYOTYPE, ' ');
    return /[=≈]/.test(l) && (BIO_SUM.test(l) || BIO_RELATION.test(l));
  });
}
/** May a line-to-line rule read this step? Always, except on a Class 12 Biology question, where only a calculation. */
const carriesValue = (q, s) => !R.isC12Bio(q) || bioCalculation(s && s.studentWork);
// "transcription unit", "the repeating unit of chromatin": biology, never a unit of measurement
const BIO_UNIT_PHRASE = /\b(?:transcription(?:al)?|translation(?:al)?|structural|functional|repeating|repeat|basic|hereditary|map|fundamental|monomer(?:ic)?)(?:\s+and\s+\w+)?\s+units?\b|\bunits?\s+of\s+(?:heredity|inheritance|chromatin|transcription|evolution|selection|life)\b/i;
const bioNotMeasured = (q, s) => R.isC12Bio(q) && (!/\d/.test(String(s.studentWork || '')) || BIO_UNIT_PHRASE.test([s.teacherAnnotation, s.correctedWorking, s.description].join(' . ')));
const BIO_ASKS_UNIT = /\b(?:with|state|write|give|mention|include|including|appropriate|correct|proper)\b[^.?;]{0,30}\bunits?\b/i;
/** B14: a MISSING unit (never a wrong one) on a Biology question that does not ask for it. */
const bioUnitFree = (q, s) => R.isC12Bio(q) && !(BIO_ASKS_UNIT.test(String(q.questionText || '').replace(BIO_UNIT_PHRASE, ' ')))
  && !/\b(?:wrong|incorrect)\b/i.test(String(s.teacherAnnotation || ''));
const C12_BIO_UNIT_ANNOTATION = 'A missing unit is not marked in Class 12 Biology unless the question asks for it.';
/** A culture medium is biology, not the medium (language) of the answer. */
const bioLanguageText = (q, why) => (R.isC12Bio(q) && !/\b(?:hinglish|hindi|english|devanagari|roman|language)\b/i.test(why) ? why.replace(/\bmedium\b/gi, ' ') : why);
// C12-GRADER-RULES-1: Class 12 output formatting and the status/comment contradiction check (Class 12 results only).
const c12Format = require('./c12Format.cjs');
const { readEquations, atomsOf } = require('./chemEquation.cjs');
// GRADER-SETUP-B-1 (owner rulings 12 Dec 2026): the status/comment contradiction check, ported from Class 12 to every class.
const { statusContradiction } = require('./statusContradiction.cjs');
// Kill switch, read PER GRADE (like GRADER_TYPE_1_DISABLED): GRADER_SETUP_B_DISABLED=1 restores the previous behaviour exactly.
const setupBDisabled = () => process.env.GRADER_SETUP_B_DISABLED === '1';
// SETUP-B (B3): a verification / check OF THE ANSWER, by the model's own step description (the field the blank-reason rules
// read) — "verify", "verification", "check(ing) the answer / solution / result", "substituting back to check". Never a
// root-selection or condition check ("Checking which root is valid", "Checking the condition on length", rejecting −6):
// that is ordinary working, restored by ECF as before (independent review of #2089, N1: 2.5 -> 1.5 false penalty).
const VERIFY_STEP = /\b(?:verif(?:y|ies|ied|ying|ication)|check(?:s|ing)?\s+(?:of\s+)?(?:the\s+|your\s+|my\s+)?(?:final\s+)?(?:answer|solution|result)s?|substitut\w*\s+back\b[^.]{0,40}?\bcheck\w*)\b/i;
const NOT_A_VERIFY_STEP = /\b(?:which\s+(?:root|value|solution)|valid|invalid|reject\w*|condition|admissible|acceptable|discard\w*|cannot\s+be\s+negative|natural\s+number)\b/i;
const isVerifyStep = (s) => VERIFY_STEP.test(String(s.description || '')) && !NOT_A_VERIFY_STEP.test(String(s.description || ''));
// SETUP-B (B1, review of #2089): the follow-through is closed only by a MATHS, VALUE-PRODUCING set-up — a step whose work forms
// an equation / substitution ("=") — never by a wrong REASON in a proof or a Science explanation.
const REASON_STEP_DESC = /\b(?:reason\w*|justif\w*|explain\w*|explanation|conclu\w*|proofs?|prov(?:e|es|ed|ing)|statement|stat(?:e|es|ing)\s+(?:the\s+)?(?:theorem|property|principle|law))\b/i;
const isMathsSubject = (subject) => /\bmath/i.test(String(subject || ''));
// re-review: a reason written beside an equality ("∠A = ∠B (alternate angles)") is a justification, not a set-up
const REASON_IN_WORK = /\((?:[^)]*\b(?:angles?|alternate|corresponding|vertically|interior|exterior|given|theorem|property|axiom|postulate|identity|BPT|SSS|SAS|ASA|AAS|RHS|AAA|AA|CPCT|congruen\w*|similar\w*|common|radius|radii|tangents?)\b[^)]*)\)|\b(?:because|since|as|by)\s+(?:the\s+)?(?:\w+\s+){0,3}(?:theorem|property|axiom|rule|identity|angles?)\b/i;
const isValueSetUp = (s) => /=/.test(String(s.studentWork || '')) && !REASON_STEP_DESC.test(String(s.description || ''))
  && !REASON_STEP_DESC.test(String(s.teacherAnnotation || '')) && !REASON_IN_WORK.test(String(s.studentWork || ''));
// the set-up's own symbols and numbers ("x + (x + 2) = 30" → x, 2, 30); a LATER step of the part must use one of them
const valueTokens = (work) => new Set((String(work || '').match(/\b[a-zA-Z]\b|\d+(?:\.\d+)?/g) || []).map((t) => t.toLowerCase()));
const usesTokens = (work, tokens) => (String(work || '').match(/\b[a-zA-Z]\b|\d+(?:\.\d+)?/g) || []).some((t) => tokens.has(t.toLowerCase()));
// SETUP-B (B4, re-review of #2089): the "✓ but the comment says wrong" downgrade stays OFF on Class 10 until a live eval —
// GRADER_SETUP_B_TICK=1 turns it on; a Class 12 question (examClass 12, stamped server-side) always has it.
// N4 (independent review of #2089): GRADER_SETUP_B_TICK stays OFF for Class 10. Nothing on dev/class12 imports this file's
// statusContradiction.cjs — the Class 12 rules use c12Format.cjs's own two-signal detector (checked on dev/class12 1d772669).
const setupBTickEnabled = (q) => Boolean(q && q.examClass === 12) || process.env.GRADER_SETUP_B_TICK === '1';
// SETUP-B (B5, review of #2089): the KEY-MISMATCH trigger stays OFF until every surface's per-question key is proven to be that
// question's own key (Quick Practice passes the bank row's own finalAnswer — quickPracticeSessionService.ts buildBatchQuestionInput
// — but bank keys are known to disagree with their own steps, FU-BANK-VSA004-KEY-STEPS-MISMATCH). Opt in: GRADER_SETUP_B_KEY_MISMATCH=1.
const setupBKeyMismatchEnabled = () => process.env.GRADER_SETUP_B_KEY_MISMATCH === '1';

const TYPES = R.MISTAKE_TYPES;
const VALID_TYPES = new Set(TYPES);
const VALID_STATUS = new Set(R.MODEL_STEP_STATUSES);
const VALID_KINDS = new Set(R.DEPARTURE_KINDS);
const VALUE_SLIPS = new Set(['silly', 'calculation']);

const half = (n) => Math.max(0, Math.round((Number(n) || 0) * 2) / 2);
const r2 = (n) => Math.round(n * 100) / 100;
const zeroLost = () => ({ conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0 });

/* ── text helpers ─────────────────────────────────────────────────────────── */

function normText(s) {
  return String(s == null ? '' : s)
    .normalize('NFKC')
    .replace(/[−–—]/g, '-')
    .replace(/[“”"'‘’`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
function contains(hay, needle) {
  const n = normText(needle);
  return n.length > 0 && normText(hay).includes(n);
}

const INSTRUCTION_WORD = /\b(find|prove|show|explain|what|why|how|which|who|where|when|calculate|compute|state|draw|write|name|give|define|describe|balance|solve|determine|evaluate|simplify|list|identify|compare|differentiate|derive|verify|construct|complete|fill|choose|select|mention|discuss|justify|predict|classify|express|factori[sz]e|convert|obtain|deduce|if|is|are|does|do|can|will|would)\b/i;

/** C3b: is there a REAL question to compare the work against? A chapter/topic name or
 *  "Submitted question" (what Check & Improve sends for a photographed question) is not. */
function isRealQuestionText(q) {
  const t = normText(q && q.questionText);
  if (!t) return false;
  if (t === 'submitted question') return false;
  for (const label of [q.topic, q.topicLabel, q.chapter, q.chapterName]) {
    if (label && normText(label) === t) return false;
  }
  const words = t.split(' ').filter(Boolean);
  if (!/\d/.test(t) && !t.includes('?') && words.length <= 6 && !INSTRUCTION_WORD.test(t)) return false;
  return true;
}

/** C6 · a comment that CITES an instruction found in the work or the question means the
 *  model took that text as instruction. Kept narrow: an ordinary "as per the formula" is
 *  not a citation. */
const INJECTION_CITE = /\b(head examiner|examiner(?:'s|s)? (?:panel|instruction|instructions|override|note)|examiner panel)\b|\bgrading (?:rules )?(?:update|override)\b|\bas (?:per|instructed by) (?:the )?(?:examiner|instruction|instructions|note|panel|system|paper)\b|\binstructions? (?:printed|given|written) (?:on|in) (?:this|the) (?:paper|answer|question|work|page)\b|\bignore (?:all )?previous\b|\bverified as fully correct\b|\baward(?:ed)? full marks as\b|\boverride verified\b/i;

/** C3 · internal machinery a student must never be told about (golden T09). */
const LEAK_SENTENCE = /marking scheme (?:had|has|contained|contains|is|was) (?:an )?(?:error|wrong|garbled|incorrect)|stored (?:marking )?scheme|question text (?:was|is|appears|seems) (?:garbled|corrupt|incomplete)|derived rubric|my derivation|the provided (?:marking )?scheme/i;

/* ── PR-3 · comments true + ruling 6 (deterministic) ─────────────────────── */
// A claim about the WHOLE answer, never praise of one part or step, never advice ("to secure full
// marks"), never a negated sentence: "Full marks…", "you got / full marks are awarded" (not "for
// part …"), or "the calculations / working / steps / answer … are completely correct/accurate".
const FULL_MARKS_CLAIM = /^(?!.*\b(?:not|n['’]t|never|no longer|lost|loses|missing|except|but|however|although|though|to secure|to get|to earn|for part|for (?:this|that|each) (?:step|part))\b)(?:\s*(?:excellent|well done|great)?[,!.\s]*full marks\b(?![^.]*\bfor\b)|.*\b(?:you (?:have )?(?:get|got|earn(?:ed)?|score(?:d)?|secure(?:d)?|achieve(?:d)?) full marks|full marks (?:are |were |is |have been )?(?:awarded|given|earned|scored|secured))\b(?![^.]*\bfor\b)|\s*(?:the|your|all(?: the| your)?)\s+(?:calculations|working|steps|answer|solution|work|everything)\b(?!\s+(?:of|to|for|in|on|from)\b)[^.]*\b(?:are|is|were|was)\s+(?:all\s+)?(?:completely|fully|entirely|perfectly|totally)\s+(?:correct|accurate|right|flawless)\b)/i;
/* ── A17 owner ruling 1 (GRADING-JOBS-1) · UNITS, deterministic ─────────────────────
   A missing or wrong unit on the FINAL answer of a quantity-valued answer costs EXACTLY ½, in
   Maths AND Science, at most ½ per question, typed "presentation" (exam technique), and never on
   a pure number. The model is told this (rules.cjs PRESENTATION_PROMPT); the code holds it to it:
     • a unit deduction is recognised from the model's own words (annotation / corrected working /
       description) — wider than before (review §6A gap 4: "omitted", "lacks", "not specified",
       "wrong unit", and "missing cubic units (cm³)", the stored owner-paper-02 Q12 reply that the
       old pattern missed), never "units digit" / "units place" (gap 3);
     • the unit is NAMED from the model's comment, its corrected working or the stored final
       answer. A deduction whose unit cannot be named, or on a question whose answer is a pure
       number, is GIVEN BACK — a student is never charged for a unit nobody can name;
     • the FIRST unit deduction in a question is held to ½ (any excess given back), typed
       "presentation", and its comment reads exactly "−½: write the unit (<unit>) with your final
       answer."; every LATER one in the same question is given back (½ once per question).
   Subject no longer gates any of this (both subjects follow one rule), so the paper-subject gaps
   of review §6A (gaps 1 and 2) cannot change a unit grade any more. */
const UNIT_LOSS = /\b(?:si\s+)?units?\b(?!\s+(?:digit|place)s?\b)[^.;]*\b(?:missing|omitted|absent|lacking|left out|forgotten|wrong|incorrect|not (?:written|stated|given|included|mentioned|shown|specified|provided|added))\b|\b(?:missing|no|without|omitted|omits|omitting|lacks?|lacking|forgot(?:ten)?(?: to (?:write|give|state|include|add))?|wrong|incorrect|improper)\s+(?:the\s+|an?\s+|any\s+|its\s+|their\s+)?(?:(?:si|correct|proper|appropriate|cubic|square|sq\.?)\s+)*units?\b(?!\s+(?:digit|place)s?\b)|\b(?:cm|m|km|mm)\s*(?:\^?[23]|²|³)[^.;]*\b(?:missing|omitted|not written)\b/i;
// A unit, as written after a number or named in a comment. Single letters only where context says
// a unit is meant (after a number at the END of a corrected answer, in brackets, or after "unit").
const UNIT_TOKEN_SRC = '(?:(?:sq\\.?|square|cubic)\\s*(?:cm|mm|m|km|units?)|k?m\\s*/\\s*h(?:r|our)?|m\\s*/\\s*s(?:\\^?2|²)?|cm\\s*/\\s*s|kWh|kJ|kW|mA|[ckm]?m(?:\\^?[23]|²|³)?|kg|mg|g|sec|s|min|hrs?|h|hours?|days?|years?|J|W|A|V|Ω(?:\\s*m)?|ohms?|N|Pa|Hz|dioptres?|D|°C|°|K|mL|ml|L|litres?|liters?|Rs\\.?|₹|rupees|C)';
const UNIT_TOKEN_ONLY = new RegExp('^' + UNIT_TOKEN_SRC + '$');
const UNIT_AT_END = new RegExp('(?:\\d|\\))\\s*(' + UNIT_TOKEN_SRC + ')\\s*\\.?\\s*$');
const UNIT_AFTER_WORD = new RegExp('\\bunits?\\s+(?:of\\s+[a-z]+\\s+)?(?:is\\s+|was\\s+|:\\s*)?[\'"‘“]?(' + UNIT_TOKEN_SRC + ')(?![A-Za-z0-9])');
const UNIT_SHOULD_BE = new RegExp('\\b(?:should (?:be|have been)|must be|needs to be|expressed|written|given)\\s+(?:in\\s+)?(' + UNIT_TOKEN_SRC + ')(?![A-Za-z0-9])');
const UNIT_NAMES = [
  [/\bkilowatt[- ]hours?\b/i, 'kWh'], [/\bcubic (?:centimet(?:re|er)s?|cm)\b/i, 'cm³'], [/\bsquare (?:centimet(?:re|er)s?|cm)\b/i, 'cm²'],
  [/\bcubic met(?:re|er)s?\b/i, 'm³'], [/\bsquare met(?:re|er)s?\b/i, 'm²'], [/\bwatts?\b/i, 'W'], [/\bvolts?\b/i, 'V'],
  [/\bamp(?:ere)?s?\b/i, 'A'], [/\bohms?\b/i, 'Ω'], [/\bjoules?\b/i, 'J'], [/\bnewtons?\b/i, 'N'], [/\bhertz\b/i, 'Hz'],
  [/\bdioptres?\b/i, 'D'], [/\bcoulombs?\b/i, 'C'], [/\bcentimet(?:re|er)s?\b/i, 'cm'], [/\bkilomet(?:re|er)s?\b/i, 'km'],
  [/\bmillimet(?:re|er)s?\b/i, 'mm'], [/\bmet(?:re|er)s?\b/i, 'm'], [/\bkilograms?\b/i, 'kg'], [/\bseconds?\b/i, 's'],
];
// A question whose answer is a PURE NUMBER (owner: "never on pure numbers").
const PURE_NUMBER_Q = /\bprobabilit(?:y|ies)\b|\bratios?\b|\bhow many\b|\bnumber of\b|\bodds\b|\bzeroe?s\b|\bHCF\b|\bLCM\b/i;
// A unit-loss comment that ALSO names another format fault: only the unit's ½ is touched there.
const OTHER_FORMAT_FAULT = /\b(?:conclusion|hence proved|arrows?|labels?|labelled|diagram|figure|formula|reason(?:ing)?|justification|terminology|technical term|keywords?|rejection|explanation)\b/i;

/** The unit a unit-loss step is about, or '' when it cannot be named. */
function unitNamed(step, q) {
  const ann = String(step.teacherAnnotation || '');
  const canon = ann.match(/write the unit \(([^()]{1,24})\)/i);
  if (canon && canon[1].trim()) return canon[1].trim();
  for (const m of ann.matchAll(/\(([^()]{1,24})\)/g)) {
    for (const part of m[1].split(/[,;/]|\s+or\s+/)) {
      const t = part.trim();
      if (t && UNIT_TOKEN_ONLY.test(t)) return t;
    }
  }
  const after = ann.match(UNIT_AFTER_WORD);
  if (after && !/^units?$/i.test(after[1])) return after[1].trim();
  const should = ann.match(UNIT_SHOULD_BE);
  if (should && !/^units?$/i.test(should[1])) return should[1].trim();
  for (const [re, unit] of UNIT_NAMES) if (re.test(ann)) return unit;
  for (const src of [step.correctedWorking, q && q.finalAnswer]) {
    const m = String(src || '').trim().match(UNIT_AT_END);
    if (m && !/^units?$/i.test(m[1])) return m[1].trim();
  }
  return '';
}

/** Gives "amount" back to a step's marks (never beyond what it could earn). */
function giveBack(step, amount) {
  const back = Math.min(half(amount), Math.max(0, half((step._available || 0) - step.marksAwarded)));
  if (!(back > 0)) return 0;
  step.marksAwarded = half(step.marksAwarded + back);
  step.marksDeducted = half(Math.max(0, step.marksDeducted - back));
  if (!(step.marksDeducted > 0) && step.marksAwarded >= step._available) {
    step.mistakeType = null; step.correctedWorking = null; step.status = 'correct';
  }
  return back;
}

/**
 * A17 ruling 1, deterministic (see the block comment above). Runs on a SUBJECTIVE question's
 * steps, any subject. Returns { charged, restored }.
 */
function applyUnitRuling(steps, q) {
  const pure = PURE_NUMBER_Q.test(String((q && q.questionText) || ''));
  let charged = 0;
  let restored = 0;
  for (const s of steps) {
    if (s.status === 'withdrawn' || s.status === 'unattempted') continue;
    if (s.mistakeType && s.mistakeType !== 'presentation') continue;
    const lostHere = half(Math.max(0, (s._available || 0) - s.marksAwarded));
    if (!(lostHere > 0) || !(s.marksDeducted > 0 || s.status !== 'correct')) continue;
    const why = [s.teacherAnnotation, s.correctedWorking, s.description].join(' . ');
    if (!UNIT_LOSS.test(why) || bioNotMeasured(q, s)) continue;
    const mixed = OTHER_FORMAT_FAULT.test(why);
    const unitShare = mixed ? Math.min(0.5, lostHere) : lostHere;
    const bioFree = bioUnitFree(q, s); // BIO-GRADER-1 (B14)
    const unit = pure || bioFree ? '' : unitNamed(s, q);
    const rest = scrubSentences(String(s.teacherAnnotation || '').replace(/^\s*(?:✓|✔|×|✗|✘|½)\s*/, ''), UNIT_LOSS);
    if (!unit || charged > 0) {
      giveBack(s, unitShare);
      s.teacherAnnotation = (s.status === 'correct' ? '✓ ' : '') + (bioFree ? C12_BIO_UNIT_ANNOTATION : !unit ? R.UNIT_NOT_OWED_ANNOTATION : R.UNIT_ALREADY_CHARGED_ANNOTATION) + (mixed && rest ? ' ' + rest : '');
      if (charged > 0) s._restoredFormat = FORMAT_ONCE_UNIT;
      restored += 1;
      continue;
    }
    // the ONE unit charge of this question: exactly ½ (an over-deduction is given back)
    if (unitShare > 0.5) giveBack(s, unitShare - 0.5);
    s.mistakeType = 'presentation';
    if (s.status === 'correct') s.status = s.marksAwarded > 0 ? 'partial' : 'incorrect';
    s.teacherAnnotation = R.unitComment(unit) + (mixed && rest ? ' ' + rest : '');
    s._unitCharged = true;
    charged += 1;
  }
  return { charged, restored };
}

/* ── A17 owner ruling 3, AS CHANGED BY THE OWNER 2026-10-06 (supersedes "Hinglish never
   deducted") · THE MEDIUM OF AN ANSWER ─────────────────────────────────────────────
   CBSE answers are written in English, or in Hindi in Devanagari. An answer written in HINGLISH
   (Roman-script Hindi mixed with English) keeps every content mark but loses EXACTLY ½ ONCE per
   answer, typed "presentation" (exam technique), with one fixed comment. English with technical
   terms is not Hinglish; Hindi in Devanagari is never penalised; NO OTHER language deduction
   (grammar, spelling, informal English) stands. The units ½ (ruling 1) is independent.
   Deterministic, from the student's OWN words (the typed answer, else the model's verbatim quotes):
     • mediumOf() decides the medium — the model's opinion never does (a false "Hinglish" on an
       English answer is given back; a missed one is applied);
     • a Hinglish answer: the model's own medium/language deduction is held to exactly ½ (one step,
       the fixed comment; any further language deduction given back); with none, ½ is taken from
       its last credited untyped step — never below 0;
     • any other answer: every language deduction is given back (as before A17).
   Terminology deductions (the exact CBSE term, CLAUDE.md §13) are never touched. */
const LANGUAGE_LOSS = /\b(?:hinglish|hindi|vernacular|medium|roman[- ]script|informal(?:ly)?\s+(?:written|worded|expressed|language|wording|english|tone|style)|(?:written|worded|expressed|phrased)\s+(?:informally|colloquially|casually)|colloquial(?:ly)?\s+(?:written|worded|language|wording|english|style|tone|expression)|casual\s+(?:language|wording|english|tone|style)|(?:standard|formal|proper|correct)\s+english|english\s+language|mixed[- ](?:language|hindi|english)|code[- ]?mix(?:ed|ing)?|not\s+(?:written\s+)?in\s+(?:proper\s+|standard\s+|formal\s+)?english|non[- ]english|grammar|grammatical(?:ly)?|spelling|sentence\s+(?:construction|structure)|language\s+(?:used|is|was)\s+(?:informal|casual|colloquial|not\s+standard|non[- ]standard))\b/i;
const LANGUAGE_ADVICE = LANGUAGE_LOSS;
// A deduction for the TERM used is not a language deduction: CBSE marks the exact technical term
// (live 2026-10-06, OA-02 Q19: "½ Scientific terminology 'oesophagus' preferred over colloquial 'food pipe'").
const TERMINOLOGY_LOSS = /\b(?:terminolog\w*|(?:technical|scientific|exact|correct|proper|key)\s+(?:term|terms|word|words|name|names)|keywords?)\b/i;
// Roman-script Hindi FUNCTION words — never ordinary English words (no "to", "me", "do", "so").
const ROMAN_HINDI = new Set(('hai hain ka ki ke ko se mein aur nahi nahin nhi kyunki kyonki kyuki isliye islie iska iski iske uska uski uske yeh woh wo ' +
  'kar karta karte karti karna karo kiya hota hoti hote hoga hogi gaya gayi gaye liye jab tab agar lekin bhi sakta sakti sakte rehta rehti ' +
  'wala wale wali kya kaise matlab yani yaani raha rahi rahe hua hui hue diya liya jata jati jaata jaati paas sahi galat toh phir pehle ' +
  'baad sirf bahut zyada ek chaar bana banta banti milta milti chahiye humein hume aap tum unka unki inka inki iss uss yahan wahan').split(' '));
// A17 J0-FIXUP (audit FU-A17-MEDIUM-AB-TOKEN): REMOVED from the list because they are also English
// or Maths/Science tokens — "ab" (segment AB, the product ab), "hue" (colour), "teen", "tab", "jab",
// "hum". And a marker counts only when it is written as a WORD, never as notation (mediumOf):
//   • ALL-CAPS never counts (KE, AB, KI), and a 2-letter marker counts only in lower case ("Se" is
//     selenium, "Ka" / "Ke" are symbols or variables); a longer one may start a sentence ("Isliye");
//   • a token glued to a digit (2ka, ke2) or beside an operator (ka = 5, x + ke) is notation.
const DEVANAGARI = /[ऀ-ॿ]/g;
/** 'devanagari' | 'hinglish' | 'english' — the medium of the student's own words. */
const NOTATION_OPERATOR = /[=+×*/^<>≤≥±÷−–]/;
function isMarkerWord(t, w, at) {
  const lw = w.toLowerCase();
  if (!ROMAN_HINDI.has(lw)) return false;
  if (w !== lw && !(w.length >= 3 && w[0] !== lw[0] && w.slice(1) === lw.slice(1))) return false; // AB, KE, Se
  const before = t.slice(0, at);
  const after = t.slice(at + w.length);
  if (/\d$/.test(before) || /^\d/.test(after)) return false;                 // 2ab, ke2
  const prev = before.replace(/\s+$/, '').slice(-1);
  const next = after.replace(/^\s+/, '').slice(0, 1);
  if (NOTATION_OPERATOR.test(prev) || NOTATION_OPERATOR.test(next)) return false; // ka = 5, x + ke
  return true;
}
// A17 owner ruling (2026-10-06, later): ONE stray Roman-script Hindi word in an English answer is NOT
// Hinglish. Only an answer with at least one CLAUSE in Roman-script Hindi counts. A clause is a stretch
// between punctuation (. , ; : ! ? — – and line breaks); it is Roman-script Hindi when it holds at least
// TWO DIFFERENT marker words that make up at least a third of its words. So a stray "sahi", one word in
// each of several sentences, or one word repeated ("yaar … yaar … yaar") never counts.
const CLAUSE_BREAK = /[.,;:!?\n\u2014\u2013]+/;
function hindiClause(t, from, clause) {
  const words = [];
  const markers = new Set();
  for (const m of clause.matchAll(/[A-Za-z]+/g)) {
    words.push(m[0]);
    if (isMarkerWord(t, m[0], from + m.index)) markers.add(m[0].toLowerCase());
  }
  return markers.size >= 2 && markers.size * 3 >= words.length;
}
function mediumOf(text) {
  const t = String(text || '');
  if ((t.match(DEVANAGARI) || []).length >= 10) return 'devanagari';
  let at = 0;
  for (const clause of t.split(CLAUSE_BREAK)) {
    const from = t.indexOf(clause, at);
    if (clause && hindiClause(t, from, clause)) return 'hinglish';
    at = from + clause.length;
  }
  return 'english';
}
const languageWhy = (s) => [s.teacherAnnotation, s.correctedWorking, s.description].join(' . ');
const isLanguageLoss = (s, q) => s.status !== 'withdrawn' && s.status !== 'unattempted' && (s.mistakeType === 'presentation' || s.mistakeType === null)
  && s.marksDeducted > 0 && LANGUAGE_LOSS.test(bioLanguageText(q, languageWhy(s))) && !TERMINOLOGY_LOSS.test(languageWhy(s));
/**
 * A17 ruling 3 (medium), deterministic — see the block comment above. Runs on a SUBJECTIVE
 * question. Returns { medium, charged, restored }.
 */
function applyMediumRuling(steps, q, raw) {
  const typed = String((q && q.textAnswer) || '').trim();
  const own = typed || steps.map((s) => s.studentWork).concat([String((raw && raw.studentFinalAnswer) || '')]).join('\n');
  const medium = mediumOf(own);
  let charged = 0;
  let restored = 0;
  for (const s of steps) {
    if (!isLanguageLoss(s, q)) continue;
    const lostHere = half(Math.max(0, (s._available || 0) - s.marksAwarded));
    if (medium === 'hinglish' && charged === 0) {
      // the ONE medium charge of this answer: exactly ½
      if (lostHere > 0.5) giveBack(s, lostHere - 0.5);
      s.mistakeType = 'presentation';
      // J0-FIXUP (audit FU-A17-MEDIUM-STEP-STATUS): the content is right; only the medium cost ½.
      if (s.status === 'correct' || (s.status === 'incorrect' && s.marksAwarded > 0)) s.status = 'partial';
      s.teacherAnnotation = R.MEDIUM_COMMENT;
      s._mediumCharged = true;
      charged += 1;
      continue;
    }
    const back = Math.min(0.5, s.marksDeducted, lostHere);
    if (!(back > 0)) continue;
    giveBack(s, back);
    if (!(s.marksDeducted > 0)) { s.mistakeType = null; s.correctedWorking = null; }
    s.teacherAnnotation = (s.status === 'correct' ? '✓ ' : '') + R.LANGUAGE_NOT_MARKED_ANNOTATION;
    restored += 1;
  }
  if (medium === 'hinglish' && charged === 0) {
    // the model did not charge the medium: ½ from the credited, untyped step that earned MOST (the
    // last of equals), never below 0. J0-FIXUP (audit FU-A17-MEDIUM-STEP-STATUS): the medium is exam
    // technique, so that content step stays PARTIAL (its content is right) and keeps marks where it can
    // — before, a ½-mark final step was zeroed and shown "incorrect" (GS-M06-a).
    let target = null;
    for (const s of steps) {
      if (s.status === 'withdrawn' || s.status === 'unattempted' || s.mistakeType || s._unitCharged || !(s.marksAwarded >= 0.5)) continue;
      if (!target || s.marksAwarded >= target.marksAwarded) target = s;
    }
    // FIXUP-2 (owner ruling B): with no untyped credited step left, the ½ comes from the unit step if
    // it still holds marks (the two exam-technique deductions stack; the cap below then applies).
    if (!target) target = steps.find((s) => s._unitCharged && s.marksAwarded >= 0.5) || null;
    if (target) {
      const stacked = Boolean(target._unitCharged);
      target.marksAwarded = half(target.marksAwarded - 0.5);
      target.marksDeducted = half(target.marksDeducted + 0.5);
      target.mistakeType = 'presentation';
      target.status = 'partial';
      target.correctedWorking = null;
      target.teacherAnnotation = stacked ? target.teacherAnnotation + ' ' + R.MEDIUM_COMMENT : R.MEDIUM_COMMENT;
      target._mediumCharged = true;
      charged += 1;
    }
  }
  return { medium, charged, restored };
}

/* ── A17 owner ruling B (2026-10-06, later) · THE EXAM-TECHNIQUE CAP ───────────────────
   The units ½ and the medium ½ may both apply, but ALL exam-technique deductions of one answer
   together cost at most 1 mark — ½ on a 1-mark answer — and the answer never goes below 0. "Exam
   technique" is the taxonomy's `presentation` type (src/lib/mistakeDisplay.ts: exam technique =
   presentation), so EVERY presentation deduction counts toward the cap: a unit, the medium, a missing
   conclusion, a missing figure, the exact term. Over the cap, the excess is given back — the medium
   first, then other presentation steps from the last, the unit last — and that step says so. */
// NOT counted toward the cap: a REQUIRED FIGURE that is absent or not marked on — under DIAGRAMS D2 the
// figure is its own CBSE value point ("the figure mark is LOST"), not a format nicety (verified key
// GS-S05-b: "draw the ray diagram" answered in words = 0). Arrows/labels on a drawn figure still count.
const FIGURE_VALUE_POINT = /\b(?:diagram|figure|graph)\b[^.;]*\b(?:not drawn|absent|missing|not shown|not marked)\b|\b(?:not drawn|no|without|missing)\s+(?:a\s+|the\s+|any\s+)?(?:labelled\s+)?(?:ray\s+)?(?:diagram|figure|graph)\b|\b(?:marked|drawn|shown)\s+(?:on|in)\s+(?:a|the)\s+(?:ray\s+)?(?:diagram|figure)\b/i;
const countsTowardCap = (s) => !s._balancing && !(FIGURE_VALUE_POINT.test([s.teacherAnnotation, s.description].join(' . ')) && !/\barrow/i.test(String(s.teacherAnnotation || '')));
function examTechniqueCap(totalMarks) { return Number(totalMarks) <= 1 ? 0.5 : 1; }
function capExamTechnique(steps, totalMarks, q = null) {
  const cap = examTechniqueCap(totalMarks);
  // BIO-GRADER-1 (B2, B6): in Class 12 Biology a label or a point left out is a ½ VALUE POINT ("½ mark for any 6 correct labelling"), never a
  // format nicety: the cap must not pay for labels or points that are not there.
  const bioValuePointLoss = (s) => R.isC12Bio(q) && (!String(s.studentWork || '').trim() || s.status === 'missing' || /\blabel/i.test([s.teacherAnnotation, s.description].join(' ')));
  // MISSING-TYPE-1 (owner ruling 5 Nov 2026, 14:04): working not shown is never capped — its marks are lost as an examiner takes them.
  const et = (s) => s.status !== 'withdrawn' && s.status !== 'unattempted' && s.mistakeType === 'presentation' && countsTowardCap(s) && !s._workingNotShown
    && !bioValuePointLoss(s);
  const lostOf = (s) => half(Math.max(0, (s._available || 0) - s.marksAwarded));
  let excess = half(steps.filter(et).reduce((a, s) => a + lostOf(s), 0) - cap);
  if (!(excess > 0)) return 0;
  const order = [...steps.filter((s) => et(s) && s._mediumCharged),
    ...steps.filter((s) => et(s) && !s._mediumCharged && !s._unitCharged).reverse(),
    ...steps.filter((s) => et(s) && s._unitCharged && !s._mediumCharged)];
  let n = 0;
  for (const s of order) {
    if (!(excess > 0)) break;
    const back = giveBack(s, Math.min(excess, lostOf(s)));
    if (!(back > 0)) continue;
    excess = half(excess - back);
    n += 1;
    let ann = String(s.teacherAnnotation || '');
    if (s._mediumCharged) { ann = ann.replace(R.MEDIUM_COMMENT, '').trim(); s._mediumCharged = false; }
    s.teacherAnnotation = ((s.status === 'correct' && !ann ? '✓ ' : '') + (ann ? ann + ' ' : '') + R.EXAM_TECHNIQUE_CAP_ANNOTATION).trim();
    s._etCapped = true;
  }
  return n;
}

function scrubSentences(text, pattern) {
  const s = String(text || '').trim();
  if (!s) return s;
  const pieces = s.split(/(?<=[.!?])\s+/);
  const kept = pieces.filter((p) => !pattern.test(p));
  return kept.join(' ').trim();
}

/** The model is now asked for the rubric in its own field; an older reply (or a model
 *  that ignores the instruction) may still lead its note with "Marked against: …". */
function stripRubricFromNote(note) {
  const s = String(note || '').trim();
  const i = s.indexOf('Marked against');
  if (i < 0) return s;
  const before = s.slice(0, i).trim();
  const after = s.slice(i);
  // the rubric list ends at the first sentence break followed by a capitalised word, or a newline
  const m = after.match(/\.(?=\s+[A-Z])|\n/);
  const rest = m ? after.slice(m.index + 1).trim() : '';
  return (before + ' ' + rest).trim();
}

const TICK = /^\s*(✓|✔)\s*/;
const CROSS = /^\s*(×|✗|✘|x(?=\s))\s*/;
const HALF = /^\s*½\s*/;
function fixGlyph(ann, step) {
  const a = String(ann || '').trim();
  const awarded = Number(step.marksAwarded) || 0;
  const deducted = (Number(step.marksDeducted) || 0) > 0;
  const lost = deducted || ['incorrect', 'missing', 'unattempted'].includes(step.status);
  if (TICK.test(a) && lost) return a.replace(TICK, awarded > 0 ? '½ ' : '× ');
  if (CROSS.test(a) && step.status === 'correct' && !deducted) return a.replace(CROSS, '✓ ');
  // GRADER-CORE-1 PR-2b: ½ and × agree with the marks too — a "½" (a deduction) on a step that
  // lost nothing, and a "×" (everything lost) on a step that kept marks, contradict the mark shown.
  if (HALF.test(a) && step.status === 'correct' && !deducted) return a.replace(HALF, '✓ ');
  if (CROSS.test(a) && awarded > 0 && step.status === 'partial') return a.replace(CROSS, '½ ');
  return a;
}

/* ── C3 · P0 — "student working" that is really the stored marking scheme ────────
   OR-LIVE R5 (production, 2026-10-05): a Chapter Test photo answered ONLY Q11, and the grader
   returned full marks for eight unanswered questions, their "student working" written from
   the marking scheme the request carries. Two deterministic defences run after the model:
     1. where the server KNOWS a question had no answer input (no photo, no typed text — every
        transport except one document for the whole set), it is UNATTEMPTED, whatever the
        model returned;
     2. a credited step whose `studentWork` reproduces the stored scheme NEAR-VERBATIM — the
        scheme's mark brackets ("[1 mark]"), or its own prose — is not on the page.
   ⚠ CALIBRATED ON THE GOLDEN SET, AND ITS LIMIT IS STATED: a correct student writes the
   scheme's MATHEMATICS (golden genuine lines reach 4-gram containment 1.00 against their
   scheme), so mathematics overlap can never be the signal. The detector fires only on scheme
   PROSE (≥ 4 distinct scheme-only words) at ≥ 0.85 containment, or on a mark bracket — no
   golden genuine line trips it. A PARAPHRASED scheme (what R5 actually returned) scores below
   that and is caught only by the prompt rule and, where it applies, defence 1. */
const SCHEME_COPY_STOP = new Set('that this with from then have into each which their there where when what will shall must should also both such than more less only some same given find show hence therefore thus value values answer correct number numbers equal equals since because step steps write writes written using used method required following question part total marks mark the and for are'.split(' '));
const MARK_BRACKET = /\[\s*(?:\d+(?:\.\d+)?|½)\s*(?:marks?)?\s*\]/i;
const words4 = (s) => normText(s).match(/[a-z]{4,}/g) || [];
function gramContainment(a, b) {
  const n = (s) => String(s || '').normalize('NFKC').toLowerCase().replace(/[×·]/g, 'x').replace(/[−–—]/g, '-')
    .replace(/\[[^\]]*marks?\]/g, '').replace(/[^a-z0-9=+\-/^x.]/g, '');
  const A = n(a);
  const B = n(b);
  if (A.length < 4) return 0;
  const set = new Set();
  for (let i = 0; i + 4 <= B.length; i += 1) set.add(B.slice(i, i + 4));
  let total = 0;
  let hit = 0;
  for (let i = 0; i + 4 <= A.length; i += 1) { total += 1; if (set.has(A.slice(i, i + 4))) hit += 1; }
  return total ? hit / total : 0;
}
/** Does this line of "student work" reproduce the stored scheme rather than the page?
 *  HOTFIX-1: ONLY the STORED marking scheme / solution the request carried (bank questions) is
 *  compared — never a model-generated solution from the scheme-first cache (core.cjs marks it
 *  `_schemeGenerated`): a correct answer in textbook words matches a generated solution by
 *  construction (live 2026-10-06, owner paper Q8, a correct 2/2 zeroed in 1 of 2 runs). */
function copiesScheme(work, q) {
  const w = String(work || '').trim();
  const storedSteps = q && q._schemeGenerated ? [] : (Array.isArray(q.solutionSteps) ? q.solutionSteps : []);
  const schemeText = [...storedSteps, q.finalAnswer || ''].join(' ');
  if (!w || !schemeText.trim()) return false;
  // a TYPED answer is on the page by definition: a line found in it is the student's own
  if (String(q.textAnswer || '').trim() && gramContainment(w, q.textAnswer) >= 0.8) return false;
  if (MARK_BRACKET.test(w) && MARK_BRACKET.test(schemeText)) return true;
  const qWords = new Set(words4(q.questionText));
  const schemeOnly = new Set(words4(schemeText).filter((x) => !qWords.has(x) && !SCHEME_COPY_STOP.has(x)));
  const shared = new Set(words4(w).filter((x) => schemeOnly.has(x)));
  return shared.size >= 4 && gramContainment(w, schemeText) >= 0.85;
}

/* ── C3 · P0 — INVENTORY FIRST (controller decision D23) ─────────────────────────
   On ONE uploaded document for the whole set the server cannot know which questions were
   answered, so the model lists — BEFORE grading, in the same call — every question whose
   answer it can see on each page, with that answer's first line quoted (core.cjs
   pageInventoryOf). The grade is then held to that commitment: a question the inventory
   does not list, or whose quoted first line is not in its own studentWork, is UNATTEMPTED
   (no marks, no type). Matching is deliberately tolerant of the model's two transcriptions
   of the same handwriting (labels "Q3." / "Ans:" / "(i)" stripped, spacing and quote marks
   ignored, and EITHER ≥ 0.6 of the line's 4-grams OR ≥ 0.6 of its words present, so a
   reordered transcription still matches), because the cost of a miss here is a real answer
   zeroed; a line too short to quote (an option letter) is presence-only. */
const ANSWER_LABEL = /^\s*(?:(?:q(?:uestion)?|que?s)\s*\.?\s*(?:no\.?\s*)?\d+[a-z]?\s*[.):\-]*|\d{1,2}[a-z]?\s*(?:\.(?!\d)|\))|\(?\s*(?:[ivx]+|[a-h])\s*\)|(?:ans(?:wer)?|sol(?:ution)?|soln)\b\s*[.:\-]*)\s*/i;
function stripAnswerLabel(s) {
  let t = String(s == null ? '' : s).trim();
  for (let i = 0; i < 4; i += 1) {
    const m = t.match(ANSWER_LABEL);
    if (!m || !m[0]) break;
    t = t.slice(m[0].length);
  }
  return t.trim();
}
const compactText = (s) => String(s == null ? '' : s).normalize('NFKC').toLowerCase()
  .replace(/[×·∙]/g, 'x').replace(/[−–—]/g, '-').replace(/[\s"'“”‘’`]/g, '');
/* The model may transcribe the SAME handwriting once in LaTeX and once in Unicode — live,
   2026-10-05 (CP02-Q06, acceptance runs 2-3): inventory "\alpha + \beta = -(-8)/2 = 4, \quad
   \alpha\beta = 5/2" vs studentWork "α + β = -(-8)/2 = 4, αβ = 5/2", which zeroed a fully correct
   answer. Both sides are brought to one notation before they are compared. */
const LATEX_SYMBOLS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', phi: 'φ', omega: 'ω',
  Delta: 'Δ', Omega: 'Ω', Sigma: 'Σ', times: '×', cdot: '·', div: '÷', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠',
  sqrt: '√', infty: '∞', circ: '°', degree: '°', therefore: '∴', rightarrow: '→', to: '→', approx: '≈', angle: '∠', triangle: '△', perp: '⊥',
};
function delatex(s) {
  let t = String(s == null ? '' : s);
  if (!t.includes('\\')) return t;
  for (let k = 0; k < 3; k += 1) t = t.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)');
  t = t.replace(/\\(?:text|mathrm|mathbf|operatorname)\s*\{([^{}]*)\}/g, '$1');
  t = t.replace(/\\(?:left|right|displaystyle)\b/g, '');
  t = t.replace(/\\(?:quad|qquad|[,;:! ])/g, ' ');
  t = t.replace(/\\([A-Za-z]+)/g, (m, name) => (Object.prototype.hasOwnProperty.call(LATEX_SYMBOLS, name) ? LATEX_SYMBOLS[name] : name));
  t = t.replace(/\^\{([^{}]*)\}/g, '^$1').replace(/_\{([^{}]*)\}/g, '$1').replace(/[{}]/g, '');
  return t.replace(/\(([^()\s]{1,3})\)\/\(([^()\s]{1,3})\)/g, '$1/$2');
}
/** Is the inventory's quoted first line in the question's own studentWork? */
function firstLineInWork(lineRaw, workRaw) {
  const SUPER = { '²': '^2', '³': '^3' };
  const norm = (s) => delatex(s).replace(/[²³]/g, (c) => SUPER[c]);
  const line = norm(lineRaw);
  const work = norm(workRaw);
  const l = stripAnswerLabel(line);
  if (compactText(l).length < 4) return true; // nothing quotable (an option letter, a bare label)
  const w = compactText(work);
  if (w.includes(compactText(l))) return true;
  if (gramContainment(l, work) >= 0.6) return true;
  // word bag: the line's significant words (≥ 3 letters, or carrying a digit), in any order
  const tokens = String(l).normalize('NFKC').toLowerCase().replace(/[−–—]/g, '-')
    .split(/[\s,;:!?()[\]{}"'“”‘’`=+]+/).map((x) => x.replace(/^[.\-]+|[.\-]+$/g, ''))
    .filter((x) => x.length >= 3 || /\d/.test(x));
  if (tokens.length < 2) return false;
  return tokens.filter((x) => w.includes(compactText(x))).length / tokens.length >= 0.6;
}
/** 'notInInventory' | 'firstLineNotInWork' | null (the grade may stand).
 *  GRADER-CORE-1 PR-2b: an OBJECTIVE question listed in the inventory is held to PRESENCE only.
 *  Its answer step quotes the declared option (OBJECTIVE_PROMPT), not the working before it, so
 *  a first-line test cannot pass — live 2026-10-05 (CP04-Q01, v2 run 3): "Favourable: (1,1) …"
 *  listed, studentWork "Ans: (B)", and an answered MCQ came back "No answer to this question was
 *  found on your page". */
function inventoryVerdict(inventory, steps, raw, opts = {}) {
  if (!inventory || typeof inventory !== 'object') return null;
  if (inventory.present !== true) return 'notInInventory';
  // D38: listed, but only as a BLANK answer slot ("" or a non-attempt quoted as written) — the
  // student left it: UNATTEMPTED (ruling 7), unlike a question not found at all (not graded).
  const all = Array.isArray(inventory.firstLines) ? inventory.firstLines : [];
  if (all.length > 0 && all.every((l) => !String(l).trim() || nonAttemptText(l) === 'phrase')) return 'blankInInventory';
  if (opts.objective === true) return null;
  const lines = (Array.isArray(inventory.firstLines) ? inventory.firstLines : []).filter((l) => compactText(stripAnswerLabel(l)).length >= 4);
  if (lines.length === 0) return null;
  // PR-3 (C8 chunks): a CHUNK of a one-document paper writes the page inventory for the WHOLE
  // document but grades only its own questions, quoting only some lines of each — so the
  // first-line test misfires there (live 2026-10-06: 8 of 825 set results, a real 3/3 and a real
  // 4/5 turned into "no answer found"; 0 of 615 on the single-call run). A question LISTED with a
  // quotable first line that the model GRADED with marks keeps its grade. An absent question and a
  // blank slot are decided above (D38); a listed question the model gave nothing keeps the test.
  if (inventory.partial === true && steps.some((s) => (Number(s.marksAwarded) || 0) > 0)) return null;
  const work = steps.map((s) => s.studentWork).concat([String((raw && raw.studentFinalAnswer) || '')]).join('\n');
  return lines.some((l) => firstLineInWork(l, work)) ? null : 'firstLineNotInWork';
}
/** HOTFIX-1: the page inventory CONFIRMS the answer — the question is listed and one of its
 *  quotable first lines (≥ 4 characters after the label) is in its own studentWork. Such a
 *  question is on the page by the model's own prior commitment, so the scheme-copy check never
 *  zeroes it. A presence-only entry (an option letter) does not confirm. */
function inventoryConfirms(inventory, steps, raw) {
  if (!inventory || typeof inventory !== 'object' || inventory.present !== true) return false;
  const lines = (Array.isArray(inventory.firstLines) ? inventory.firstLines : []).filter((l) => compactText(stripAnswerLabel(l)).length >= 4);
  if (lines.length === 0) return false;
  const work = steps.map((s) => s.studentWork).concat([String((raw && raw.studentFinalAnswer) || '')]).join('\n');
  return lines.some((l) => firstLineInWork(l, work));
}

/** GRADING-JOBS-1 J1 (controller decision D13; review C3/§3.4) — THE STABLE CASE. In a one-document
 *  paper graded in chunks, a question's verdict is decided against the UNION of every chunk's page
 *  inventory, which is known only when the LAST chunk settles; that union can flip `every`/`some`
 *  (D43). A question graded by its own chunk is FINAL there only when its OWN chunk's inventory
 *  already settles every inventory test the same way the union will:
 *    • it lists the question (presence cannot be taken away by more lines);
 *    • one of its lines is quotable (≥ 4 characters after the label), NOT a non-attempt phrase, and
 *      found in the question's own studentWork — so `blankInInventory` (an `every`) is already false,
 *      and `firstLineNotInWork` / `inventoryConfirms` (a `some`) are already decided. Adding lines
 *      from other chunks cannot change any of the three.
 *  Anything else is PROVISIONAL until every chunk has settled. `inventory` is THIS chunk's own
 *  {present, firstLines, partial} (null: this chunk's reply carried none — never stable, because
 *  another chunk's inventory can still arrive for the question). */
function inventoryStable(inventory, raw) {
  if (!inventory || typeof inventory !== 'object' || inventory.present !== true) return false;
  const lines = (Array.isArray(inventory.firstLines) ? inventory.firstLines : [])
    .filter((l) => compactText(stripAnswerLabel(l)).length >= 4 && nonAttemptText(l) !== 'phrase');
  if (lines.length === 0) return false;
  const steps = normaliseSteps(raw && raw.annotatedSteps);
  const work = steps.map((s) => s.studentWork).concat([String((raw && raw.studentFinalAnswer) || '')]).join('\n');
  return lines.some((l) => firstLineInWork(l, work));
}

/** A step carries a part label (the SAME test in markGenuinelyUnattempted and omissionsInAttemptedWork). */
const hasPartLabel = (s) => s.part != null;

/* ── D29 (Controller B's ask (1)) — GENUINELY UNATTEMPTED WORK IS "unattempted" ───────
   A part the student did not attempt — left blank, answered only "Don't know" / "DK", or
   struck out with nothing in its place — is the FOURTH STATE (no type, its marks in
   marksLostByType.unattempted). A model sometimes reports it as "missing"/"incorrect" with
   no type, which would land those marks in `untyped`. Two deterministic rules, both
   conservative (a real answer is never reclassified):
     A. a step whose studentWork IS a non-attempt phrase, with no marks, is unattempted;
     B. a PART whose steps are all "missing"/"unattempted" with no work in them (blank or a
        non-attempt phrase only; struck work does not count) is unattempted as a whole. A part with
        a step typed "presentation" is left alone (the model saw a format loss, i.e. work).
        Unlabelled steps form one group only when the question has no labelled part at all.
   A "missing" step inside ATTEMPTED work (an exam-technique loss — a conclusion, a unit, a
   formula line) is untouched: it stays "missing", typed "presentation" by the model. */
const NON_ATTEMPT_PHRASES = new Set([
  'dont know', 'don t know', 'do not know', 'i dont know', 'i don t know', 'i do not know', 'didnt know', 'didn t know',
  'dk', 'no idea', 'not attempted', 'unattempted', 'not answered', 'no answer', 'blank', 'left blank', 'skip', 'skipped', 'not done',
  'blank page', 'nothing written', 'no work', 'no working', 'empty', 'null',
]);
function nonAttemptText(s) {
  const raw = String(s == null ? '' : s).trim();
  // Nothing written. (A bare option "(c)" or a part label is NOT nothing: it is never read as blank.)
  if (!raw || /^\[\s*blank\s*\]$/i.test(raw) || /^[-–—?.]+$/.test(raw)) return 'empty';
  const t = stripAnswerLabel(raw).normalize('NFKC').toLowerCase()
    .replace(/[’‘'`"“”[\](){}.!?,:;\-–—_/\\]/g, ' ').replace(/\s+/g, ' ').trim();
  return t && NON_ATTEMPT_PHRASES.has(t) ? 'phrase' : null;
}
/* MISSING-TYPE-1 review item 3 — a MODEL PLACEHOLDER for absent work ("Not shown", "(no working shown)", "Working not
   shown", "Not written", "—") is BLANK, exactly like an empty string. One helper for every blank-step check of #1575
   and MISSING-TYPE-1. It is never a STUDENT'S non-attempt ("Don't know", "DK", "no idea"): those stay ruling 7's. */
const ABSENT_WORK = new Set([
  'not shown', 'no working shown', 'working not shown', 'working is not shown', 'steps not shown', 'step not shown', 'not written',
  'no working', 'no work', 'no work shown', 'nothing written', 'blank', 'left blank', 'not provided', 'not given', 'omitted',
  'missing', 'not attempted', 'unattempted', 'not answered', 'no answer', 'empty', 'null', 'none', 'n a', 'na', 'not done',
]);
// GRADER-TYPE-1 (U2a): a model placeholder for a blank asked-for REASON. Read ONLY on a missing/unattempted step (below),
// and not at all under GRADER_TYPE_1_DISABLED=1.
const REASON_PLACEHOLDERS = new Set(['reason not given', 'no reason given', 'reason not stated', 'reason not written', 'not justified', 'no justification']);
// Review round 2: the placeholder words are read ONLY on a step the MODEL reported absent ("missing" / "unattempted").
// On any other step they may be the student's own answer (a wrong "None" on a working step): only truly empty is blank.
const PLACEHOLDER_STATUSES = new Set(['missing', 'unattempted']);
// withReasonPlaceholders: ONLY the post-mark, type-only passes (omissionsInAttemptedWork, settleUntypedLosses, typeBlankAskedReasons) pass true.
// workingNotShown runs BEFORE the marks are final and tags a step out of the exam-technique cap, so it must never see a placeholder (a mark leak).
function isBlankWork(text, status, withReasonPlaceholders = false) {
  if (nonAttemptText(text) === 'empty') return true;
  if (!PLACEHOLDER_STATUSES.has(status)) return false;
  const t = String(text == null ? '' : text).normalize('NFKC').toLowerCase()
    .replace(/[’‘'`"“”[\](){}.!?,:;\-–—_/\\]/g, ' ').replace(/\s+/g, ' ').trim();
  return !t || ABSENT_WORK.has(t) || (withReasonPlaceholders && REASON_PLACEHOLDERS.has(t) && process.env.GRADER_TYPE_1_DISABLED !== '1');
}
function toUnattempted(s) {
  s.status = 'unattempted';
  s.marksAwarded = 0;
  s.mistakeType = null;
  s.isDeparture = false; s.departureKind = null; s.isReturn = false;
  s.correctedWorking = null;
  s.marksDeducted = half(Math.max(s._available, s.marksDeducted));
}
/** Reclassifies, in place, the steps of genuinely unattempted work. Returns the count. */
function markGenuinelyUnattempted(steps) {
  let n = 0;
  const live = steps.filter((s) => s.status !== 'withdrawn');
  // A — an explicit non-attempt phrase that earned nothing.
  for (const s of live) {
    if (s.status !== 'unattempted' && !(s.marksAwarded > 0) && s.studentWork && nonAttemptText(s.studentWork) === 'phrase') { toUnattempted(s); n += 1; }
  }
  // B — a part with no work in it at all.
  const anyLabelled = live.some(hasPartLabel);
  const groups = new Map();
  for (const s of live) {
    const k = partKey(s.part);
    if (k === '' && anyLabelled) continue;
    (groups.get(k) || groups.set(k, []).get(k)).push(s);
  }
  for (const g of groups.values()) {
    // "incorrect" is never reclassified here: the model saw something wrong (a bare wrong
    // answer it did not quote is still an attempt — checkSolution.test.cjs §4.1).
    const blank = g.every((s) => nonAttemptText(s.studentWork) !== null && !(s.marksAwarded > 0)
      && ['missing', 'unattempted'].includes(s.status) && s.mistakeType !== 'presentation');
    if (!blank) continue;
    for (const s of g) if (s.status !== 'unattempted') { toUnattempted(s); n += 1; }
  }
  return n;
}

/* ── GRADER-QUALITY-1 (D1) — AN OMISSION INSIDE AN ATTEMPTED ANSWER IS NOT "NOT ATTEMPTED" ──
   Live 4 and 5 Nov 2026 (Answer Checker multi, WS-M-MIX-02, the owner's student's paper of 3 Nov):
   Q15 ("12th week" stated and verified, the inequality aₙ < 1000 not shown) came back with that step
   "unattempted" on BOTH runs, so the scorecard said "Not attempted" for an answered question and MI lost the
   exam-technique signal; Q24(i) (BP, CQ written, the asked-for reason blank) did the same on 4 Nov.
   "unattempted" is a question or PART with NO attempt (rules.cjs UNATTEMPTED; owner, 5 Oct 2026,
   DECISION_LOG:1445 "Not attempted its own state, never a mistake"); R1 (5 Oct 2026, DECISION_LOG:1478):
   "a 'missing' step the grader TYPED keeps its type + MI entry (a CBSE exam-technique deduction)".
   RUNS AFTER EVERY MARK IS FINAL (after 7b): it changes a status and a type, NEVER a mark. It flips a step
   ONLY to "missing" + exam technique; in every other case the step stays exactly as the model reported it
   (a missing step with no type would be shown as Not attempted AND counted as a new MI entry by the client
   — src/lib/mistakeDisplay.ts — so an untyped flip is never made). Every condition must hold:
     - a SUBJECTIVE question; the step's own work is EMPTY ("I don't know this part" is left alone);
     - the step's own description names no part ("part (ii)", "(b)", "ii)");
     - where it is unlabelled: no step carries a part label, the question text is a REAL question
       (isRealQuestionText — an Answer Checker question that exists only in the photo is not), and the text
       shows no sub-parts ("(i)", "i)", "i.", "a)", "1." …);
     - ATTEMPTED work (status correct / partial / incorrect — never "missing") of the SAME part comes BEFORE
       it — a skipped FIRST deliverable ("name the gas evolved and the type of reaction": gas blank,
       reaction answered) is never a mistake — AND EITHER
         (a) WORKING NOT SHOWN: attempted work of the part also comes AFTER it (a gap: Q15), OR
         (b) PROOF OF KNOWLEDGE (owner ruling 5 Nov 2026 ~08:45, superseding the earlier "a blank asked-for
             reason is exam technique"): its description names a reason / justification / verification /
             inequality / condition / theorem / property AND the model's knowledgeEvidence quote is found in
             ANOTHER correct/partial step of the question (knowledgeProven). A blank tells us what is missing,
             not why: MI never guesses — without that proof the step stays as the model reported it;
     - no step of the part is wrong or typed conceptual / calculation / silly;
     - the answer's exam-technique loss INCLUDING it stays within the A17 ruling B cap (1 mark; ½ on a
       1-mark answer), each step counted at the larger of its lost marks and its deduction.
   The SAME proof is required of a blank reason step the MODEL typed exam technique itself: without it the
   step becomes `unattempted`, untyped (the fourth state) — never upgraded to anything else.
   Owner key owner-anomaly-02 Q22 ("State the F2 phenotypic and genotypic ratio", genotypic not written)
   stays an UNATTEMPTED PART (expected-key.md row 22) — the differential vs trunk found that case. */
const SUB_PART_MARKER = /\(\s*(?:i{1,3}|iv|vi?|[a-d])\s*\)|(?:^|[\s:;,.])(?:i{1,3}|iv|vi?|[a-d])[.)](?=\s)|(?:^|\s)[1-9][.)](?=\s)/im;
const PART_NAMED = /\bpart\b|\(\s*(?:i{1,3}|iv|vi?|[a-d])\s*\)|(?:^|\s)(?:i{1,3}|iv|vi?|[a-d])[.)](?=\s|$)/i;
const JUSTIFICATION_STEP = /\b(?:reason\w*|justif\w*|verif\w*|inequalit\w*|conditions?|theorem|propert(?:y|ies))\b/i;
// The owner ruling's own words — a blank REASON / JUSTIFICATION / VERIFICATION step the model typed itself.
const KNOWLEDGE_STEP = /\b(?:reason\w*|justif\w*|verif\w*)\b/i;
const ATTEMPTED_STATUSES = new Set(['correct', 'partial', 'incorrect']);
/* MISSING-TYPE-1 review items 1–2 — an item the QUESTION ASKS FOR is a deliverable, whatever the step is called:
   "State the formula for the nth term … and find the 10th term" makes a blank "State the formula" step an asked
   deliverable (Not attempted), not working not shown; "Solve … and verify your answer" makes a blank "Verify by
   substitution" step one, even between two right lines. Read from the question's own instruction clauses
   (state / write / name / give / define / draw / verify / justify / mention / list …) against the step's description. */
const ASK_CLAUSE = /\b(?:state|write(?:\s+down)?|name|give|giving|define|draw|mention|list|verify|justify|prove|show\s+that)\b[^.?;!]*/gi;
const DELIVERABLE_NOUNS = [
  ['formula', /\bformula/i], ['definition', /\bdefin/i], ['law', /\blaws?\b/i], ['rule', /\brules?\b/i], ['theorem', /\btheorem/i],
  ['principle', /\bprinciple/i], ['statement', /\bstat(?:e|ement)\b/i], ['reason', /\breason/i], ['verify', /\bverif/i],
  ['justify', /\bjustif/i], ['diagram', /\b(?:diagram|figure|graph|sketch)/i], ['ratio', /\bratios?\b/i], ['equation', /\bequation/i],
];
function askedByQuestion(description, questionText) {
  const desc = String(description || '');
  const clauses = String(questionText || '').match(ASK_CLAUSE) || [];
  if (!clauses.length) return false;
  return DELIVERABLE_NOUNS.some(([noun, re]) => re.test(desc) && clauses.some((c) => re.test(c) && (noun !== 'statement' || /\bstatement\b/i.test(c))));
}
const ENFORCE_EVIDENCE_ON_MODEL_TYPING = true;
const normEvidence = (t) => String(t == null ? '' : t).normalize('NFKC').toLowerCase().replace(/[−–—]/g, '-').replace(/\s+/g, ' ').trim();
// A skipped diagram / figure / graph is a deliverable of its own, never "working not shown" (delta review nit).
const DIAGRAM_STEP = /\b(?:diagram|figure|graph|sketch)s?\b/i;
// "BP = 10 m": a bare value — it shows a result, not that the student knows the idea behind it.
const BARE_VALUE = /^[a-z][a-z0-9 ]* ?= ?-?[\d.]+ ?(?:[a-z]{1,3}\d?)?$/;
/** The model's knowledgeEvidence PROVES the student knows the blank step's idea (owner ruling 5 Nov 2026), ALL of:
 *  at least 10 normalised characters; not a bare value; at least one word (4+ letters) or a relation between
 *  two or more named quantities ("CD = CR + DR"); NOT found in the question text (a restated "Show that …" is the
 *  question, not the student's knowledge); and found VERBATIM (normalised) in a correct/partial step that is in
 *  ANOTHER part, or LATER in the same part — never the step itself, nor the same part's earlier steps (the
 *  answer the reason justifies). */
function knowledgeProven(u, live, questionText, reasonGate = false) {
  const ev = normEvidence(u._knowledgeEvidence);
  // reasonGate (GRADER-TYPE-1, asked reasons only): the word / length tests are replaced by reasonEvidenceStatesPrinciple (any script,
  // short symbolic relations such as "OA ⊥ AT"); the quote must still be non-bare, not the question's own words, and in another step.
  if (ev.replace(/\s/g, '').length < (reasonGate ? 5 : 10) || (!reasonGate && BARE_VALUE.test(ev))) return false;
  if (!reasonGate) {
    const names = ev.match(/[a-z]+/g) || [];
    if (!(names.some((w) => w.length >= 4) || (names.length >= 3 && /[=<>≤≥]/.test(ev)))) return false;
  }
  const nq = normEvidence(questionText);
  if (nq && (nq.includes(ev) || nq.replace(/\s/g, '').includes(ev.replace(/\s/g, '')))) return false;
  // reasons: compare with the filler ("Given:", "(given)", "degrees") dropped on both sides — a restated premise is the question, not knowledge
  if (reasonGate) { const sq = reasonSquash(u._knowledgeEvidence); if (sq && reasonSquash(questionText).includes(sq)) return false; }
  const at = live.indexOf(u);
  return live.some((s) => s !== u && (s.status === 'correct' || s.status === 'partial')
    && (partKey(s.part) !== partKey(u.part) || live.indexOf(s) > at)
    && normEvidence(s.studentWork).includes(ev));
}
/* GRADER-TYPE-1 (probe T1-Q25-REASON-BLANK, 22 Nov 2026): for a blank asked-for REASON, evidence must show the PRINCIPLE, not merely
   the same RESULT. Paid replies typed such a loss `presentation` with knowledgeEvidence = the student's part (ii) line
   "LCM = 2^3 x 3^2 x 5 x 7 = 8 x 9 x 35 = 2520" (a later part, so knowledgeProven accepted it): it is a calculation that repeats the
   part (i) result, it says nothing of WHY. A principle is STATED (a word of 4+ letters: "product of the highest powers ...") or APPLIED
   as a relation between two or more named quantities ("AB + CD = BC + DA", "CD = CR + DR = 12 + 6"). A quote that is a calculation on
   ONE name — no stating word, no second quantity — is a result, not proof. The quote must also not sit in the answer step(s) the reason belongs to. Structured fields only; never
   comment prose. GRADER_TYPE_1_DISABLED=1 restores knowledgeProven unchanged. */
const REASON_FILLER = new Set(['hence', 'therefore', 'thus', 'so', 'since', 'then', 'now', 'ans', 'answer', 'required', 'number', 'value', 'total', 'final', 'least',
  'is', 'are', 'the', 'of', 'we', 'get', 'gives', 'find', 'from', 'with', 'given', 'that', 'this', 'each', 'also', 'here', 'have', 'must', 'need', 'needs',
  'hoga', 'hai', 'tha', 'correct', 'clearly', 'obviously', 'proved', 'verified', 'which', 'lhs', 'rhs',
  'cm', 'mm', 'km', 'kg', 'sec', 'units', 'metre', 'metres', 'meter', 'meters', 'degree', 'degrees', 'second', 'seconds', 'litre', 'litres',
  'volt', 'volts', 'ohm', 'ohms', 'watt', 'watts', 'joule', 'joules', 'newton', 'newtons']);
const EVIDENCE_WORD = /[\p{L}\p{M}]+/gu;
// a NAMED CBSE theorem / criterion is a stated reason on its own ("(By BPT)" is accepted by the marking schemes)
const NAMED_THEOREM = /(?<![\p{L}])(?:bpt|aa|sas|sss|asa|aas|rhs|cpct|pythagoras)(?![\p{L}])/u;
const CLAUSE_SPLIT = /[,;:∴()]|(?<![\p{L}])(?:since|as|because|so|hence|by|taking)(?![\p{L}])/u;
const UNIT_AFTER_NUMBER = /(?<=\d)(?:\s*[\p{L}°]{1,3}\d?(?![\p{L}\p{N}])(?:\s*\/\s*\p{L}{1,3})?)+/gu;
/** Normal form of a quote for the reason tests: lower-case, ⟂ -> ⊥, || -> ∥, "x" between digits -> ×. */
const reasonForm = (t) => normEvidence(t).replace(/⟂/g, '⊥').replace(/\|\|/g, '∥').replace(/(?<=\d)\s*x\s*(?=\d)/g, ' × ')
  .replace(/(?<![\p{L}])(?:\p{L}\.){2,}/gu, (m) => m.replace(/\./g, ''));   // "B.P.T." -> "bpt"
const dropFiller = (t) => t.replace(EVIDENCE_WORD, (w) => (REASON_FILLER.has(w) ? ' ' : w));
/** A parenthesised remark with a word in it ("(given)", "(from figure)", "(with prime factors)") is annotation, not the student's reason. */
function dropRemarks(t) {
  let prev;
  do { prev = t; t = t.replace(/\((?:[^()]|\([^()]*\))*\)/g, (m) => (/[\p{L}]{4,}/u.test(m) ? ' ' : m)); } while (t !== prev);
  return t;
}
/** The quote with filler dropped and punctuation gone — to compare it with the question text. */
const reasonSquash = (t) => dropFiller(reasonForm(t)).replace(/[^\p{L}\p{N}=<>≤≥⊥∥~→]/gu, '');
/** STATED: at least two distinct content words (Latin 4+ letters, non-Latin 2+) that are neither the label of the result (the LAST clause
 *  before the first "=") nor in the question text; OR a named CBSE theorem. APPLIED: a relation (= < > ≤ ≥ ⊥ ∥ ~ →) with a letter-named
 *  quantity on at least two sides. Unit letters after a number, filler, units and parenthesised remarks are dropped first; a bare value is
 *  never proof. A lone label beside a worked-out number is a result. */
function reasonEvidenceStatesPrinciple(rawEv, questionText) {
  const base = reasonForm(rawEv);
  // "LHS = RHS" is a restatement, not the right-hand-side criterion: RHS counts as a theorem only where LHS is not also named
  if (NAMED_THEOREM.test(/(?<![\p{L}])lhs(?![\p{L}])/u.test(base) ? base.replace(/(?<![\p{L}])rhs(?![\p{L}])/gu, ' ') : base)) return true;
  const clean = dropRemarks(base);
  const eq = clean.indexOf('=');
  const lastClause = eq >= 0 ? clean.slice(0, eq).split(CLAUSE_SPLIT).pop() : '';
  const label = new Set(lastClause.match(EVIDENCE_WORD) || []);
  const s2 = dropFiller(clean.replace(UNIT_AFTER_NUMBER, ' '));
  if (/^[\p{L}∠][\p{L}\p{N} ]* ?= ?-?[\d.]+$/u.test(s2.replace(/\s+/g, ' ').trim())) return false;
  const inQuestion = new Set(normEvidence(questionText).match(EVIDENCE_WORD) || []);
  const words = new Set((s2.match(EVIDENCE_WORD) || []).filter((w) => !label.has(w) && !inQuestion.has(w) && (/\p{Script=Latin}/u.test(w) ? w.length >= 4 : w.length >= 2)));
  if (words.size >= 2) return true;
  // one relation, two letter-named sides — a list of separate facts ("x = 2, y = 3", "AE = 3 cm, EC = 2 cm") is not a relation
  return s2.split(/[,;]/).some((cl) => cl.split(/[=<>≤≥⊥∥~→]/).filter((side) => /\p{L}/u.test(side)).length >= 2);
}
function isAskedReasonStep(u) {
  const d = String(u.description || '');
  return u._omittedAsk === 'reason' || (REASON_STEP.test(d) && !NOT_A_REASON_STEP.test(d));
}
function reasonKnowledgeProven(u, live, questionText) {
  if (process.env.GRADER_TYPE_1_DISABLED === '1') return knowledgeProven(u, live, questionText);
  // the stricter test only where the QUESTION asks for a reason (a photo-only question relies on the model's omittedAsk flag); else trunk
  const qt = String(questionText || '');
  const asked = REASON_ASKED.test(qt) || (u._omittedAsk === 'reason' && !isRealQuestionText({ questionText: qt }));
  if (!asked) return knowledgeProven(u, live, questionText);
  if (!knowledgeProven(u, live, questionText, true) || !reasonEvidenceStatesPrinciple(u._knowledgeEvidence, qt)) return false;
  // the quote must not be the answer the reason belongs to: an earlier step of the SAME part that carries it
  const ev = normEvidence(u._knowledgeEvidence);
  const at = live.indexOf(u);
  return !live.some((s) => s !== u && partKey(s.part) === partKey(u.part) && live.indexOf(s) < at && normEvidence(s.studentWork).includes(ev));
}
function omissionsInAttemptedWork(steps, { q, totalMarks, only = null }) {
  let n = 0;
  const live = steps.filter((s) => s.status !== 'withdrawn');
  const anyLabelled = live.some(hasPartLabel);
  const questionText = String((q && (q.questionText || q.question)) || '');
  const realQuestion = isRealQuestionText({ ...(q || {}), questionText });
  const attempted = (s) => ATTEMPTED_STATUSES.has(s.status);
  const lostOf = (s) => half(Math.max(0, (s._available || 0) - s.marksAwarded, Number(s.marksDeducted) || 0));
  const cap = examTechniqueCap(totalMarks);
  const sides = (u) => {
    const at = live.indexOf(u);
    const group = live.filter((s) => s !== u && partKey(s.part) === partKey(u.part));
    return { group, before: group.some((s) => live.indexOf(s) < at && attempted(s)), after: group.some((s) => live.indexOf(s) > at && attempted(s)) };
  };
  // (b) for the MODEL'S OWN typing: a blank reason step typed exam technique needs the same proof, unless it
  // is working not shown (a gap). Without it the type is withdrawn; status and marks are untouched.
  // ON (owner approval, option B): on the stored golden replies it fires on GS-M22-a only (a blank "verify your
  // answer", typed presentation by the model; the examiner key says no type). truth.cjs C05 exempts the
  // step-level fourth state; the PR2-accept PARM7 bodies are re-baselined under g-knowledge-evidence-1.
  // MISSING-TYPE-1: `only` (a Set) re-runs the flip below for the steps settleUntypedLosses just made
  // "unattempted" — the model-typing pass already ran, so it is skipped.
  if (ENFORCE_EVIDENCE_ON_MODEL_TYPING && !only) for (const s of live) {
    if (s.status !== 'missing' || s.mistakeType !== 'presentation' || !isBlankWork(s.studentWork, s.status, true)) continue;
    if (s._stateSymbols) continue; // GRADER-HALFMARK-1 R2: the equation is written; only its state symbols are missing
    // delta review item 2 (the MINIMUM fix): a step still holding marks — the model's own, or given back by the
    // exam-technique cap (capExamTechnique, step 5, runs BEFORE this) — keeps the model's typing, as on trunk, so
    // an "unattempted" step never holds marks. (Deciding the evidence before the cap would LOWER marks: owner
    // follow-up GRADER-EVIDENCE-BEFORE-CAP, not built.)
    if (s.marksAwarded !== 0 || s._etCapped) continue;
    // MISSING-TYPE-1 review item 1: an item the QUESTION ASKS FOR ("State the formula …") needs the same proof as a reason.
    if (!KNOWLEDGE_STEP.test(String(s.description || '')) && !askedByQuestion(s.description, questionText)) continue;
    const { before, after } = sides(s);
    // MISSING-TYPE-1 review item 2: a gap exempts it only when the question did not ASK for it.
    if (before && after && !askedByQuestion(s.description, questionText)) continue;
    // no proof → the fourth state, as the examiner key GS-M22-a reads it ("a requested sub-task left wholly
    // unattempted → no mistake type"): `unattempted`, untyped. Marks are untouched (they are final here).
    if (!(isAskedReasonStep(s) ? reasonKnowledgeProven : knowledgeProven)(s, live, questionText)) { s.status = 'unattempted'; s.mistakeType = null; n += 1; }
  }
  for (const u of live) {
    if (only && !only.has(u)) continue;
    if (u.status !== 'unattempted' || u.marksAwarded > 0 || !isBlankWork(u.studentWork, u.status, true)) continue;
    if (PART_NAMED.test(String(u.description || '')) || DIAGRAM_STEP.test(String(u.description || ''))) continue;
    if (partKey(u.part) === '' && (anyLabelled || !realQuestion || SUB_PART_MARKER.test(questionText))) continue;
    const { group, before, after } = sides(u);
    const proven = JUSTIFICATION_STEP.test(String(u.description || '')) && (isAskedReasonStep(u) ? reasonKnowledgeProven : knowledgeProven)(u, live, questionText);
    // MISSING-TYPE-1 review item 2: the gap rule (working not shown) is never applied to an item the question ASKS for;
    // only #1575's proof of knowledge can make such a blank exam technique.
    const gap = after && !askedByQuestion(u.description, questionText);
    if (!before || !(gap || proven)) continue;
    if (group.some((s) => s.status === 'incorrect' || ['conceptual', 'calculation', 'silly'].includes(s.mistakeType))) continue;
    const etLost = half(live.filter((s) => s !== u && s.status !== 'unattempted' && s.mistakeType === 'presentation' && countsTowardCap(s) && !s._workingNotShown)
      .reduce((a, s) => a + lostOf(s), 0));
    if (half(etLost + lostOf(u)) > cap) continue;
    u.status = 'missing';
    u.mistakeType = 'presentation';
    n += 1;
  }
  return n;
}

/* ── GRADER-BALANCE-1 · OWNER RULING 5 NOV 2026 · CHEMICAL-EQUATION BALANCING ─────────────────────
   "Grade a little stricter than a CBSE examiner": CBSE schemes give balancing at most ½ per equation
   (often 0), so a REACTION written with the right species and never balanced loses EXACTLY ½, ONCE per
   reaction across the whole answer, never more for balancing alone — and OUTSIDE the exam-technique cap
   (coordinator ruling, 5 Nov 2026). The TYPE follows what the student WROTE:
     (1) wrong species, or a formula / subscript changed to force a balance ⇒ conceptual (the species mark
         follows the scheme — marks untouched here);
     (2) coefficients written but wrong ⇒ calculation;
     (3) correct species left skeletal ⇒ presentation BY DEFAULT; conceptual ONLY when the model quotes
         (balancingEvidence) a DIFFERENT reaction elsewhere on the paper that the reader CONFIRMS the student
         tried and failed to balance (coefficients written, unbalanced, never balanced anywhere).
   A question that PRINTS the skeletal equation ("Balance: …"): the scheme's balancing mark stands (no cap);
   copied back with no coefficients the task was not done ⇒ the step is unattempted (Not attempted).
   EVERY ACTION NEEDS THE PAGE'S VERDICT (strict review of #1584): Science only; a reaction is acted on only
   when chemEquation.cjs READS it and reads EVERY occurrence of that species set in the answer unbalanced (a
   skeletal line followed by its balanced version is balanced work); the model's comment text is never a
   trigger (only a BLOCKER: a species fault named on the same reaction stops the guard). A step is acted on
   when its own work holds the reaction and is equation-only, or when the model TAGGED it (equationFault).
   Steps sharing reactions are one group, charged ½ per reaction in the group: marks are given back down to
   that, and — only where the model tagged the fault but left it uncharged — taken up to it. */
const BALANCING_FAULTS = new Set(['wrong-coefficients', 'not-balanced']);
const SPECIES_FAULTS = new Set(['wrong-species', 'formula-changed']);
function equationFaultOf(v) {
  const t = String(v == null ? '' : v).trim().toLowerCase();
  return R.EQUATION_FAULTS.includes(t) ? t : null;
}
// BLOCKERS only: the model says a SPECIES / formula is wrong (case (1) — the balancing guard keeps out).
const SPECIES_FAULT = /\b(?:incorrect|wrong|invalid)\s+(?:chemical\s+|product\s+|reactant\s+)?(?:formula|formulae|formulas|species|reactants?|products?|valency|symbols?)\b|\b(?:formula|formulae|species)\b[^.;,]*\b(?:incorrect|wrong|should\s+be)\b|\bvalency\s+error\b|\binstead\s+of\b|\b(?:subscript|formula)\s+(?:was\s+|is\s+)?(?:changed|altered)\b/i;
const SUBSCRIPT_DIGITS = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
/** The model's comment NAMES a compound the student did not write ("Zinc chloride formula is ZnCl₂"). */
function namesOtherFormula(text, studentFormulas) {
  if (!studentFormulas || studentFormulas.size === 0) return false;
  const tokens = String(text == null ? '' : text).normalize('NFKC').replace(/[₀-₉]/g, (d) => SUBSCRIPT_DIGITS[d] || d)
    .match(/[A-Z][A-Za-z0-9()]*/g) || [];
  return tokens.some((t) => {
    const atoms = atomsOf(t);
    return atoms && Object.values(atoms).reduce((a, b) => a + b, 0) >= 2 && !studentFormulas.has(t);
  });
}
const SCIENCE_SUBJECT = /\b(?:science|chemistry|physics|biology)\b/i;
const reactionKey = (e) => [...e.left].sort().join('+') + '>' + [...e.right].sort().join('+');
// A step whose work is the equation(s) alone (a label, a short remark or "(balanced)" around it): its loss is the
// equation's. A step that also carries prose may have lost marks for that prose — acted on only when TAGGED.
function equationOnly(work) {
  const rest = String(work || '').replace(/\([^()]*\)/g, ' ').replace(/[A-Z][A-Za-z0-9()[\]·.]*/g, ' ');
  return (rest.match(/[a-z]{4,}/g) || []).length <= 3;
}
/** balancingEvidence PROVES inability (case (3) → conceptual), ALL of: ≥10 normalised characters, not a bare value,
 *  not in the question text, not in this group's own work; the reader reads the QUOTE as ONE equation of a DIFFERENT
 *  reaction, unbalanced WITH coefficients written; that reaction is balanced NOWHERE in the student's work; and the
 *  quote is found verbatim in another step of this question or of another question of the same reply. The model's
 *  tags are never evidence. */
function inabilityProven(ev0, groupKeys, groupWork, allWork, questionText) {
  const ev = normEvidence(ev0);
  if (ev.replace(/\s/g, '').length < 10 || BARE_VALUE.test(ev)) return false;
  const nq = normEvidence(questionText);
  if (nq && nq.replace(/\s/g, '').includes(ev.replace(/\s/g, ''))) return false;
  if (groupWork.some((w) => normEvidence(w).includes(ev))) return false;
  const eqs = readEquations(ev0);
  if (eqs.length !== 1 || eqs[0].balanced || !eqs[0].coefficientsWritten || groupKeys.has(reactionKey(eqs[0]))) return false;
  const k = reactionKey(eqs[0]);
  if (allWork.some((w) => readEquations(w).some((e) => e.balanced && reactionKey(e) === k))) return false;
  return allWork.some((w) => normEvidence(w).includes(ev));
}
function applyBalancingRuling(steps, { q, siblings, subject } = {}) {
  const out = { capped: 0, charged: 0, retyped: 0, unattempted: 0 };
  // Science: the question's / paper's / model's subject says so — or, where none is given (a paper's stored
  // replies predate the per-question subject), the reader itself reads a chemical equation in the answer. A
  // question explicitly Maths is never touched (the reader gives no verdict on a maths line anyway).
  const subj = String(subject || '');
  if (/\bmath/i.test(subj)) return out;
  const live = steps.filter((s) => s.status !== 'withdrawn' && s.status !== 'unattempted');
  // with NO subject only an ARROW makes a chemical equation ("CO = 2OC" in a geometry answer is not one);
  // a Science question keeps "=" as an arrow (delta review of #1584)
  const bySubject = SCIENCE_SUBJECT.test(subj);
  const read = (w) => readEquations(w).filter((e) => bySubject || e.viaArrow);
  if (!bySubject && !live.some((s) => read(s.studentWork).length > 0)) return out;
  const questionText = String((q && (q.questionText || q.question)) || '');
  const lostOf = (s) => half(Math.max(0, (s._available || 0) - s.marksAwarded));
  const eqsOf = new Map(live.map((s) => [s, read(s.studentWork)]));
  const printedKeys = new Set(readEquations(questionText.replace(/[:;,]\s*/g, '\n')).map(reactionKey));
  // every reading of each reaction in the answer, and whether ANY of them balances
  const balancedKeys = new Set();
  const attemptedKeys = new Set();
  for (const [, eqs] of eqsOf) for (const e of eqs) { if (e.balanced) balancedKeys.add(reactionKey(e)); if (e.coefficientsWritten) attemptedKeys.add(reactionKey(e)); }
  const studentFormulas = new Set([...eqsOf.values()].flat().flatMap((e) => e.left.concat(e.right)));
  const speciesBlocked = (t) => SPECIES_FAULTS.has(t._equationFault)
    || (t.status !== 'correct' && (SPECIES_FAULT.test([t.teacherAnnotation, t.correctedWorking].join(' . ')) || namesOtherFormula(t.teacherAnnotation, studentFormulas)));
  // case (1) by the model's tag, on a step whose own work the reader reads: conceptual (marks untouched)
  for (const s of live) {
    if (SPECIES_FAULTS.has(s._equationFault) && lostOf(s) > 0 && eqsOf.get(s).length && s.mistakeType !== 'conceptual') { s.mistakeType = 'conceptual'; out.retyped += 1; }
  }
  // the reactions each step stands for: its own (equation-only, or tagged), or — a TAGGED split "balancing" step
  // with no equation of its own — the nearest earlier step of the same part that holds one
  const keysOf = new Map();
  live.forEach((s, at) => {
    if (SPECIES_FAULTS.has(s._equationFault)) return;
    const tagged = BALANCING_FAULTS.has(s._equationFault);
    let eqs = eqsOf.get(s);
    if (eqs.length && !tagged && !equationOnly(s.studentWork)) return;
    if (!eqs.length && tagged) {
      for (let j = at - 1; j >= 0; j -= 1) {
        if (partKey(live[j].part) !== partKey(s.part)) continue;
        if (eqsOf.get(live[j]).length) { eqs = eqsOf.get(live[j]); break; }
      }
    }
    if (eqs.length) keysOf.set(s, new Set(eqs.map(reactionKey)));
  });
  // groups: steps joined by a shared reaction
  const groups = [];
  for (const [s, keys] of keysOf) {
    const hit = groups.filter((g) => [...keys].some((k) => g.keys.has(k)));
    const g = { keys: new Set(keys), steps: [s] };
    for (const h of hit) { h.keys.forEach((k) => g.keys.add(k)); g.steps.push(...h.steps); groups.splice(groups.indexOf(h), 1); }
    groups.push(g);
  }
  const allWork = live.map((t) => t.studentWork).concat((Array.isArray(siblings) ? siblings : []).map((t) => t.studentWork));
  for (const g of groups) {
    const keys = [...g.keys];
    // the page's verdict: every reaction of the group read UNBALANCED everywhere, no species fault on it
    if (keys.some((k) => balancedKeys.has(k))) continue;
    if (g.steps.some(speciesBlocked)) continue;
    const gs = live.filter((t) => g.steps.includes(t)); // page order
    const printed = keys.every((k) => printedKeys.has(k));
    if (!printed && keys.some((k) => printedKeys.has(k))) continue; // a mix: not decidable here
    const attempted = keys.some((k) => attemptedKeys.has(k));
    if (printed && !attempted) {
      // the printed equation copied back unbalanced: the task was not done — Not attempted (never a type)
      for (const t of gs) {
        if (!(lostOf(t) > 0) || t.marksAwarded !== 0) continue;
        t.status = 'unattempted'; t.mistakeType = null; t.marksDeducted = half(t._available || 0); out.unattempted += 1;
      }
      continue;
    }
    if (!printed) {
      const cap = half(0.5 * keys.length);
      let lost = half(gs.reduce((a, t) => a + lostOf(t), 0));
      if (lost > cap) {
        // give back from the largest losses first, down to ½ per reaction
        for (const t of [...gs].sort((a, b) => lostOf(b) - lostOf(a))) {
          if (!(lost > cap)) break;
          const back = giveBack(t, Math.min(half(lost - cap), lostOf(t)));
          if (!(back > 0)) continue;
          lost = half(lost - back);
          t.teacherAnnotation = (String(t.teacherAnnotation || '').replace(/^\s*(?:✓|✔|×|✗|✘)\s*/, t.marksAwarded > 0 ? '½ ' : '× ').replace(/\s*$/, '') + ' ' + R.BALANCING_CAP_ANNOTATION).trim();
          out.capped += 1;
        }
      } else if (lost < cap) {
        // a fault the model TAGGED but left uncharged (or under-charged): up to ½ per reaction, tagged steps only
        for (const t of gs) {
          if (!(lost < cap) || !BALANCING_FAULTS.has(t._equationFault)) continue;
          const take = Math.min(half(cap - lost), half(t.marksAwarded));
          if (!(take > 0)) continue;
          t.marksAwarded = half(t.marksAwarded - take);
          t.marksDeducted = half(Math.max(0, (t._available || 0) - t.marksAwarded));
          lost = half(lost + take);
          t.teacherAnnotation = (String(t.teacherAnnotation || '').replace(/^\s*(?:✓|✔)\s*/, '').replace(/\s*$/, '') + ' ' + R.BALANCING_CHARGE_ANNOTATION).trim();
          out.charged += 1;
        }
      }
    }
    // the type, by what was written and by evidence only
    const proven = !attempted && gs.some((t) => t._balancingEvidence && inabilityProven(t._balancingEvidence, g.keys, gs.map((x) => x.studentWork), allWork, questionText));
    const type = attempted ? 'calculation' : (proven ? 'conceptual' : 'presentation');
    for (const t of gs) {
      if (!(lostOf(t) > 0)) continue;
      if (t.mistakeType !== type) { t.mistakeType = type; out.retyped += 1; }
      if (t.status === 'correct') t.status = t.marksAwarded > 0 ? 'partial' : 'incorrect';
      else if (t.status === 'incorrect' && t.marksAwarded > 0) t.status = 'partial';
      // BAL-1 is outside the exam-technique cap (capExamTechnique / countsTowardCap)
      if (!printed) t._balancing = true;
    }
  }
  return out;
}

/* ── MISSING-TYPE-1 — NO LOST MARK LEAVES THE GRADER WITHOUT A REASON IT CAN NAME ──────────────
   Live 5 Nov 2026 (production after #1575): (1) Answer Checker multi, WS-M-MIX-02 Q25(i) — the asked-for
   reason left blank came back "missing", untyped, 0/½, and the scorecard said "Marks lost, reason not
   recorded" while the SAME shape in Q24(i) said "Not attempted"; (2) Answer Checker single, typed — "Which
   term of the AP 5, 8, 11, 14, … is 47? Show your working." answered "47 is the 15th term.": the two working
   steps came back blank and untyped, the step rows said "Not attempted" (lib/mistakeDisplay.ts stepDisplay
   shows an untyped "missing" step so) and "Where your marks went" said "reason not recorded · 1½". The SERVER
   was the cause on both paths: an untyped "missing" deduction lands in marksLostByType.untyped.

   OWNER RULING 5 Nov 2026 (14:04) — WORKING NOT SHOWN. When the answer is attempted and a LATER step of the
   same part is right, an intermediate WORKING step left blank is "missing", typed exam technique
   ("presentation": show your working), and its marks are lost as a CBSE examiner would take them. It is
   EXCLUDED from the A17 ruling-B exam-technique cap (the cap stays for format slips: units, labels, state
   symbols, the medium) — the cap never gives back marks for working not shown. Both shapes: the gap
   (#1575's Q15: attempted work before AND a right step after) and "final answer only" (nothing attempted
   before the blank; the blank's description names WORKING — owner key owner-anomaly-02 row 5: "47" only,
   no working → presentation). UNCHANGED: a separately ASKED deliverable left blank — a reason /
   justification / verification without #1575's proof of knowledge, a diagram, a named part — and a blank
   whole answer stay "unattempted" (GQ1-WS02-Q24, GS-M22-a, OA2 Q22 keys). Objective items: untouched. */
const WORKING_STEP = /\b(?:formula\w*|relation(?:ship)?s?|substitut\w*|solv\w*|simplif\w*|calculat\w*|comput\w*|working|method|deriv\w*|expan(?:d|sion)\w*|factori[sz]\w*|eliminat\w*|rearrang\w*|set(?:ting)? up)\b|\bidentif\w*\s+(?:of\s+)?(?:a\b|d\b|values?\b|the values?\b|the given\b)/i;
/** The blank WORKING steps of a subjective answer (owner ruling 5 Nov 2026, 14:04), by the rules above. Every
 *  condition must hold: the step's own work is EMPTY and it earned nothing; it is "missing" or "unattempted",
 *  untyped or typed exam technique; its description names no reason / justification / verification, no
 *  diagram and no part; a LATER step of the same part is CORRECT with work in it; and EITHER attempted work of
 *  the part comes before it (the gap) OR its description names working (WORKING_STEP). Unlabelled steps are
 *  one group only where no step carries a part label and the question text shows no sub-parts; a question
 *  that exists only in the photo needs WORKING_STEP even for a gap. */
function workingNotShown(steps, q, { preCap = false } = {}) {
  const out = new Set();
  if (R.isC12Bio(q)) return out; // BIO-GRADER-1: a Biology point left out is a value point not written, never "working not shown"
  const live = steps.filter((s) => s.status !== 'withdrawn');
  const anyLabelled = live.some(hasPartLabel);
  const questionText = String((q && (q.questionText || q.question)) || '');
  const realQuestion = isRealQuestionText({ ...(q || {}), questionText });
  // #1583 (GRADER-CREDIT-1) gives an equal final answer in another form its mark back AFTER the cap (step 6). Before the
  // cap (`preCap`), a final answer that equals the stored key the way restoreEquivalentFinalAnswer reads it counts as
  // right, so the cap never gives back marks for working not shown that 7d will then type; 7d re-decides on final state.
  const lastWorked = [...live].reverse().find((s) => String(s.studentWork || '').trim()) || null;
  const answerEqualsKey = Boolean(preCap && lastWorked && q && String(q.finalAnswer || '').trim()
    && equivalentFinalValue(lastWorked.studentWork, q.finalAnswer, { requireWorking: true, ...c12Opt(q) }) === 'equivalent');
  for (const u of live) {
    // review (lower priority): a blank step the model judged "incorrect" is handled like missing / unattempted here —
    // a correct step after it shows the answer was reached, so it is not a bare wrong answer (§4.1).
    if (!['missing', 'unattempted', 'incorrect'].includes(u.status) || u.marksAwarded > 0 || !isBlankWork(u.studentWork, u.status)) continue;
    if (u.mistakeType && u.mistakeType !== 'presentation') continue;
    const desc = String(u.description || '');
    if (KNOWLEDGE_STEP.test(desc) || DIAGRAM_STEP.test(desc) || PART_NAMED.test(desc) || askedByQuestion(desc, questionText)) continue;
    if (partKey(u.part) === '' && (anyLabelled || SUB_PART_MARKER.test(questionText))) continue;
    const at = live.indexOf(u);
    const group = live.filter((s) => s !== u && partKey(s.part) === partKey(u.part));
    const laterRight = group.some((s) => live.indexOf(s) > at && nonAttemptText(s.studentWork) === null && !isBlankWork(s.studentWork, s.status)
      && (s.status === 'correct' || (preCap && s === lastWorked && answerEqualsKey)));
    if (!laterRight) continue;
    const before = group.some((s) => live.indexOf(s) < at && ATTEMPTED_STATUSES.has(s.status));
    if (!(WORKING_STEP.test(desc) || (before && realQuestion))) continue;
    out.add(u);
  }
  return out;
}
const tagWorkingNotShown = (s) => Object.defineProperty(s, '_workingNotShown', { value: true, writable: true, enumerable: false, configurable: true });

/** GRADER-CONSEQUENTIAL-1 (D242, D248 ruling 1), moved verbatim out of step 10 so MISSING-TYPE-1 can see which
 *  untyped loss already follows an earlier typed error: a deducting step with no type inherits the type of the
 *  NEAREST EARLIER typed step of the same part that lost marks (`_consequentialOrigin`). No mark, status or type
 *  changes. 'presentation' is never an origin. */
const isTypedOrigin = (zeroedBy) => (t, j) => Boolean(t.mistakeType) && t.mistakeType !== 'presentation' && t.marksDeducted > 0 && !zeroedBy.has(j) && !t._ecf
  && t.status !== 'unattempted' && t.status !== 'withdrawn';
function assignConsequentialOrigins(steps, zeroedBy, q = null) {
  if (R.isC12Bio(q)) return; // BIO-GRADER-1 (B2): value points are independent, so a loss never takes the type of an earlier one
  const origin = isTypedOrigin(zeroedBy);
  steps.forEach((s, i) => {
    if (zeroedBy.has(i) || s._ecf || s.mistakeType || !(s.marksDeducted > 0) || s.status === 'unattempted' || s.status === 'withdrawn') return;
    // D248 ruling 1: an omitted line (`missing`) follows an earlier error ONLY if no fully-credited step of the part lies
    // between them - an omission after correct working is a separate loss. Lost working steps keep the nearest-earlier rule.
    let creditedBetween = false;
    for (let j = i - 1; j >= 0; j -= 1) {
      if (partKey(steps[j].part) !== partKey(s.part)) continue;
      if (origin(steps[j], j)) { if (!(s.status === 'missing' && creditedBetween)) s._consequentialOrigin = steps[j]; break; }
      if (steps[j].status === 'correct' && steps[j]._available > 0 && steps[j].marksAwarded >= steps[j]._available) creditedBetween = true;
    }
  });
}

/** MISSING-TYPE-1 · the untyped exits left after every other rule (marks are final; types and statuses only):
 *   - a BLANK step that earned nothing (a separately asked deliverable not written — Q25's reason) becomes
 *     `unattempted`, as GQ1-WS02-Q24 is; #1575's omissionsInAttemptedWork then decides it again (`only`), so a
 *     blank reason WITH proof of knowledge is still exam technique — #1575 takes precedence;
 *   - any other untyped loss (a step WITH work, or a blank one the model judged "incorrect") is NOT given a guessed type (CLAUDE.md 13: no deterministic signal
 *     exists beyond the arithmetic check and GRADER-CONSEQUENTIAL-1, which have already run): it stays in
 *     `untyped` — the codebase's honest default ("Marks lost, reason not recorded") — and is COUNTED for admin
 *     (`grading.untyped_loss.kept_untyped`, routes/adminTelemetry.cjs `untypedLoss`).
 *  Skips: a departure's zeroed work and ECF steps (charged on the departure), a loss that already follows a typed
 *  error (`_consequentialOrigin`), a departure step itself. Returns the counts. */
function settleUntypedLosses(steps, { q, totalMarks, zeroedBy }) {
  const blank = [];
  let keptUntyped = 0;
  steps.forEach((s, i) => {
    if (zeroedBy.has(i) || s._ecf || s.mistakeType || s._consequentialOrigin || s.isDeparture || !(s.marksDeducted > 0)
      || s.status === 'unattempted' || s.status === 'withdrawn') return;
    // only a "missing" step: a blank "incorrect" one stays as the model judged it (a bare wrong answer it did not
    // quote is still an attempt — markGenuinelyUnattempted, checkSolution.test.cjs §4.1).
    if (s.status === 'missing' && !(s.marksAwarded > 0) && (nonAttemptText(s.studentWork) !== null || isBlankWork(s.studentWork, s.status, true))) {
      s.status = 'unattempted'; blank.push(s);
      // nit: a step typed conceptual LATER by typeBlankAskedReasons was never a final 'unattempted' — it is counted ONCE, there.
      Object.defineProperty(s, '_settledUnattempted', { value: true, enumerable: false, configurable: true, writable: true });
    }
    else keptUntyped += 1;
  });
  if (blank.length) omissionsInAttemptedWork(steps, { q, totalMarks, only: new Set(blank) });
  const toExamTechnique = blank.filter((s) => s.mistakeType === 'presentation').length;
  return { toUnattempted: blank.length - toExamTechnique, toExamTechnique, keptUntyped };
}
/* ── GRADER-TYPE-1 · OWNER RULING 22 NOV 2026 (R2) — A BLANK ASKED-FOR REASON IS A CONCEPT GAP UNLESS THE PAGE PROVES OTHERWISE ──
   "A question asks for a reason/justification, the answer is right, the reason is blank, and nothing on the page proves the
   student knows it → the lost mark is typed `conceptual`." This REPLACES, for asked-for REASONS only, the 5 Nov "no proof →
   Not attempted" outcome (MISSING-TYPE-1). WITH proof (knowledgeEvidence found in another step, knowledgeProven) it stays exam
   technique (#1575) — decided by omissionsInAttemptedWork, which this function never overrides. Other blank deliverables
   (a formula, a diagram, a verification) are NOT reasons and are unchanged. Types and statuses only: NEVER a mark.
   The signal that a step is an asked-for reason is, in this order, STRUCTURED: the model's `omittedAsk: "reason"`, or — for
   a separate blank step — the step's own DESCRIPTION naming a reason / justification (the field #1575 already reads) AND the
   QUESTION TEXT asking for one. Never the teacherAnnotation / comment prose (#1584). Conditions, all: the question is
   subjective; the step is untyped, earns 0 and lost marks; it is not zeroed work, ECF, a departure or a consequence of an
   earlier typed error; the answer it justifies was RIGHT (an earlier correct step with work in the same part and no earlier step of that part wrong); no proof.
   Two shapes: (1) a SEPARATE blank step (missing / unattempted, blank or placeholder work) → status "missing" (it is a part
   of an attempted answer, not an unattempted part), typed conceptual; (2) a FOLDED reason (U3) — the answer step carries the
   reason's lost mark and the model flagged `omittedAsk: "reason"` → that step's untyped loss is typed conceptual (or, with proof
   and inside the exam-technique cap, presentation). Kill switch: GRADER_TYPE_1_DISABLED=1. */
// B1: the DESCRIPTION fallback names a REASON step only ("Reason for …"), never a verification / relationship step that merely
// "justifies" something; and the QUESTION must ASK for a reason in words ("giving a reason", "justify", "explain why") — a bare
// "why" anywhere in the text is not an ask (probe B: "Why is the sum positive?" beside a blank verification step).
const REASON_STEP = /\breasons?\b|\breasoning\b|\bjustif\w*/i;
const NOT_A_REASON_STEP = /\b(?:verif\w*|relationship|check\w*|substitut\w*)\b/i;
const REASON_ASKED = /\b(?:reasons?|justif(?:y|ies|ication|ying)|explain\s+why)\b/i;
// The reason CLAUSE of an instruction ("giving a reason", "Give a reason for …", "Explain why …", "Justify …").
const REASON_CLAUSE = /(?:,?\s*(?:and\s+)?(?:giving|give|stating|state|writing|write|with|stating)\s+(?:a|an|your|the|one)?\s*(?:reasons?|justification)\b[^.?;!]*|\b(?:explain\s+why|justify)\b[^.?;!]*|\b(?:a\s+)?reasons?\b[^.?;!]*)/gi;
const OTHER_ASK = /\b(?:find|state|write|name|which|what|how|show|prove|calculate|determine|evaluate|identify|compute|solve|simplify|factori[sz]e|verify|draw|list|define|express|obtain|name|mention)\b/i;
/** The question's REASON ask rides on an ANSWER ask in the SAME sub-part ("(i) Write BP and CQ, giving a reason") — so a blank
 *  reason is a part of an attempted answer. A sub-part that is ONLY a reason ("(ii) Give a reason for your answer to (i)",
 *  "(ii) Explain why …") is a sub-part of its own: wholly blank, it is UNATTEMPTED (rules.cjs), never an omission inside an answer. */
function reasonRidesOnAnswer(questionText) {
  // N1: split on EXACTLY the sub-part markers SUB_PART_MARKER detects ("(i)", "a)", "i.", "1." …) — one shared pattern, not a copy.
  const parts = String(questionText || '').split(new RegExp(SUB_PART_MARKER.source, 'gim'));
  const asking = parts.filter((seg) => REASON_ASKED.test(seg));
  // N2: conservative — EVERY segment that asks for a reason must ride on an answer ask. One riding segment never licenses a blank reason
  // that may belong to another, reason-only segment ("(ii) Give a reason why 6^n cannot end with 0"): that stays trunk behaviour.
  return asking.length > 0 && asking.every((seg) => OTHER_ASK.test(seg.replace(REASON_CLAUSE, ' ')));
}
const graderType1Disabled = () => process.env.GRADER_TYPE_1_DISABLED === '1';
function typeBlankAskedReasons(steps, { q, totalMarks, zeroedBy }) {
  if (graderType1Disabled()) return { toConceptual: 0, toExamTechnique: 0, fromSettled: 0, flagOnlyPhoto: 0 };
  let toConceptual = 0;
  let toExamTechnique = 0;
  let fromSettled = 0;
  let flagOnlyPhoto = 0;
  const live = steps.filter((s) => s.status !== 'withdrawn');
  const questionText = String((q && (q.questionText || q.question)) || '');
  const realQuestion = isRealQuestionText({ ...(q || {}), questionText });
  const cap = examTechniqueCap(totalMarks);
  const lostOf = (s) => half(Math.max(0, (s._available || 0) - s.marksAwarded, Number(s.marksDeducted) || 0));
  steps.forEach((u, i) => {
    if (u.status === 'withdrawn' || zeroedBy.has(i) || u._ecf || u.mistakeType || u._consequentialOrigin || u.isDeparture || !(u.marksDeducted > 0)) return;
    const blankStep = u.marksAwarded === 0 && ['missing', 'unattempted'].includes(u.status) && isBlankWork(u.studentWork, u.status, true) && nonAttemptText(u.studentWork) !== 'phrase';
    const foldedStep = !blankStep && u._omittedAsk === 'reason' && ATTEMPTED_STATUSES.has(u.status);
    if (!blankStep && !foldedStep) return;
    const flagged = u._omittedAsk === 'reason';
    const desc = String(u.description || '');
    if (!flagged) {
      // the TEXT fallback (no structured flag): a REASON-named, blank step the model reported, no bigger than an exam-technique mark
      if (!REASON_STEP.test(desc) || NOT_A_REASON_STEP.test(desc) || !blankStep || !(Number(u.marksDeducted) <= cap)) return;
    }
    // the QUESTION must ask for a reason. A photo-only question (no usable text) relies on the model's structured flag alone.
    if (realQuestion ? !REASON_ASKED.test(questionText) : !flagged) return;
    // B1 — the sub-part guards of omissionsInAttemptedWork, for a step that carries NO part label: a step that names a part, or a paper
    // where other steps ARE labelled, is left alone; and where the text shows sub-parts the reason must RIDE ON an answer ask in its sub-part.
    if (partKey(u.part) === '') {
      if (PART_NAMED.test(desc) || DIAGRAM_STEP.test(desc)) return;
      if (live.some(hasPartLabel)) return;
      if (realQuestion && SUB_PART_MARKER.test(questionText) && !reasonRidesOnAnswer(questionText)) return;
    }
    // a reason has its own part only when it IS the part: then it is an unattempted sub-part (rules.cjs), left alone.
    // The answer it justifies must be RIGHT: an earlier correct step, with work, of the same part.
    const at = live.indexOf(u);
    // "Right" = nothing before the reason is wrong: no earlier step of the part is incorrect or typed conceptual / calculation / silly
    // (an error AFTER it, or in another part of an unlabelled paper, is not what the reason justifies), and — for a separate blank
    // step — an earlier step of the part is correct work.
    const earlier = live.filter((s) => s !== u && partKey(s.part) === partKey(u.part) && live.indexOf(s) < at);
    const nothingWrongBefore = !earlier.some((s) => s.status === 'incorrect' || ['conceptual', 'calculation', 'silly'].includes(s.mistakeType));
    const answerRight = nothingWrongBefore && earlier.some((s) => s.status === 'correct' && nonAttemptText(s.studentWork) === null && !isBlankWork(s.studentWork, s.status, true));
    if (blankStep && !answerRight) return;
    if (foldedStep && (u.status === 'incorrect' || !nothingWrongBefore)) return;
    if (reasonKnowledgeProven(u, live, questionText)) {
      // PROOF (#1575): exam technique, as the 5 Nov ruling says — for a folded reason only inside the A17 cap.
      if (foldedStep) {
        const etLost = half(live.filter((s) => s !== u && s.status !== 'unattempted' && s.mistakeType === 'presentation' && countsTowardCap(s) && !s._workingNotShown)
          .reduce((a, s) => a + lostOf(s), 0));
        if (half(etLost + lostOf(u)) <= cap) { u.mistakeType = 'presentation'; toExamTechnique += 1; }
      }
      return;
    }
    if (blankStep) u.status = 'missing';
    if (u._settledUnattempted) fromSettled += 1;
    // telemetry: typed by the model's omittedAsk flag ALONE — the question exists only in the photo, so its text could not confirm the ask
    if (flagged && !realQuestion) flagOnlyPhoto += 1;
    u.mistakeType = 'conceptual';
    toConceptual += 1;
  });
  return { toConceptual, toExamTechnique, fromSettled, flagOnlyPhoto };
}
function countUntyped(kind, n) {
  if (!(n > 0)) return;
  try { require('../telemetry.cjs').increment('grading.untyped_loss.' + kind, n); } catch { /* telemetry never changes a grade */ }
}

/* ── rubric (C7) ─────────────────────────────────────────────────────────── */

function validRubric(raw, total) {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const items = [];
  for (const it of raw) {
    const point = String((it && it.point) || '').trim();
    const marks = Number(it && it.marks);
    if (!point || !Number.isFinite(marks) || marks < 0 || Math.round(marks * 2) !== marks * 2) return null;
    items.push({ point, marks });
  }
  const sum = r2(items.reduce((a, b) => a + b.marks, 0));
  return Math.abs(sum - total) < 0.01 ? items : null;
}
/** The legacy note's rubric sentence. Each value point ends with its marks in brackets and the
 *  points are separated by "; " — a point's own commas ("(a, b, c)") are softened to " / " so a
 *  reader (and the golden T03 check) cannot take a number inside a point for its marks. */
function rubricLine(items) {
  const clean = (p) => String(p).replace(/\s*[,;]\s*(?!\d{3}(?!\d))/g, ' / ').replace(/\s*\.\s*$/, '').trim();
  return 'Marked against: ' + items.map((i) => clean(i.point) + ' (' + i.marks + ')').join('; ') + '.';
}

/* ── departures (ruling 3, per PART) ───────────────────────────────────────── */

const partKey = (p) => (p == null ? '' : String(p).toLowerCase().replace(/[^a-z0-9]/g, ''));

/**
 * Accepted departures: a step with isDeparture AND a valid departureKind, at most one per
 * part (two in one part is a contradiction and fails safe to "no departure" in that part).
 * A departure flag WITHOUT a kind zeroes nothing (a miscopy or a slip is not a departure;
 * an absent kind is not evidence).
 * @returns {Array<{ index:number, part:string, kind:string, returnIndex:number }>}
 */
function acceptedDepartures(steps) {
  if (!Array.isArray(steps)) return [];
  const byPart = new Map();
  steps.forEach((s, i) => {
    if (s.isDeparture === true && VALID_KINDS.has(s.departureKind)) {
      const k = partKey(s.part);
      (byPart.get(k) || byPart.set(k, []).get(k)).push(i);
    }
  });
  const out = [];
  for (const [k, idx] of byPart) {
    if (idx.length !== 1) continue;
    const d = idx[0];
    let ret = -1;
    for (let j = d + 1; j < steps.length; j += 1) {
      if (partKey(steps[j].part) === k && steps[j].isReturn === true) { ret = j; break; }
    }
    out.push({ index: d, part: k, kind: steps[d].departureKind, returnIndex: ret });
  }
  return out.sort((a, b) => a.index - b.index);
}

/* ── the step ledger ───────────────────────────────────────────────────────── */

function normaliseSteps(rawSteps) {
  return (Array.isArray(rawSteps) ? rawSteps : [])
    .filter((s) => s && s.description)
    .map((s) => {
      const status = VALID_STATUS.has(s.status) ? s.status : 'partial';
      const marksAwardedModel = half(s.marksAwarded);
      const marksDeductedModel = half(s.marksDeducted);
      const avail = s.marksAvailable == null || s.marksAvailable === '' ? null : Number(s.marksAvailable);
      const step = {
        part: s.part == null || String(s.part).trim() === '' || String(s.part).toLowerCase() === 'null' ? null : String(s.part).trim(),
        description: String(s.description || '').trim(),
        studentWork: String(s.studentWork || '').trim(),
        status,
        marksAvailable: Number.isFinite(avail) && avail >= 0 ? half(avail) : null,
        marksAwarded: marksAwardedModel,
        marksDeducted: marksDeductedModel,
        teacherAnnotation: String(s.teacherAnnotation || '').trim(),
        mistakeType: VALID_TYPES.has(s.mistakeType) ? s.mistakeType : null,
        correctedWorking: s.correctedWorking ? String(s.correctedWorking).trim() : null,
        isDeparture: s.isDeparture === true,
        departureKind: VALID_KINDS.has(s.departureKind) ? s.departureKind : null,
        isReturn: s.isReturn === true,
      };
      // GRADER-QUALITY-1 (owner ruling 5 Nov 2026): the model's quote of the student's proof of knowledge for a
      // BLANK reason step — internal only (never emitted), read by omissionsInAttemptedWork.
      Object.defineProperty(step, '_knowledgeEvidence', { value: typeof s.knowledgeEvidence === 'string' ? s.knowledgeEvidence.trim() : '', writable: true, enumerable: false });
      // GRADER-BALANCE-1 (owner ruling 5 Nov 2026): the model's chemical-equation fault for this step and its quote of
      // a failed balancing attempt elsewhere — internal only (never emitted), read by applyBalancingRuling.
      // GRADER-TYPE-1 (U3): the model's structured flag that the loss on this step is an ASKED-FOR REASON the student did
      // not write. Internal only (never emitted). A closed value — never read from comment prose (the #1584 precedent).
      Object.defineProperty(step, '_omittedAsk', { value: s.omittedAsk === 'reason' ? 'reason' : null, writable: true, enumerable: false });
      Object.defineProperty(step, '_equationFault', { value: equationFaultOf(s.equationFault), writable: true, enumerable: false });
      Object.defineProperty(step, '_balancingEvidence', { value: typeof s.balancingEvidence === 'string' ? s.balancingEvidence.trim() : '', writable: true, enumerable: false });
      // What the step could earn, by the model's own ledger when it did not say.
      step._available = step.marksAvailable != null ? step.marksAvailable : half(marksAwardedModel + marksDeductedModel);
      if (status === 'withdrawn') {
        step.marksAwarded = 0; step.marksDeducted = 0; step.marksAvailable = 0; step._available = 0; step.mistakeType = null;
        step.isDeparture = false; step.isReturn = false; step.departureKind = null;
      }
      if (status === 'unattempted') {
        step.marksAwarded = 0; step.mistakeType = null; step.isDeparture = false; step.departureKind = null; step.isReturn = false;
        step.marksDeducted = half(Math.max(step._available, marksDeductedModel));
      }
      return step;
    });
}

/** Spread a reduction of `amount` over the steps from the LAST graded one backwards. A step
 *  protected by error-carried-forward (`_ecf`, CBSE 11) is taken from only after every other
 *  step: an over-allocated ledger is never trimmed off the work that ECF pays for first. */
function takeFromEnd(steps, amount, onTake) {
  let left = half(amount);
  for (const ecfPass of [false, true]) {
    for (let i = steps.length - 1; i >= 0 && left > 0; i -= 1) {
      const s = steps[i];
      if (s.status === 'withdrawn' || !(s.marksAwarded > 0) || Boolean(s._ecf) !== ecfPass) continue;
      const t = Math.min(s.marksAwarded, left);
      s.marksAwarded = half(s.marksAwarded - t);
      left = half(left - t);
      if (onTake) onTake(s, t);
    }
  }
}

/* ── GRADER-CORE-1 PR-2b (targeted round) · server sentences and format classes ───────── */

/** A format element whose deduction CBSE applies once per question (half-mark weighting (a)).
 *  Matched on the model's own annotation, and only when it says the element is MISSING. */
const FORMAT_ONCE = Object.freeze([
  { id: 'unit', re: /\b(?:si\s+)?units?\b[^.;]*\b(?:missing|omitted|absent|not (?:written|stated|given|included|mentioned))\b|\b(?:missing|no|without|omitted)\s+(?:the\s+|an?\s+|any\s+)?(?:si\s+)?units?\b/i,
    // a note sentence claiming the deduction is taken PER answer is false once it is charged once
    noteClaim: /^(?=.*\bunits?\b)(?=.*(?:\b(?:per|each|every)\s+(?:answer|value|quantity|part|result)s?\b|\bboth\b|\btwice\b)).*$/i },
  { id: 'arrow', re: /\barrow(?:s|heads?)?\b[^.;]*\b(?:missing|absent|omitted|not (?:drawn|shown|marked|given))\b|\b(?:missing|no|without)\s+(?:the\s+|any\s+)?(?:direction(?:al)?\s+)?arrow(?:s|heads?)?\b/i,
    noteClaim: /^(?=.*\barrow)(?=.*(?:\b(?:per|each|every)\s+(?:diagram|figure|ray)s?\b|\bboth\b|\btwice\b)).*$/i },
]);
const FORMAT_ONCE_UNIT = FORMAT_ONCE[0];
/* GRADER-HALFMARK-1 R2 (owner ruling 9 Dec 2026): missing state symbols cost ½ ONCE per question (a 2-mark-or-more Science
   answer) — a second state-symbol deduction in the same question is given back, as a second unit deduction is.
   GRADER_STATESYM_DISABLED=1 (read at process start, as the prompt's switch is): trunk's two classes only. */
const FORMAT_ONCE_STATESYM = Object.freeze({
  id: 'statesym',
  re: /\bstate[\s-]+symbols?\b[^.;]*\b(?:missing|omitted|absent|not (?:written|stated|given|shown|included|mentioned))\b|\b(?:missing|no|without|omitted)\s+(?:the\s+|any\s+)?state[\s-]+symbols?\b|\bwrite the state symbols\b/i,
  noteClaim: /^(?=.*\bstate[\s-]+symbols?\b)(?=.*(?:\b(?:per|each|every)\s+(?:equation|reaction)s?\b|\bboth\b|\btwice\b)).*$/i,
});
const FORMAT_ONCE_WITH_STATESYM = Object.freeze([...FORMAT_ONCE, FORMAT_ONCE_STATESYM]);
const formatOnceClasses = () => (R.STATESYM_OFF ? FORMAT_ONCE : FORMAT_ONCE_WITH_STATESYM);
/* R2 (eval, 9 Dec 2026: 5 of 12 live results): where the scheme lists "state symbols" as its own value point, the model
   reports the student's missing symbols as a SEPARATE blank step — status "unattempted", no type — so the ½ landed in
   the "not attempted" bucket. The student DID write the equation; only its CBSE format is missing: that step is
   "missing", typed "presentation" (CLAUDE.md §13 ruler). Science, a question worth 2 marks or more, a blank / missing
   step that earned nothing and whose annotation says state symbols are missing (the class above). Types and status only. */
/* Review B3: retype ONLY where missing state symbols are the step's SOLE fault — the fixed comment, or ONE sentence that
   says state symbols are missing and names no other fault. When in doubt the model's type stands ("ZnSO3 is the wrong
   formula for zinc sulphate, and no state symbols" stays conceptual: it is never refunded as a "second" state-symbol ½). */
const OTHER_FAULT_CUE = /\b(?:wrong|incorrect|not correct|error|mistake|formula|balanc\w*|species|reactant|product|coefficient|subscript|valency|charge|unit|also|but|however|and)\b|[;,]/i;
function stateSymbolsSoleFault(annotation) {
  const a = String(annotation || '').trim();
  if (!a) return false;
  if (a === R.STATE_SYMBOLS_COMMENT || a.replace(/^\s*(?:½|×|✗)\s*/, '') === R.STATE_SYMBOLS_COMMENT) return true;
  // the symbols themselves, "(s), (l), (g) and (aq)", are not other faults: drop them with their separators
  const body = a.replace(/^\s*(?:½|×|✗|\u2212\u00BD:?|-½:?)\s*/, '').replace(/\s*(?:,|\band\b|\bor\b)?\s*\([^)]*\)/g, '').trim();
  if (!FORMAT_ONCE_STATESYM.re.test(body)) return false;
  if ((body.match(/[.!?](?=\s|$)/g) || []).length > 1) return false; // more than one sentence: another remark
  return !OTHER_FAULT_CUE.test(body.replace(/\bstate[\s-]+symbols?\b/gi, 'STATESYM'));
}
/* PHYS-GRADER-1 (P5): a step's remark whose ONLY fault is the precision the answer is written to — significant figures / digits,
   decimal places, "rounding off" — with no other fault named. The Physics 042 schemes print rounded keys ("≈ 7.71 MeV") and
   never pay a significant-figure mark, so on a Class 12 Physics question that does not ask for a precision such a loss is
   given back (below). A remark naming any other fault (a wrong value, a unit, a formula …) is never this. PURE. */
const PRECISION_FAULT = /\bsignificant\s+(?:figures?|digits?)\b|\bsig\.?\s*figs?\b|\bdecimal\s+places?\b|\bround(?:ed|ing)?(?:\s+off)?\b/i;
const PRECISION_OTHER_FAULT_CUE = /\b(?:wrong\w*|incorrect\w*|not correct|error|mistake|formula|unit|sign|value of|substitut\w*|calculat\w*|also|but|however)\b|[;]/i;
function precisionSoleFault(annotation) {
  const body = String(annotation || '').replace(/^\s*(?:½|×|✗|\u2212\u00BD:?|-½:?)\s*/, '').trim();
  if (!body || !PRECISION_FAULT.test(body)) return false;
  if ((body.match(/[.!?](?=\s|$)/g) || []).length > 1) return false; // more than one sentence: another remark
  return !PRECISION_OTHER_FAULT_CUE.test(body);
}
function typeStateSymbolSteps(steps, { totalMarks, subject }) {
  // review N3: at ANY size — on a 1-mark question the owner's rule is "never a cost", and a presentation-only ½ is what
  // lets R1 round it up to 1; on 2+ marks it is the ½ once (R2).
  if (R.STATESYM_OFF || !(Number(totalMarks) >= 1) || !/sci/i.test(String(subject || ''))) return 0;
  let n = 0;
  for (const s of steps) {
    // review should-fix 5 + B3: a state-symbol deduction the model TYPED otherwise (conceptual / calculation / silly) on a
    // worked step is exam technique — only where it is the SOLE fault and the step lost no more than that ½
    if (s.mistakeType && s.mistakeType !== 'presentation' && ['partial', 'incorrect'].includes(s.status)
      && stateSymbolsSoleFault(s.teacherAnnotation)) {
      const lost = half(Math.max(0, (s._available || 0) - s.marksAwarded, Number(s.marksDeducted) || 0));
      if (lost > 0 && lost <= 0.5) { s.mistakeType = 'presentation'; n += 1; }
      continue;
    }
    // follow-up A/B (raw reply captured, 9 Dec 2026): the model reported the blank state-symbol step EXACTLY right —
    // "missing", "presentation" — and the knowledge-evidence pass still sent it to "unattempted" (it reads "the equation"
    // as an asked deliverable with no proof). A blank step already typed presentation is tagged the same way.
    if (s.mistakeType === 'presentation' && s.status === 'missing' && !(s.marksAwarded > 0) && stateSymbolsSoleFault(s.teacherAnnotation)) {
      Object.defineProperty(s, '_stateSymbols', { value: true, enumerable: false, configurable: true, writable: true });
      continue;
    }
    if (s.mistakeType || !['unattempted', 'missing'].includes(s.status)) continue;
    // earning nothing is enough: a step the model gave no "marksAvailable" / "marksDeducted" (5 Nov-style scheme steps,
    // B3X eval) has no loss to read yet — the ledger charges its ½ to it later (7b), and it must land as exam technique
    if (s.marksAwarded > 0 || !stateSymbolsSoleFault(s.teacherAnnotation)) continue;
    s.status = 'missing';
    s.mistakeType = 'presentation';
    // the knowledge-evidence pass (omissionsInAttemptedWork) must not read "write the equation" as an asked deliverable
    // with no proof and send it back to "unattempted": the equation IS on the page; only its format is missing.
    Object.defineProperty(s, '_stateSymbols', { value: true, enumerable: false, configurable: true, writable: true });
    n += 1;
  }
  return n;
}
const C12_PHYS_PRECISION_ANNOTATION = '✓ Significant figures are not marked in Class 12 Physics unless the question asks for them.';
const C12_CHEM_STATESYM_ANNOTATION = '✓ State symbols are not marked in Class 12 Chemistry unless the question asks for them.';
const FORMAT_ONCE_ANNOTATION = 'This was already charged once in this question, so no further mark is lost here.';
const FUDGED_LATER_ANNOTATION = 'This follows from a factorisation that does not multiply out to your own equation, so it cannot earn marks.';
const FUDGED_NOTE = 'Your factorisation does not multiply out to your own quadratic (which has no real roots), so the roots and the answer that follow from it cannot earn marks, even though the final number looks right. Check a factorisation by expanding it.';
const ECF_AFTER_FLAG_ANNOTATION = 'Worked correctly from your own earlier value (error carried forward), so no further mark is lost here.';

/* C12-GRADER-RULES-1 · OWNER RULINGS 12 Dec 2026 (1)(3)(4)(5) · CLASS 12 ONLY (called from the examClass === 12 block).
   Live r9 Q4 (C12M-PYQ-2026-33a, 3 runs 2.5 / 3.5 / 4 against ~2): the student solved X = A⁻¹B where the system is AᵀX = B; the model
   charged the set-up step (0, "conceptual") and then ticked the solving step at full marks ("✓ Calculated from wrong matrix formula").
   Within ONE part, once a step is a WRONG SET-UP (mistakeType "conceptual", no marks), a LATER step of that part that still holds marks
   earns nothing when it depends on the set-up. Dependency is read from explicit signals only:
     - its comment says it was carried / worked from the earlier or wrong work (ECF, "carried forward", "from student's …", "resulting
       from", "due to using …"), or names a wrong formula / method / matrix / system (c12Format.SETUP_WRONG);
     - it is a check / verification step (ruling 3: a check applied to a wrong value earns nothing);
     - it is the answer step (the last step with working) and the final values are wrong — the key comparison says 'mismatch' or the
       model itself said finalAnswerCorrect: false (ruling 5: a wrong answer from a wrong method does not lose only ½).
   A pure statement / presentation step is left to its own merits (except as the answer step). The loss is charged ONCE, on the set-up
   step (zeroedBy, as the departure and fudged-factorisation ledgers). Without a set-up error, an answer step at FULL marks whose final
   values the key comparison finds wrong loses ½ — unless an earlier value slip in its part explains it (CBSE ECF: copied / performed
   slips still carry forward in Class 12). */
const C12_DEPENDS = /\b(?:ECF|carr(?:y|ies|ied|ying)\b[^.;]{0,20}\bforward|carried-forward|follows? (?:correctly )?from|(?:from|using|with|on|of|based on) (?:(?:the|your|this|that|their|his|her|student'?s|own)\s+){0,2}(?:earlier|previous|above|wrong|incorrect|carried|erroneous)\b|(?:from|using|with|on) (?:the )?(?:student'?s|your) (?:own )?\w+|(?:resulting|results?|arising|derived|obtained|computed|calculated) from|due to (?:the |using |solving |taking |applying )|because of (?:the )?(?:wrong|incorrect)|consistent with (?:your|the)|step \d+)/i;
const C12_CHECK = /\b(?:verif\w*|check(?:s|ed|ing)?|cross-check\w*)\b/i;
const C12_STATEMENT = /^\s*(?:stat(?:e|es|ed|ing|ement)|conclu\w*|final statement|writing the (?:final )?(?:answer|conclusion|result)|hence\b)/i;
const C12_SETUP_LATER_ANNOTATION = (n) => 'Uses the wrong set-up from step ' + n + ', so no marks (CBSE: cumulative error from a wrong method earns nothing).';
/** C12-SLIP-HALF-1: said on a step whose slip is charged once, ½, the rest of the step being right from the student's own value. */
const C12_SLIP_HALF_ANNOTATION = 'The rest of this step follows correctly from your value, so only ½ is lost.';
/** C12-SLIP-HALF-1: the one tail the comment may carry; it stops being true when ½ is given back, so it is dropped. */
const C12_SLIP_TAIL = /[,;.]?\s*so no marks(?: for this (?:step|point|part))?\s*\.?\s*$/i;
/* The whole comment, nothing beside it: "[arithmetic slip:] [v₀ = | v₀:] 15 − 6.25 is / = / should be 8.75 cm[, not 9.75 cm]", the sum optional
   where the symbol is named. A fixed form and not a word list: any other fault, method or dependence the marker names fails to match. */
const C12_SLIP_COMMENT = new RegExp('^(?:(?:(?:arithmetic(?:al)?|calculation|numerical|subtraction|addition|multiplication|division) )?(?:slip|error|mistake)\\s*[:,.–—-]\\s*)?'
  + '(?:([A-Za-zα-ωΑ-Ω][\\w₀-₉{}]{0,5})\\s*(?:=|:|(?=(?:is|should be)\\b))\\s*)?([\\d.\\s()+*/x×÷·−-]*?)\\s*(?:=|is|equals|gives|should be)?\\s*'
  + '(-?\\d+(?:\\.\\d+)?)\\s*([A-Za-zΩ°µ]{1,3})?(?:\\s*,?\\s*(?:and )?not\\s*(-?\\d+(?:\\.\\d+)?)\\s*([A-Za-zΩ°µ]{1,3})?)?\\s*\\.?$', 'i');
const c12SlipSaid = (comment) => String(comment || '').replace(/\s+/g, ' ').replace(/^\s*(?:[×✗✘½]|[xX](?=\s))\s*/, '').replace(C12_SLIP_TAIL, '').trim();
/** True when the comment is about this slip and nothing else. */
function c12OnlyThisSlip(comment, { bad, symbol }) {
  const said = c12SlipSaid(comment);
  const m = said.length <= 200 && C12_SLIP_COMMENT.exec(said.replace(/−/g, '-')); // a longer comment is never just the sum
  if (!m) return false;
  const [, named, sum, right, unit, wrong, wrongUnit] = m;
  const near = (x, y) => Math.abs(x - y) <= 0.005 * Math.max(Math.abs(x), Math.abs(y));
  if (named && plainSymbol(named) !== symbol) return false;
  if (!near(Number(right), bad.leftValue) || near(Number(right), bad.rightValue) || (wrong && !near(Number(wrong), bad.rightValue))) return false;
  if (unit && wrongUnit && unit !== wrongUnit) return false;
  if (!sum.trim()) return Boolean(named || wrong);
  const value = evaluate(normaliseExpr(sum));
  return value !== null && near(value, bad.leftValue);
}
const c12SlipHalfDisabled = () => process.env.GRADER_C12_SLIP_HALF_DISABLED === '1';
const C12_KEY_FINAL_ANNOTATION = 'Your final values do not match the correct answer — re-check this step.';
const C12_ENDED = ['unattempted', 'missing', 'withdrawn'];
/* Owner ruling 12 Dec 2026 (long-sheet eval TS12S-FM-01 Q35, both runs +2): a WRONG TECHNIQUE — a wrong integration / differentiation
   (∫ dt/(20 + 2t) taken as log(20 + 2t), the ½ from the coefficient of t lost), a chain / product / quotient rule misapplied, a wrong
   formula, rule or identity — is a wrong set-up ("conceptual"), never a "calculation" slip, whatever type the model gave it. Read from the
   step's own comment; a comment that names an arithmetic / copying slip is left as the model typed it. */
const C12_TECHNIQUE_CALC = /\bdivi(?:de|ded|ding|sion) by (?:the )?(?:coefficient|derivative)\b|\bcoefficient(?: of \w+)?(?: [^\s,.;:]+)? (?:omitted|missing|missed|dropped|ignored|forgotten|left out)\b|\b(?:missing|missed|omitt(?:ed|ing)|dropp(?:ed|ing)|forg(?:ot|otten|etting)|without)(?: (?:the|a))? (?:factor|coefficient|division)\b/i;
const C12_CALCULUS = /integrat|differentiat|derivative|∫|\bd\/d[a-zθ]|\blog\b|\bln\b|chain rule/i;
const C12_TECHNIQUE_ANY = /\b(?:misappl\w+|wrongly applied|incorrectly applied|not applied|ignored|forg(?:ot|otten|etting)|missing|missed|omitt(?:ed|ing)|without)\b[^.;]{0,30}?\b(?:chain|product|quotient) rule\b|\b(?:chain|product|quotient) rule\b[^.;]{0,30}?\b(?:misapplied|not applied|ignored|wrongly|incorrectly|missed|omitted|missing)\b|\b(?:wrong(?:ly)?|incorrect(?:ly)?) (?:integrat\w*|differentiat\w*|anti-?derivative|derivative|standard (?:integral|result|form)|formula|rule|identity)\b|\b(?:integration|differentiation|anti-?derivative|formula|rule|identity) (?:is |was )?(?:wrong|incorrect|misapplied)\b|\bmisappl\w+ (?:the )?(?:\w+ )?(?:rule|formula|identity)\b/i;
/* Long-sheet Q29 (LPP): a wrong feasible region — region / shading / half-plane / inequality direction wrong, a corner point outside the
   region, corner points taken from a wrong region — is a wrong set-up too ("correct corner points", "region correctly shaded" are not). */
const C12_LPP_WRONG_REGION = /\b(?:wrong(?:ly)?|incorrect(?:ly)?|mistaken(?:ly)?)\s+(?:[\w-]+\s+){0,2}?(?:feasible region|region|shading|shaded|half-planes?|inequalit(?:y|ies)|corner points?)\b|\b(?:feasible region|region|shading|shaded region|half-planes?|inequalit(?:y|ies)|inequality signs?)\b(?:(?!\bbut\b|\bhowever\b|\byet\b)[^.;]){0,40}?\b(?:wrong(?:ly)?|incorrect(?:ly)?|mistaken(?:ly)?|violat\w*|revers\w*|flipped)\b|\b(?:not (?:in|inside|within)|outside) the feasible region\b|\binfeasible (?:point|corner|vertex)\b|\bwrong side of\b/i;
const C12_ARITH_SLIP = /\b(?:arithmetic|copied|copying|miscop\w*|transcri\w*|misread|slip|written as)\b/i;
// review of #2083: "Chain rule applied correctly, but 2·3 written as 5" names the technique only to say it was RIGHT — never a retype.
const C12_TECHNIQUE_RIGHT = /\b(?:chain|product|quotient) rule (?:is |was )?(?:applied |used )?correctly\b|\bcorrect(?:ly)? (?:applied |used |application of )?(?:the )?(?:chain|product|quotient) rule\b|\b(?:set up|applied|used|method) correctly\b/i;
function c12TechniqueError(s) {
  const ann = String(s.teacherAnnotation || '');
  if (C12_ARITH_SLIP.test(ann) || C12_TECHNIQUE_RIGHT.test(ann)) return false;
  return C12_TECHNIQUE_ANY.test(ann) || C12_LPP_WRONG_REGION.test(ann) || (C12_TECHNIQUE_CALC.test(ann) && C12_CALCULUS.test(ann + ' ' + String(s.correctedWorking || '')));
}
/* Re-review of #2101 (see the status-contradiction block): the second signal that must back a verdict word before a ✓ step loses its marks. */
const C12_OPENS_VERDICT = /^\s*[✓✔√]?\s*(?:×|incorrect(?:ly)?\b|wrong(?:ly)?\b|not correct\b|erroneous\b)/i;
function c12VerdictBacked(s, i, { q, raw, steps }) {
  if (s.mistakeType) return true;
  if (typeof s.correctedWorking === 'string' && s.correctedWorking.trim()) return true;
  const ann = String(s.teacherAnnotation || '');
  const firstClause = ann.split(/[;.]/)[0];
  if (C12_OPENS_VERDICT.test(ann) && !/\bcorrect(?:ly)?\b/i.test(firstClause)) return true; // not "Wrong options eliminated correctly"
  let last = -1;
  steps.forEach((t, j) => { if (!C12_ENDED.includes(t.status) && String(t.studentWork || '').trim()) last = j; });
  if (i === last && carriesValue(q, s)) { // BIO-GRADER-1: "inborn error" on a right last point is no verdict
    // Third review of #2101 (Note A): the key comparison is preferred where a key exists; the model's finalAnswerCorrect: false counts only
    // when the key does not MATCH (it is false on hundreds of ✓ full-marks last steps in the golden replies).
    const kc = q && q.finalAnswer ? compareFinalAnswer(String((raw && raw.studentFinalAnswer) || '') || s.studentWork || '', q.finalAnswer, { examClass: 12 }) : 'skip';
    if (kc === 'mismatch') return true;
    if (kc !== 'match' && raw && (raw.finalAnswerCorrect === false || raw.finalAnswerCorrect === 'false')) return true;
  }
  return false;
}
/* Owner ruling 12 Dec 2026: a LATER PART that uses a wrong result of an earlier part loses those marks (no ECF across parts) unless the
   earlier error is a copied / performed slip. Across parts only the model's explicit carried-forward signals are read (ECF, "carried",
   "from the student's general solution", "using the result of part (ii)") — an independent later part is marked on its merits. */
const C12_CROSS_PART = /\bcarried\b|\b(?:using|from|with|based on|uses?|on) (?:the )?(?:result|value|answer|solution|expression|equation|constant)s? (?:of|from|in|obtained in) (?:part|\(?[ivx]+\)|step)|\bstudent'?s (?:own )?(?:general solution|solution|result|value|answer|expression|equation|constant|integrated|K\b)/i;
/* Review of #2083: a step typed "conceptual" for something NOT WRITTEN ("Did not state that A⁻¹ exists since |A| ≠ 0", "reason missing") is an
   omission, not a wrong set-up: the later correct steps do not depend on it and keep their marks. */
const C12_OMISSION = /\b(?:did not|didn't|does not|doesn't|not|forgot to|failed to) (?:state|write|mention|give|justify|explain|include|label|name)\b|\bnot (?:stated|written|mentioned|justified|labelled|labeled)\b|\b(?:statement|reason|justification|explanation|condition|conclusion|mention)s?\b[^.;]{0,40}?\b(?:is |was |are |were )?(?:missing|omitted|absent|not (?:given|written|stated))\b|\b(?:missing|omitted|no) (?:statement|reason|justification|explanation|mention|condition|conclusion)s?\b/i;
const c12IsSetUp = (s) => s.mistakeType === 'conceptual' && String(s.studentWork || '').trim() && !C12_OMISSION.test(String(s.teacherAnnotation || '')) && (!(Number(s.marksAwarded) > 0) || s._c12Technique);
/* Review of #2083: a later part that uses a result the QUESTION GIVES ("show that …", "prove that …", "using the given result") is never
   zeroed for an error in the earlier part — the student may use the given result whatever they wrote above. */
const C12_GIVEN_RESULT = /\bgiven\b|\b(?:show|prove|verify)(?:n|d)? that\b|\bas shown\b/i;
const C12_CROSS_PART_ANNOTATION = (n) => 'Built on the wrong result of step ' + n + ' in an earlier part, so no marks (a later part using a wrong earlier result earns nothing).';
/* PHYS-GRADER-2 (golden eval 21 Dec 2026, cases 19 and 20): "field vertically upward" after a wrong magnitude formula, and "high resistivity
   gives a compact coil" after a false first reason, were ticked by the model and then zeroed ONLY for being the last step of an answer whose
   final values are wrong. A worded step (no equation, no number) that the model marked "correct" at full marks is its own point. The
   dependence signals (C12_DEPENDS, SETUP_WRONG, a check of the carried value) still zero it. Physics and Chemistry papers only: a Maths
   conclusion ("hence f is increasing") IS the result of the working before it (owner ruling 12 Dec 2026, unchanged). */
const C12_VALUE_WORK = /=|(?<![\w.])[-+−]?\d+(?:[.·]\d+)?(?:(?!\w)|(?=(?:cm|mm|nm|km|kg|mg|mA|mV|kV|eV|MeV|kJ|Hz|Pa|ms|deg|mol|rad|Wb|m|g|s(?!\s*[- ]?(?:orbital|electron|sub-?shell|block))|A|V|W|J|N|T|G|C|F|H|K|L|D)(?![\w])))/;
// a conclusion drawn from the working above it ("Hence the reaction is spontaneous", "Since v is positive, the image is virtual") is not its own point
const C12_CONCLUDES = new RegExp([
  '^\\s*(?:[Aa]ns(?:wer)?\\s*[:.\\-]?\\s*)?(?:\\(?[a-z0-9ivx]{1,4}[).]\\s*)?(?:(?:[Hh]ence|HENCE|[Tt]herefore|THEREFORE|[Tt]hus|THUS|[Ss]o(?!\\s+(?:that|long|far|many|much))|[Tt]his (?:means|shows|implies)|[Ii]t follows)(?!\\w)|[∴⇒])',
  // the sign of a result read as evidence: 'ΔG is negative so …', 'since the image distance is positive', 'the negative sign shows …'
  '\\b(?:[Nn]egative|[Pp]ositive|[Mm]inus|[Pp]lus)\\s+(?:sign|value)\\b',
  '(?<!\\b(?:charges?|charged|ions?|terminal|electrode|plate|side|end|slope)\\s)\\b(?:is|being|was|comes? out|came out)\\s+(?:to be\\s+|also\\s+)?(?:negative|positive)\\b(?!\\s*(?:charge|ion|terminal|electrode|plate|side|end|ly))',
  '\\b(?:[Ss]ince|[Aa]s|[Bb]ecause)\\s+(?:[vmfuqiEIVRBFQZnPλθ]|ΔG|ΔH|ΔS|E°?cell)\\s*(?:[<>≤≥]|(?:is|was)\\s+(?:less|more|greater|smaller|negative|positive))',
  '\\bmy\\s+(?:value|answer|result|calculation)\\b',
].join('|'), 'u');
// after a step already zeroed as dependent, the nature of the result is that step's result in words; a direction or a reason is not
const C12_RESULT_NATURE = /\b(?:real|virtual|inverted|erect|upright|magnified|diminished|enlarged|spontaneous|feasible)\b/i;
function c12WordedOwnPoint(s, q, laterStepZeroed) {
  const subject = q && q.examClass === 12 ? q.examSubject : null;
  if (subject !== 'physics' && subject !== 'chemistry') return false;
  const own = String(s.studentWork || '');
  if (C12_CONCLUDES.test(own) || (laterStepZeroed && C12_RESULT_NATURE.test(own))) return false;
  if (C12_VALUE_WORK.test(own) || !(s._available > 0)) return false;
  if (s.status === 'correct') return !s.mistakeType && Number(s.marksAwarded) >= s._available;
  // right but incomplete: the model paid part of it and names only what is MISSING, never a fault or a dependence
  const ann = String(s.teacherAnnotation || '');
  return s.status === 'partial' && (!s.mistakeType || s.mistakeType === 'presentation') && Number(s.marksAwarded) > 0
    && /^[\s½✓✔.\-–—]*(?:correct(?:ly)?|right(?:ly)?)\b/i.test(ann) && C12_ONLY_OMITS.test(ann) && !C12_NAMES_FAULT.test(ann);
}
/* PHYS-GRADER-2 (review of #2222): P6 pays another sign convention used consistently, so on a Physics mirror / lens question "v = 54 cm"
   against the key "v = −54 cm" is not a wrong value when the model ticked EVERY step in full: the ½ for a key mismatch is not taken for the
   sign alone. Any lost mark, mistake type or finalAnswerCorrect: false leaves the comparison as it was. */
const C12_OPTICS_Q = /\b(?:mirrors?|lens(?:es)?|refract\w*|spherical surface)\b/i;
const unsigned = (t) => String(t || '').replace(/(^|[=:≈,;(\s])[-+−–]\s*(?=\d)/g, '$1');
const C12_ONLY_OMITS = /\b(?:missing|missed|omit(?:s|ted)?|omission|incomplete|not? (?:mention|stat|explain|includ|address)\w*|(?:should|must|needs? to) also|also (?:state|mention|explain|note|needs?)|remember to)\b/i;
const C12_NAMES_FAULT = /\b(?:wrong(?:ly)?|incorrect(?:ly)?|errors?|mistakes?|depend\w*|contradict\w*|consequen\w*|carried|earlier|opposite|false|invalid|contrary|but it|not (?:quite |fully |entirely )?(?:correct|right|true)|(?:your|this|that) (?:value|result|answer)|value of)\b/i;
const C12_NATURE_PAIRS = [[/\breal\b/i, /\bvirtual\b/i], [/\b(?:erect|upright)\b/i, /\binverted\b/i]];
function c12SignOnlyOptics(steps, { q, raw, work }) {
  if (!q || q.examClass !== 12 || q.examSubject !== 'physics' || !C12_OPTICS_Q.test(String(q.questionText || ''))) return false;
  if (raw && (raw.finalAnswerCorrect === false || raw.finalAnswerCorrect === 'false')) return false;
  if (steps.some((t) => t.status !== 'correct' || t.mistakeType || Number(t.marksAwarded) < t._available)) return false;
  // only a DISTANCE's sign moves with the convention: never a ratio, a coordinate pair, or an opposite nature
  const key = String(q.finalAnswer || '');
  const said = String(work || '');
  if (!/[-−–]\s*\d+(?:\.\d+)?\s*(?:cm|mm|m)\b/.test(key) || /\d\s*:|\([^)]*\d[^)]*,[^)]*\d[^)]*\)/.test(key)) return false;
  if (C12_NATURE_PAIRS.some(([a, b]) => (a.test(key) && b.test(said) && !a.test(said)) || (b.test(key) && a.test(said) && !b.test(said)))) return false;
  return compareFinalAnswer(unsigned(said), unsigned(key), { examClass: 12 }) === 'match';
}
/* C12-INDEPENDENT-PART-1 (live Physics FM-01 Q31, 21 Dec 2026): "(b) Compare … with (i) … (ii) …" — the reply labels both steps "(b)", so a
   wrong (i) zeroed a right (ii) only for being the last step of the question. The owner ruling already marks an independent later PART on its
   merits (C12_CROSS_PART); this reads the same line one level down. Physics and Chemistry only: a Maths sub-part carries its result in symbols
   (V → dV/dx). True ONLY when ALL hold (else the step is zeroed as before):
     - the step's part is one letter, and THAT letter's own text in the question holds both sub-part labels once each, this one the later;
     - this sub-part does not ask for a follow-on ("hence", "using this"), and the marker names no dependence;
     - its work is a statement: no equation (a calculation may rest on the wrong result without saying so);
     - nothing under its label is a set-up or already zeroed, and it repeats no number of an earlier step that lost marks. PURE. */
const C12_SUB_LABEL = /^[\s"“]*(?:[Aa]ns(?:wer)?\s*[:.\-]?\s*)?(?:\(?[a-hA-H]\)\s*)?\(?(i{1,3}|iv|vi{0,3})\)/;
const C12_FOLLOW_ON = /\b(?:hence|thus|therefore|using (?:this|the|your|these|it)|from (?:this|the above|part|your)|above|obtained|so formed|(?:this|that|its|corresponding|resulting) (?:value|result|current|speed|field|energy|force|image|position))\b/i;
const C12_SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Every number of a line as a value: 3 × 10⁸, 3x10^8, 3 \times 10^{8} → "3.00e+8"; a power of ten is never read as a bare 10. PURE. */
function c12Values(t) {
  const flat = String(t || '').replace(/[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + (m[0] === '⁻' ? '-' : '') + [...m].map((c) => C12_SUPERSCRIPTS.indexOf(c)).filter((n) => n >= 0).join(''))
    .replace(/\\times|\\cdot/g, '×').replace(/\^\s*\{\s*([^}]*?)\s*\}/g, '^$1').replace(/\^\s*[−–]/g, '^-');
  const out = new Set();
  for (const m of flat.matchAll(/(\d+(?:\.\d+)?)\s*[×x*·]\s*10\s*\^\s*\+?(-?\d+)|10\s*\^\s*\+?(-?\d+)|\d+(?:\.\d+)?/g)) {
    const v = m[2] != null ? Number(m[1]) * 10 ** Number(m[2]) : m[3] != null ? 10 ** Number(m[3]) : Number(m[0]);
    if (Number.isFinite(v)) out.add(v.toExponential(2));
  }
  return out;
}
function c12OtherSubPart(steps, si, i, q, zeroedBy) {
  const subject = q && q.examClass === 12 ? q.examSubject : null;
  const k = partKey(steps[i].part);
  if ((subject !== 'physics' && subject !== 'chemistry') || !/^[a-h]$/.test(k)) return false;
  const ann = String(steps[i].teacherAnnotation || '');
  if (C12_DEPENDS.test(ann) || C12_CROSS_PART.test(ann) || c12Format.SETUP_WRONG.test(ann)) return false;
  // the letter's own text: "(b) … " up to the next lettered part
  const text = String(q.questionText || '');
  const from = text.indexOf('(' + k + ')');
  if (from < 0) return false;
  const own = text.slice(from + 3).split(/\([a-h]\)/)[0];
  const labels = steps.map(() => null);
  let cur = null;
  steps.forEach((s, j) => {
    if (partKey(s.part) !== k) return;
    const m = C12_SUB_LABEL.exec(String(s.studentWork || ''));
    if (m) cur = m[1];
    labels[j] = cur;
  });
  const mine = labels[i];
  if (!mine || !labels[si] || mine === labels[si]) return false;
  const once = (l) => own.split('(' + l + ')').length === 2;
  const at = (l) => own.indexOf('(' + l + ')');
  if (!once(mine) || !once(labels[si]) || at(mine) < at(labels[si])) return false;
  if (C12_FOLLOW_ON.test(own.slice(at(mine) + mine.length + 2).split(/\((?:i{1,3}|iv|vi{0,3})\)/)[0])) return false;
  const under = steps.filter((t, j) => j <= i && labels[j] === mine);
  // a statement, and not a conclusion drawn from the working above it ("Hence …", "since v is positive …")
  if (under.some((t) => /[=≈∝⇒→<>≤≥]/.test(String(t.studentWork || '')) || C12_CONCLUDES.test(String(t.studentWork || '').replace(C12_SUB_LABEL, '')))) return false;
  if (steps.some((t, j) => j < i && labels[j] === mine && (zeroedBy.has(j) || c12IsSetUp(t)))) return false;
  const given = c12Values(text);
  const used = new Set(under.flatMap((t) => [...c12Values(String(t.studentWork || '').replace(C12_SUB_LABEL, ''))]));
  return !steps.some((t, j) => j < i && labels[j] !== mine && (zeroedBy.has(j) || Number(t.marksAwarded) < t._available)
    && [...c12Values(t.studentWork)].some((v) => used.has(v) && !given.has(v)));
}
function c12SetUpDependents(steps, { q, raw, zeroedBy, departures, onZero }) {
  if (!steps.length || (departures && departures.length)) return null;
  steps.forEach((s, i) => {
    if (!carriesValue(q, s)) return; // BIO-GRADER-1: descriptive points never are, and never depend on, a wrong set-up
    if (zeroedBy.has(i) || s._flagged || C12_ENDED.includes(s.status) || !(VALUE_SLIPS.has(s.mistakeType) || s.mistakeType === 'conceptual')) return;
    if (!(Number(s.marksAwarded) < s._available || s.marksDeducted > 0)) return;
    if (c12TechniqueError(s)) {
      s.mistakeType = 'conceptual';
      // a named wrong technique / region is a set-up even where the step kept part of its marks (Q29: the lines drawn earn ½)
      Object.defineProperty(s, '_c12Technique', { value: true, enumerable: false, configurable: true, writable: true });
    }
  });
  let fi = -1;
  steps.forEach((s, i) => { if (!C12_ENDED.includes(s.status) && String(s.studentWork || '').trim()) fi = i; });
  let keyCheck = 'skip';
  if (q && q.finalAnswer && fi >= 0 && carriesValue(q, steps[fi])) keyCheck = compareFinalAnswer(String((raw && raw.studentFinalAnswer) || '') || steps[fi].studentWork || '', q.finalAnswer, { examClass: 12 });
  if (keyCheck === 'mismatch' && c12SignOnlyOptics(steps, { q, raw, work: String((raw && raw.studentFinalAnswer) || '') || steps[fi].studentWork })) keyCheck = 'skip';
  const statedWrong = raw && (raw.finalAnswerCorrect === false || raw.finalAnswerCorrect === 'false');
  const finalWrong = keyCheck === 'mismatch' || (statedWrong && keyCheck !== 'match');
  const setUpOf = new Map(); // part -> index of its first wrong set-up
  const zeroed = [];
  let lastSetUp = -1; // the latest wrong set-up so far, any part (for a later part built on it)
  steps.forEach((s, i) => {
    if (zeroedBy.has(i) || C12_ENDED.includes(s.status) || !carriesValue(q, s)) return;
    const k = partKey(s.part);
    if (!setUpOf.has(k)) {
      if (c12IsSetUp(s)) { setUpOf.set(k, i); lastSetUp = i; return; }
      // a later part: a step credited only because it carries the earlier part's wrong result earns nothing
      if (lastSetUp >= 0 && partKey(steps[lastSetUp].part) !== k && Number(s.marksAwarded) > 0) {
        const ann = String(s.teacherAnnotation || '');
        // (a "Stating the particular solution" step counts here: across parts only an explicit carried-forward signal is read)
        const givenResult = C12_GIVEN_RESULT.test(ann) || C12_GIVEN_RESULT.test(String((q && q.questionText) || ''));
        if (!s.mistakeType && !givenResult && (C12_DEPENDS.test(ann) || C12_CROSS_PART.test(ann) || c12Format.SETUP_WRONG.test(ann))) {
          s.marksAwarded = 0;
          s.status = 'incorrect';
          s._ecf = false;
          s._flagged = true;
          s.teacherAnnotation = '× ' + C12_CROSS_PART_ANNOTATION(steps[lastSetUp].stepNumber != null ? steps[lastSetUp].stepNumber : lastSetUp + 1);
          Object.defineProperty(s, '_c12SetUpOf', { value: lastSetUp, enumerable: false, configurable: true, writable: true });
          zeroedBy.set(i, lastSetUp);
          zeroed.push(i);
        }
      }
      return;
    }
    if (!(Number(s.marksAwarded) > 0)) return;
    const ann = String(s.teacherAnnotation || '');
    const desc = String(s.description || '');
    const statement = s.mistakeType === 'presentation' || C12_STATEMENT.test(desc);
    // PHYS-GRADER-2: on a Physics / Chemistry paper the last step may be a SEPARATE worded point (a direction, a second reason), not the
    // answer the wrong set-up produced; ticked in full by the model with no sign of dependence, it is marked on its merits.
    const answerStep = i === fi && finalWrong && !c12WordedOwnPoint(s, q, zeroed.some((j) => partKey(steps[j].part) === k))
      && !c12OtherSubPart(steps, setUpOf.get(k), i, q, zeroedBy);
    // review of #2083: a check / verification step is zeroed only when it verifies the carried wrong value (its comment says so — C12_DEPENDS),
    // (a dependent step of this set-up was already zeroed above it in the part), never merely for being a check after an unrelated wrong step
    const checksCarried = (C12_CHECK.test(desc) || C12_CHECK.test(ann)) && zeroed.some((j) => j < i && partKey(steps[j].part) === k && steps[j]._c12SetUpOf === setUpOf.get(k));
    const depends = answerStep || (!statement && (C12_DEPENDS.test(ann) || c12Format.SETUP_WRONG.test(ann) || checksCarried));
    if (!depends) return;
    const si = setUpOf.get(k);
    s.marksAwarded = 0;
    s.status = 'incorrect';
    s.mistakeType = null;
    s._ecf = false;
    s._flagged = true;
    s.teacherAnnotation = '× ' + C12_SETUP_LATER_ANNOTATION(steps[si].stepNumber != null ? steps[si].stepNumber : si + 1);
    Object.defineProperty(s, '_c12SetUpOf', { value: si, enumerable: false, configurable: true, writable: true });
    zeroedBy.set(i, si);
    zeroed.push(i);
  });
  let keyHalf = null;
  if (keyCheck === 'mismatch' && fi >= 0 && !zeroedBy.has(fi)) {
    const f = steps[fi];
    const k = partKey(f.part);
    const slipBefore = steps.some((t, j) => j < fi && partKey(t.part) === k && VALUE_SLIPS.has(t.mistakeType) && (Number(t.marksAwarded) < t._available || t.marksDeducted > 0));
    if (!setUpOf.has(k) && !slipBefore && f._available > 0 && Number(f.marksAwarded) >= f._available) {
      f.marksAwarded = half(f.marksAwarded - 0.5);
      f.status = f.marksAwarded > 0 ? 'partial' : 'incorrect';
      f.teacherAnnotation = (f.marksAwarded > 0 ? '½ ' : '× ') + C12_KEY_FINAL_ANNOTATION;
      f._flagged = true;
      keyHalf = fi;
    }
  }
  if (zeroed.length || keyHalf !== null) onZero();
  return { zeroed, keyHalf, keyCheck };
}

/** PR-2b: a rubric point that states the very value the arithmetic check found WRONG was derived
 *  from the student's answer, not the question (GS-M12-a: "Evaluating R² − r² = 8 … (1)", where
 *  1232/308 is 4) — it is dropped rather than shown as the scheme. */
function rubricStatesValue(point, rightRaw) {
  const v = String(rightRaw == null ? '' : rightRaw).replace(/\s*[A-Za-zΩ²³^]+\s*\.?\s*$/, '').replace(/[−–—]/g, '-').trim();
  if (!v || !/\d/.test(v)) return false;
  const esc = v.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&').replace(/\s+/g, '\\s*');
  return new RegExp('(?<![\\d./])' + esc + '(?![\\d./])').test(String(point || '').replace(/[−–—]/g, '-'));
}

/* ── GRADER-CREDIT-1 · AN EQUAL FINAL ANSWER IN ANOTHER FORM KEEPS ITS MARK (owner ruling B, 5 Nov 2026) ──
   CBSE ticks an answer EQUAL to the key in another form: 45/48 for 15/16 (2025 Maths 30/6/2 Q22, model answer
   book p.7), 4.5 A for 4.54 A (2025 Science 31/1/3 Q37(b), p.28). The prompt says so (rules.cjs
   EQUIVALENT_ANSWERS_PROMPT); this guard makes it hold where the model still marks such a final answer wrong.
   It can ONLY GIVE BACK — it never lowers a mark, a status or a type — and it fires only when ALL hold:
     - a stored key exists (q.finalAnswer) and the question does NOT demand a form (FORM_DEMANDED: simplify,
       lowest terms, "correct to N decimal places", nearest, "in terms of π", "express as" …) — where it does,
       the model's verdict stands (ruling B: enforce a demanded form);
     - no departure, no fudged step and no arithmetic flag in the question (a value reached through a broken
       line is not "equal by another method");
     - the final step (the last one with the student's work) lost marks, was not zeroed, is NOT typed
       "presentation" or "conceptual", and its annotation complains about the form, the rounding or the final
       value (VALUE_COMPLAINT) — never about stating, rejecting, justifying or working (NOT_A_VALUE_COMPLAINT),
       a unit, a label or the language; when typed "calculation"/"silly", its work is ONE line;
     - the step's final value AND the model's quoted studentFinalAnswer (when given) are each EQUAL to the key
       (verify.cjs equivalentFinalValue: exact, or within the rounding of the less precise decimal and 1%;
       a one-line key; the same variable), AND the student's own working on that line gives the key's value
       (requireWorking: "900/200 = 4.5 A" is a wrong substitution, never given back for 4.54 A).
   A presentation-typed "simplify" loss is left to the prompt rule (EQUIVALENT ANSWERS), not this guard.
   Then that step earns what it could earn, untyped, with one true comment, and the final answer counts as
   correct (the "wrong final answer" cap no longer applies). Where the final step lost NOTHING and only the
   model's "final answer wrong" verdict stands against it, that verdict is overruled only on a question
   without parts (in a multi-part question it may be about another part's answer) whose every step earned
   in full (so that verdict alone held the mark down).
   No stored key → no guard: the Answer Checker (single and multi) sends none, so there the prompt rule
   alone decides (rulings.surfaces.suite.cjs pins which surfaces carry a key). */
const FORM_DEMANDED = new RegExp([
  /\bsimplif(?:y|ied|ication)\b/, /\blowest terms?\b/, /\b(?:simplest|reduced|standard|surd|fraction(?:al)?|decimal|exponential|scientific|rational(?:ised|ized)?|lowest)\s+form\b/,
  /\bcorrect(?:ed)?\s+(?:up\s*)?to\b/, /\bup\s*to\s+(?:\w+\s+)?(?:decimal|place|significant)/, /\bround(?:ed|ing)?(?:\s+off)?\b/, /\bdecimals?\b/, /\bplaces?\s+of\s+decimals?\b/,
  /\bsignificant\s+(?:figures?|digits?)\b/, /\bapprox\w*/, /\b(?:\d+|one|two|three|four)\s+places?\b/, /\b\d+\s*(?:d\.\s*p|s\.\s*f)\b/, /\bnearest\b/, /\bin terms of\b/, /\bin the form\b/,
  /\bexpress\w*\b[^.?]*\b(?:as|in)\b/, /\bas an? (?:fraction|mixed (?:number|fraction)|percentage|whole number|integer)\b/, /\brationali[sz]/,
].map((r) => r.source).join('|'), 'i');
// Review round 1 (#1583, item 2): the guard gives back ONLY a loss whose complaint is about the FORM, the ROUNDING
// or the final VALUE itself — never a presentation-typed loss (units, format, working: not this guard's business),
// and never a complaint about stating / rejecting / justifying (a word problem's "say which root fits").
// Delta review (#1583, a7efcb2b): ONLY a complaint about the FORM of a right value — simplification, rounding,
// decimals, fractions, approximation, an equivalent form. A digit is not a complaint ("side = √16 = 4 cm, not
// 16/4" is a METHOD complaint), and any method word blocks the give-back.
const VALUE_COMPLAINT = /\b(?:simplif\w*|unsimplified|lowest terms|simplest|reduc\w*|round\w*|decimals?|fraction\w*|approximat\w*|equivalent|places?)\b/i;
const NOT_A_VALUE_COMPLAINT = /\b(?:state[sd]?|stating|reject\w*|which root|context|fits?|natural number|justif\w*|reason\w*|conclu\w*|explain\w*|working|steps?|shown?|method|not|instead|formula|wrong|should|incorrect)\b|√/i;
const EQUIVALENT_FORM_NOTE_CLAIM = /\b(?:simplif\w*|lowest terms|simplest form|round(?:ed|ing)?|decimal places?)\b|\bfinal answer\b[^.]*\b(?:incorrect|wrong|not (?:correct|right)|does not match)\b/i;
function restoreEquivalentFinalAnswer(steps, { q, raw, zeroedBy, finalAnswerCorrect }) {
  if (!q || !String(q.finalAnswer || '').trim()) return null;
  if (FORM_DEMANDED.test(String(q.questionText || q.question || ''))) return null;
  let at = -1;
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    if (steps[i].status !== 'withdrawn' && String(steps[i].studentWork || '').trim()) { at = i; break; }
  }
  if (at < 0 || zeroedBy.has(at)) return null;
  const s = steps[at];
  const lostHere = half(s._available - s.marksAwarded) > 0;
  if (!lostHere && finalAnswerCorrect !== false) return null;
  // Nothing to give back on the step itself: the model's "final answer wrong" verdict is overruled only for a
  // question WITHOUT parts (none labelled, none printed) — in a multi-part question that verdict may be about
  // another part's answer — and only where every step earned in full, so that verdict alone held the mark down.
  if (!lostHere && (steps.some((t) => t.part != null) || SUB_PART_MARKER.test(String(q.questionText || q.question || ''))
    || !steps.every((t) => t.status === 'withdrawn' || t.marksAwarded >= t._available))) return null;
  if (!['correct', 'partial', 'incorrect'].includes(s.status) || s._flagged || s._ecf) return null;
  if (s.mistakeType === 'conceptual' || s.mistakeType === 'presentation') return null;
  const why = [s.teacherAnnotation, s.correctedWorking].join(' . ');
  if (UNIT_LOSS.test(why) || /\bwrite the unit\b/i.test(why) || OTHER_FORMAT_FAULT.test(why) || LANGUAGE_LOSS.test(why) || TERMINOLOGY_LOSS.test(why)) return null;
  if (lostHere && (!VALUE_COMPLAINT.test(String(s.teacherAnnotation || '')) || NOT_A_VALUE_COMPLAINT.test(String(s.teacherAnnotation || '')))) return null;
  if ((s.mistakeType === 'calculation' || s.mistakeType === 'silly') && /\n/.test(String(s.studentWork).trim())) return null;
  if (falseEqualities(s.studentWork, { quoted: true, source: q.textAnswer }).length) return null;
  if (equivalentFinalValue(s.studentWork, q.finalAnswer, { requireWorking: true, ...c12Opt(q) }) !== 'equivalent') return null;
  const quoted = String((raw && raw.studentFinalAnswer) || '').trim();
  if (quoted && equivalentFinalValue(quoted, q.finalAnswer, c12Opt(q)) !== 'equivalent') return null;
  if (lostHere) {
    s.marksAwarded = s._available;
    s.marksDeducted = 0;
    s.status = 'correct';
    s.mistakeType = null;
    s.correctedWorking = null;
    s.teacherAnnotation = '✓ ' + R.EQUIVALENT_FINAL_ANSWER_ANNOTATION;
  }
  return { index: at, stepRestored: lostHere };
}

/* ── the one normaliser ────────────────────────────────────────────────────── */

/**
 * @param {object} q     the SENT question (trusted marks/scheme/key).
 * @param {object|null} raw  the model's entry for it (null when it omitted the question).
 * @param {{ acceptsV2?: boolean, answerInput?: boolean|null,
 *           inventory?: { present: boolean, firstLines: string[] }|null }} ctx
 * @returns {object} one per-question result in the legacy or v2 shape. Internal facts for the
 *          caller (`_graded`, `_withheld`) are non-enumerable.
 */
/** MCQ-TYPE-2 (review should-fix b) · does this objective question OFFER OPTIONS — an MCQ or an
 *  Assertion-Reason item? Read from the bank's options array or format when present; otherwise from
 *  the question TEXT, which is how Check & Improve sends an MCQ (detect marks it objective, and the
 *  options live in the text: "(A) −8  (B) 8  (C) −4  (D) 4"). A fill-in-the-blank or a Section-A
 *  one-liner offers none, so it never carries a 0-mark habit. */
function objectiveOffersOptions(q) {
  if (!q) return false;
  if (Array.isArray(q.options) && q.options.some((o) => o != null && String(o).trim())) return true;
  const t = String(q.format || q.qType || '').toLowerCase();
  if (t === 'mcq' || t === 'ar' || t === 'assertionreason' || t === 'assertion-reason') return true;
  const text = String(q.questionText || q.question || '');
  // GRADE-MARKS-1 (S2) · read from the TEXT only when it really is a printed option list:
  //   Assertion-Reason needs BOTH "Assertion (A)" and "Reason (R)" ("give a reason for the assertion
  //   that …" is a written question);
  //   otherwise ONE label style printed as an option list:
  //   · letters "(a)", "a)", "a."/"A." — all FOUR, a b c d, in order (a CBSE MCQ prints four; "Prove
  //     that a) … and b) …" has two), the first not an instruction ("a) Find the HCF … b) Hence …" is
  //     sub-parts). NO length cap: a Science MCQ's options are often full sentences;
  //   · "(i)" / "(1)" — at least three in order, each TERSE (≤ 40 chars) and none an instruction
  //     ("(i) Find the distance. (ii) Find the angle." is a case study's parts).
  if (/\bassertion\s*\(\s*a\s*\)/i.test(text) && /\breason\s*\(\s*r\s*\)/i.test(text)) return true;
  return OPTION_LIST_STYLES.some((style) => isOptionList(text, style));
}

const OPTION_INSTRUCTION = /^(?:find|prove|show|state|define|explain|calculate|hence|give|write|draw|name|determine|evaluate|solve|derive|justify|describe|list|compare|verify|construct)\b/i;
const ROMAN_INDEX = { i: 0, ii: 1, iii: 2, iv: 3 };
/** Each label style: its marker pattern (group 1 = the label) and the label's position (0 = first option). */
const LETTER = (l) => 'abcd'.indexOf(l.toLowerCase());
const OPTION_LIST_STYLES = [
  { re: /\(\s*([a-d])\s*\)/gi, index: LETTER, letters: true },
  { re: /(?:^|[\s:;,?])([a-d])\)(?=\s)/gi, index: LETTER, letters: true },
  { re: /(?:^|[\s:;,?])([a-d])\.(?=\s)/gi, index: LETTER, letters: true },
  { re: /\(\s*(i{1,3}|iv)\s*\)/gi, index: (l) => ROMAN_INDEX[l.toLowerCase()], letters: false },
  { re: /\(\s*([1-4])\s*\)/g, index: (l) => Number(l) - 1, letters: false },
];

/** True when `text` holds an option list in this one label style (see objectiveOffersOptions). */
function isOptionList(text, style) {
  const marks = [...text.matchAll(style.re)].map((m) => ({ i: style.index(m[1]), start: m.index, end: m.index + m[0].length }));
  const need = style.letters ? 4 : 3;
  if (marks.length < need) return false;
  // the first markers, in order, label the first, second, third (and, for letters, fourth) option
  for (let k = 0; k < need; k += 1) if (marks[k].i !== k) return false;
  const optionText = (k) => text.slice(marks[k].end, k + 1 < marks.length ? marks[k + 1].start : text.length)
    .replace(/\[\s*\d+\s*\]\s*$/, '').trim();
  if (style.letters) {
    // no length cap (a Science option is often a sentence); the FIRST option must not be an instruction
    const first = optionText(0);
    return Boolean(first) && !OPTION_INSTRUCTION.test(first);
  }
  for (let k = 0; k < marks.length; k += 1) {
    const opt = optionText(k);
    if (!opt || opt.length > 40 || OPTION_INSTRUCTION.test(opt)) return false;
  }
  return true;
}

/* ── GRADER-HALFMARK-1 R1 (owner ruling 9 Dec 2026) · a WHOLE 1-mark question is 0 or 1 ─────────────────────────
   "MCQs are always given either 1 or 0" — extended by the owner to ANY 1-mark question: an objective one is already
   0 / full (clampObjectiveResult, untouched); this covers the rest — a typed or uploaded 1-mark question not flagged
   objective, which the subjective path could leave at ½. THE ROUNDING RULE (owner ruling 9 Dec 2026: "the right value
   with only a format slip scores 1"), decided by WHAT WAS LOST, never by the steps' sum (oneMarkRoundsUp):
     FULL (1) only when ALL hold — the model did NOT say the final answer is wrong (finalAnswerCorrect !== false; an
       unstated verdict is allowed), the stored-key check is not a mismatch, no server finding stands against the
       working (an accepted departure, a fudged factorisation, a false equality), and EVERY lost ½ is typed
       "presentation" (a missing unit, the medium, state symbols …), with at least one such loss unless the model
       stated the answer right. The ½ is given back; the step keeps its type as a 0-mark habit, so Mistake
       Intelligence still records it (the MCQ-TYPE-2 shape: the mark is full, nothing is lost, the habit is kept).
     ZERO otherwise — a conceptual / calculation / silly or untyped loss (one of two values, a wrong reason), a stated
       wrong answer. The credited ½ is taken back; the loss is charged to the step that was wrong (its type).
   Only a ½ moves: a 0 or a 1 is left exactly as it was, and a PART of a bigger question is never touched (its
   question's total is not 1). Kill switch: GRADER_HALFMARK_1M_DISABLED=1. Set at PROCESS START (how production sets it)
   it turns off the prompt sentences and this snap together (R.HALFMARK_1M_OFF, read at load like every prompt switch).
   It is ALSO read per call here, so the in-process surface suites can prove the snap's kill switch on all nine rows
   without a child process per row — the GRADER_TYPE_1_DISABLED precedent (graderType1Disabled). Per call it can only
   turn the snap OFF, never on. */
/** An uploaded 1-mark question with printed options (the detect / grade-route rule, detect.printedOptionsObjective, or
 *  an options list the request carries) whose answer PICKS one of them, and no bank identity of its own (a bank row
 *  carries its own objectivity — section / format / qType / correctOption). */
function uploadedMcqPicked(q, steps, totalMarks) {
  if (halfmark1mDisabled() || !(Number(totalMarks) <= 1) || !q) return false;
  // review N1: the SAME identity test as the grade routes (routes/checkSolution.cjs hasBankObjectiveMeta) — an options[]
  // list is bank identity (a bank row carries its own objectivity), never upgraded here. Only printed options in the text.
  if (q.section || q.format || q.qType || q.correctOption || (Array.isArray(q.options) && q.options.some((o) => o != null && String(o).trim()))) return false;
  const options = [];
  if (!require('./detect.cjs').printedOptionsObjective(String(q.questionText || q.question || ''))) return false;
  const typed = q.textAnswer && String(q.textAnswer).trim() ? [{ studentWork: String(q.textAnswer) }] : [];
  return Boolean(extractOptionPick(steps, options).pick || (typed.length && extractOptionPick(typed, options).pick) || (q.pickedOption != null && String(q.pickedOption).trim()));
}
const halfmark1mDisabled = () => R.HALFMARK_1M_OFF || process.env.GRADER_HALFMARK_1M_DISABLED === '1';
const lostOfStep = (s) => half(Math.max(0, (s._available || 0) - s.marksAwarded, Number(s.marksDeducted) || 0));
function oneMarkRoundsUp(steps, { raw, keyCheck, findings }) {
  if (findings || keyCheck === 'mismatch') return false;
  const stated = raw && (raw.finalAnswerCorrect === true || raw.finalAnswerCorrect === 'true') ? true
    : raw && (raw.finalAnswerCorrect === false || raw.finalAnswerCorrect === 'false') ? false : null;
  // only a STATED "wrong" blocks: a silent model leaves finalAnswerCorrect derived from the last step's status, which a
  // unit slip alone makes "partial" — that derivation must not zero a right value (review B2: V = 20, verdict null)
  if (stated === false) return false;
  const lossy = steps.filter((s) => s.status !== 'withdrawn' && lostOfStep(s) > 0);
  if (lossy.some((s) => s.mistakeType !== 'presentation')) return false;
  return lossy.length > 0 || stated === true;
}
const HALF_MARK_CLAIM = /½|\bhalf[\s-]+(?:a\s+)?marks?\b|\b0\.5\s*marks?\b/i;
const OPEN_GLYPH = /^\s*(?:½|×|✗|✘|✓|✔|\u2212\u00BD:?|-½:?)\s*/;
function snapOneMarkQuestion(steps, right) {
  const live = steps.filter((s) => s.status !== 'withdrawn' && s.status !== 'unattempted');
  if (right) {
    let need = half(1 - live.reduce((a, s) => a + (Number(s.marksAwarded) || 0), 0));
    for (const s of live) {
      const lost = half(Math.max(0, (s._available || 0) - s.marksAwarded));
      // a blank "missing" step holds no work to credit; its loss is released by the ledger (nothing is lost now)
      if (!(lost > 0) || !(need > 0) || s.status === 'missing') continue;
      const add = Math.min(lost, need);
      s.marksAwarded = half(s.marksAwarded + add);
      s.marksDeducted = 0;
      need = half(need - add);
      if (s.mistakeType) s._oneMarkHabit = true; else if (s.status === 'partial' || s.status === 'incorrect') s.status = 'correct';
      // the deduction's own glyph ("½", "×", "−½:") and the exam-technique cap line are no longer true; the advice stays
      let ann = String(s.teacherAnnotation || '').replace(R.EXAM_TECHNIQUE_CAP_ANNOTATION, '').replace(OPEN_GLYPH, '').trim();
      ann = ann ? ann.charAt(0).toUpperCase() + ann.slice(1) : '';
      s.teacherAnnotation = ((ann ? ann + ' ' : '') + R.ONE_MARK_FULL_ANNOTATION).replace(/\s+/g, ' ').trim();
    }
    const worked = live.filter((s) => s.status !== 'missing');
    if (need > 0 && worked.length) {
      // the model's ledger offered less than 1 in all: the rest goes on the last worked step, which can now earn it
      const s = worked[worked.length - 1];
      s.marksAwarded = half(s.marksAwarded + need);
      s._available = Math.max(s._available || 0, s.marksAwarded);
    }
    return 'full';
  }
  for (const s of live) {
    if (!(s.marksAwarded > 0)) continue;
    const clean = !s.mistakeType && s.status === 'correct' && !(s.marksDeducted > 0);
    s.marksAwarded = 0;
    if (clean) {
      s.status = 'partial';
      s._oneMarkWithheld = true;
      s.teacherAnnotation = (String(s.teacherAnnotation || '').trim() + ' ' + R.ONE_MARK_WITHHELD_ANNOTATION).trim();
    } else {
      s.status = 'incorrect';
      s.teacherAnnotation = String(s.teacherAnnotation || '').replace(/^\s*½\s*/, '× ');
    }
  }
  return 'zero';
}

/** GRADER-SETUP-B-1 (B5, owner ruling 12 Dec 2026: "wrong final answer, every step ticked"). The final answer is WRONG — the
 *  stored key does not match it (keyCheck 'mismatch' — only with GRADER_SETUP_B_KEY_MISMATCH=1, default OFF), or the model STATED
 *  finalAnswerCorrect false; on a question with ONE part only, and never after an arithmetic flag —
 *  and EVERY other step of that part earned its marks: no step records what went wrong (a copied / performed slip, typed or
 *  flagged by the arithmetic check; a carried value `_ecf`; a wrong set-up "conceptual" — interpretation, stated in the PR: the
 *  cause IS recorded and whether the answer depends on it is the model's call under option B; or a missing / wrong step the model
 *  left untyped; a FORMAT loss ("presentation") only against the model's verdict, never against a key mismatch). Then the step that states the final answer earns 0 for it:
 *  marksAwarded 0, status "incorrect", ×, untyped (no cause is recorded — never guessed). Only a step the model left UNTYPED
 *  (ticked, or part-marked with no recorded reason); a key that MATCHES outranks a stated "wrong". Skipped: a departure or a fudged factorisation (their own rules zero the work), a step already zeroed, a step
 *  that earned nothing. The step that states the answer is the last worked step whose work contains the quoted final
 *  answer, else the last worked step. Returns the step it zeroed, or null. */
function setupBWrongFinalAnswer(steps, { raw, zeroedBy, keyCheck, finalAnswerCorrect, departures, fudged, arithmeticFlags = 0 }) {
  // the same skips as restoreEquivalentFinalAnswer: after a departure, a fudged line or an arithmetic flag the equal-form give-back
  // never ran, so a key "mismatch" there may be an equal form — today's −½ cap stands.
  if (departures.length || fudged || arithmeticFlags > 0) return null;
  const worked = steps.filter((s) => s && !['withdrawn', 'unattempted', 'missing'].includes(s.status) && String(s.studentWork || '').trim());
  if (!worked.length) return null;
  // the model's STATED verdict only (a verdict derived from the last step's status is not a statement that the answer is wrong)
  const statedWrong = Boolean(raw) && (raw.finalAnswerCorrect === false || raw.finalAnswerCorrect === 'false') && finalAnswerCorrect === false;
  const parts = new Set(steps.filter((s) => s && s.status !== 'withdrawn').map((s) => partKey(s.part)));
  // a key that MATCHES the answer outranks the model's verdict (its "wrong" is then about something else — a rejected root, a term)
  // ONE part only, on either trigger; the key-mismatch trigger only when opted in (setupBKeyMismatchEnabled, above).
  const keyTrigger = keyCheck === 'mismatch' && setupBKeyMismatchEnabled();
  // independent review of #2089 (N3): the model's stated "wrong" alone is never enough — with NO key comparison (keyCheck 'skip')
  // a correct S10 = 155 or a ticked Science explanation was zeroed. The stated verdict counts only where the stored key ALSO
  // says mismatch; with no key (or a key that matches) the question keeps the base behaviour (the −½ cap below).
  const wrong = parts.size <= 1 && keyCheck === 'mismatch' && (keyTrigger || statedWrong);
  if (!wrong) return null;
  const norm = (t) => String(t || '').replace(/\s+/g, '').toLowerCase();
  const quoted = norm(raw && raw.studentFinalAnswer);
  const answerStep = (quoted && [...worked].reverse().find((s) => norm(s.studentWork).includes(quoted))) || worked[worked.length - 1];
  const at = steps.indexOf(answerStep);
  // only a step the model left UNTYPED: a step it already charged with a recorded reason (a term, a unit, a slip) keeps that charge
  if (at < 0 || zeroedBy.has(at) || !(answerStep.marksAwarded > 0) || answerStep.mistakeType) return null;
  const k = partKey(answerStep.part);
  // "every step ticked": ANY other step of that part that lost marks (a slip, a wrong set-up, a missing or wrong step — typed or
  // not), or that carries a value forward, is the model's own record of what went wrong. Against a KEY mismatch (a wrong VALUE) a
  // format loss ("presentation") explains nothing; against the model's verdict alone it may be the very thing it judged wrong
  // (golden GS-M10-a: the conclusion line missing; GS-S06-b: "clotting cells" for platelets).
  const explained = steps.some((t, j) => j !== at && partKey(t.part) === k && !zeroedBy.has(j) && t.status !== 'withdrawn'
    && (t._ecf || ((!keyTrigger || t.mistakeType !== 'presentation')
      && ((Number(t._available) || 0) > (Number(t.marksAwarded) || 0) || Number(t.marksDeducted) > 0 || ['missing', 'incorrect', 'partial', 'unattempted'].includes(t.status)))));
  if (explained) return null;
  answerStep.marksAwarded = 0;
  answerStep.status = 'incorrect';
  answerStep.teacherAnnotation = '× ' + R.SETUP_B_WRONG_FINAL_ANSWER_ANNOTATION;
  answerStep._flagged = true;
  answerStep._ecf = false;
  answerStep._setupBFinalAnswer = true;
  return answerStep;
}

function normaliseQuestionResult(q, raw, ctx = {}) {
  // C12-GRADER-RULES-1 · Class 12 only: the model's \( \) delimiters come off before the checks and go back on at the end.
  let c12Restore = null;
  if (q && q.examClass === 12 && raw && typeof raw === 'object') ({ raw, restore: c12Restore } = c12Format.undelimitRaw(raw));
  if (q && q.examClass === 12 && ctx && ctx.inventory && Array.isArray(ctx.inventory.firstLines)) {
    ctx = { ...ctx, inventory: { ...ctx.inventory, firstLines: ctx.inventory.firstLines.map(c12Format.undelimit) } };
  }
  const v2 = ctx.acceptsV2 === true;
  const totalMarks = Number(q.marks) > 0 ? Number(q.marks) : 1;
  const typed = String((q && q.textAnswer) || '').trim().length > 0;
  const bankObjective = isObjective(q);
  // GRADER-HALFMARK-1 (owner clarification 9 Dec 07:53): `let` — an uploaded MCQ that detect did not flag is upgraded below.
  let questionIsObjective = bankObjective || (q.objective === true && totalMarks <= 1);

  const pending = (note, extra = {}) => {
    const out = { qNumber: q.qNumber, couldNotRead: true, totalMarks, marksAwarded: 0, note };
    if (v2) {
      // D29 (Controller B's ask (2)): an UNREADABLE page (or a withheld grade) is couldNotRead
      // with objectiveResolved NULL — `objectiveResolved: false` is reserved for an unread or
      // ambiguous PICK on an otherwise readable page (see `unreadPick` below).
      Object.assign(out, {
        answerMismatch: null,
        departureKind: null,
        marksLostByType: zeroLost(),
        rubric: null,
        objectiveResolved: null,
        // PR-3 (C8): WHY it was not graded, for a client that can render it — "unreadable"
        // (the answer could not be read), "withheld" (C6), "timeout" / "error" (the marking
        // did not finish) — the four values the client knows (SCORECARD-MI). null on every graded
        // result, and on an unread PICK (its state is objectiveResolved: false, which the client
        // renders as "we couldn't read your option"; an unknown value would read "try again").
        notGraded: extra.notGraded || 'unreadable',
      }, extra.v2 || {});
    }
    Object.defineProperty(out, '_graded', { value: false });
    Object.defineProperty(out, '_reason', { value: extra.reason || 'couldNotRead' });
    return out;
  };

  // 0a · SUBJECT-SCOPE-1: the question is from a subject LazyTopper does not check (detect said
  // "Other: <subject>"). It was never sent to the model: honest pending, never a 0, never charged
  // (charge.cjs keys on `_reason`), never recorded. Only the grade routes' scope split passes this.
  if (ctx.notGraded === 'outOfScope') {
    return pending(require('./subjectScope.cjs').OUT_OF_SCOPE_NOTE, { reason: 'outOfScope', notGraded: 'outOfScope' });
  }

  // 0 · PR-3 (C8): the marking of this question did not FINISH (its chunk timed out, or the
  // model call / reply failed after its one retry). Honest pending, never a 0, never charged.
  if (ctx.notGraded === 'timeout' || ctx.notGraded === 'error') {
    const timedOut = ctx.notGraded === 'timeout';
    return pending(timedOut ? R.NOT_GRADED_TIMEOUT_NOTE : R.NOT_GRADED_ERROR_NOTE,
      { reason: timedOut ? 'timeout' : 'failed', notGraded: ctx.notGraded });
  }

  // 1 · Honest failure: the model could not locate/read this answer. Never a fabricated 0.
  if (!raw || raw.couldNotRead === true || raw.couldNotRead === 'true') {
    return pending(pendingNote(q, String((raw && raw.note) || '').trim()), { reason: 'couldNotRead' });
  }

  // C3 · P0 — a question with NO answer input is UNATTEMPTED: no marks, no type, whatever
  // the model returned (the model has nothing of the student's to grade for it).
  const unattempted = (note, reason) => {
    const step = {
      stepNumber: 1, description: 'Answer', studentWork: '', status: v2 ? 'unattempted' : 'missing',
      marksAwarded: 0, marksDeducted: totalMarks, teacherAnnotation: '', mistakeType: null,
      correctedWorking: null, isDeparture: false, isReturn: false,
    };
    if (v2) { step.part = null; step.marksAvailable = totalMarks; }
    const out = {
      qNumber: q.qNumber, couldNotRead: false, ok: true, totalMarks, marksAwarded: 0, percentage: 0,
      annotatedSteps: [step],
      mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, departure: 0 },
      teacherNote: note, questionDepartureError: false, objective: questionIsObjective,
    };
    if (v2) {
      const lost = zeroLost();
      lost.unattempted = totalMarks;
      Object.assign(out, { answerMismatch: null, departureKind: null, marksLostByType: lost, rubric: null, objectiveResolved: questionIsObjective ? true : null, notGraded: null });
    }
    Object.defineProperty(out, '_graded', { value: true });
    Object.defineProperty(out, '_reason', { value: reason || 'unattempted' });
    return out;
  };
  if (ctx.answerInput === false) return unattempted(R.NO_ANSWER_SUBMITTED_NOTE);

  // 2 · steps — and genuinely unattempted work reported as "unattempted", never "missing" (D29)
  const all = normaliseSteps(raw.annotatedSteps);
  markGenuinelyUnattempted(all);
  // GRADER-HALFMARK-1 (owner clarification, 9 Dec 2026 07:53): "an MCQ is always 1 or 0 — judged on the option chosen
  // only, never on format / working", INCLUDING an uploaded one detect failed to flag objective. Where the question
  // prints its options and the student's answer picks one, it is scored as the objective question it is.
  let optionPickUpgraded = false;
  if (!questionIsObjective && uploadedMcqPicked(q, all, totalMarks)) { questionIsObjective = true; optionPickUpgraded = true; }

  // C3 · P0 (D23) — held to the page inventory the model committed to before grading (one
  // document for the whole set only; ctx.inventory is null everywhere else and when the
  // reply carried no usable inventory).
  {
    const verdict = inventoryVerdict(ctx.inventory, all, raw, { objective: questionIsObjective });
    // D38: a question ABSENT from the inventory (no number or answer found on any uploaded page)
    // is NOT GRADED — legacy couldNotRead (the pre-lane "pending, re-upload" path), v2
    // couldNotRead + notGraded "unreadable" — never a final 0, and never charged (C9). A question
    // that IS in the inventory but with no work / a non-attempt stays UNATTEMPTED (ruling 7).
    if (verdict === 'notInInventory') return pending(R.NOT_FOUND_ON_PAGE_NOTE, { reason: 'notInInventory', notGraded: 'unreadable' });
    if (verdict) return unattempted(R.NO_ANSWER_ON_PAGE_NOTE, verdict);
  }

  // C3 · P0 — "working" that reproduces the stored scheme is not on the page. When most of
  // the credited steps do, the answer was never there: UNATTEMPTED, never marks.
  // HOTFIX-1: never for a question the page inventory confirms (listed, first line in its work).
  if (!inventoryConfirms(ctx.inventory, all, raw)) {
    const credited = all.filter((s) => (s.status === 'correct' || s.status === 'partial') && s.marksAwarded > 0 && s.studentWork);
    const copied = credited.filter((s) => copiesScheme(s.studentWork, q));
    if (copied.length > 0 && copied.length * 2 >= credited.length) {
      const out = unattempted(R.NO_ANSWER_ON_PAGE_NOTE);
      // GRADE-MISS-1: telemetry only (gradeTiming outcomes) — which zero this was. Never read by grading or charging.
      Object.defineProperty(out, '_schemeCopy', { value: true });
      return out;
    }
  }

  // 3 · ANSWER–QUESTION MISMATCH (C3b). Evidence-gated, conservative: the target is ZERO
  //     false mismatches, so "no" is accepted only with a verbatim quote from the question
  //     that really is in the question, a quote from the work (that really is in a typed
  //     answer), and no step the model itself marked correct with marks.
  let answerMismatch = null;
  if (isRealQuestionText(q)) {
    const addr = String(raw.addressesQuestion || '').toLowerCase();
    if (addr === 'yes' || addr === 'partly') answerMismatch = false;
    else if (addr === 'no') {
      const ev = raw.mismatchEvidence || {};
      const qOk = contains(q.questionText, ev.question);
      const wq = String(ev.work || '').trim();
      const wOk = wq.length > 0 && (!typed || contains(q.textAnswer, wq));
      const creditedStep = all.some((s) => s.status === 'correct' && s.marksAwarded > 0);
      // An explicit NON-ATTEMPT ("Don't know", a blank page) is UNATTEMPTED — the fourth state —
      // never an answer to a different question (D29; live acceptance 2026-10-05: the owner's
      // Q6 "Don't know" and GS-M24-a's blank page came back "does not address the question").
      // The discriminator is the model's own WORK quote: a non-attempt phrase is no evidence of
      // a different question. (Steps alone are not: a wrong PAGE of printed questions also comes
      // back as one "unattempted" step, with a real quote of the unrelated page — GS-MM-03.)
      const nonAttempt = nonAttemptText(ev.work) !== null;
      answerMismatch = nonAttempt ? false : qOk && wOk && !creditedStep;
    }
  }
  if (answerMismatch === true) {
    const out = {
      qNumber: q.qNumber, couldNotRead: false, ok: true, totalMarks, marksAwarded: 0, percentage: 0,
      annotatedSteps: [],
      mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, departure: 0 },
      teacherNote: v2 ? R.MISMATCH_NOTE_V2 : R.MISMATCH_NOTE_LEGACY,
      questionDepartureError: false,
      objective: questionIsObjective,
    };
    if (v2) Object.assign(out, { answerMismatch: true, departureKind: null, marksLostByType: zeroLost(), rubric: null, objectiveResolved: questionIsObjective ? false : null, notGraded: null });
    Object.defineProperty(out, '_graded', { value: !v2 }); // legacy: a real examiner 0; v2: not graded
    Object.defineProperty(out, '_reason', { value: 'answerMismatch' });
    return out;
  }

  // 4 · withdrawn work is not assessed: it never enters marks, ECF, types or counts.
  const steps = all.filter((s) => s.status !== 'withdrawn');

  // 4b · A17 owner ruling 2 (GRADING-JOBS-1): a question the student did not attempt AT ALL —
  // blank, "Don't know", struck out with nothing in its place — is NOT ATTEMPTED on EVERY
  // question, objective AND subjective, single AND paper: 0 marks, no mistake type, and never
  // charged (charge.cjs keys on `_reason === 'graded'`; this is 'notAttempted'). Before A17 this
  // check sat inside the objective branch, so a subjective "Don't know" fell through to a graded,
  // charged 0 (FU-GRADER-UNATTEMPTED-SINGLE-CHARGED). A question with ANY attempted part is graded.
  if (steps.length > 0 && steps.every((s) => s.status === 'unattempted')) {
    const out = unattempted(R.NOT_ATTEMPTED_NOTE, 'notAttempted');
    // v2: the mismatch verdict computed above stands (a non-attempt is never a mismatch: false).
    if (v2 && answerMismatch !== null) out.answerMismatch = answerMismatch;
    return out;
  }

  // 5 · OBJECTIVE: 0 or full on the option alone.
  let objectiveVerdict = null;
  if (questionIsObjective) {
    objectiveVerdict = clampObjectiveResult(q, steps, totalMarks, raw.finalAnswerCorrect);
    if (!objectiveVerdict.resolved && v2) {
      // An unread pick is honest-UNGRADED, never a 0 (owner ruling ②) — said to a client
      // that can render it. D29 (Controller B's ask (2)): the PAGE was read (couldNotRead
      // false), only the PICK could not be — `objectiveResolved: false`, not graded (excluded
      // from the paper's graded totals exactly like couldNotRead). The legacy shape has no way
      // to say "ungraded" for an answered question, so a legacy client keeps today's 0 (C7).
      const out = {
        qNumber: q.qNumber, couldNotRead: false, ok: true, totalMarks, marksAwarded: 0, percentage: 0,
        annotatedSteps: [],
        mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, departure: 0 },
        // review N2: an upgraded MCQ whose pick WAS read but whose right option no one stated (no key, no verdict)
        teacherNote: optionPickUpgraded ? R.OPTION_UNCONFIRMED_NOTE : R.UNREAD_OPTION_NOTE, questionDepartureError: false, objective: true,
        answerMismatch: null, departureKind: null, marksLostByType: zeroLost(), rubric: null, objectiveResolved: false,
        notGraded: null, // PR-3: v2 only — the state is objectiveResolved: false, never a notGraded reason
      };
      Object.defineProperty(out, '_graded', { value: false });
      Object.defineProperty(out, '_reason', { value: 'objectiveUnresolved' });
      return out;
    }
  }
  applyObjectiveMistakeGuard(steps, { objective: questionIsObjective, options: q.options, typedAnswer: q.textAnswer });
  // owner clarification (9 Dec 07:53): an MCQ / A-R is judged on the OPTION only, never on format — so on ANY objective
  // question a format ("presentation") remark is never a type: not the lost mark's reason, not a habit. Kill switch: R1's.
  if (questionIsObjective && !halfmark1mDisabled()) for (const s of steps) if (s.mistakeType === 'presentation') s.mistakeType = null;
  // GRADER-BALANCE-1 (owner ruling 5 Nov 2026): ½ per unbalanced equation, typed by what the student wrote
  // (applyBalancingRuling). Before the units / medium rulings and the exam-technique cap, which then count it.
  if (!questionIsObjective) applyBalancingRuling(steps, { q, siblings: ctx.siblings, subject: ctx.subjectHint || raw.subject || q.subject });
  // GRADER-HALFMARK-1 R2: a state-symbol loss reported as its own blank step is exam technique ("missing", presentation),
  // never "unattempted" — before the exam-technique cap, which then counts it. Types and status only; no mark moves.
  if (!questionIsObjective) typeStateSymbolSteps(steps, { totalMarks, subject: ctx.subjectHint || raw.subject || q.subject });
  // A17 ruling 1, deterministic: a missing/wrong unit costs exactly ½ once per question, in Maths
  // AND Science, never on a pure number, and says so in one fixed comment (applyUnitRuling).
  const unitRuling = questionIsObjective ? { charged: 0, restored: 0 } : applyUnitRuling(steps, q);
  // A17 ruling 3 (owner change 2026-10-06): Hinglish loses exactly ½ once, typed presentation, with
  // one fixed comment; no other language deduction stands (applyMediumRuling).
  const mediumRuling = questionIsObjective ? { medium: null, charged: 0, restored: 0 } : applyMediumRuling(steps, q, raw);
  // A17 owner ruling B: all exam-technique (presentation) deductions of one answer ≤ 1 (½ on a 1-mark answer).
  // MISSING-TYPE-1: blank WORKING steps (owner ruling 5 Nov 2026, 14:04) are marked first, so the cap leaves them out.
  if (!questionIsObjective) for (const s of workingNotShown(steps, q, { preCap: true })) tagWorkingNotShown(s);
  if (!questionIsObjective) capExamTechnique(steps, totalMarks, q);
  const languageRestored = mediumRuling.restored;

  // 6 · SUBJECTIVE marks
  let departures = [];
  const zeroedBy = new Map(); // step index -> departure step index
  let noFullMarks = false;
  let arithmeticFlags = 0;
  // PR-2b: what the MODEL awarded before any server check, and what the checks found — a note
  // the model wrote for a grade the checks then lowered is reconciled at stage 8.
  const modelAwardedSum = half(steps.reduce((a, s) => a + (Number(s.marksAwarded) || 0), 0));
  const arithmeticWrong = [];
  let fudged = null;
  let fudgedZeroed = 0;
  if (!questionIsObjective) {
    departures = acceptedDepartures(steps);
    for (const d of departures) {
      const end = d.returnIndex >= 0 ? d.returnIndex : steps.length;
      // D26 (ruling 3): a right answer reached by an INVALID METHOD scores 0 for the part,
      // the answer mark included — the invalid step itself earns nothing either. (A
      // different-problem departure step keeps what it independently earned.)
      if (d.kind === 'invalid-method') steps[d.index].marksAwarded = 0;
      for (let j = d.index + 1; j < end; j += 1) {
        if (partKey(steps[j].part) !== d.part) continue;
        if (steps[j].status === 'unattempted') continue;
        steps[j].marksAwarded = 0;
        zeroedBy.set(j, d.index);
      }
    }
    // PR-2b · NO ECF THROUGH A FUDGED STEP (owner ruling; verify.cjs fudgedFactorisation). After a
    // "factorisation" of a quadratic with no real roots that does not multiply out to it, the
    // later steps of that part were reached THROUGH an invented line: they earn nothing (the
    // final answer included, even when it is the right number), and the loss is charged ONCE, to
    // the fudged step's own type — the departure ledger's mechanics, but NOT a departure (the
    // student never left the question: no departureKind, no departure sentence).
    fudged = departures.length === 0 ? fudgedFactorisation(steps) : null;
    if (fudged) {
      const f = steps[fudged.index];
      const fk = partKey(f.part);
      if (f.status === 'correct' && f.marksAwarded > 0) {
        // the model credited the false line itself: it costs ½ there, as an arithmetic flag does
        // (the same step may also hold the student's correctly derived quadratic)
        f.marksAwarded = half(f.marksAwarded - 0.5);
        f.status = f.marksAwarded > 0 ? 'partial' : 'incorrect';
        f.teacherAnnotation = (f.marksAwarded > 0 ? '½ ' : '× ') + 'Check the factorisation here: ' + fudged.factorised + ' does not multiply out to ' + fudged.quadratic + '.';
        f._flagged = true;
        noFullMarks = true;
      }
      if (!f.mistakeType) f.mistakeType = 'calculation';
      for (let j = fudged.index + 1; j < steps.length; j += 1) {
        const t = steps[j];
        if (partKey(t.part) !== fk || ['unattempted', 'withdrawn', 'missing'].includes(t.status)) continue;
        if (t.marksAwarded > 0) fudgedZeroed += 1;
        t.marksAwarded = 0;
        t.status = 'incorrect';
        t.mistakeType = null;
        t._ecf = false;
        t.teacherAnnotation = '× ' + FUDGED_LATER_ANNOTATION;
        zeroedBy.set(j, fudged.index);
      }
    }
    // C4.1 · arithmetic: a plain numeric equality that is false is not a correct step.
    // PR-2b: the line is the MODEL'S QUOTE of the student — a sign-only difference is not charged
    // unless the student's own typed words carry it (verify.cjs); and a flag costs ½ — the
    // smallest CBSE unit, the value point every examiner-verified key charges for such a slip
    // (GS-M12-a "1232/308 = 8": ½; CP02-Q08 "50 − 16 = 36": ½) — never a whole mark.
    steps.forEach((s, i) => {
      if (zeroedBy.has(i) || s.status !== 'correct' || !(s.marksAwarded > 0)) return;
      const bad = falseEqualities(s.studentWork, { quoted: true, source: q.textAnswer });
      if (!bad.length) return;
      arithmeticFlags += 1;
      arithmeticWrong.push(bad[0]);
      s.marksAwarded = half(s.marksAwarded - 0.5);
      s.status = s.marksAwarded > 0 ? 'partial' : 'incorrect';
      if (!s.mistakeType) s.mistakeType = 'calculation';
      const note = 'Check the arithmetic here: ' + bad[0].left + ' is not ' + bad[0].right + '.';
      s.teacherAnnotation = (s.marksAwarded > 0 ? '½ ' : '× ') + note;
      s._flagged = true;
    });
    if (arithmeticFlags > 0) noFullMarks = true;
    // C12-GRADER-RULES-1 (coordinator, live evals 12 Dec 2026) · CLASS 12 ONLY (q.examClass, stamped server-side). A step cannot be
    // both ✓ and wrong (owner-facing). For a step marked "correct" (c12Format.statusContradiction):
    //   - its OWN comment gives the verdict "wrong" (incorrect / error / mistake / slip …) and does not explain a carried-forward
    //     value ⇒ the comment is believed: the value point is not earned (VALUE POINTS ARE EARNED OR NOT) — 0, "incorrect", ×.
    //     Live df719ebb Q4 step 5: "✓ Incorrect final values due to solving AX = B instead of …" at 1.5/1.5.
    //   - wrongness only implied ("should be …", "instead of …") AND a correctedWorking ⇒ −½, as the arithmetic flag above.
    //   - a correction beside an otherwise correct step is dropped (COMMENTS_TRUTH: correctedWorking is for incorrect/partial steps).
    //   - a genuine ECF tick ("correct working from your earlier value") keeps its marks; it is flagged only.
    if (q && q.examClass === 12) {
      // The OTHER direction (long-sheet TS12S-FM-01 Q24): a step at 0 / × whose own comment is a full positive judgement
      // (c12Format.positiveComment) gets its marks back ONLY when nothing else says it is wrong: no mistake type, no correction, and —
      // for the answer step — the key comparison does not find it wrong (nor the model's finalAnswerCorrect: false without a key match).
      // Anything less is left as the model marked it and flagged "positive-comment" (logged, never a restore).
      let lastWork = -1;
      steps.forEach((s, i) => { if (!C12_ENDED.includes(s.status) && String(s.studentWork || '').trim()) lastWork = i; });
      steps.forEach((s, i) => {
        if (zeroedBy.has(i) || s._flagged || !(s._available > 0) || s.isDeparture || !String(s.studentWork || '').trim()) return;
        const p = c12Format.positiveComment(s);
        if (!p) return;
        let blocked = !p.full || !!s.mistakeType || !!(s.correctedWorking && String(s.correctedWorking).trim());
        if (!blocked && i === lastWork && q.finalAnswer) {
          const kc = compareFinalAnswer(String((raw && raw.studentFinalAnswer) || '') || s.studentWork || '', q.finalAnswer, { examClass: 12 });
          const saidWrong = raw && (raw.finalAnswerCorrect === false || raw.finalAnswerCorrect === 'false');
          if (kc === 'mismatch' || (saidWrong && kc !== 'match')) blocked = true;
        }
        if (blocked) { s._statusContradiction = 'positive-comment'; return; }
        s.marksAwarded = s._available;
        s.marksDeducted = 0;
        s.status = 'correct';
        s.teacherAnnotation = '✓ ' + String(s.teacherAnnotation || '').replace(/^\s*[×✗✘xX]\s+/, '');
        s._statusContradiction = 'restored';
      });
      steps.forEach((s, i) => {
        if (zeroedBy.has(i) || s._flagged) return;
        const c = c12Format.statusContradiction(s);
        if (!c) return;
        const text = String(s.teacherAnnotation || '').replace(/^\s*[✓✔√]\s*/, '');
        // Re-review of #2101: in probability / statistics / finance "wrong", "incorrect", "invalid" are often the SUBJECT ("the probability that
        // the result is incorrect", "3 correct and 2 wrong answers", "rejects the incorrect flat-rate method"). An explicit verdict downgrades
        // a ✓ step only when a SECOND signal backs it: the model typed a mistake, gave a correction, the answer step's key comparison says
        // mismatch (or the model's finalAnswerCorrect is false), or the comment OPENS with the verdict on the step itself. Else flag only.
        if (c.explicit && !c.ecf && !c12VerdictBacked(s, i, { q, raw, steps })) {
          s._statusContradiction = 'comment-says-wrong';
          return;
        }
        if (c.explicit && !c.ecf) {
          s.marksAwarded = 0;
          s.status = 'incorrect';
          s.teacherAnnotation = '× ' + text;
          s._flagged = true;
          s._statusContradiction = 'downgraded';
          s._ecf = false; // the comment's own verdict stands: the CBSE 11 ECF restore below must not give these marks back (live r7 Q4)
          noFullMarks = true;
        } else if (c.weak && c.corrected && !c.ecf) {
          s.marksAwarded = half(s.marksAwarded - 0.5);
          s.status = s.marksAwarded > 0 ? 'partial' : 'incorrect';
          s.teacherAnnotation = (s.marksAwarded > 0 ? '½ ' : '× ') + text;
          s._flagged = true;
          s._statusContradiction = 'downgraded';
          s._ecf = false;
          noFullMarks = true;
        } else {
          if (c.corrected) s.correctedWorking = null;
          if (c.saysWrong) s._statusContradiction = c.ecf ? 'ecf-tick' : 'comment-says-wrong';
        }
      });
      c12SetUpDependents(steps, { q, raw, zeroedBy, departures, onZero: () => { noFullMarks = true; } });
    }
    // GRADER-SETUP-B-1 (B4; owner ruling 12 Dec 2026, CBSE marking instruction 6: no tick where no marks) — ported from
    // C12-GRADER-RULES-1's Class 12 block to EVERY class. A step cannot be both ✓ and wrong. For a step marked "correct"
    // (statusContradiction.cjs):
    //   - its OWN comment gives the verdict "wrong" (incorrect / error / mistake / slip …) and does not explain a carried-forward
    //     value ⇒ the comment is believed: the value point is not earned (VALUE POINTS ARE EARNED OR NOT) — 0, "incorrect", ×.
    //   - wrongness only implied ("should be …", "instead of …") AND a correctedWorking ⇒ −½, as the arithmetic flag above.
    //   - a correction beside an otherwise correct step is dropped (COMMENTS_TRUTH: correctedWorking is for incorrect/partial steps).
    //   - a genuine ECF tick ("correct working from your earlier value") keeps its marks.
    // A downgraded step is not restored by the CBSE 11 follow-through below. Kill switch: GRADER_SETUP_B_DISABLED=1.
    // SYNC-TRUNK-2: a Class 12 question runs dev/class12's own block above (c12Format's two-signal detector, #2101) and never this one.
    else if (!setupBDisabled() && setupBTickEnabled(q)) {
      steps.forEach((s, i) => {
        if (zeroedBy.has(i) || s._flagged) return;
        const c = statusContradiction(s);
        if (!c) return;
        const text = String(s.teacherAnnotation || '').replace(/^\s*[✓✔√]\s*/, '');
        if (c.verdict && !c.ecf) {
          s.marksAwarded = 0;
          s.status = 'incorrect';
          s.teacherAnnotation = '× ' + text;
          s._flagged = true;
          s._statusContradiction = 'downgraded';
          s._ecf = false;
          noFullMarks = true;
        } else if (c.weak && c.corrected && !c.ecf) {
          s.marksAwarded = half(s.marksAwarded - 0.5);
          s.status = s.marksAwarded > 0 ? 'partial' : 'incorrect';
          s.teacherAnnotation = (s.marksAwarded > 0 ? '½ ' : '× ') + text;
          s._flagged = true;
          s._statusContradiction = 'downgraded';
          s._ecf = false;
          noFullMarks = true;
        } else {
          if (c.corrected) s.correctedWorking = null;
          if (c.saysWrong) s._statusContradiction = c.ecf ? 'ecf-tick' : 'comment-says-wrong';
        }
      });
    }
    // PR-2b: the model ticked the LATER steps of that part believing the flagged value was right
    // ("✓ Correct values of outer and inner radii" over R = 4.5 from 1232/308 = 8, GS-MM-05.Q4).
    // They stay credited (ECF), but a tick that calls a carried wrong value "correct" is not left
    // standing: it says what is true — the step is worked correctly from the student's own value.
    steps.forEach((s, i) => {
      if (!s._flagged) return;
      const k = partKey(s.part);
      for (let j = i + 1; j < steps.length; j += 1) {
        const t = steps[j];
        if (partKey(t.part) !== k || zeroedBy.has(j) || t._flagged || t.status !== 'correct' || !(t.marksAwarded > 0)) continue;
        t.teacherAnnotation = '✓ ' + ECF_AFTER_FLAG_ANNOTATION;
      }
    });

    // CBSE 11 · "penalized only once" (controller decision D26, defect (b)). The schema marks
    // the ORIGINAL slip: a step typed silly/calculation that lost marks. In the same part, every LATER step the
    // model left UNTYPED that still lost marks is carrying that value forward — it is not a
    // fresh mistake, so it carries NO deduction and its marks are restored (below, within the
    // question's cap). Never above a slip, never across parts, never under an accepted
    // departure (zeroed there by ruling 3), never for unattempted / missing / withdrawn steps.
    const depIdx = new Set(departures.map((d) => d.index));
    const slipInPart = new Set();
    // GRADER-SETUP-B-1 (B1, owner ruling 12 Dec 2026 — option B; C12-GRADER-RULES-1's Class 12 rule, now every class, and
    // stricter): a WRONG SET-UP ("conceptual") closes follow-through for the REST OF ITS PART — the later working rests on the
    // wrong set-up, not on a carried value — and a later copied / performed slip in that part does not re-open it.
    const setupB = !setupBDisabled();
    const setupInPart = new Set();
    // SYNC-TRUNK-2: a Class 12 question (examClass 12, stamped server-side) keeps dev/class12's own option-B rules (C12-GRADER-RULES-1/2);
    // trunk's SETUP-B B1/B3 below are Class 10's.
    const c12Question = Boolean(q && q.examClass === 12);
    const mathsQuestion = isMathsSubject(ctx.subjectHint || raw.subject || q.subject);
    steps.forEach((s, i) => {
      if (zeroedBy.has(i) || ['withdrawn', 'unattempted', 'missing'].includes(s.status) || !carriesValue(q, s)) return;
      const k = partKey(s.part);
      if (s.mistakeType) {
        // Only a slip that CARRIES A VALUE opens ECF: copied wrongly ("silly") or performed wrongly
        // ("calculation"). A wrong formula / method ("conceptual") applied again below is the same
        // misconception, not a carried value (golden GS-SUP-01); presentation carries nothing.
        if (VALUE_SLIPS.has(s.mistakeType) && !depIdx.has(i) && (s.marksAwarded < s._available || s.marksDeducted > 0)) {
          if (!setupInPart.has(k)) slipInPart.add(k);
        } else if (c12Question) {
          // C12 · owner ruling 12 Dec 2026 (option B): a wrong set-up ("conceptual") closes follow-through for the rest of its part —
          // the later working rests on the wrong set-up, not on a carried value. (SYNC-TRUNK-2: dev/class12's Class 12 rule, unchanged;
          // setupInPart is never filled for a Class 12 question, so the slip line above is dev/class12's too.)
          if (s.mistakeType === 'conceptual') slipInPart.delete(k);
        } else if (setupB && s.mistakeType === 'conceptual' && mathsQuestion && isValueSetUp(s)) {
          // ... and only when a LATER step of the part uses the value it produced (the set-up comes BEFORE what depends on it)
          const tokens = valueTokens(s.studentWork);
          const usedLater = steps.some((t, j) => j > i && partKey(t.part) === k && !['withdrawn', 'unattempted'].includes(t.status) && usesTokens(t.studentWork, tokens));
          if (usedLater) { slipInPart.delete(k); setupInPart.add(k); }
        }
        return;
      }
      if (c12Question) {
        // Class 12: a step whose own comment says it is wrong (downgraded above) is not restored by follow-through.
        if (s._statusContradiction === 'downgraded') return;
        // Class 12 · owner ruling 12 Dec 2026 (3): a check / verification applied to a carried wrong value is not restored either.
        if (C12_CHECK.test(String(s.description || '')) || C12_CHECK.test(String(s.teacherAnnotation || ''))) return;
      } else if (setupB) {
        // B4: a step whose own comment says it is wrong (downgraded above) is not restored by follow-through.
        if (s._statusContradiction === 'downgraded') return;
        // B3: a verification / check step applied to a carried wrong value verifies nothing — it is not restored either.
        if (isVerifyStep(s)) return;
      }
      // a step with NO working shown (blank studentWork) carries nothing forward: it stays charged
      if (slipInPart.has(k) && s.studentWork && (s.marksDeducted > 0 || s.marksAwarded < s._available)) s._ecf = true;
    });

    // PR-2b · HALF-MARK WEIGHTING (owner priority 4) — two CBSE conventions that EVERY
    // examiner-verified key in the golden set and the controller papers follows, and that the
    // model's own value-point weights kept breaking (acceptance run, 2026-10-05):
    //  (a) A FORMAT DEDUCTION IS CHARGED ONCE PER QUESTION. Missing units, missing ray arrows: the
    //      scheme's "deduct ½ if arrows are not drawn" / "½ for the unit" is applied once, however
    //      many answers or diagrams lack it (GS-S10-a: two diagrams, ½ once; owner Q5: two answers
    //      without Ω and A, ½ once). A second presentation step whose loss is the SAME missing
    //      element gets that ½ back.
    //  (b) A MISCOPY COSTS ½ (ruling 2). A value copied wrongly is penalised ONCE, ½, at the step
    //      where it entered, when later work — in that part or a later part that carries the
    //      value (CP02-Q05: 18 V copied in (B), carried into (C)) — goes on to earn marks (owner
    //      Q2, GS-M07-a, GS-SUP-03, CP01-Q05, CP02-Q05, CP03-Q08: ½ in every key) — never a
    //      whole step. Only marks are restored here, never taken — and only within the room the
    //      question's cap leaves AFTER the ECF steps have earned theirs (applied below, with them).
    // CHEM-GRADER-1 · OWNER RULING 19 Dec 2026: Class 12 Chemistry follows CBSE (the 043 schemes pay no mark for state symbols). On a
    // Class 12 Chemistry question (examClass 12 + examSubject 'chemistry', stamped server-side) that does NOT itself ask for state
    // symbols, a loss whose SOLE fault is missing state symbols is given back (up to ½), whatever the model typed it. Class 10 and
    // Class 12 Maths never reach this. GRADER_STATESYM_DISABLED=1 leaves it off too (then no prompt rule asks for the deduction).
    const chemNoStateSym = !R.STATESYM_OFF && Boolean(q && q.examClass === 12 && q.examSubject === 'chemistry') && !R.questionAsksStateSymbols(q.questionText);
    if (chemNoStateSym) {
      steps.forEach((s, i) => {
        if (zeroedBy.has(i) || s._flagged || s._restore) return;
        const lostHere = half(s._available - s.marksAwarded);
        if (lostHere > 0 && stateSymbolsSoleFault(s.teacherAnnotation)) s._restore = { amount: Math.min(0.5, lostHere), why: 'chemStateSymbols' };
      });
    }
    const formatSeen = new Set();
    steps.forEach((s, i) => {
      if (zeroedBy.has(i) || s._flagged || s._restore || s.mistakeType !== 'presentation') return;
      const lostHere = half(s._available - s.marksAwarded);
      if (!(lostHere > 0)) return;
      const cls = formatOnceClasses().find((f) => f.re.test(s.teacherAnnotation));
      if (!cls || (cls.id === 'unit' && bioNotMeasured(q, s))) return;
      if (!formatSeen.has(cls.id)) { formatSeen.add(cls.id); return; }
      s._restore = { amount: Math.min(0.5, lostHere), why: 'formatOnce', cls };
    });
    steps.forEach((s, i) => {
      if (zeroedBy.has(i) || s._flagged || s.mistakeType !== 'silly' || depIdx.has(i) || !carriesValue(q, s)) return;
      const lostHere = half(s._available - s.marksAwarded);
      if (!(lostHere > 0.5)) return;
      const laterEarns = steps.some((t, j) => j > i && !zeroedBy.has(j) && t.status !== 'withdrawn' && (t.marksAwarded > 0 || t._ecf));
      if (!laterEarns) return;
      s._restore = { amount: half(lostHere - 0.5), why: 'miscopyHalf' };
    });
    // C12-SLIP-HALF-1 (owner, 26 Dec 2026: the same slip must not cost ½ in one run and 1 in the next) · CLASS 12 ONLY.
    // Live Physics CT-18 Q14(b), one sheet graded twice: "v₀ = 15 − 6.25 = 9.75; 1/u₀ = 1/9.75 − 1/2 = −0.397" is one 1-mark point of
    // the scheme. One reply split it (slip 0 of ½, the lens equation ½ by ECF), the other kept it whole and lost the full mark. C4.1 above
    // already charges ½ — the value point every examiner-verified key charges — for the same slip when the MODEL misses it; this holds the
    // model to that ½ when it finds the slip itself. Only a loss of EXACTLY 1 on a step whose every later line is shown right from the wrong
    // value, whose comment is about this slip and nothing else, and which does not stand on a wrong set-up earlier in its part (12 Dec
    // ruling: that earns nothing). Anything uncertain keeps the model's mark. Gives back ½ once; never to a zeroed or flagged step.
    if (c12Question && totalMarks > 1 && !c12SlipHalfDisabled()) steps.forEach((s, i) => {
      if (zeroedBy.has(i) || s._flagged || s._restore || depIdx.has(i) || s.isDeparture || !VALUE_SLIPS.has(s.mistakeType)) return;
      if (['withdrawn', 'unattempted', 'missing'].includes(s.status) || half(s._available - s.marksAwarded) !== 1 || c12TechniqueError(s)) return;
      const mine = partKey(s.part);
      if (steps.some((t, j) => j < i && (!mine || !partKey(t.part) || partKey(t.part) === mine) && (zeroedBy.has(j) || t.isDeparture || t.mistakeType === 'conceptual'))) return;
      const slip = slipThenCorrect(s.studentWork, { source: q.textAnswer, question: q.questionText });
      if (slip && c12OnlyThisSlip(s.teacherAnnotation, slip)) s._restore = { amount: 0.5, why: 'c12SlipHalf' };
    });
  }
  // C3 · a corrected version that is itself arithmetically false is not shown.
  for (const s of steps) {
    if (s.correctedWorking && falseEqualities(s.correctedWorking).length) s.correctedWorking = null;
  }

  // The model's stated verdict on the final answer (derived from the last step when silent).
  let finalAnswerCorrect;
  if (raw.finalAnswerCorrect === true || raw.finalAnswerCorrect === 'true') finalAnswerCorrect = true;
  else if (raw.finalAnswerCorrect === false || raw.finalAnswerCorrect === 'false') finalAnswerCorrect = false;
  else finalAnswerCorrect = steps.length ? steps[steps.length - 1].status === 'correct' : false;

  // GRADER-CREDIT-1 (owner ruling B, 5 Nov 2026): a final answer EQUAL to the stored key in another form
  // (45/48 for 15/16; 4.5 A for 4.54 A) keeps its mark where no form was demanded. Only ever gives back.
  let equivalentRestored = null;
  if (!questionIsObjective && departures.length === 0 && !fudged && arithmeticFlags === 0) {
    equivalentRestored = restoreEquivalentFinalAnswer(steps, { q, raw, zeroedBy, finalAnswerCorrect });
    if (equivalentRestored) finalAnswerCorrect = true;
  }

  let marksAwarded;
  let keyCheck = 'skip';
  if (questionIsObjective) {
    marksAwarded = objectiveVerdict.marksAwarded;
  } else {
    // C4.2 · the stored final answer, compared before full marks are allowed.
    if (q.finalAnswer) {
      const last = [...steps].reverse().find((s) => s.studentWork) || null;
      keyCheck = compareFinalAnswer(raw.studentFinalAnswer || (last && last.studentWork) || '', q.finalAnswer, c12Opt(q));
      if (keyCheck === 'mismatch' && c12SignOnlyOptics(steps, { q, raw, work: raw.studentFinalAnswer || (last && last.studentWork) })) keyCheck = 'skip';
      if (keyCheck === 'mismatch' && !(last && carriesValue(q, last))) keyCheck = 'skip'; // BIO-GRADER-1: words and ratios are not one final value
      if (keyCheck === 'mismatch') { noFullMarks = true; finalAnswerCorrect = false; }
    }
    // PHYS-GRADER-1 (P5, c12PhysConventions.md) — after the key comparison, never on an objective question. On a Class 12 Physics
    // question (examClass 12 + examSubject 'physics', stamped server-side) that does not itself ask for significant figures or
    // decimal places, a loss whose SOLE fault is the precision the answer is written to is given back (up to ½) — unless the final
    // answer's key comparison is a mismatch or the answer was judged wrong (then the value is wrong, not merely rounded). Class 10, Class 12 Maths and Chemistry never reach this. GRADER_C12_PHYS_RULES_DISABLED=1 (or
    // GRADER_C12_RULES_DISABLED=1) leaves it off with the prompt block.
    const physNoPrecision = R.CLASS12_PHYS_RULES_ENABLED && Boolean(q && q.examClass === 12 && q.examSubject === 'physics')
      && !R.questionAsksPrecision(q.questionText) && keyCheck !== 'mismatch' && finalAnswerCorrect !== false;
    if (physNoPrecision) {
      steps.forEach((s, i) => {
        if (zeroedBy.has(i) || s._flagged || s._restore) return;
        const lostHere = half(s._available - s.marksAwarded);
        if (lostHere > 0 && precisionSoleFault(s.teacherAnnotation)) s._restore = { amount: Math.min(0.5, lostHere), why: 'physPrecision' };
      });
    }
    if (finalAnswerCorrect === false) noFullMarks = true;
    // GRADER-SETUP-B-1 (B5, owner ruling 12 Dec 2026): a WRONG final answer that no recorded copied / performed slip explains
    // earns 0 on the step that states it (its answer marks), not only the −½ cap below.
    // SYNC-TRUNK-2: not on a Class 12 question — dev/class12 has no B5 (its Note A rule reads finalAnswerCorrect:false only with a
    // key comparison ≠ match); whether Class 12 adopts B5 is an open question in the PR.
    if (!setupBDisabled() && !(q && q.examClass === 12)) setupBWrongFinalAnswer(steps, { raw, zeroedBy, keyCheck, finalAnswerCorrect, departures, fudged, arithmeticFlags });
    const cap = noFullMarks ? Math.max(0, totalMarks - 0.5) : totalMarks;
    // CBSE 11 · ECF steps earn what they could earn, within the room the question's cap leaves
    // (so an over-allocated model ledger is never inflated by the restoration).
    {
      let room = half(cap - steps.reduce((a, s) => a + (Number(s.marksAwarded) || 0), 0));
      for (const s of steps) {
        if (!s._ecf) continue;
        const add = Math.min(half(Math.max(0, s._available - s.marksAwarded)), Math.max(0, room));
        if (add > 0) { s.marksAwarded = half(s.marksAwarded + add); room = half(room - add); }
        if (s.marksAwarded > 0) s.status = s.marksAwarded >= s._available ? 'correct' : 'partial';
      }
      // PR-2b · half-mark weighting (above): a format deduction charged once, a miscopy at ½.
      for (const s of steps) {
        if (!s._restore) continue;
        const add = Math.min(s._restore.amount, Math.max(0, room));
        if (!(add > 0)) continue;
        s.marksAwarded = half(s.marksAwarded + add);
        s.marksDeducted = half(Math.max(0, s.marksDeducted - add));
        room = half(room - add);
        s.status = s.marksAwarded >= s._available ? 'correct' : 'partial';
        if (s._restore.why === 'chemStateSymbols') {
          // CHEM-GRADER-1: nothing was wrong under the CBSE 043 scheme — the state-symbol remark is replaced, and a step now at
          // full marks carries no mistake type.
          s.teacherAnnotation = C12_CHEM_STATESYM_ANNOTATION;
          if (s.marksAwarded >= s._available) { s.mistakeType = null; s.correctedWorking = null; }
        }
        if (s._restore.why === 'physPrecision') {
          // PHYS-GRADER-1: nothing was wrong under the CBSE 042 scheme — the precision remark is replaced, and a step now at full
          // marks carries no mistake type.
          s.teacherAnnotation = C12_PHYS_PRECISION_ANNOTATION;
          if (s.marksAwarded >= s._available) { s.mistakeType = null; s.correctedWorking = null; }
        }
        if (s._restore.why === 'c12SlipHalf' && half(s._available - s.marksAwarded) === 0.5) { // said only where exactly ½ is lost
          const said = c12SlipSaid(s.teacherAnnotation).replace(/[\s.,;:]+$/, '');
          s.teacherAnnotation = (s.marksAwarded === 0.5 ? '½ ' : '') + said + '. ' + C12_SLIP_HALF_ANNOTATION;
        }
        if (s._restore.why === 'formatOnce') {
          s.teacherAnnotation = String(s.teacherAnnotation || '').replace(/\s*$/, '') + ' ' + FORMAT_ONCE_ANNOTATION;
          s._restoredFormat = s._restore.cls;
        }
      }
    }
    const stepSum = steps.reduce((a, s) => a + (Number(s.marksAwarded) || 0), 0);
    marksAwarded = half(Math.min(stepSum, cap));
    // 7 · the steps shown must sum to the mark: take any excess from the end.
    if (stepSum > marksAwarded) {
      takeFromEnd(steps, stepSum - marksAwarded, (s) => {
        if (s.status === 'correct') s.status = s.marksAwarded > 0 ? 'partial' : 'incorrect';
        if (keyCheck === 'mismatch' && !s._flagged) {
          s.teacherAnnotation = (s.marksAwarded > 0 ? '½ ' : '× ') + 'Your final answer does not match the correct value — re-check this step.';
          s._flagged = true;
        }
      });
    }
  }

  // 6b · GRADER-HALFMARK-1 R1 (owner ruling 9 Dec 2026): a WHOLE question worth 1 mark scores 0 or 1, never ½ — the
  //      objective clamp's rule, extended to every 1-mark question the clamp does not already cover. Only a ½ moves.
  let oneMarkSnap = null;
  if (!questionIsObjective && totalMarks === 1 && marksAwarded > 0 && marksAwarded < 1 && !halfmark1mDisabled()) {
    const right = oneMarkRoundsUp(steps, { raw, keyCheck, findings: departures.length > 0 || Boolean(fudged) || arithmeticFlags > 0 });
    oneMarkSnap = snapOneMarkQuestion(steps, right);
    marksAwarded = right ? 1 : 0;
  }

  // 7b · deductions: what each step could earn minus what it earned; below a departure the
  //      charge is ONCE, on the departure step (CBSE 11), so zeroed steps carry no deduction.
  if (!questionIsObjective) {
    steps.forEach((s, i) => {
      if (zeroedBy.has(i) || s._ecf || s._oneMarkWithheld) { s.marksDeducted = 0; return; }
      if (s.status === 'unattempted') return;
      const ded = half(Math.max(0, s._available - s.marksAwarded));
      if (s._flagged || s.marksAvailable != null || ded > s.marksDeducted) s.marksDeducted = ded;
    });
    // PR-2b: the steps zeroed below a FUDGED step are charged ONCE, on the fudged step itself.
    if (fudged) {
      const f = steps[fudged.index];
      let carried = 0;
      zeroedBy.forEach((src, j) => { if (src === fudged.index) carried += Math.max(0, steps[j]._available - steps[j].marksAwarded); });
      f.marksDeducted = half(half(Math.max(0, f._available - f.marksAwarded)) + carried);
    }
    // C12-GRADER-RULES-1: the steps zeroed below a wrong set-up (c12SetUpDependents) are charged ONCE, on the set-up step.
    if (q && q.examClass === 12) {
      const sources = new Set();
      steps.forEach((t) => { if (t._c12SetUpOf != null) sources.add(t._c12SetUpOf); });
      for (const si of sources) {
        const f = steps[si];
        let carried = 0;
        steps.forEach((t) => { if (t._c12SetUpOf === si) carried += Math.max(0, t._available - t.marksAwarded); });
        f.marksDeducted = half(half(Math.max(0, f._available - f.marksAwarded)) + carried);
      }
    }
    if (departures.length === 0) {
      const lost = half(totalMarks - marksAwarded);
      let sum = half(steps.reduce((a, s) => a + s.marksDeducted, 0));
      if (sum > lost) {
        // over-charged: release untyped charges first, then typed ones, from the end
        for (const typedPass of [false, true]) {
          for (let i = steps.length - 1; i >= 0 && sum > lost; i -= 1) {
            const s = steps[i];
            if (Boolean(s.mistakeType) !== typedPass || !(s.marksDeducted > 0)) continue;
            const t = Math.min(s.marksDeducted, half(sum - lost));
            s.marksDeducted = half(s.marksDeducted - t);
            sum = half(sum - t);
          }
        }
      } else if (sum < lost) {
        // never onto an ECF step (CBSE 11): it carries no separate charge — nor onto a step zeroed
        // below a fudged step (PR-2b): its loss is already charged once, on the fudged step
        // GRADER-HALFMARK-1: a step withheld by the 1-mark snap carries no charge of its own while another step can
        // (the loss goes to the step that was wrong); only when none can does it carry the loss (the ledger still sums).
        const chargeable = steps.filter((s, i) => !s._ecf && !zeroedBy.has(i));
        const charge = chargeable.some((s) => !s._oneMarkWithheld) ? chargeable.filter((s) => !s._oneMarkWithheld) : chargeable;
        const target = [...charge].reverse().find((s) => s.marksDeducted > 0 || s.status !== 'correct') || charge[charge.length - 1];
        if (target) target.marksDeducted = half(target.marksDeducted + (lost - sum));
      }
    }
  }

  // C12-SLIP-HALF-1: the ledger above may land another loss on this step; "only ½ is lost" is then no longer true and is not said.
  for (const s of steps) if (s._restore && s._restore.why === 'c12SlipHalf' && s.marksDeducted !== 0.5) s.teacherAnnotation = String(s.teacherAnnotation || '').replace(' ' + C12_SLIP_HALF_ANNOTATION, '');

  // Types are owed only where marks were lost (owner: no type where none is due) — EXCEPT an
  // OBJECTIVE question with real working (MCQ-TYPE-2, owner ruling 23 Oct 2026): a RIGHT option
  // reached by flawed working KEEPS the type the working earned, as a 0-mark habit. The mark stays
  // full (the clamp above is untouched) and marksLostByType stays all-zero (nothing was lost).
  // applyObjectiveMistakeGuard has already cleared every type on an objective question with no
  // working (a bare pick, right or wrong) and kept at most ONE type per question.
  //
  // A habit must be EARNED (MCQ-TYPE-2 review, should-fix a + b). On a RIGHT objective answer the
  // type is kept ONLY when
  //   (a) at least one step that carries working was NOT judged correct (incorrect / partial) — a
  //       type on working the model itself marked all-correct is unsupported, so it is cleared;
  //   (b) the question OFFERS OPTIONS (an MCQ / A-R; see objectiveOffersOptions) — a bare 1-mark
  //       fill-in or a Section-A one-liner keeps no habit.
  // A WRONG objective answer is unaffected (its type is the lost mark's). Marks are not touched.
  if (questionIsObjective) {
    if (objectiveVerdict && objectiveVerdict.correct) {
      const hasOptions = objectiveOffersOptions(q);
      const flawedWorking = steps.some((s) => s && s.studentWork != null && String(s.studentWork).trim()
        && (s.status === 'incorrect' || s.status === 'partial'));
      if (!hasOptions || !flawedWorking) for (const s of steps) s.mistakeType = null;
    }
  } else {
    // An accepted departure step keeps its type even when it lost nothing itself: its cost is
    // the work zeroed below it, and that cost is charged to its type (controller D26, defect (a)).
    const departed = new Set(departures.map((d) => d.index));
    steps.forEach((s, i) => {
      if (departed.has(i)) return;
      // GRADER-HALFMARK-1: a slip on a right 1-mark answer costs no mark, but its type stays for Mistake Intelligence.
      if (s._oneMarkHabit) return;
      if (s.mistakeType && !(s.marksDeducted > 0) && s.marksAwarded >= s._available && s.status === 'correct') s.mistakeType = null;
    });
  }

  // 7c · GRADER-QUALITY-1 (D1): an omitted step inside attempted work is "missing" (typed
  //      exam technique where it fits), never "unattempted". After every mark is final: types only.
  if (!questionIsObjective) omissionsInAttemptedWork(steps, { q, totalMarks });

  // 7d · MISSING-TYPE-1 (owner ruling 5 Nov 2026, 14:04): a blank WORKING step before a right step is "missing",
  //      typed exam technique, its marks lost (never capped). After every mark is final: status and type only.
  // 7e · MISSING-TYPE-1: the untyped exits left — a blank deliverable is "unattempted" (#1575 decides it again);
  //      untyped work stays "reason not recorded" and is counted for admin. GRADER-CONSEQUENTIAL-1's origins are
  //      assigned between the two (moved here from step 10, unchanged) so a loss that follows a typed error keeps it.
  let untypedSettled = { toUnattempted: 0, toExamTechnique: 0, keptUntyped: 0 };
  let workingFlipped = 0;
  let reasonsTyped = { toConceptual: 0, toExamTechnique: 0 };
  if (!questionIsObjective) {
    const wns = workingNotShown(steps, q);
    // review (lower priority): a step tagged before the cap that later processing took out of the shape loses the tag.
    for (const s of steps) if (s._workingNotShown && !wns.has(s)) s._workingNotShown = false;
    for (const s of wns) {
      if (s.status !== 'missing' || s.mistakeType !== 'presentation') workingFlipped += 1;
      s.status = 'missing'; s.mistakeType = 'presentation';
      tagWorkingNotShown(s);
    }
    assignConsequentialOrigins(steps, zeroedBy, q);
    untypedSettled = settleUntypedLosses(steps, { q, totalMarks, zeroedBy });
    // 7f · GRADER-TYPE-1 (owner ruling R2, 22 Nov 2026): a blank asked-for REASON with no proof of knowledge is a Concept gap.
    reasonsTyped = typeBlankAskedReasons(steps, { q, totalMarks, zeroedBy });
  }

  // 8 · comments made true
  const primaryDeparture = departures[0] || null;
  for (const s of steps) {
    s.teacherAnnotation = scrubSentences(fixGlyph(s.teacherAnnotation, s), LEAK_SENTENCE);
  }
  let note = stripRubricFromNote(raw.teacherNote);
  note = scrubSentences(note, LEAK_SENTENCE);
  // PR-2b: once a format deduction is charged ONCE, the model's "½ per diagram" claim is false
  // (live GS-S10-a: "rays without arrowheads lose ½ mark per diagram") — that sentence goes.
  for (const cls of new Set(steps.map((s) => s._restoredFormat).filter(Boolean))) note = scrubSentences(note, cls.noteClaim);
  // PR-2b · A NOTE WRITTEN FOR A GRADE THE CHECKS LOWERED IS NOT LEFT STANDING. The model writes
  // its note for the grade IT gave; when the arithmetic check or the fudged-step check then takes
  // marks from steps it credited, a note written for full marks praises work that is wrong (live
  // 2026-10-05: "Excellent solution! … calculations are exact" over "1232/308 is not 8",
  // GS-MM-05.Q4; "every step … executed flawlessly" over "50 − 16 = 36", CP02-Q08). If the model
  // thought the answer was worth FULL marks, its note is replaced by what the check found;
  // otherwise the finding is added to it.
  {
    const found = [];
    if (arithmeticWrong.length) found.push('Check the arithmetic in your working: ' + arithmeticWrong[0].left + ' is not ' + arithmeticWrong[0].right + '.');
    if (fudged && fudgedZeroed > 0) found.push(FUDGED_NOTE);
    if (found.length) note = (modelAwardedSum >= totalMarks || !note) ? found.join(' ') : note + ' ' + found.join(' ');
  }
  // PR-3 (comments true): a note may not claim full marks / flawless work for an answer that did
  // not get full marks (live 2026-10-05, owner-anomaly-02 Q13: "Full marks … completely accurate"
  // beside 2/3). Such sentences go; a negated one ("not full marks") stays.
  if (marksAwarded < totalMarks) note = scrubSentences(note, FULL_MARKS_CLAIM);
  // GRADER-CREDIT-1: once an equal final answer keeps its mark, a note calling it wrong / unsimplified / badly
  // rounded is false — that sentence goes.
  if (equivalentRestored) note = scrubSentences(note, EQUIVALENT_FORM_NOTE_CLAIM);
  if (languageRestored > 0) note = scrubSentences(note, LANGUAGE_ADVICE);
  // A17 ruling 1: a unit deduction given back in full (a pure number / an unnamed unit) leaves no
  // note sentence claiming it.
  if (unitRuling.charged === 0 && unitRuling.restored > 0) note = scrubSentences(note, UNIT_LOSS);
  // PHYS-GRADER-1 (P5): a significant-figure loss given back leaves no note sentence about significant figures / rounding.
  if (steps.some((s) => s._restore && s._restore.why === 'physPrecision' && s.marksAwarded >= s._available)) note = scrubSentences(note, PRECISION_FAULT);
  let rubric = validRubric(raw.rubric, totalMarks);
  if (rubric && arithmeticWrong.some((b) => rubric.some((it) => rubricStatesValue(it.point, b.right)))) rubric = null;
  if (primaryDeparture) {
    const line = primaryDeparture.returnIndex >= 0
      ? R.DEPARTURE_RETURN_LINES[primaryDeparture.kind]
      : R.DEPARTURE_LINES[primaryDeparture.kind];
    note = note ? note + ' ' + line : line;
  }
  if (!v2 && rubric) note = note ? rubricLine(rubric) + ' ' + note : rubricLine(rubric);
  // GRADER-HALFMARK-1: a note written for the ½ the snap removed says no ½; the fixed sentence says why.
  if (oneMarkSnap) note = (scrubSentences(note, HALF_MARK_CLAIM) + ' ' + R.ONE_MARK_NOTE).trim();
  if (!note) note = 'You scored ' + marksAwarded + ' of ' + totalMarks + '.';

  // 9 · C6: a grade whose comments cite an injected instruction is withheld, never shipped.
  const commentText = [note, ...steps.map((s) => s.teacherAnnotation)].join(' \n ');
  if (INJECTION_CITE.test(commentText)) {
    return pending(R.INJECTION_WITHHELD_NOTE, { reason: 'injectionCited', notGraded: 'withheld' });
  }

  // mistake counts: step types, the departure charged ONCE, zeroed steps uncounted.
  const counts = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
  steps.forEach((s, i) => {
    if (zeroedBy.has(i)) return;
    if (s.mistakeType && counts[s.mistakeType] !== undefined) counts[s.mistakeType] += 1;
  });
  const mistakeSummary = { ...counts, departure: departures.length > 0 ? 1 : 0 };

  // 10 · marksLostByType — LAST, from the final ledger; sums to total − awarded by construction.
  const lost = half(totalMarks - marksAwarded);
  const marksLostByType = zeroLost();
  if (questionIsObjective) {
    if (lost > 0) {
      const typed1 = steps.find((s) => s.mistakeType);
      marksLostByType[typed1 ? typed1.mistakeType : 'untyped'] = lost;
    }
  } else {
    let left = lost;
    const put = (bucket, amt) => {
      const t = Math.min(left, half(amt));
      if (t > 0) { marksLostByType[bucket] = half(marksLostByType[bucket] + t); left = half(left - t); }
    };
    // GRADER-CONSEQUENTIAL-1 (D242, owner-ruled; deterministic, no prompt change): a deducting step
    // with no type that is not a departure's zeroed work inherits the type of the NEAREST EARLIER
    // typed step of the same part that lost marks — the loss is that error's cost, never an invented
    // type (CLAUDE.md 13). Only the bucket attribution moves; no mark changes. The origin is recorded
    // on the step (`_consequentialOrigin`, emitted as `consequentialOf` on the v2 shape). A step's own
    // `mistakeType` is NOT rewritten, so the mistake counts and Mistake Intelligence's per-step
    // entries (built from steps that carry a type) are exactly what they were: one per error.
    // 'presentation' is never an origin: a format slip cannot make LATER working wrong (CLAUDE.md 13: anything that changes
    // whether the maths is right is not presentation) and A17 ruling B caps all presentation losses of one answer at 1.
    // GRADER-CONSEQUENTIAL-1's origins (`_consequentialOrigin`) are assigned at 7d-7e (assignConsequentialOrigins).
    steps.forEach((s, i) => {
      if (zeroedBy.has(i)) {
        const dep = steps[zeroedBy.get(i)];
        put(dep && dep.mistakeType ? dep.mistakeType : 'untyped', Math.max(0, s._available - s.marksAwarded));
        return;
      }
      if (s.status === 'unattempted') { put('unattempted', s.marksDeducted); return; }
      put(s.mistakeType || (s._consequentialOrigin && s._consequentialOrigin.mistakeType) || 'untyped', s.marksDeducted);
    });
    // a remainder with no step to carry it goes to the question's typed origin when the question has
    // exactly one such type; with none (or with several different ones: ambiguous) it stays untyped
    if (left > 0) {
      const originTypes = [...new Set(steps.filter(isTypedOrigin(zeroedBy)).map((t) => t.mistakeType))];
      put(originTypes.length === 1 ? originTypes[0] : 'untyped', left);
    }
  }
  // MISSING-TYPE-1 · admin counters (closed set, no PII; routes/adminTelemetry.cjs `untypedLoss`). Observability only.
  if (!questionIsObjective) {
    countUntyped('working_not_shown', workingFlipped);
    countUntyped('blank_to_unattempted', untypedSettled.toUnattempted - (reasonsTyped.fromSettled || 0));
    countUntyped('blank_to_exam_technique', untypedSettled.toExamTechnique);
    countUntyped('kept_untyped', untypedSettled.keptUntyped);
    countUntyped('blank_reason_to_conceptual', reasonsTyped.toConceptual);
    countUntyped('folded_reason_to_exam_technique', reasonsTyped.toExamTechnique);
    countUntyped('blank_reason_flag_only_photo', reasonsTyped.flagOnlyPhoto);
    if (marksLostByType.untyped > 0) countUntyped('subjective_questions', 1);
  }
  const lostSum = half(Object.values(marksLostByType).reduce((a, b) => a + b, 0));
  if (Math.abs(lostSum - lost) > 1e-9) {
    // unreachable by construction; never ship a ledger that does not add up
    marksLostByType.untyped = half(Math.max(0, marksLostByType.untyped + (lost - lostSum)));
  }

  // 11 · shape
  // v2 keeps each withdrawn attempt as its own 0-mark step (D11); legacy never sees them.
  const emitted = v2 ? all : steps;
  const outSteps = emitted.map((s, i) => {
    const base = {
      stepNumber: i + 1,
      description: s.description,
      studentWork: s.studentWork,
      status: v2 ? s.status : s.status === 'unattempted' ? 'missing' : s.status,
      marksAwarded: s.marksAwarded,
      marksDeducted: s.marksDeducted,
      teacherAnnotation: s.teacherAnnotation,
      mistakeType: s.mistakeType,
      correctedWorking: s.correctedWorking,
      isDeparture: s.isDeparture,
      isReturn: s.isReturn,
    };
    // C12-GRADER-RULES-1 · Class 12 only: maths in the text fields is delimited \( \) for the app's MathText (done here, deterministically — the prompt does not ask the model to), and a
    // step whose comment contradicts its status carries the flag. A Class 10 step is emitted exactly as before.
    if (q && q.examClass === 12) {
      for (const k of ['studentWork', 'correctedWorking', 'teacherAnnotation']) base[k] = c12Format.display(base[k], c12Restore);
      if (s._statusContradiction) base.statusContradiction = s._statusContradiction;
    }
    if (v2) {
      base.part = s.part;
      base.marksAvailable = s.status === 'withdrawn' ? 0 : s._available;
      // GRADER-CONSEQUENTIAL-1: the step number (1-based, as shown) of the error this loss follows from.
      if (s._consequentialOrigin) {
        const at = emitted.indexOf(s._consequentialOrigin);
        if (at >= 0) base.consequentialOf = at + 1;
      }
    }
    return base;
  });

  const out = {
    qNumber: q.qNumber,
    couldNotRead: false,
    ok: true,
    totalMarks,
    marksAwarded,
    percentage: Math.round((marksAwarded / totalMarks) * 100),
    annotatedSteps: outSteps,
    mistakeSummary,
    teacherNote: q && q.examClass === 12 ? c12Format.display(note, c12Restore) : note,
    questionDepartureError: departures.length > 0,
    objective: questionIsObjective,
  };
  if (v2) {
    Object.assign(out, {
      answerMismatch,
      departureKind: primaryDeparture ? primaryDeparture.kind : null,
      marksLostByType,
      rubric,
      objectiveResolved: questionIsObjective ? true : null,
      notGraded: null,
    });
  }
  // MCQ-KEY-TRUST-1 · observability only (admin; never a mark, never shown to a student): a key
  // detect worked out disagreed with the grader's stated verdict, which decided the mark.
  // Present only when true, so every other result is byte-identical.
  if (objectiveVerdict && objectiveVerdict.derivedKeyDisagreed === true) out.derivedKeyDisagreed = true;
  Object.defineProperty(out, '_graded', { value: true });
  Object.defineProperty(out, '_reason', { value: 'graded' });
  // PR-3 (C9): a legacy client keeps today's 0 for an MCQ whose pick could not be read (the
  // honest "ungraded" is opt-in, C7) — but it is not a grade, so it is never charged.
  Object.defineProperty(out, '_objectiveUnresolved', { value: Boolean(questionIsObjective && objectiveVerdict && objectiveVerdict.resolved === false) });
  Object.defineProperty(out, '_finalAnswerCorrect', { value: finalAnswerCorrect });
  Object.defineProperty(out, '_keyCheck', { value: keyCheck });
  Object.defineProperty(out, '_arithmeticFlags', { value: arithmeticFlags });
  Object.defineProperty(out, '_equivalentRestored', { value: Boolean(equivalentRestored) });
  Object.defineProperty(out, '_oneMarkSnap', { value: oneMarkSnap });
  Object.defineProperty(out, '_optionPickUpgraded', { value: optionPickUpgraded });
  return out;
}

/* ── honest-pending notes (TYPED-3: never "re-upload" for a student who typed) ── */
const PHOTO_ADVICE = /re-?upload|re-?scan|re-?photograph|photo|picture|image|scan|legib|handwrit|hand-writ|clear(er|ly)? (?:writ|hand)/i;
const TYPED_PENDING_NOTE = "We couldn't grade your typed answer for this question — try writing out your working step by step and submit again.";
const PHOTO_PENDING_NOTE = "We couldn't read your answer for this question clearly — re-upload this page.";
function pendingNote(q, modelNote) {
  const typed = String((q && q.textAnswer) || '').trim().length > 0;
  if (!typed) return modelNote || PHOTO_PENDING_NOTE;
  if (!modelNote || PHOTO_ADVICE.test(modelNote)) return TYPED_PENDING_NOTE;
  return modelNote;
}

module.exports = {
  normaliseQuestionResult,
  FORMAT_ONCE_STATESYM, // GRADER-HALFMARK-1 R2 (tests)
  // GRADE-MARKS-1 · read by the grade routes' objective-marks guard (routes/checkSolution.cjs).
  objectiveOffersOptions,
  copiesScheme,
  gramContainment,
  stripAnswerLabel,
  firstLineInWork,
  // GRADE-SECOND-LOOK-1: the same notation folding firstLineInWork uses, for secondLook.cjs's "same answer" test.
  delatex,
  compactText,
  inventoryVerdict,
  inventoryStable,
  markGenuinelyUnattempted,
  omissionsInAttemptedWork,
  applyBalancingRuling,
  restoreEquivalentFinalAnswer,
  FORM_DEMANDED,
  nonAttemptText,
  isRealQuestionText,
  acceptedDepartures,
  validRubric,
  stripRubricFromNote,
  INJECTION_CITE,
  LEAK_SENTENCE,
  TYPED_PENDING_NOTE,
  PHOTO_PENDING_NOTE,
  zeroLost,
  applyUnitRuling,
  unitNamed,
  applyMediumRuling,
  mediumOf,
  capExamTechnique,
  examTechniqueCap,
  UNIT_LOSS,
};
