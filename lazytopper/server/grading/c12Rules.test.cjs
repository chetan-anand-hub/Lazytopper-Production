'use strict';
// C12-GRADER-RULES-1 (owner ruling 12 Dec 2026): the Class 12 conventions block is rendered ONLY for a Class 12 paper
// (examClass 12, stamped server-side by checkSolution.cjs from the Test Series manifest family). Zero model calls.
// Run: pnpm --filter lazytopper run test:server:c12-grader-rules
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const R = require('./rules.cjs');
const { buildGradingContents } = require('./prompt.cjs');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');

const BLOCK = R.CLASS12_MATHS_RULES;
const HEAD = 'CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS';
const Q = { qNumber: 1, questionText: 'Find ∫ x √(1 + 2x) dx.', marks: 2, topic: 'integrals', solutionSteps: ['[1 mark] a', '[1 mark] b'], textAnswer: 'x' };
const TRANSPORTS = {
  typedOnly: {},
  perQuestionParts: { uploadByNumber: new Map([[1, { imageBase64: 'AA', imageMimeType: 'image/jpeg' }]]) },
  document: { document: { imageBase64: 'AA', imageMimeType: 'application/pdf' } },
};
const build = (examClass, subject, extra) => buildGradingContents({
  questions: [{ ...Q, ...(examClass ? { examClass } : {}) }], uploadByNumber: new Map(), document: null, subject, nonce: 'n0nce',
  buildGeminiImagePart: () => ({ inlineData: { mimeType: 'stub', data: 'stub' } }), ...extra,
});
const allText = (contents) => JSON.stringify(contents);
// SYNC-TRUNK-2: Class 10's rulebook as it renders with GRADER_SETUP_B_DISABLED=1 (rules.cjs reads that switch at process start).
const LEGACY_C10 = (() => {
  const script = "const {buildGradingContents}=require('./prompt.cjs');" +
    "const Q=" + JSON.stringify(Q) + ";const T={typedOnly:{},perQuestionParts:{uploadByNumber:new Map([[1,{imageBase64:'AA',imageMimeType:'image/jpeg'}]])},document:{document:{imageBase64:'AA',imageMimeType:'application/pdf'}}};" +
    "const out={};for(const [n,x] of Object.entries(T))for(const s of ['Maths','','Applied Mathematics'])for(const ec of [null,10])" +
    "out[n+'|'+s+'|'+ec]=buildGradingContents({questions:[{...Q,...(ec?{examClass:ec}:{})}],uploadByNumber:new Map(),document:null,subject:s,nonce:'n0nce',buildGeminiImagePart:()=>({inlineData:{mimeType:'stub',data:'stub'}}),...x}).rulebook;" +
    "process.stdout.write(JSON.stringify(out));";
  const r = spawnSync(process.execPath, ['-e', script], { cwd: __dirname, env: { ...process.env, GRADER_SETUP_B_DISABLED: '1' }, encoding: 'utf8' });
  return JSON.parse(r.stdout);
})();
const legacyC10 = (ec, subject, transport) => LEGACY_C10[transport + '|' + subject + '|' + (ec || null)];

test('the block is rendered for a Class 12 paper on EVERY transport and subject mode; never for Class 10 or an unmarked request', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    for (const subject of ['Maths', '', 'Applied Mathematics']) {
      const c12 = build(12, subject, extra);
      assert.ok(c12.rulebook.includes('\n\n' + BLOCK), name + '/' + subject + ': Class 12 carries the block');
      assert.doesNotMatch(c12.rulebook, /Class 10/, name + '/' + subject + ': no Class 10 wording in a Class 12 rulebook');
      for (const ec of [undefined, 10]) {
        const c10 = build(ec, subject, extra);
        assert.ok(!allText(c10.contents).includes(HEAD), name + '/' + subject + ': Class 10 never carries the block');
        // SYNC-TRUNK-2: since GRADER-SETUP-B-1 (#2089) re-worded five of Class 10's numbered rules, a Class 12 rulebook is Class 10's
        // as it renders with GRADER_SETUP_B_DISABLED=1 (the pre-SETUP-B text dev/class12 shipped) + the class word(s) + the block.
        assert.equal(c12.rulebook.replace('\n\n' + BLOCK, '').replace(/Class 12/g, 'Class 10'), legacyC10(ec, subject, name),
          name + '/' + subject + ': the class word(s) and the block are the ONLY differences from the pre-SETUP-B Class 10 rulebook');
      }
    }
  }
});

