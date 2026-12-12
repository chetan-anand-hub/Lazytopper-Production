'use strict';
// lib/rebaselineClasses.cjs — what an A17 re-baseline CLASS may change in a stored body, CHECKED.
//
// WHY (J0-FIXUP, audit FU-A17-REBASELINE-CLASS-UNCHECKED). runs/<id>/rebaseline.json accepts a changed
// body by exact from/to digests, and its `class` was only a label: the audit relabelled a
// not-attempted body "a17-r1-units", and made the units code ALSO take ½ from an unrelated step and
// regenerated `to` — both passed golden.test §11. Now every A17 entry carries `a17.base` (the body's
// digest at the trunk the A17 change was made on) and `a17.delta` (every node that changed, base → to).
// golden.test §11 replays the body, UNDOES the delta and must land exactly on `a17.base` (so nothing
// changed outside the delta), then checks the delta against the class rules below. The generator
// (goldenRebaseline.cjs) writes entries only when these same rules accept them.
//
// THE RULES (owner rulings A17-1/2/3, server/grading/rules.cjs):
//   a17-r1-units          only the steps that end carrying a unit text (the fixed "−½: write the unit
//                         (…)" comment, "already charged once", "no mark is lost for a unit") change;
//                         at most ONE step per question carries the fixed unit comment; the question's
//                         mark moves by exactly what those steps moved.
//   a17-r2-not-attempted  only a question that ends NOT ATTEMPTED (the server's not-attempted note,
//                         0 marks) changes.
//   a17-r3-medium         only the steps that end carrying the fixed medium comment or the
//                         "no mark is lost for the language" line change; at most ONE medium-comment
//                         step per question, which moves by ½ at most; the mark moves by exactly what
//                         those steps moved.
//   a17-rb-cap            (FIXUP-2, owner ruling B) only exam-technique steps that end carrying the cap
//                         line give marks back; the mark moves by exactly what those steps moved.
//   Paper totals (gradedMarksAwarded) move by exactly the sum of the question marks that moved.
//
//   g-conseq-1            (GRADER-CONSEQUENTIAL-1, D242; NOT an A17 class: it is checked on its own, an
//                         entry carries `conseq: { base, delta }` beside any `a17`). A loss that follows
//                         from an earlier typed error moves from "untyped" to that error's type. ONLY:
//                         (1) `marksLostByType` buckets move, the total unchanged, "untyped" never up and
//                         no typed bucket down; (2) a step node gains the single new key `consequentialOf`
//                         (an integer pointing at an EARLIER step) and nothing else about it changes.
//                         No mark, status, type, note or annotation changes anywhere.
//
//   g-balancing-1         (GRADER-BALANCE-1, owner ruling 5 Nov 2026; NOT an A17 class, checked on its own, an entry
//                         carries `balance: { base, delta }`). An equation with the right species that is not balanced
//                         loses exactly ½ per equation, typed by what the student wrote. ONLY, per question: a step's
//                         type moves to "presentation" (no coefficients written) or "calculation" (coefficients written),
//                         READ FROM THE PAGE — the step (or an earlier step of the answer) holds an equation that
//                         grading/chemEquation.cjs reads as UNBALANCED; never to "conceptual" (a stored reply carries no
//                         evidence). A step's marks may only go UP, and only to the ½-per-equation cap, with the fixed
//                         cap sentence appended; mistakeSummary moves exactly with the step types; marksLostByType keeps
//                         its total minus what was given back; the question's mark (and the paper's) moves by exactly
//                         what the steps moved; the note changes only when the mark does.
//
//   g-mcq-habit-1         (MCQ-TYPE-2, owner ruling 2026-10-23; NOT an A17 class, checked on its own, an
//                         entry carries `habit: { base, delta }`). A RIGHT objective answer with flawed
//                         working keeps its type as a 0-mark habit: on a full-mark objective question ONE
//                         step's type goes null → a type and its summary count goes up by one. Nothing else.
//
//   g-missing-type-1      (MISSING-TYPE-1, owner ruling 2026-11-05 14:04; checked on its own, `mtype: { base, delta }`).
//                         A BLANK step that lost marks untyped is settled: missing → unattempted (an asked-for
//                         deliverable) or null → presentation (working not shown); its marks leave "untyped". No mark moves.
//
//   g-setup-b-1           (GRADER-SETUP-B-1, owner rulings 12 Dec 2026; checked on its own, `setupb: { base, delta }`). The
//                         stored replies were written under the OLD prompt, so a replay can show only the SERVER half:
//                         (B4) a ✓ step whose own comment says wrong is downgraded, and a correction beside a right step is
//                         dropped; (B5) an unexplained wrong final answer's step earns 0; the follow-through restore no longer
//                         reaches past a wrong set-up / onto a check / a downgraded step. ONLY, per question:
//                         (a) a step's correctedWorking string → null on a step that ENDS "correct" (B4: COMMENTS_TRUTH);
//                         (b) a step's marks go DOWN (never up), its status to "partial" / "incorrect", its marksDeducted up,
//                             and its annotation ends as the B5 sentence, or as "× " / "½ " + the model's own comment (B4);
//                         (c) a later step's tick becomes the fixed "worked correctly from your own earlier value" line;
//                         (d) the question's mark (and percentage, marksLostByType, mistakeSummary, note) moves only with (b),
//                             by exactly what its steps moved; the paper total by exactly what its questions moved.

