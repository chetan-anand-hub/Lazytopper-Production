'use strict';
// BIO-GRADER-1 (26 Dec 2026): the Class 12 BIOLOGY conventions (rules.cjs CLASS12_BIO_RULES, evidence in c12BioConventions.md) and the
// Biology branches of postprocess.cjs run ONLY for a Class 12 Biology question (examClass 12 + examSubject 'biology', both stamped
// server-side from the Test Series admission of the family 'c12-bio'). Zero model calls.
// Run: pnpm --filter lazytopper run test:server:c12-grader-rules
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
const R = require('./rules.cjs');
const P = require('./postprocess.cjs');
const { buildGradingContents, questionBlock } = require('./prompt.cjs');

const BIO = R.CLASS12_BIO_RULES;
const HEADS = { maths: 'CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS', chem: 'CLASS 12 CHEMISTRY PAPER', phys: 'CLASS 12 PHYSICS PAPER', bio: 'CLASS 12 BIOLOGY PAPER' };
const FIG = 'L.S. of pistil showing path of pollen tube growth: stigma, style, ovary, ovule, micropyle, pollen tube, synergid.';
const Q = { qNumber: 1, marks: 3, topic: 'c12-bio-sexual-reproduction-in-flowering-plants', questionText: 'Draw a longitudinal section of pistil. Label the style and the synergid.',
  solutionSteps: ['[1 mark] Diagram: L.S. of pistil', '[1 mark] Label: style', '[1 mark] Label: synergid'], finalAnswer: 'style; synergid', solutionFigureSpec: FIG, textAnswer: 'drawn' };
const TRANSPORTS = {
  typedOnly: {},
  perQuestionParts: { uploadByNumber: new Map([[1, { imageBase64: 'AA', imageMimeType: 'image/jpeg' }]]) },
  document: { document: { imageBase64: 'AA', imageMimeType: 'application/pdf' } },
};
const build = (stamp, subject, extra, q = Q) => buildGradingContents({ questions: [{ ...q, ...stamp }], uploadByNumber: new Map(), document: null, subject, nonce: 'n0nce',
  buildGeminiImagePart: () => ({ inlineData: { mimeType: 'stub', data: 'stub' } }), ...extra });
const text = (b) => JSON.stringify(b.contents);
const C12_BIO = { examClass: 12, examSubject: 'biology' };

/* ── the prompt ── */

test('a Class 12 Biology paper carries ONLY the Biology block, on every transport and whatever subject the client sends', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    const want = build(C12_BIO, 'Biology', extra).rulebook;
    for (const subject of ['Biology', 'Science', 'Maths', '']) {
      const r = build(C12_BIO, subject, extra).rulebook;
      assert.equal(r, want, name + '/' + subject);
      assert.ok(r.endsWith('\n\n' + BIO));
      for (const k of ['maths', 'chem', 'phys']) assert.ok(!r.includes(HEADS[k]), name + ': no ' + k + ' block');
      assert.doesNotMatch(r, /Class 10/);
      assert.ok(r.includes('Judge truth at the NCERT Class 12 level'), 'the Science fact check always applies');
    }
  }
});

test('the rulebook does not contradict the block: units, state symbols, the absent-diagram deduction and the checklist are re-stated', () => {
  const r = build(C12_BIO, 'Biology', {}).rulebook;
  assert.doesNotMatch(r, /a missing unit: ALWAYS/);
  assert.doesNotMatch(r, /loses EXACTLY ½ — ONCE per question, however many answers in it lack the unit/);
  assert.doesNotMatch(r, /write the state symbols \(s\)/);
  assert.doesNotMatch(r, /That is TWO deductions, not one/);
  assert.doesNotMatch(r, /SI units on numerical answers/);
  assert.match(r, /For Biology: check each value point on its own/);
  assert.deepEqual(R.SWAP_MISSES, [], 'every swapped sentence was found exactly once');
});

test('the block stays under the latency cap and carries the conventions that matter', () => {
  assert.ok(BIO.length <= R.C12_RULES_MAX_CHARS, BIO.length + ' chars');
  for (const s of ['VALUE POINTS ARE INDEPENDENT', 'a wrong extra does not cancel a right one', 'Spelling is never marked', '½ mark for any 6 correct labelling', 'any two corresponding differences',
    'accept other symbols used for the same', 'No marks will be awarded if polarity is not correctly shown', 'It should be penalized only once', 'NUMERICALS ONLY ON THIS PAPER']) assert.ok(BIO.includes(s), s);
});