test('the block follows the numbered rules (the numbering of every rule above is unchanged) and ends the rulebook', () => {
  const c12 = build(12, 'Maths', {}).rulebook;
  assert.ok(c12.endsWith('\n\n' + BLOCK));
  const numbered = (s) => s.split('\n').filter((l) => /^\d+\. /.test(l)).map((l) => l.slice(0, 12));
  assert.deepEqual(numbered(c12), numbered(build(undefined, 'Maths', {}).rulebook));
});

test('mixed/unknown-subject Class 12 request: the Science fact check says "NCERT Class 12 level"; Class 10 keeps "Class 10"', () => {
  assert.match(build(12, '', {}).rulebook, /Judge truth at the NCERT Class 12 level/);
  assert.match(build(undefined, '', {}).rulebook, /Judge truth at the NCERT Class 10 level/);
  assert.ok(R.SCIENCE_FACT_CHECK_PROMPT.includes('Judge truth at the NCERT Class 10 level'), 'the Class 10 rule text is untouched');
});

test('every convention C1..C13 in the block has a row in c12Conventions.md citing a staged CBSE marking scheme page', () => {
  const md = fs.readFileSync(path.join(__dirname, 'c12Conventions.md'), 'utf8');
  const ids = [...BLOCK.matchAll(/\n {3}(C\d+)\. /g)].map((m) => m[1]);
  assert.deepEqual(ids, Array.from({ length: 13 }, (_, i) => 'C' + (i + 1)));
  for (const id of ids) {
    const row = md.split('\n').find((l) => l.startsWith('| ' + id + ' |'));
    assert.ok(row, id + ' has an evidence row');
    assert.match(row, /(M25|M23|A26) p\.\d+/, id + ' cites a scheme page');
  }
  for (const key of ['M25', 'M23', 'A26']) assert.match(md, new RegExp('\\*\\*' + key + '\\*\\*.*(041|241)'), key + ' names its scheme');
});

test('the scheme words the block QUOTES as the board\'s ("...") appear in the evidence file — nothing quoted is invented', () => {
  const md = fs.readFileSync(path.join(__dirname, 'c12Conventions.md'), 'utf8').replace(/\\\|/g, '|');
  const fold = (s) => s.replace(/[·]/g, '.').replace(/\s+/g, ' ').toLowerCase();
  const sourced = [
    'In class-XII, while evaluating the competency-based questions',
    'or any other counter example',
    'the solutions of sub-parts will differ and marks may be given accordingly',
    '½ marks for writing two correct constraints',
    '1 mark for any 3 correct entries',
    '18/1000 or 9/500',
  ];
  for (const s of sourced) {
    assert.ok(fold(BLOCK).includes(fold(s)), 'block quotes: ' + s);
    assert.ok(fold(md).includes(fold(s)), 'evidence file carries: ' + s);
  }
});