const R = require('../../../grading/rules.cjs');

const UNIT_TEXT = /write the unit \(|The unit was already charged once|No mark is lost for a unit here/;
const MEDIUM_TEXT = /Write in English \(or Hindi in Devanagari\)|No mark is lost for the language this is written in/;
const CAP_TEXT = /Exam-technique deductions in one answer are capped/; // FIXUP-2 ruling B
const STEP_FIELDS = new Set(['teacherAnnotation', 'correctedWorking', 'marksAwarded', 'marksDeducted', 'mistakeType', 'status']);
const RESULT_TOTALS = new Set(['marksAwarded', 'percentage', 'mistakeSummary', 'marksLostByType', 'teacherNote']);
const A17_CLASSES = ['a17-r1-units', 'a17-r2-not-attempted', 'a17-r3-medium', 'a17-rb-cap'];

const isObj = (v) => v !== null && typeof v === 'object';
/** Every node that differs between a and b: [path, aValue, bValue] at the FIRST differing node. */
function diffBodies(a, b, path = [], out = []) {
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (!isObj(a) || !isObj(b) || Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length)
    || (!Array.isArray(a) && JSON.stringify(Object.keys(a)) !== JSON.stringify(Object.keys(b)))) {
    out.push([path, a === undefined ? null : a, b === undefined ? null : b]);
    return out;
  }
  for (const k of Object.keys(a)) diffBodies(a[k], b[k], path.concat([Array.isArray(a) ? Number(k) : k]), out);
  return out;
}
const getAt = (o, p) => p.reduce((x, k) => (x == null ? undefined : x[k]), o);
/** The body before the delta, or null when the body does not carry the delta's `to` values. */
function undoDelta(body, delta) {
  const c = JSON.parse(JSON.stringify(body));
  for (const [p, from, to] of delta) {
    if (JSON.stringify(getAt(c, p)) !== JSON.stringify(to)) return null;
    if (p.length === 0) return from;
    getAt(c, p.slice(0, -1))[p[p.length - 1]] = from;
  }
  return c;
}

