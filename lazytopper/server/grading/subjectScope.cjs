'use strict';
// server/grading/subjectScope.cjs — WHAT LAZYTOPPER CHECKS (SUBJECT-SCOPE-1, 9 Dec 2026).
//
// Owner report: a HISTORY question uploaded to the Answer Checker was read as MATHEMATICS and
// graded. Detect asked the model for each question's subject as ONLY "Maths" or "Science" and
// mapped anything else to Maths / Science / null, so an out-of-scope question had no honest
// outcome. Detect may now answer "Other: <subject>"; such a question is NOT graded, NOT charged
// and NOT recorded (the grade routes' notGraded "outOfScope", charge.cjs keys on `_reason`).
//
// ★ THE ONE CONFIG. The supported board / class / subjects live HERE (and in its client mirror
// src/config/subjectScope.ts — subjectScope.parity.test.ts fails if they drift). The detect
// prompt's subject wording and the student-facing "we check … for now" copy are BUILT from it.
// Adding a subject or a class later is a change here (+ its content), not a hunt through prompts.
// Do not add a subject without its banks, topics and grading rules.
//
// ★ KILL SWITCH: SUBJECT_SCOPE_DISABLED=1 restores the pre-lane detect prompt BYTE FOR BYTE and the
// pre-lane subject mapping (grading/subjectScope.test.cjs §SS.1 pins both). IT COVERS DETECT ONLY: with it
// on, no question is flagged out of scope, so nothing downstream fires — but the grade route's scope split,
// the fair-use count and the client notice still honour an `outOfScope` flag that a client sends.

const SUBJECT_SCOPE = Object.freeze({
  board: 'CBSE',
  classLevels: Object.freeze([10]),
  /** The subjects LazyTopper checks, in display order. `match` reads a model's label (legacy order:
   *  Science is tested first, exactly as the pre-lane `/sci/i ? … : /math/i ? …` mapping). */
  subjects: Object.freeze([
    // `inScopeNames`: a name the model may wrongly put after "Other:" that IS this subject (a branch of it,
    // or the subject itself) — read back IN scope, never refused (review B1(b), 9 Dec 2026).
    Object.freeze({ name: 'Maths', match: /math/i, matchOrder: 2, inScopeNames: Object.freeze(['maths', 'math', 'mathematics']) }),
    Object.freeze({ name: 'Science', match: /sci/i, matchOrder: 1, inScopeNames: Object.freeze(['science', 'general science', 'physics', 'chemistry', 'biology', 'environmental science', 'environmental studies', 'evs']) }),
  ]),
});

/** The supported subject names, in display order: ["Maths", "Science"]. */
const SUPPORTED_SUBJECTS = Object.freeze(SUBJECT_SCOPE.subjects.map((s) => s.name));

function subjectScopeDisabled(env = process.env) {
  const v = String((env && env.SUBJECT_SCOPE_DISABLED) || '').trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'yes' || v === 'on';
}

/** "Maths and Science" (two) · "A, B and C" (more). */
function joinAnd(list) {
  if (list.length <= 1) return list.join('');
  return list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
}
const SUBJECTS_PHRASE = joinAnd(SUPPORTED_SUBJECTS);
const CLASS_PHRASE = 'Class ' + joinAnd(SUBJECT_SCOPE.classLevels.map(String));

/* ── the detect prompt's subject wording (scope ON) ─────────────────────── */

/** '"Maths" or "Science"' — the pre-lane choice, generated from the registry. */
const QUOTED_CHOICE = SUPPORTED_SUBJECTS.map((s) => '"' + s + '"').join(' or ');
/** The JSON-shape alternatives: "Maths"|"Science"|"Other: <subject>". */
const JSON_SUBJECT_SHAPE = SUPPORTED_SUBJECTS.map((s) => '"' + s + '"').join('|') + '|"Other: <subject>"';

const DETECT_SUBJECT_LINE =
  '- detectedSubject: ' + QUOTED_CHOICE + ' — or "Other: <its subject>" when the question is from neither (see SUBJECT SCOPE).\n';

const DETECT_SUBJECT_SCOPE_RULE =
  '- SUBJECT SCOPE — LazyTopper checks only ' + SUBJECT_SCOPE.board + ' ' + CLASS_PHRASE + ' ' + SUBJECTS_PHRASE + '. ' +
  'A question from ANY other subject — History, Geography, Political Science / Civics, Economics, English, Hindi, Sanskrit, a language, Computer / IT, or anything else — ' +
  'is "Other: <that subject>" (e.g. "Other: History", "Other: English"; just "Other" when you cannot tell which), with chapter null. ' +
  'Decide by what the question ASKS the student to do, not by a number, date, unit, percentage or word it contains: ' +
  'a Maths problem set in a history or economics story is still Maths; a Science question with numbers is still Science; ' +
  'a Geography question about resources, soils, climate or a map is Other: Geography; an Economics question about GDP, income or percentages is Other: Economics. ' +
  'Never force a question into ' + QUOTED_CHOICE + ' because those are the only subjects checked.\n';

