'use strict';
// CHEM-GRADER-1 (owner rulings 19 Dec 2026): the Class 12 CHEMISTRY conventions block (rules.cjs CLASS12_CHEM_RULES) is rendered ONLY
// for a Class 12 Chemistry paper (examClass 12 + examSubject 'chemistry', both stamped server-side by checkSolution.cjs from the
// Test Series manifest family 'c12-chem'). Maths papers keep CLASS12_MATHS_RULES; Class 10 is untouched. Zero model calls.
// Run: pnpm --filter lazytopper run test:server:c12-grader-rules
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const R = require('./rules.cjs');
const P = require('./postprocess.cjs');
const { buildGradingContents } = require('./prompt.cjs');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');
const TSC = require('../services/testSeriesChecks.cjs');

const CHEM = R.CLASS12_CHEM_RULES;
const MATHS = R.CLASS12_MATHS_RULES;
const CHEM_HEAD = 'CLASS 12 CHEMISTRY PAPER — CBSE CLASS XII CHEMISTRY (043) MARKING-SCHEME CONVENTIONS';
const MATHS_HEAD = 'CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS';
const Q = { qNumber: 1, questionText: 'Calculate the emf of the cell Mg(s) | Mg²⁺(0.1 M) || Ag⁺(0.001 M) | Ag(s). E°cell = 3.17 V.', marks: 3, topic: 'c12-chem-electrochemistry',
  solutionSteps: ['[½ mark] Nernst equation with n = 2', '[1 mark] substitution', '[½ mark] log term', '[1 mark] E = 3.02 V'], textAnswer: 'E = 3.02' };
const TRANSPORTS = {
  typedOnly: {},
  perQuestionParts: { uploadByNumber: new Map([[1, { imageBase64: 'AA', imageMimeType: 'image/jpeg' }]]) },
  document: { document: { imageBase64: 'AA', imageMimeType: 'application/pdf' } },
};
const build = (stamp, subject, extra) => buildGradingContents({
  questions: [{ ...Q, ...stamp }], uploadByNumber: new Map(), document: null, subject, nonce: 'n0nce',
  buildGeminiImagePart: () => ({ inlineData: { mimeType: 'stub', data: 'stub' } }), ...extra,
});
const C12_CHEM = { examClass: 12, examSubject: 'chemistry' };

test('a Class 12 Chemistry paper carries the Chemistry block INSTEAD of the Maths block, on every transport and subject mode', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    for (const subject of ['Chemistry', '', 'Science']) {
      const chem = build(C12_CHEM, subject, extra).rulebook;
      const maths12 = build({ examClass: 12 }, subject, extra).rulebook;
      assert.ok(chem.endsWith('\n\n' + CHEM), name + '/' + subject + ': the block ends the rulebook');
      assert.ok(!chem.includes(MATHS_HEAD), name + '/' + subject + ': no Maths conventions on a Chemistry paper');
      assert.doesNotMatch(chem, /Class 10/, name + '/' + subject + ': no Class 10 wording');
      // The ONLY differences from a Class 12 (Maths-family) rulebook: the conventions block, and the three state-symbol texts
      // of the 19 Dec 2026 owner ruling (Class 12 Chemistry follows CBSE).
      const back = Object.keys(R.C12_CHEM_STATESYM_TEXT).reduce((t, k) => t.split(R.C12_CHEM_STATESYM_TEXT[k]).join(R.stateSymbolsText(k, 'science')), chem);
      assert.equal(back.replace('\n\n' + CHEM, ''), maths12.replace('\n\n' + MATHS, ''), name + '/' + subject + ': only the block and the state-symbol texts differ');
    }
  }
});

test('Class 12 Maths papers are unchanged: the Maths block, never the Chemistry one', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    for (const subject of ['Maths', '', 'Applied Mathematics']) {
      const r = build({ examClass: 12 }, subject, extra).rulebook;
      assert.ok(r.endsWith('\n\n' + MATHS), name + '/' + subject);
      assert.ok(!r.includes(CHEM_HEAD), name + '/' + subject);
    }
  }
});