const CONSEQ_CLASS = 'g-conseq-1';
const BUCKETS = ['conceptual', 'calculation', 'silly', 'presentation', 'unattempted', 'untyped'];
/** g-conseq-1 rule violations for ONE delta (see the header). Independent of the A17 classes. */
function conseqViolations(delta, toBody) {
  const out = [];
  const perResult = new Map(); // result key -> { buckets: {bucket: move}, steps: n, pointed: Set(types of the steps pointed at) }
  for (const [p, from, to] of delta) {
    const at = p[0] === 'results' && Number.isInteger(p[1]) ? { key: JSON.stringify(p.slice(0, 2)), rest: p.slice(2) } : { key: '[]', rest: p };
    if (!perResult.has(at.key)) perResult.set(at.key, { buckets: {}, steps: 0, pointed: new Set() });
    const pr = perResult.get(at.key);
    if (at.rest[0] === 'marksLostByType' && at.rest.length === 2 && BUCKETS.includes(at.rest[1])) {
      pr.buckets[at.rest[1]] = (Number(to) || 0) - (Number(from) || 0);
      continue;
    }
    if (at.rest[0] === 'annotatedSteps' && Number.isInteger(at.rest[1]) && at.rest.length === 2 && isObj(from) && isObj(to)) {
      const k = at.rest[1];
      const { consequentialOf, ...toRest } = to;
      if (from.consequentialOf !== undefined) { out.push(p.join('.') + ': the step already carried consequentialOf'); continue; }
      if (!Number.isInteger(consequentialOf) || consequentialOf < 1 || consequentialOf > k) { out.push(p.join('.') + ': consequentialOf must name an EARLIER step'); continue; }
      if (JSON.stringify(from) !== JSON.stringify(toRest)) { out.push(p.join('.') + ': the step changed by more than the new consequentialOf key'); continue; }
      // D248: the loss moves to the type of the step it points at - that step must exist in the body and be typed
      const origin = getAt(toBody, at.key === '[]' ? [] : JSON.parse(at.key).concat(['annotatedSteps', consequentialOf - 1]));
      if (!isObj(origin) || typeof origin.mistakeType !== 'string' || !BUCKETS.includes(origin.mistakeType)) { out.push(p.join('.') + ': consequentialOf points at a step with no type'); continue; }
      pr.pointed.add(origin.mistakeType);
      pr.steps += 1;
      continue;
    }
    out.push(p.join('.') + ': outside the ' + CONSEQ_CLASS + ' rules');
  }
  for (const [key, pr] of perResult) {
    const moves = BUCKETS.map((b) => pr.buckets[b] || 0);
    const sum = moves.reduce((a, b) => a + b, 0);
    if (Math.abs(sum) > 1e-9) out.push(key + ': the loss total moved by ' + sum);
    if ((pr.buckets.untyped || 0) > 1e-9) out.push(key + ': "untyped" went up');
    for (const b of BUCKETS) if (b !== 'untyped' && (pr.buckets[b] || 0) < -1e-9) out.push(key + ': ' + b + ' went down');
    if (pr.steps === 0 && moves.some((m) => Math.abs(m) > 1e-9)) out.push(key + ': buckets moved but no step carries consequentialOf');
    if (pr.steps > 0 && !(pr.buckets.untyped < -1e-9)) out.push(key + ': a step is consequential but no untyped loss moved');
    // D248: the buckets that gained are exactly the types of the steps pointed at
    const gained = BUCKETS.filter((b) => b !== 'untyped' && (pr.buckets[b] || 0) > 1e-9);
    for (const b of gained) if (!pr.pointed.has(b)) out.push(key + ': ' + b + ' gained but no consequential step points at a ' + b + ' step');
    for (const b of pr.pointed) if (!gained.includes(b)) out.push(key + ': a consequential step points at a ' + b + ' step but ' + b + ' did not gain');
  }
  return out;
}

const HABIT_CLASS = 'g-mcq-habit-1';
const HABIT_TYPES = ['conceptual', 'calculation', 'silly', 'presentation'];
/** g-mcq-habit-1 (MCQ-TYPE-2, owner ruling 2026-10-23) rule violations for ONE delta. A RIGHT objective
 *  answer with flawed working keeps its type as a 0-mark habit. ONLY, per question: the question is
 *  objective and scores FULL in the new body; exactly one step's `mistakeType` goes null → a type;
 *  `mistakeSummary.<that type>` goes up by exactly one and nothing else in the summary moves. No mark,
 *  status, annotation, marksLostByType, note or any other field changes anywhere. */
function habitViolations(delta, toBody) {
  const out = [];
  const perResult = new Map(); // key -> { result, stepGains: {type: n}, summaryGains: {type: n} }
  for (const [p, from, to] of delta) {
    const at = p[0] === 'results' && Number.isInteger(p[1]) ? { prefix: p.slice(0, 2), rest: p.slice(2) } : { prefix: [], rest: p };
    const key = JSON.stringify(at.prefix);
    if (!perResult.has(key)) perResult.set(key, { result: getAt(toBody, at.prefix), stepGains: {}, summaryGains: {} });
    const pr = perResult.get(key);
    if (at.rest.length === 3 && at.rest[0] === 'annotatedSteps' && Number.isInteger(at.rest[1]) && at.rest[2] === 'mistakeType') {
      if (from !== null || !HABIT_TYPES.includes(to)) { out.push(p.join('.') + ': a step type may only go from null to a mistake type'); continue; }
      pr.stepGains[to] = (pr.stepGains[to] || 0) + 1;
      continue;
    }
    if (at.rest.length === 2 && at.rest[0] === 'mistakeSummary' && HABIT_TYPES.includes(at.rest[1])) {
      pr.summaryGains[at.rest[1]] = (Number(to) || 0) - (Number(from) || 0);
      continue;
    }
    out.push(p.join('.') + ': outside the ' + HABIT_CLASS + ' rules');
  }
  for (const [key, pr] of perResult) {
    const r = pr.result;
    if (!isObj(r) || r.objective !== true) { out.push(key + ': not an objective question'); continue; }
    if (!(Number(r.marksAwarded) === Number(r.totalMarks) && Number(r.totalMarks) > 0)) out.push(key + ': not a full-mark answer');
    const gained = Object.values(pr.stepGains).reduce((a, b) => a + b, 0);
    if (gained !== 1) out.push(key + ': ' + gained + ' steps gained a type (exactly one may)');
    for (const t of HABIT_TYPES) if ((pr.stepGains[t] || 0) !== (pr.summaryGains[t] || 0)) out.push(key + ': ' + t + ' summary moved ' + (pr.summaryGains[t] || 0) + ' but steps gained ' + (pr.stepGains[t] || 0));
  }
  return out;
}