/** The per-question rule with the scoped subject choice (detect.cjs builds the legacy one unchanged). */
function scopedPerQuestionRule(legacyRule) {
  return String(legacyRule).replace(
    '"subject" (' + QUOTED_CHOICE + ' — for THAT question; a paper may mix both)',
    '"subject" (' + QUOTED_CHOICE + ', or "Other: <its subject>" — for THAT question; a paper may mix subjects)',
  );
}

/* ── reading the model's label ──────────────────────────────────────────── */

/** The pre-lane mapping, exactly: Science if /sci/i, else Maths if /math/i, else null. */
function legacySubjectOf(raw) {
  const s = String(raw || '');
  for (const subj of [...SUBJECT_SCOPE.subjects].sort((a, b) => a.matchOrder - b.matchOrder)) {
    if (subj.match.test(s)) return subj.name;
  }
  return null;
}

const OTHER_PREFIX = /^\s*other\b\s*[:\-–—(]?\s*/i;

/** A short, clean subject name from the model ("History"), or null. Letters, spaces and a few joiners only. */
function cleanOtherName(rest) {
  const t = String(rest || '').replace(/[)\].]+\s*$/, '').replace(/\s+/g, ' ').trim();
  if (!t || t.length > 40 || !/^[A-Za-z][A-Za-z &/,'-]*$/.test(t)) return null;
  if (/^(?:subject|unknown|none|n\/?a|null)$/i.test(t)) return null;
  return t;
}

/**
 * The model's subject label, read under the scope rule.
 *   "Other: History" / "Other" → { subject: null, outOfScope: true, otherSubject: "History" | null }
 *   "Social Science" (a CBSE subject that must never read as Science) → out of scope too
 *   anything else → the legacy mapping, unchanged (outOfScope false)
 * @param {unknown} raw
 * @param {{ scoped?: boolean }} [opts]  scoped:false (the kill switch) = the legacy mapping only
 */
function readDetectedSubject(raw, opts = {}) {
  const s = raw == null ? '' : String(raw);
  if (opts.scoped !== false) {
    const m = OTHER_PREFIX.exec(s);
    if (m) {
      const named = cleanOtherName(s.slice(m[0].length));
      // "Other: Physics" / "Other: Mathematics" is a supported subject after all: read it IN scope.
      const back = named ? SUBJECT_SCOPE.subjects.find((x) => x.inScopeNames.includes(named.toLowerCase())) : null;
      if (back) return { subject: back.name, outOfScope: false, otherSubject: null };
      return { subject: null, outOfScope: true, otherSubject: named };
    }
    if (/\bsocial\s*(?:science|studies)\b/i.test(s)) return { subject: null, outOfScope: true, otherSubject: 'Social Science' };
  }
  return { subject: legacySubjectOf(s), outOfScope: false, otherSubject: null };
}

/* ── student-facing copy (the client mirror carries the same strings) ──── */

/** "LazyTopper checks Class 10 Maths and Science answers for now — this looks like a History question." */
function outOfScopeMessage(otherSubject) {
  const name = cleanOtherName(otherSubject);
  return 'LazyTopper checks ' + CLASS_PHRASE + ' ' + SUBJECTS_PHRASE + ' answers for now — ' +
    (name ? 'this looks like ' + (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name + ' question.' : 'this question looks like it is from another subject.');
}
/** The row label on a mixed paper. */
const OUT_OF_SCOPE_ROW_COPY = 'Not checked — outside ' + SUBJECTS_PHRASE;
/** The grade routes' pending note for such a row (the client shows OUT_OF_SCOPE_ROW_COPY). */
const OUT_OF_SCOPE_NOTE = OUT_OF_SCOPE_ROW_COPY + '. LazyTopper checks ' + CLASS_PHRASE + ' ' + SUBJECTS_PHRASE + ' answers for now, so this question was not marked and you have not been charged for it.';

/** The JSON-safe shape the client mirror must equal (subjectScope.parity.test.ts). */
function scopeConfigForParity() {
  return { board: SUBJECT_SCOPE.board, classLevels: [...SUBJECT_SCOPE.classLevels], subjects: [...SUPPORTED_SUBJECTS] };
}

module.exports = {
  SUBJECT_SCOPE,
  SUPPORTED_SUBJECTS,
  SUBJECTS_PHRASE,
  CLASS_PHRASE,
  QUOTED_CHOICE,
  JSON_SUBJECT_SHAPE,
  DETECT_SUBJECT_LINE,
  DETECT_SUBJECT_SCOPE_RULE,
  scopedPerQuestionRule,
  subjectScopeDisabled,
  legacySubjectOf,
  readDetectedSubject,
  cleanOtherName,
  outOfScopeMessage,
  OUT_OF_SCOPE_ROW_COPY,
  OUT_OF_SCOPE_NOTE,
  scopeConfigForParity,
};
