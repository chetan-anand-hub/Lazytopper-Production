'use strict';
// server/grading/orChoice.cjs — TS-OR-CHOICE-1 (owner ruling 19 Dec 2026, 11:42: "Give OR choices").
//
// An INTERNAL CHOICE on a Class 12 Test Series paper (a question "n" and its OR alternative) reaches the grade route as TWO questions:
// the paper's question n, and the alternative under its own number (src/lib/orChoice.ts orAltQNumber: 100 + n) carrying `orOf: n`.
// Each is admitted by its own manifest id and text hash (testSeriesChecks.cjs) and graded against ITS OWN scheme; the page merges the
// two rows back into one (src/lib/orChoiceMerge.ts — higher score when both were answered, CBSE 2026 General Instruction 17).
//
// What the SERVER does with the pairing — all of it only for a Class 12 series paper (`orOf` is kept by the route ONLY when the
// manifest made the request Class 12 AND the manifest's `orPairs` names that exact pair of ids — orOfAllowed), so a Class 10 request is
// byte-identical:
//   1. the PROMPT tells the grader the two are alternatives, either may carry the label "n", and an answer to one is NOT an answer to
//      the other (prompt.cjs questionBlock);
//   2. the SECOND LOOK is not spent on an option whose sibling was found (secondLook.cjs missedIndices);
//   3. the free re-check's UNREADABLE share leaves out the option the student did not choose (`orAccountedResults`): "not found"
//      on an unchosen option is not "your sheet could not be read".
// A client that pairs questions falsely only hurts itself: (2) skips a look it wanted, (3) can only LOWER the unreadable share
// (only unreadable rows are ever dropped from it), so it can never turn a check free.

/** The `orOf` of a raw request question, when it is a positive integer different from its own number; else null. PURE. */
function orOfRequest(q) {
  const n = Number(q && q.orOf);
  return Number.isInteger(n) && n > 0 && n !== Number(q && q.qNumber) ? n : null;
}

/**
 * TS-OR-CHOICE-1 server cross-check: is this raw request question's `orOf` a pair the paper's MANIFEST names? `orPairs` is the admitted
 * paper's { questionId: alternative's questionId } (entitlement.cjs, from testSeriesChecks.cjs); the question it names (by qNumber in
 * `rawQuestions`) must carry the primary's id and this question the alternative's. PURE.
 */
function orOfAllowed(rawQ, rawQuestions, orPairs) {
  const of = orOfRequest(rawQ);
  if (of === null || !orPairs || typeof orPairs !== 'object') return false;
  const primary = (Array.isArray(rawQuestions) ? rawQuestions : []).find((x) => x && Number(x.qNumber) === of);
  const pid = primary && typeof primary.questionId === 'string' ? primary.questionId : '';
  const aid = rawQ && typeof rawQ.questionId === 'string' ? rawQ.questionId : '';
  return !!pid && !!aid && Object.prototype.hasOwnProperty.call(orPairs, pid) && orPairs[pid] === aid;
}

/**
 * Keep the pairing only where it is whole: an alternative whose `orOf` names a question of the same request that is not itself an
 * alternative, one alternative per question. The primary is stamped `orAlt` (its alternative's number). Questions are returned as
 * new objects only where a field changes; a request without `orOf` is returned untouched. PURE.
 */
function stampOrPairs(questions) {
  const list = Array.isArray(questions) ? questions : [];
  if (!list.some((q) => q && q.orOf !== undefined)) return list;
  const numbers = new Set(list.map((q) => Number(q && q.qNumber)));
  const altOf = new Map(); // primary number -> alternative number
  for (const q of list) {
    const of = orOfRequest(q);
    if (of === null || !numbers.has(of) || altOf.has(of)) continue;
    const primary = list.find((x) => Number(x && x.qNumber) === of);
    if (!primary || orOfRequest(primary) !== null) continue;
    altOf.set(of, Number(q.qNumber));
  }
  const alts = new Set(altOf.values());
  return list.map((q) => {
    const n = Number(q && q.qNumber);
    const { orOf: _drop, ...rest } = q || {};
    if (alts.has(n)) return { ...rest, orOf: orOfRequest(q) };
    if (altOf.has(n)) return { ...rest, orAlt: altOf.get(n) };
    return q && q.orOf !== undefined ? rest : q;
  });
}