const KNOWL_CLASS = 'g-knowledge-evidence-1';
/** g-knowledge-evidence-1 (GRADER-QUALITY-1, owner ruling 5 Nov 2026) rule violations for ONE delta. A BLANK
 *  reason / justification / verification step the model typed exam technique WITHOUT proof of knowledge becomes
 *  the fourth state. ONLY, per question: a step whose studentWork is empty goes mistakeType "presentation" → null,
 *  and (v2 shape only) status "missing" → "unattempted"; mistakeSummary.presentation goes DOWN by exactly the number
 *  of such steps; marksLostByType moves presentation → unattempted by an equal amount (v2). No mark, note,
 *  annotation or any other field changes anywhere. */
function knowlViolations(delta, toBody) {
  const out = [];
  const perResult = new Map();
  for (const [p, from, to] of delta) {
    const at = p[0] === 'results' && Number.isInteger(p[1]) ? { prefix: p.slice(0, 2), rest: p.slice(2) } : { prefix: [], rest: p };
    const key = JSON.stringify(at.prefix);
    if (!perResult.has(key)) perResult.set(key, { result: getAt(toBody, at.prefix), steps: new Map(), summary: 0, lost: {} });
    const pr = perResult.get(key);
    const r = at.rest;
    if (r.length === 3 && r[0] === 'annotatedSteps' && Number.isInteger(r[1]) && (r[2] === 'status' || r[2] === 'mistakeType')) {
      const ok = r[2] === 'status' ? (from === 'missing' && to === 'unattempted') : (from === 'presentation' && to === null);
      if (!ok) { out.push(p.join('.') + ': only missing → unattempted and presentation → null'); continue; }
      const st = pr.steps.get(r[1]) || {}; st[r[2]] = true; pr.steps.set(r[1], st);
      continue;
    }
    if (r.length === 2 && r[0] === 'mistakeSummary' && r[1] === 'presentation') { pr.summary = (Number(to) || 0) - (Number(from) || 0); continue; }
    if (r.length === 2 && r[0] === 'marksLostByType' && (r[1] === 'presentation' || r[1] === 'unattempted')) { pr.lost[r[1]] = (Number(to) || 0) - (Number(from) || 0); continue; }
    out.push(p.join('.') + ': outside the ' + KNOWL_CLASS + ' rules');
  }
  for (const [key, pr] of perResult) {
    const steps = (isObj(pr.result) && Array.isArray(pr.result.annotatedSteps)) ? pr.result.annotatedSteps : [];
    let n = 0;
    for (const [k, st] of pr.steps) {
      // v2 shows the fourth state as "unattempted"; the legacy shape shows it as "missing" (status unchanged)
      if (!st.mistakeType) out.push(key + ': step ' + k + ' must lose its presentation type');
      if (String((steps[k] || {}).studentWork || '').trim() !== '') out.push(key + ': step ' + k + ' is not blank');
      n += 1;
    }
    if (pr.summary !== -n) out.push(key + ': presentation summary moved ' + pr.summary + ' for ' + n + ' steps');
    if (Object.keys(pr.lost).length && Math.abs((pr.lost.presentation || 0) + (pr.lost.unattempted || 0)) > 1e-9) out.push(key + ': marksLostByType total moved');
  }
  return out;
}