test('every quotation in the block is in the evidence file, which names a paper, a question and a page for it', () => {
  const md = fs.readFileSync(path.join(__dirname, 'c12BioConventions.md'), 'utf8');
  const quotes = [...BIO.matchAll(/"([^"]*)"/g)].map((m) => m[1]).filter((x) => x.length >= 12 && !/^(?:presentation|conceptual|Reference diagram|Compare and contrast|any other relevant example)/i.test(x));
  assert.ok(quotes.length > 12);
  for (const x of quotes) for (const piece of x.split(' … ')) assert.ok(md.includes(piece), 'not in c12BioConventions.md: ' + piece);
});

test('Class 10 and the other Class 12 papers never see any Biology text; the stamp needs BOTH server flags', () => {
  for (const extra of Object.values(TRANSPORTS)) for (const subject of ['Biology', 'Science', 'Maths', '']) {
    const plain = text(build({}, subject, extra));
    for (const st of [{ examSubject: 'biology' }, { examClass: 10, examSubject: 'biology' }]) assert.equal(text(build(st, subject, extra)), plain);
    for (const st of [{}, { examClass: 12 }, { examClass: 12, examSubject: 'chemistry' }, { examClass: 12, examSubject: 'physics' }]) {
      const t = text(build(st, subject, extra));
      assert.ok(!t.includes(HEADS.bio) && !t.includes('For Biology: check') && !t.includes('see B14 below'));
    }
    assert.ok(text(build({ examClass: 12 }, subject, extra)).includes(HEADS.maths));
  }
});

test('BOTH grading paths render the same Biology rulebook and question block; the figure spec shows as the reference diagram, uncut', () => {
  const single = build(C12_BIO, 'Biology', {}, { ...Q, subject: 'Biology', pickedOption: '' });
  const set = buildGradingContents({ questions: [{ ...Q, ...C12_BIO }, { ...Q, ...C12_BIO, qNumber: 2 }], uploadByNumber: new Map(), document: null, subject: 'Biology', nonce: 'n0nce', buildGeminiImagePart: () => ({}) });
  assert.equal(single.rulebook, set.rulebook);
  for (const b of [single, set]) assert.ok(text(b).includes(R.PHYS_REFERENCE_DIAGRAM_LABEL + ': ' + FIG));
  assert.ok(!questionBlock({ ...Q, examClass: 12 }, 'n').includes(R.PHYS_REFERENCE_DIAGRAM_LABEL), 'a Maths paper carries no reference line');
  const dir = path.join(__dirname, '..', '..', 'src', 'data', 'questionBanks', 'class12', 'biology');
  let longest = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /\.(pyq|sqp|ncert|exemplar|cbq)\.ts$/.test(x))) {
    const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/=\s*(\[[\s\S]*\])\s*(?:as const)?\s*;?\s*$/);
    for (const r of JSON.parse(m[1])) longest = Math.max(longest, String(r.solutionFigureSpec || '').length);
  }
  assert.ok(longest > 0 && longest <= R.PHYS_REFERENCE_DIAGRAM_MAX_CHARS, 'longest bank spec ' + longest);
});

/* ── the server checks ── */

const step = (o) => ({ part: null, description: 'value point', status: 'correct', marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null, correctedWorking: null, ...o });
const right = (studentWork, m = 0.5, o = {}) => step({ studentWork, marksAvailable: m, marksAwarded: m, ...o });
const wrong = (studentWork, m, teacherAnnotation, o = {}) => step({ studentWork, marksAvailable: m, marksAwarded: 0, marksDeducted: m, status: 'incorrect', mistakeType: 'conceptual', teacherAnnotation, ...o });
const grade = (steps, q, raw = {}, stamp = C12_BIO) => P.normaliseQuestionResult({ qNumber: 1, questionText: 'Explain.', finalAnswer: 'a prose key', solutionSteps: ['[1 mark] a'], ...q, ...stamp },
  { qNumber: 1, subject: 'Science', annotatedSteps: JSON.parse(JSON.stringify(steps)), studentFinalAnswer: null, finalAnswerCorrect: true, teacherNote: 'n', ...raw }, { acceptsV2: true, subjectHint: 'Biology' });
const marks = (r) => r.annotatedSteps.map((s) => s.marksAwarded);

test('B2: a wrong point never zeroes a later right one, even when the model calls the final answer wrong (it did under the shared Class 12 rule)', () => {
  const steps = [right('Nucleosome'), wrong('Histones are acidic', 0.5, '× Histones are basic.'), right('Euchromatin is loosely packed, heterochromatin is densely packed', 1, { teacherAnnotation: '✓ Correct, consistent with the scheme.' })];
  const bio = grade(steps, { marks: 2 }, { finalAnswerCorrect: false });
  assert.deepEqual(marks(bio), [0.5, 0, 1]);
  assert.equal(bio.marksAwarded, 1.5);
  assert.equal(grade(steps, { marks: 2 }, { finalAnswerCorrect: false }, { examClass: 12 }).marksAwarded, 0.5, 'the Maths rule this branch keeps out of Biology');
});