test('Class 10 is byte-identical: an examSubject without the server\'s examClass 12 changes nothing', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    for (const subject of ['Chemistry', 'Science', 'Maths', '']) {
      const plain = build({}, subject, extra);
      for (const stamp of [{ examSubject: 'chemistry' }, { examClass: 10, examSubject: 'chemistry' }, { examClass: 10 }]) {
        const b = build(stamp, subject, extra);
        assert.equal(JSON.stringify(b.contents), JSON.stringify(plain.contents), name + '/' + subject + '/' + JSON.stringify(stamp));
      }
      assert.ok(!JSON.stringify(plain.contents).includes(CHEM_HEAD));
    }
  }
});

test('every convention K1..K12 has a row in c12ChemConventions.md citing a staged CBSE Chemistry marking-scheme page', () => {
  const md = fs.readFileSync(path.join(__dirname, 'c12ChemConventions.md'), 'utf8');
  const ids = [...CHEM.matchAll(/\n {3}(K\d+)\. /g)].map((m) => m[1]);
  assert.deepEqual(ids, Array.from({ length: 12 }, (_, i) => 'K' + (i + 1)));
  for (const id of ids) {
    const row = md.split('\n').find((l) => l.startsWith('| ' + id + ' |'));
    assert.ok(row, id + ' has an evidence row');
    assert.match(row, /(K26c?|K25[de]?|K24|Q27) p\.\d+/, id + ' cites a scheme page');
  }
  for (const key of ['K26', 'K26c', 'K25', 'K25d', 'K25e', 'K24', 'Q27']) assert.match(md, new RegExp('\\*\\*' + key + '\\*\\*.*043'), key + ' names its scheme');
});