const BALANCE_CLASS = 'g-balancing-1';
/** g-balancing-1 (GRADER-BALANCE-1, owner ruling 5 Nov 2026) rule violations for ONE delta (see the header). */
function balanceViolations(delta, toBody, fromBody) {
  const { readEquations } = require('../../../grading/chemEquation.cjs');
  const out = [];
  const perResult = new Map();
  let topGraded = null;
  for (const [p, from, to] of delta) {
    if (p.length === 1 && p[0] === 'gradedMarksAwarded') { topGraded = Number(to) - Number(from); continue; }
    const at = p[0] === 'results' && Number.isInteger(p[1]) ? { prefix: p.slice(0, 2), rest: p.slice(2) } : { prefix: [], rest: p };
    const key = JSON.stringify(at.prefix);
    if (!perResult.has(key)) perResult.set(key, { result: getAt(toBody, at.prefix), before: getAt(fromBody, at.prefix), steps: new Map(), summary: {}, lost: 0, mark: 0, note: false });
    const pr = perResult.get(key);
    const r = at.rest;
    if (r.length === 3 && r[0] === 'annotatedSteps' && Number.isInteger(r[1]) && ['mistakeType', 'marksAwarded', 'marksDeducted', 'teacherAnnotation', 'status'].includes(r[2])) {
      const st = pr.steps.get(r[1]) || {}; st[r[2]] = [from, to]; pr.steps.set(r[1], st);
      continue;
    }
    if (r.length === 2 && r[0] === 'mistakeSummary' && HABIT_TYPES.includes(r[1])) { pr.summary[r[1]] = (Number(to) || 0) - (Number(from) || 0); continue; }
    if (r.length === 2 && r[0] === 'marksLostByType') { pr.lost += (Number(to) || 0) - (Number(from) || 0); continue; }
    if (r.length === 1 && r[0] === 'marksAwarded') { pr.mark = Number(to) - Number(from); continue; }
    if (r.length === 1 && r[0] === 'percentage') continue;
    if (r.length === 1 && r[0] === 'teacherNote') { pr.note = true; continue; }
    out.push(p.join('.') + ': outside the ' + BALANCE_CLASS + ' rules');
  }
  let questionMoves = 0;
  const rkey = (e) => [...e.left].sort().join('+') + '>' + [...e.right].sort().join('+');
  for (const [key, pr] of perResult) {
    const steps = isObj(pr.result) && Array.isArray(pr.result.annotatedSteps) ? pr.result.annotatedSteps : [];
    const typeMoves = {};
    let stepMarks = 0;
    // the page's verdict over the WHOLE answer: a reaction balanced anywhere is balanced work (review repro 1)
    const stepEqs = steps.map((st) => (st && st.status !== 'withdrawn' ? readEquations(st.studentWork) : []));
    const balancedKeys = new Set(stepEqs.flat().filter((e) => e.balanced).map(rkey));
    const attemptedKeys = new Set(stepEqs.flat().filter((e) => e.coefficientsWritten).map(rkey));
    for (const [k, ch] of pr.steps) {
      const step = steps[k] || {};
      // the equation, read from the PAGE: this step's work, else the nearest earlier step that holds one
      let eqs = stepEqs[k] || [];
      for (let j = k - 1; eqs.length === 0 && j >= 0; j -= 1) eqs = stepEqs[j] || [];
      const unbalanced = eqs.filter((e) => !e.balanced && !balancedKeys.has(rkey(e)));
      if (unbalanced.length === 0 || unbalanced.length !== eqs.length) { out.push(key + ': step ' + k + ' holds no unbalanced equation the reader can read'); continue; }
      const want = unbalanced.some((e) => attemptedKeys.has(rkey(e))) ? 'calculation' : 'presentation';
      if (step.mistakeType !== want) out.push(key + ': step ' + k + ' ends ' + step.mistakeType + ' but the page says ' + want);
      if (ch.mistakeType) {
        typeMoves[ch.mistakeType[1]] = (typeMoves[ch.mistakeType[1]] || 0) + 1;
        if (ch.mistakeType[0]) typeMoves[ch.mistakeType[0]] = (typeMoves[ch.mistakeType[0]] || 0) - 1;
      }
      if (ch.marksAwarded || ch.marksDeducted || ch.teacherAnnotation || ch.status) {
        const up = ch.marksAwarded ? Number(ch.marksAwarded[1]) - Number(ch.marksAwarded[0]) : 0;
        if (!(up > 0)) out.push(key + ': step ' + k + ' changed its ledger without gaining marks');
        if (!String(step.teacherAnnotation || '').endsWith(R.BALANCING_CAP_ANNOTATION)) out.push(key + ': step ' + k + ' gained marks without the fixed cap sentence');
        // ½ per REACTION across every step that holds it (review repro 2: never ½ per step)
        const mine = new Set(unbalanced.map(rkey));
        const reactionLost = steps.reduce((a, st, j) => a + ((stepEqs[j] || []).some((e) => mine.has(rkey(e))) || j === k ? (Number(st.marksDeducted) || 0) : 0), 0);
        if (Math.abs(reactionLost - 0.5 * mine.size) > 1e-9) out.push(key + ': step ' + k + ' does not end at ½ per reaction (' + reactionLost + ' across its steps)');
        if (ch.status && !(ch.status[0] === 'incorrect' && ch.status[1] === 'partial')) out.push(key + ': step ' + k + ' status may only go incorrect → partial');
        stepMarks += up;
      }
    }
    for (const t of HABIT_TYPES) if ((typeMoves[t] || 0) !== (pr.summary[t] || 0)) out.push(key + ': ' + t + ' summary moved ' + (pr.summary[t] || 0) + ' but the steps moved ' + (typeMoves[t] || 0));
    if (Math.abs(stepMarks - pr.mark) > 1e-9) out.push(key + ': the mark moved ' + pr.mark + ' but the steps moved ' + stepMarks);
    const v2 = isObj(pr.result) && isObj(pr.result.marksLostByType);
    if (Math.abs(pr.lost + (v2 ? pr.mark : 0)) > 1e-9) out.push(key + ': marksLostByType total moved ' + pr.lost + ' for a mark move of ' + pr.mark);
    if (pr.note && !(pr.mark > 0)) out.push(key + ': the note changed but the mark did not');
    questionMoves += pr.mark;
  }
  if (topGraded !== null && Math.abs(topGraded - questionMoves) > 1e-9) out.push('gradedMarksAwarded moved ' + topGraded + ' but the questions moved ' + questionMoves);
  return out;
}