test('kill switch GRADER_C12_RULES_DISABLED=1 omits the block (Class 12 renders as C12-TS-SERVER-1 left it); Class 10 unaffected', () => {
  const script = "const {buildGradingContents}=require('./prompt.cjs');" +
    "const b=(ec)=>buildGradingContents({questions:[{qNumber:1,questionText:'Q?',marks:3,...(ec?{examClass:ec}:{})}],uploadByNumber:new Map(),document:null,subject:'Maths',nonce:'n',buildGeminiImagePart:()=>({})}).rulebook;" +
    "process.stdout.write(JSON.stringify([b(12),b(undefined)]));";
  const run = (env) => JSON.parse(spawnSync(process.execPath, ['-e', script], { cwd: __dirname, env: { ...process.env, ...env }, encoding: 'utf8' }).stdout);
  const [off12, off10] = run({ GRADER_C12_RULES_DISABLED: '1' });
  const [on12, on10] = run({ GRADER_C12_RULES_DISABLED: '' });
  // SYNC-TRUNK-2: a Class 12 paper keeps the pre-SETUP-B numbered rules, i.e. Class 10's as rendered with GRADER_SETUP_B_DISABLED=1.
  const [, legacy10] = run({ GRADER_C12_RULES_DISABLED: '1', GRADER_SETUP_B_DISABLED: '1' });
  assert.ok(!off12.includes(HEAD));
  assert.ok(on12.includes(HEAD));
  assert.equal(off12.replace(/Class 12/g, 'Class 10'), legacy10);
  assert.equal(off10, on10, 'Class 10 is the same with the switch on or off');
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
const ws = (extra, q = {}) => ({ worksheetId: 'fm-tsc12s-1--t', imageBase64: 'BASE64', imageMimeType: 'application/pdf', subject: 'Maths',
  questions: [{ qNumber: 1, marks: 2, questionText: 'Find ∫ x √(1 + 2x) dx.', ...q }], ...extra });

test('route: an admitted Class 12 series paper (lazytopperTestSeriesCheck.examClass 12) carries the block — document and typed', async () => {
  for (const q of [{}, { textAnswer: '(1 + 2x)^{5/2}/10 − (1 + 2x)^{3/2}/6' }]) {
    const h = route();
    await h.r.handleGradeWorksheet(ws({ lazytopperTestSeriesCheck: { paperKey: 'TS-C12S-FM1', examClass: 12 } }, q), {});
    assert.ok(h.text().includes(HEAD), 'Class 12 admission -> block');
  }
});

test('route: Class 10 paths never carry it — a Class 10 admission, no admission, a client-forged examClass, and the single-question path', async () => {
  const cases = [
    ws({ lazytopperTestSeriesCheck: { paperKey: 'TS-CT-M01', used: 1, left: 1, checksPerPaper: 2 } }),
    ws({}),
    ws({}, { examClass: 12 }),
    { ...ws({}), examClass: 12 },
  ];
  for (const req of cases) {
    const h = route();
    await h.r.handleGradeWorksheet(req, {});
    assert.ok(h.text().length > 0, 'the model was called');
    assert.ok(!h.text().includes(HEAD));
    assert.match(h.text(), /CBSE Class 10 board examiner/);
  }
  const h = route();
  await h.r.handleCheckSolution({ question: 'Find the roots of x^2 - 2x - 8 = 0.', marks: 3, subject: 'Maths', textAnswer: 'x = 4, x = -2', examClass: 12 }, {});
  assert.ok(h.text().length > 0);
  assert.ok(!h.text().includes(HEAD), 'the single-question Answer Checker path never stamps examClass');
});

/* ── LATENCY BUDGET (coordinator, live eval 12 Dec 2026): 8cf51b61's longer block (+ a "wrap every expression" paragraph) pushed a real
   5-question Class 12 paper past its time budget; fb7f5edf's (6,486 chars) graded it within budget. The block is capped. ─────────── */
test('latency budget: the Class 12 block is at most C12_RULES_MAX_CHARS (6,800 = fb7f5edf 6,486 + ~5%), and that is all a Class 12 rulebook adds', () => {
  assert.equal(R.C12_RULES_MAX_CHARS, 6800, 'raising the cap is a latency decision: re-run the live paper eval first');
  assert.ok(BLOCK.length <= R.C12_RULES_MAX_CHARS, 'block is ' + BLOCK.length + ' chars');
  for (const subject of ['Maths', '']) {
    const added = build(12, subject, {}).rulebook.length - build(undefined, subject, {}).rulebook.length;
    assert.ok(added <= R.C12_RULES_MAX_CHARS + 8, subject + ': a Class 12 rulebook adds ' + added + ' chars');
  }
});

/* ── owner ruling 12 Dec 2026 (long-sheet eval TS12S-FM-01 Q35): a wrong integration / differentiation technique, formula or rule is a
   wrong set-up ("conceptual", never "calculation"), and a later part built on a wrong earlier result loses those marks. ───────────── */
test('Class 12 block: a wrong integration/differentiation technique, formula or rule is conceptual; no ECF across parts except a slip', () => {
  assert.match(BLOCK, /A WRONG TECHNIQUE is a wrong set-up, typed "conceptual", NEVER "calculation"/);
  assert.match(BLOCK, /wrong integration or differentiation/);
  assert.match(BLOCK, /a wrong formula, a wrong rule/);
  assert.match(BLOCK, /A LATER PART that uses a wrong result of an earlier part loses those marks too/);
  assert.match(BLOCK, /unless the earlier error was a value copied wrongly \(a\) or an arithmetic operation performed wrongly \(b\)/);
  assert.ok(!build(undefined, 'Maths', {}).rulebook.includes('A WRONG TECHNIQUE'), 'Class 10 rulebook unchanged');
});