/** qNumber -> the number of its OR sibling (both directions), from stamped questions. PURE. */
function siblingMap(questions) {
  const m = new Map();
  for (const q of Array.isArray(questions) ? questions : []) {
    if (!q) continue;
    if (Number.isInteger(q.orOf)) m.set(Number(q.qNumber), q.orOf);
    if (Number.isInteger(q.orAlt)) m.set(Number(q.qNumber), q.orAlt);
  }
  return m;
}

/**
 * The results for the unreadable share, with an OR pair's UNREADABLE option dropped (the option the student did not choose is "not
 * found", which is not "your sheet could not be read"): an unreadable option goes when its sibling is not unreadable; of two
 * unreadable options one goes; two readable options both stay. Only unreadable rows are ever dropped, so the share u/t can only
 * fall ((u-1)/(t-1) <= u/t) - a forged pairing can never make a check free. `isUnreadable` is charge.cjs's predicate. The same
 * array when there are no pairs. PURE.
 */
function orAccountedResults(questions, results, isUnreadable) {
  const sib = siblingMap(questions);
  const list = Array.isArray(results) ? results : [];
  if (sib.size === 0) return list;
  const byNumber = new Map(list.map((r) => [Number(r && r.qNumber), r]));
  const isAlt = new Set((Array.isArray(questions) ? questions : []).filter((q) => q && Number.isInteger(q.orOf)).map((q) => Number(q.qNumber)));
  const out = [];
  for (const r of list) {
    const n = Number(r && r.qNumber);
    const s = sib.get(n);
    const other = s !== undefined ? byNumber.get(s) : undefined;
    if (!other) {
      out.push(r);
      continue;
    }
    if (!isUnreadable(r)) {
      out.push(r);
      continue;
    }
    // r is unreadable: dropped when its sibling is readable; of two unreadable options the alternative is dropped.
    if (!isUnreadable(other)) continue;
    if (isAlt.has(n)) continue;
    out.push(r);
  }
  return out;
}

/** Is result i an OR option whose sibling the first reading GRADED (then it is not worth a second look)? PURE. */
function siblingGraded(questions, results, i) {
  const q = Array.isArray(questions) ? questions[i] : null;
  const s = q ? (Number.isInteger(q.orOf) ? q.orOf : Number.isInteger(q.orAlt) ? q.orAlt : null) : null;
  if (s === null) return false;
  const j = questions.findIndex((x) => x && Number(x.qNumber) === s);
  const r = j >= 0 && Array.isArray(results) ? results[j] : null;
  return !!r && r._reason === 'graded';
}

/** The grader's line for one option of an internal choice; '' for every other question. `label` is the paper's number. PURE. */
function orPromptLine(q) {
  if (q && Number.isInteger(q.orOf)) {
    return 'INTERNAL CHOICE (OR): this is the OR alternative of Q' + q.orOf + ' on the student\'s question paper — ONE question number, ' +
      'two options, and the student answers ONE of them, usually labelling it "' + q.orOf + '" (sometimes "' + q.orOf + ' OR" or "' + q.qNumber + '"). ' +
      'Grade this question ONLY if an answer on the pages is an attempt at THIS question (its given values, what it asks); an answer to Q' + q.orOf +
      ' is NOT an answer to this one. If there is none, it was not attempted: return it as not found — never as a mistake.';
  }
  if (q && Number.isInteger(q.orAlt)) {
    return 'INTERNAL CHOICE (OR): Q' + q.orAlt + ' is this question\'s OR alternative — the student answers ONE of the two, and an answer to either ' +
      'may be labelled "' + q.qNumber + '". Grade this question ONLY if an answer on the pages is an attempt at THIS question (by its content); an ' +
      'answer to Q' + q.orAlt + ' is NOT an answer to this one. If there is none, it was not attempted: return it as not found — never as a mistake.';
  }
  return '';
}

module.exports = { stampOrPairs, siblingMap, orAccountedResults, siblingGraded, orPromptLine, orOfRequest, orOfAllowed };