const MTYPE_CLASS = 'g-missing-type-1';
/** g-missing-type-1 (MISSING-TYPE-1, owner ruling 5 Nov 2026 14:04) rule violations for ONE delta. A BLANK step that
 *  lost marks with no type is settled. ONLY, per question, on steps whose studentWork is empty:
 *    (a) status "missing" → "unattempted" with no type (a blank asked-for deliverable; v2 shape only — the legacy shape
 *        shows the fourth state as "missing", so nothing moves there), or
 *    (b) mistakeType null → "presentation" (status "missing", or "unattempted" → "missing": working not shown);
 *  mistakeSummary.presentation goes UP by exactly the number of (b) steps; marksLostByType: "untyped" goes DOWN and
 *  only "unattempted" / "presentation" go up, the total unchanged. No mark, note, annotation or other field moves. */
function mtypeViolations(delta, toBody) {
  const out = [];
  const perResult = new Map();
  for (const [p, from, to] of delta) {
    const at = p[0] === 'results' && Number.isInteger(p[1]) ? { prefix: p.slice(0, 2), rest: p.slice(2) } : { prefix: [], rest: p };
    const key = JSON.stringify(at.prefix);
    if (!perResult.has(key)) perResult.set(key, { result: getAt(toBody, at.prefix), steps: new Map(), summary: 0, lost: {} });
    const pr = perResult.get(key);
    const r = at.rest;
    if (r.length === 3 && r[0] === 'annotatedSteps' && Number.isInteger(r[1]) && (r[2] === 'status' || r[2] === 'mistakeType')) {
      const ok = r[2] === 'status' ? ((from === 'missing' && to === 'unattempted') || (from === 'unattempted' && to === 'missing'))
        : (from === null && to === 'presentation');
      if (!ok) { out.push(p.join('.') + ': only missing ↔ unattempted and null → presentation'); continue; }
      const st = pr.steps.get(r[1]) || {}; st[r[2]] = to; pr.steps.set(r[1], st);
      continue;
    }
    if (r.length === 2 && r[0] === 'mistakeSummary' && r[1] === 'presentation') { pr.summary = (Number(to) || 0) - (Number(from) || 0); continue; }
    if (r.length === 2 && r[0] === 'marksLostByType' && ['presentation', 'unattempted', 'untyped'].includes(r[1])) { pr.lost[r[1]] = (Number(to) || 0) - (Number(from) || 0); continue; }
    out.push(p.join('.') + ': outside the ' + MTYPE_CLASS + ' rules');
  }
  for (const [key, pr] of perResult) {
    const steps = (isObj(pr.result) && Array.isArray(pr.result.annotatedSteps)) ? pr.result.annotatedSteps : [];
    let typed = 0;
    for (const [k, st] of pr.steps) {
      const step = steps[k] || {};
      if (String(step.studentWork || '').trim() !== '') out.push(key + ': step ' + k + ' is not blank');
      if (st.mistakeType === 'presentation') { typed += 1; if (step.status !== 'missing') out.push(key + ': step ' + k + ' typed presentation must be "missing"'); }
      else if (st.status === 'unattempted') { if (step.mistakeType !== null) out.push(key + ': step ' + k + ' made unattempted must carry no type'); }
      else out.push(key + ': step ' + k + ' moved without becoming unattempted or exam technique');
    }
    if (pr.summary !== typed) out.push(key + ': presentation summary moved ' + pr.summary + ' for ' + typed + ' typed steps');
    const moves = ['presentation', 'unattempted', 'untyped'].map((b) => pr.lost[b] || 0);
    if (Math.abs(moves.reduce((a, b) => a + b, 0)) > 1e-9) out.push(key + ': marksLostByType total moved');
    if ((pr.lost.untyped || 0) > 1e-9 || (pr.lost.presentation || 0) < -1e-9 || (pr.lost.unattempted || 0) < -1e-9) out.push(key + ': only "untyped" may go down');
  }
  return out;
}