test('the set-up ruling still holds between two CALCULATION lines: a wrong relation loses the value computed from it', () => {
  const steps = [wrong('R = GPP + NPP', 0.5, '× Wrong formula: R = GPP − NPP.'), right('R = 4000 + 2000 = 6000', 0.5, { teacherAnnotation: '✓ Correct from the wrong formula.' })];
  assert.equal(grade(steps, { marks: 2, finalAnswer: 'R = 2000' }, { finalAnswerCorrect: false }).marksAwarded, 0);
});

test('error carried forward and the miscopy half: only between calculations, never on worded points', () => {
  const worded = [step({ studentWork: 'FSH causes ovulation', marksAvailable: 1, marksAwarded: 0, marksDeducted: 1, status: 'incorrect', mistakeType: 'silly', teacherAnnotation: '× LH causes ovulation.' }),
    step({ studentWork: 'Progesterone', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, status: 'partial', teacherAnnotation: '½ Function not written.' })];
  const w = grade(worded, { marks: 2 });
  assert.deepEqual(marks(w), [0, 0.5]);
  const sums = [step({ studentWork: 'p = 1 − 0.63 = 0.47', marksAvailable: 1, marksAwarded: 0, marksDeducted: 1, status: 'incorrect', mistakeType: 'calculation', teacherAnnotation: '× 1 − 0.63 is 0.37.' }),
    step({ studentWork: '2pq = 2 × 0.47 × 0.63 = 0.59', marksAvailable: 1, marksAwarded: 0, marksDeducted: 1, status: 'incorrect', teacherAnnotation: '× From the wrong p.' })];
  assert.equal(grade(sums, { marks: 3, finalAnswer: 'about 47%' }).annotatedSteps[1].marksAwarded, 1, 'penalised once');
});

test('B14: a missing unit costs nothing unless the question asks for it; a wrong unit costs ½ once', () => {
  const lost = (ann) => [right('GPP − R = NPP'), step({ studentWork: 'R = 4000 − 2000 = 2000', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, status: 'partial', mistakeType: 'presentation', teacherAnnotation: ann })];
  const miss = '½ Unit missing: write g C/m²/year.';
  const free = grade(lost(miss), { marks: 1.5, questionText: 'Calculate R.' });
  assert.equal(free.marksAwarded, 1.5);
  assert.match(free.annotatedSteps[1].teacherAnnotation, /not marked in Class 12 Biology/);
  assert.equal(free.annotatedSteps[1].mistakeType, null);
  assert.equal(grade([right('GPP − R = NPP'), { ...lost('½ Unit missing: write the unit (kg).')[1] }], { marks: 1.5, questionText: 'Calculate R with its unit.' }).marksAwarded, 1);
  assert.equal(grade([right('GPP − R = NPP'), { ...lost('½ Wrong unit: write the unit (kg).')[1] }], { marks: 1.5, questionText: 'Calculate R.' }).marksAwarded, 1);
});

test('biology words are not grading words: a transcription unit is no unit, a culture medium is no language, an inborn error is no verdict', () => {
  const partial = (studentWork, teacherAnnotation, mistakeType = null) => [step({ studentWork, marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, status: 'partial', mistakeType, teacherAnnotation })];
  assert.equal(grade(partial('Promoter and terminator', '½ The structural gene of the transcription unit is missing.'), { marks: 2 }).annotatedSteps[0].marksAwarded, 0.5);
  assert.equal(grade(partial('The 200 bp repeat', '½ The repeating unit of chromatin is not mentioned.'), { marks: 2 }).annotatedSteps[0].marksAwarded, 0.5);
  assert.equal(grade(partial('Cells are grown', '½ The culture medium is not named.'), { marks: 2 }).annotatedSteps[0].marksAwarded, 0.5);
  assert.equal(grade(partial('Clot cells', '½ Written in informal English.', 'presentation'), { marks: 2 }).annotatedSteps[0].marksAwarded, 1, 'a real language deduction is still given back');
  assert.equal(grade([right('It lacks an enzyme'), right('PKU is an inborn error', 1, { teacherAnnotation: '✓ PKU: an error; the incorrect gene product.' })], { marks: 1.5 }, { finalAnswerCorrect: false }).annotatedSteps[1].status !== 'incorrect', true);
});

test('B6: labels and points left out are value points: the exam-technique cap never pays for them', () => {
  const missingLabel = (n) => step({ studentWork: '', description: 'Label ' + n, marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, status: 'missing', mistakeType: 'presentation', teacherAnnotation: '× Label ' + n + ' is missing.' });
  const r = grade([right('[drawing]'), ...[1, 2, 3, 4, 5].map(missingLabel)], { marks: 3, questionText: 'Draw a maize grain and label any five parts.' });
  assert.equal(r.marksAwarded, 0.5);
});