test('every phrase the block QUOTES ("...") appears in the evidence file — nothing quoted is invented', () => {
  const fold = (s) => s.replace(/[·]/g, '.').replace(/\s+/g, ' ').toLowerCase();
  const md = fold(fs.readFileSync(path.join(__dirname, 'c12ChemConventions.md'), 'utf8').replace(/\\\|/g, '|'));
  const ours = new Set(['conceptual', 'presentation', 'calculation', 'incorrect']); // the grader's own field values, not quotes
  const quotes = [...CHEM.matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((q) => !ours.has(q));
  assert.ok(quotes.length >= 15, 'the block quotes the schemes (' + quotes.length + ')');
  for (const q of quotes) assert.ok(md.includes(fold(q)), 'evidence file carries: ' + q);
});

test('latency budget: the Chemistry block is within C12_RULES_MAX_CHARS, like the Maths block', () => {
  assert.ok(CHEM.length <= R.C12_RULES_MAX_CHARS, 'block is ' + CHEM.length + ' chars');
});

test('kill switches: GRADER_C12_CHEM_RULES_DISABLED=1 (or GRADER_C12_RULES_DISABLED=1) omits it; Maths and Class 10 unaffected by the chem one', () => {
  const script = "const {buildGradingContents}=require('./prompt.cjs');" +
    "const b=(s)=>buildGradingContents({questions:[{qNumber:1,questionText:'Q?',marks:3,...s}],uploadByNumber:new Map(),document:null,subject:'Chemistry',nonce:'n',buildGeminiImagePart:()=>({})}).rulebook;" +
    "process.stdout.write(JSON.stringify([b({examClass:12,examSubject:'chemistry'}),b({examClass:12}),b({})]));";
  const run = (env) => JSON.parse(spawnSync(process.execPath, ['-e', script], { cwd: __dirname, env: { ...process.env, GRADER_C12_RULES_DISABLED: '', GRADER_C12_CHEM_RULES_DISABLED: '', ...env }, encoding: 'utf8' }).stdout);
  const [on12c, on12m, on10] = run({});
  const [off12c, off12m, off10] = run({ GRADER_C12_CHEM_RULES_DISABLED: '1' });
  const [all12c] = run({ GRADER_C12_RULES_DISABLED: '1' });
  assert.ok(on12c.includes(CHEM_HEAD));
  assert.ok(!off12c.includes(CHEM_HEAD) && !off12c.includes(MATHS_HEAD), 'chem switch: no block (never the Maths one in its place)');
  assert.ok(!all12c.includes(CHEM_HEAD));
  assert.equal(off12m, on12m, 'the chem switch leaves Maths alone');
  assert.equal(off10, on10, 'and Class 10');
});

/* ── server-side family → subject ─────────────────────────────────────────────────────────────────────────────────────────────── */

test('examSubjectOfPaper: only a registered Class 12 family named c12-chem is Chemistry; Maths families and Class 10 are null', () => {
  assert.equal(TSC.C12_CHEM_FAMILY, 'c12-chem');
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS12S-CT-01', family: 'c12-std' }), null);
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS12A-CT-01', family: 'c12-app' }), null);
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS-CT-M01' }), null);
  assert.equal(TSC.examSubjectOfPaper(null), null);
  // Until CHEM-PRODUCT registers 'c12-chem' in FAMILIES (with its SKU), a paper naming it is NOT a Class 12 paper: no stamp at all.
  const registered = Object.prototype.hasOwnProperty.call(TSC.FAMILIES, 'c12-chem');
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS12C-CT-01', family: 'c12-chem' }), registered ? 'chemistry' : null);
  if (registered) assert.equal(TSC.FAMILIES['c12-chem'].examClass, 12, 'the chemistry family grades as Class 12');
});

/* ── through the REAL route: only the server's admission stamp switches the block on ─────────────────────────────────────────── */

function route() {
  const calls = [];
  const r = createCheckSolutionRoute({
    sendJson: () => {}, readJson: async (req) => req,
    callGemini: async (_m, contents) => { calls.push(contents); return { text: JSON.stringify({ results: [{ qNumber: 1, couldNotRead: false, annotatedSteps: [{ description: 'a', studentWork: 'x', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null, correctedWorking: null }] }], summary: 'ok' }), raw: {} }; },
    GEMINI_MODEL: 'test-model', ACTIVE_PROVIDER: 'test', isStubMode: () => false,
    extractJsonObjectFromText: (t) => { try { return JSON.parse(t); } catch { return null; } },
    buildGeminiImagePart: () => ({ inlineData: {} }), validateMentorImagePayload: () => ({ ok: true }), makeFenceNonce: () => 'testnonce',
  });
  return { r, text: () => calls.map((c) => JSON.stringify(c)).join('') };
}
const ws = (extra, q = {}) => ({ worksheetId: 'fm-tsc12c-1--t', imageBase64: 'BASE64', imageMimeType: 'application/pdf', subject: 'Chemistry',
  questions: [{ qNumber: 1, marks: 3, questionText: Q.questionText, ...q }], ...extra });

test('route: a Class 12 Chemistry admission carries the Chemistry block (document and typed); a Class 12 Maths admission the Maths one', async () => {
  for (const q of [{}, { textAnswer: 'E = 3.17 − (0.059/2) log(0.1/(0.001)²) = 3.02 V' }]) {
    const h = route();
    await h.r.handleGradeWorksheet(ws({ lazytopperTestSeriesCheck: { paperKey: 'TS12C-FM-01', examClass: 12, examSubject: 'chemistry' } }, q), {});
    assert.ok(h.text().includes(CHEM_HEAD) && !h.text().includes(MATHS_HEAD));
    const m = route();
    await m.r.handleGradeWorksheet(ws({ lazytopperTestSeriesCheck: { paperKey: 'TS12S-FM-01', examClass: 12 } }, q), {});
    assert.ok(m.text().includes(MATHS_HEAD) && !m.text().includes(CHEM_HEAD));
  }
});

test('route: the Chemistry block is never reachable from the client — forged examSubject / examClass, a Class 10 admission, the single path', async () => {
  const cases = [
    ws({}, { examSubject: 'chemistry', examClass: 12 }),
    { ...ws({}), examSubject: 'chemistry', examClass: 12 },
    ws({ lazytopperTestSeriesCheck: { paperKey: 'TS-CT-S01', used: 1, left: 1, checksPerPaper: 2, examSubject: 'chemistry' } }),
  ];
  for (const req of cases) {
    const h = route();
    await h.r.handleGradeWorksheet(req, {});
    assert.ok(h.text().length > 0, 'the model was called');
    assert.ok(!h.text().includes(CHEM_HEAD) && !h.text().includes(MATHS_HEAD));
    assert.match(h.text(), /CBSE Class 10 board examiner/);
  }
  const h = route();
  await h.r.handleCheckSolution({ question: Q.questionText, marks: 3, subject: 'Chemistry', textAnswer: 'E = 3.02 V', examClass: 12, examSubject: 'chemistry' }, {});
  assert.ok(h.text().length > 0);
  assert.ok(!h.text().includes(CHEM_HEAD), 'the single-question Answer Checker path never stamps examClass / examSubject');
});

/* ── replay-style (hand-made answers, no model): the server's Class 12 post-processing on a Chemistry question ──────────────────── */

const clone = (o) => JSON.parse(JSON.stringify(o));
const norm = (q, raw) => P.normaliseQuestionResult(clone(q), clone(raw), { acceptsV2: true });
const QCHEM = { ...Q, ...C12_CHEM, finalAnswer: 'E = 3.02 V', subject: 'Chemistry' };

test('replay: a Nernst answer right except for its unit keeps 2½ / 3 (K5 + K7) — no Class 12 rule takes a mark it should not', () => {
  const raw = { qNumber: 1, couldNotRead: false, addressesQuestion: 'yes', studentFinalAnswer: 'E = 3.02', finalAnswerCorrect: true, annotatedSteps: [
    { stepNumber: 1, description: 'Nernst equation with n = 2', studentWork: 'E = E° − (0.059/2) log [Mg²⁺]/[Ag⁺]²', status: 'correct', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '✓ Nernst equation with n = 2', mistakeType: null, correctedWorking: null },
    { stepNumber: 2, description: 'substitution', studentWork: '= 3.17 − (0.059/2) log 0.1/(0.001)²', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓ values substituted', mistakeType: null, correctedWorking: null },
    { stepNumber: 3, description: 'log term', studentWork: '= 3.17 − 0.0295 × 5', status: 'correct', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null, correctedWorking: null },
    { stepNumber: 4, description: 'E with unit', studentWork: 'E = 3.02', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: R.unitComment('V'), mistakeType: 'presentation', correctedWorking: 'E = 3.02 V' },
  ], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 1 }, teacherNote: 'Write the unit.' };
  const out = norm(QCHEM, raw);
  assert.equal(out.marksAwarded, 2.5);
  assert.equal(out.annotatedSteps[3].mistakeType, 'presentation');
});

test('replay: a wrong rate law (set-up) zeroes the steps that depend on it — the Class 12 set-up ruling the block now states', () => {
  const q = { ...QCHEM, questionText: 'A zero-order reaction has k = 0.2 mol L⁻¹ s⁻¹. Find the time for [R] to fall from 1.0 to 0.4 mol L⁻¹.', finalAnswer: 't = 3 s',
    solutionSteps: ['[1 mark] [R] = [R]₀ − kt', '[1 mark] substitution', '[1 mark] t = 3 s'] };
  const raw = { qNumber: 1, couldNotRead: false, addressesQuestion: 'yes', studentFinalAnswer: 't = 4.58 s', finalAnswerCorrect: false, annotatedSteps: [
    { stepNumber: 1, description: 'zero-order rate law', studentWork: 'k = (2.303/t) log [R]₀/[R]', status: 'incorrect', marksAvailable: 1, marksAwarded: 0, marksDeducted: 1, teacherAnnotation: '× Wrong formula: this is the first-order rate law, the reaction is zero order', mistakeType: 'conceptual', correctedWorking: '[R] = [R]₀ − kt' },
    { stepNumber: 2, description: 'substitution', studentWork: '0.2 = (2.303/t) log 1.0/0.4', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓ Worked correctly from your wrong formula (error carried forward)', mistakeType: null, correctedWorking: null },
    { stepNumber: 3, description: 'answer', studentWork: 't = 4.58 s', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓ ECF', mistakeType: null, correctedWorking: null },
  ], mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: 'Use the zero-order law.' };
  const out = norm(q, raw);
  assert.equal(out.marksAwarded, 0, 'steps built on the wrong rate law earn nothing (got ' + out.marksAwarded + ')');
  assert.equal(out.annotatedSteps[0].mistakeType, 'conceptual');
});

/* ── OWNER RULING 19 Dec 2026: Class 12 Chemistry follows CBSE — no ½ for missing state symbols unless the question asks ──────── */

const STATESYM_PROMPT_R2 = 'an asked-for chemical equation written without state symbols loses ½ ONCE per question';
const STATESYM_PROMPT_CHEM = 'STATE SYMBOLS (s/l/g/aq), CLASS 12 CHEMISTRY: the CBSE 043 schemes pay no mark for them';

test('state symbols, prompt: a Class 12 Chemistry paper gets the CBSE (no-deduction-unless-asked) text on every transport; Class 10 and Class 12 Maths keep theirs', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    for (const subject of ['Chemistry', '']) {
      const chem = build(C12_CHEM, subject, extra).rulebook;
      assert.ok(chem.includes(STATESYM_PROMPT_CHEM), name + '/' + subject);
      assert.ok(!chem.includes(STATESYM_PROMPT_R2), name + '/' + subject + ': the Class 10 R2 sentence is gone');
      assert.match(chem, /MISSING STATE SYMBOLS only where the question itself asks for them/);
      assert.match(chem, /state symbols only where the question asks for them \(½ once\)/);
      assert.doesNotMatch(chem, /state symbols on 2\+ mark answers/);
      const c10 = build({}, subject, extra).rulebook;
      assert.ok(c10.includes(STATESYM_PROMPT_R2) && !c10.includes(STATESYM_PROMPT_CHEM), name + '/' + subject + ': Class 10 unchanged');
      const m12 = build({ examClass: 12 }, subject, extra).rulebook;
      assert.ok(m12.includes(STATESYM_PROMPT_R2) && !m12.includes(STATESYM_PROMPT_CHEM), name + '/' + subject + ': Class 12 Maths unchanged');
    }
  }
});

const SS_Q = { ...QCHEM, marks: 2, questionText: 'Write the cell reaction of the lead storage battery during discharge.', finalAnswer: null,
  solutionSteps: ['[1 mark] Pb + PbO₂ + 2H₂SO₄ → 2PbSO₄ + 2H₂O', '[½ mark] balanced', '[½ mark] state symbols'] };
const ssRaw = () => ({ qNumber: 1, couldNotRead: false, addressesQuestion: 'yes', studentFinalAnswer: null, finalAnswerCorrect: true, annotatedSteps: [
  { stepNumber: 1, description: 'species', studentWork: 'Pb + PbO2 + 2H2SO4 → 2PbSO4 + 2H2O', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓ correct species', mistakeType: null, correctedWorking: null },
  { stepNumber: 2, description: 'balanced', studentWork: 'Pb + PbO2 + 2H2SO4 → 2PbSO4 + 2H2O', status: 'correct', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '✓ balanced', mistakeType: null, correctedWorking: null },
  { stepNumber: 3, description: 'state symbols', studentWork: 'Pb + PbO2 + 2H2SO4 → 2PbSO4 + 2H2O', status: 'partial', marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, teacherAnnotation: R.STATE_SYMBOLS_COMMENT, mistakeType: 'presentation', correctedWorking: 'Pb(s) + PbO₂(s) + 2H₂SO₄(aq) → 2PbSO₄(s) + 2H₂O(l)' },
], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 1 }, teacherNote: 'Good.' });

test('state symbols, server: a Class 12 Chemistry answer missing only state symbols gets the ½ back (full 2/2, no mistake type)', () => {
  const out = norm(SS_Q, ssRaw());
  assert.equal(out.marksAwarded, 2);
  assert.equal(out.annotatedSteps[2].mistakeType, null);
  assert.equal(out.annotatedSteps[2].status, 'correct');
  assert.match(out.annotatedSteps[2].teacherAnnotation, /not marked in Class 12 Chemistry/);
  // the same, typed otherwise by the model (the sole fault is still state symbols)
  const raw = ssRaw(); raw.annotatedSteps[2].mistakeType = 'conceptual';
  assert.equal(norm(SS_Q, raw).marksAwarded, 2);
});

test('state symbols, server: the ½ stands where the Chemistry question itself asks for state symbols', () => {
  const q = { ...SS_Q, questionText: 'Write the cell reaction of the lead storage battery during discharge, with state symbols.' };
  assert.equal(norm(q, ssRaw()).marksAwarded, 1.5);
});

test('state symbols, server: Class 10 Science keeps the R2 ½; Class 12 Maths-family questions are not given it back', () => {
  const c10 = { ...SS_Q, subject: 'Science' }; delete c10.examClass; delete c10.examSubject;
  assert.equal(norm(c10, ssRaw()).marksAwarded, 1.5, 'Class 10 unchanged');
  const m12 = { ...SS_Q }; delete m12.examSubject;
  assert.equal(norm(m12, ssRaw()).marksAwarded, 1.5, 'Class 12 without the chemistry stamp unchanged');
});