const SETUPB_CLASS = 'g-setup-b-1';
const SETUPB_ECF_TICK = '✓ Worked correctly from your own earlier value (error carried forward), so no further mark is lost here.';
/** g-setup-b-1 (GRADER-SETUP-B-1, owner rulings 12 Dec 2026) rule violations for ONE delta — see the header. */
function setupbViolations(delta, toBody) {
  const out = [];
  const perResult = new Map();
  let topGraded = null;
  for (const [p, from, to] of delta) {
    if (p.length === 1 && p[0] === 'gradedMarksAwarded') { topGraded = Number(to) - Number(from); continue; }
    const at = p[0] === 'results' && Number.isInteger(p[1]) ? { prefix: p.slice(0, 2), rest: p.slice(2) } : { prefix: [], rest: p };
    const key = JSON.stringify(at.prefix);
    if (!perResult.has(key)) perResult.set(key, { result: getAt(toBody, at.prefix), steps: new Map(), marks: null });
    const pr = perResult.get(key);
    const r = at.rest;
    if (!isObj(pr.result)) { out.push(p.join('.') + ': not inside a question result'); continue; }
    if (r.length === 3 && r[0] === 'annotatedSteps' && Number.isInteger(r[1])) {
      const step = (pr.result.annotatedSteps || [])[r[1]] || {};
      if (r[2] === 'correctedWorking') {
        if (!(typeof from === 'string' && to === null && step.status === 'correct')) out.push(p.join('.') + ': a correction may only be dropped from a step that ends correct');
        continue;
      }
      if (r[2] === 'marksAwarded') { const d = Number(to) - Number(from); if (!(d < 0)) out.push(p.join('.') + ': marks only go down'); pr.steps.set(r[1], (pr.steps.get(r[1]) || 0) + d); continue; }
      if (r[2] === 'marksDeducted') { if (!(Number(to) > Number(from))) out.push(p.join('.') + ': a deduction only goes up'); continue; }
      if (r[2] === 'status') { if (!['partial', 'incorrect'].includes(to)) out.push(p.join('.') + ': a step only moves to partial / incorrect'); continue; }
      if (r[2] === 'teacherAnnotation') {
        const body = String(from || '').replace(/^\s*[✓✔√]\s*/, '');
        const ok = to === '× ' + R.SETUP_B_WRONG_FINAL_ANSWER_ANNOTATION || to === '× ' + body || to === '½ ' + body || to === SETUPB_ECF_TICK;
        if (!ok) out.push(p.join('.') + ': not a SETUP-B annotation');
        continue;
      }
      out.push(p.join('.') + ': outside the ' + SETUPB_CLASS + ' rules');
      continue;
    }
    if (r.length >= 1 && RESULT_TOTALS.has(r[0])) { if (r[0] === 'marksAwarded' && r.length === 1) pr.marks = Number(to) - Number(from); continue; }
    out.push(p.join('.') + ': outside the ' + SETUPB_CLASS + ' rules');
  }
  let questionMoves = 0;
  for (const [key, pr] of perResult) {
    const stepSum = [...pr.steps.values()].reduce((a, b) => a + b, 0);
    const mark = pr.marks === null ? 0 : pr.marks;
    if (Math.abs(stepSum - mark) > 1e-9) out.push(key + ': the mark moved ' + mark + ' but the steps moved ' + stepSum);
    if (mark > 1e-9) out.push(key + ': a mark went up');
    questionMoves += mark;
  }
  if (topGraded !== null && Math.abs(topGraded - questionMoves) > 1e-9) out.push('gradedMarksAwarded moved ' + topGraded + ' but the questions moved ' + questionMoves);
  return out;
}