test('ratios and words are never read as one final value; a wrong computed value still is', () => {
  const r = grade([right('F2 ratio', 1), right('Tall : dwarf = 1 : 2', 1)], { marks: 2, finalAnswer: 'Tall : dwarf = 3 : 1' }, { studentFinalAnswer: 'Tall : dwarf = 1 : 2' });
  assert.equal(r.marksAwarded, 2, 'the model marks the ratio; the number check does not');
  const c = grade([right('p = 1 − 0.6 = 0.4', 1), right('N = 800 − 100 = 700', 1)], { marks: 2, finalAnswer: 'N = 650' }, { studentFinalAnswer: 'N = 700' });
  assert.ok(c.marksAwarded < 2);
});

test('objective invariant: a Biology MCQ is 0 or full on the option alone', () => {
  const q = { marks: 1, section: 'A', options: ['Autoimmune', 'Humoral', 'Physiological', 'Cell mediated'], answer: 'Cell mediated', finalAnswer: 'Cell mediated', objective: true };
  const ask = (pick, awarded) => grade([step({ studentWork: pick, marksAvailable: 1, marksAwarded: awarded, status: awarded ? 'correct' : 'incorrect' })], { ...q, textAnswer: pick }, { studentFinalAnswer: pick, finalAnswerCorrect: awarded > 0 });
  assert.equal(ask('(d) Cell mediated', 0.5).marksAwarded, 1);
  assert.equal(ask('(b) Humoral', 0.5).marksAwarded, 0);
});

/* ── kill switch and the prepared live set ── */

test('kill switch: GRADER_C12_BIO_RULES_DISABLED=1 (or the Class 12 one) removes the block, the swaps and the server branches; Physics keeps its own', () => {
  const code = `const R=require('./rules.cjs');const {buildGradingContents}=require('./prompt.cjs');
    const b=(s)=>buildGradingContents({questions:[{qNumber:1,marks:2,questionText:'q',examClass:12,examSubject:s}],uploadByNumber:new Map(),document:null,subject:'Science',nonce:'n'}).rulebook;
    process.stdout.write(JSON.stringify({bio:b('biology').includes('BIOLOGY'),maths:b('biology').includes('CLASS 12 PAPER'),shared:b('biology').includes('a missing unit: ALWAYS'),is:R.isC12Bio({examClass:12,examSubject:'biology'}),phys:b('physics').includes('CLASS 12 PHYSICS PAPER')}));`;
  const run = (env) => JSON.parse(spawnSync(process.execPath, ['-e', code], { cwd: __dirname, env: { ...process.env, ...env }, encoding: 'utf8' }).stdout);
  assert.deepEqual(run({}), { bio: true, maths: false, shared: false, is: true, phys: true });
  assert.deepEqual(run({ GRADER_C12_BIO_RULES_DISABLED: '1' }), { bio: false, maths: false, shared: true, is: false, phys: true });
  assert.deepEqual(run({ GRADER_C12_RULES_DISABLED: '1' }), { bio: false, maths: false, shared: true, is: false, phys: false });
});

test('the live set (never run here): 20 answers to current bank rows, expected marks in range, the kinds the brief asks for', async () => {
  const E = await import(pathToFileURL(path.join(__dirname, '..', '..', 'scripts', 'grading', 'c12Eval.mjs')));
  const spec = E.loadInput(path.join(__dirname, '..', '..', 'scripts', 'grading', 'c12Eval.biology.typed.json'));
  assert.equal(spec.items.length, 20);
  const bank = E.biologyBankRows();
  for (const it of spec.items) {
    const row = bank.get(it.questionId);
    assert.ok(row && it.expected.marks <= row.marks && (it.expected.marks * 2) % 1 === 0, it.questionId);
    if (it.expected.range) assert.ok(it.expected.range[0] <= it.expected.marks && it.expected.marks <= it.expected.range[1] && it.expected.range[1] <= row.marks, it.questionId);
    assert.match(it.note, /MS /, it.questionId + ' names its scheme');
  }
  const notes = spec.items.map((it) => it.note).join('\n');
  for (const k of [/^RIGHT/m, /PARTLY RIGHT/, /WRONG THROUGHOUT/, /EXTRA WRONG POINT/, /DIAGRAM WITHOUT LABELS/, /FOUR RIGHT AND TWO WRONG LABELS/, /MCQ RIGHT/, /WRONG OPTION/, /MISSPELT/, /MISSING UNIT/]) assert.match(notes, k);
  const req = E.buildRequest(spec, [spec.items[0]], null);
  assert.deepEqual(req.lazytopperTestSeriesCheck, { paperKey: 'TS12B-FM-EVAL', examClass: 12, examSubject: 'biology' });
});