/** Rule violations of `classes` (array) for one entry's delta; [] = accepted. */
function classViolations(classes, delta, toBody) {
  const cls = new Set(classes);
  const out = [];
  const perResult = new Map(); // result path key -> { result, steps: Map(k -> marks delta), marks: delta|null }
  const resultOf = (p) => (p[0] === 'results' && Number.isInteger(p[1]) ? { prefix: p.slice(0, 2), rest: p.slice(2) } : { prefix: [], rest: p });
  let topGraded = null;
  for (const [p, from, to] of delta) {
    if (p[0] === 'gradedMarksAwarded') { topGraded = Number(to) - Number(from); continue; }
    const { prefix, rest } = resultOf(p);
    const result = getAt(toBody, prefix);
    const key = JSON.stringify(prefix);
    if (!perResult.has(key)) perResult.set(key, { result, steps: new Map(), marks: null });
    const pr = perResult.get(key);
    if (!isObj(result)) { out.push(p.join('.') + ': not inside a question result'); continue; }
    if (cls.has('a17-r2-not-attempted') && result.teacherNote === R.NOT_ATTEMPTED_NOTE && Number(result.marksAwarded) === 0) continue;
    if (rest[0] === 'annotatedSteps' && Number.isInteger(rest[1]) && (rest.length === 2 || STEP_FIELDS.has(rest[2]))) {
      const step = (result.annotatedSteps || [])[rest[1]] || {};
      const ann = String(step.teacherAnnotation || '');
      const ok = (cls.has('a17-r1-units') && UNIT_TEXT.test(ann)) || (cls.has('a17-r3-medium') && MEDIUM_TEXT.test(ann)) || (cls.has('a17-rb-cap') && CAP_TEXT.test(ann));
      if (!ok) { out.push(p.join('.') + ': a step that ends with no ' + [...cls].join('/') + ' text changed'); continue; }
      if (rest[2] === 'marksAwarded') pr.steps.set(rest[1], (pr.steps.get(rest[1]) || 0) + (Number(to) - Number(from)));
      continue;
    }
    if (RESULT_TOTALS.has(rest[0]) && (cls.has('a17-r1-units') || cls.has('a17-r3-medium') || cls.has('a17-rb-cap'))) {
      if (rest[0] === 'marksAwarded' && rest.length === 1) pr.marks = Number(to) - Number(from);
      continue;
    }
    out.push(p.join('.') + ': outside every rule of ' + [...cls].join('+'));
  }
  let questionMoves = 0;
  for (const [key, pr] of perResult) {
    const r = pr.result;
    if (!isObj(r)) continue;
    const steps = Array.isArray(r.annotatedSteps) ? r.annotatedSteps : [];
    if (steps.filter((s) => /^−½: write the unit \(/.test(String(s.teacherAnnotation || ''))).length > 1) out.push(key + ': more than one unit charge in a question');
    const medium = steps.filter((s) => s.teacherAnnotation === R.MEDIUM_COMMENT);
    if (medium.length > 1) out.push(key + ': more than one medium charge in a question');
    if (r.teacherNote === R.NOT_ATTEMPTED_NOTE && cls.has('a17-r2-not-attempted')) continue;
    const stepSum = [...pr.steps.values()].reduce((a, b) => a + b, 0);
    const mark = pr.marks === null ? 0 : pr.marks;
    if (Math.abs(stepSum - mark) > 1e-9) out.push(key + ': the mark moved ' + mark + ' but the rule steps moved ' + stepSum);
    for (const [k, d] of pr.steps) if (steps[k] && steps[k].teacherAnnotation === R.MEDIUM_COMMENT && (d < -0.5 - 1e-9)) out.push(key + ': the medium step lost more than ½');
    questionMoves += mark;
  }
  if (topGraded !== null && Math.abs(topGraded - questionMoves) > 1e-9) out.push('gradedMarksAwarded moved ' + topGraded + ' but the questions moved ' + questionMoves);
  return out;
}

/** The smallest set of A17 classes that accepts a delta, or null. */
function classesFor(delta, toBody) {
  // every non-empty subset, smallest first
  const n = A17_CLASSES.length;
  const sets = [];
  for (let m = 1; m < (1 << n); m += 1) sets.push(A17_CLASSES.filter((_, i) => m & (1 << i)));
  sets.sort((x, y) => x.length - y.length);
  for (const s of sets) {
    if (classViolations(s, delta, toBody).length) continue;
    // each class in the set must be NEEDED (a superfluous label is a false label)
    if (s.every((c) => s.length === 1 || classViolations(s.filter((x) => x !== c), delta, toBody).length > 0)) return s;
  }
  return null;
}

module.exports = { diffBodies, undoDelta, classViolations, classesFor, A17_CLASSES, CONSEQ_CLASS, conseqViolations, HABIT_CLASS, habitViolations, KNOWL_CLASS, knowlViolations, BALANCE_CLASS, balanceViolations, MTYPE_CLASS, mtypeViolations, SETUPB_CLASS, setupbViolations };
