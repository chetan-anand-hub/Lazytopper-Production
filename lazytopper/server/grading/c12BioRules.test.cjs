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

test('the rulebook does not contradict the block: state symbols, the absent-diagram deduction and the checklist are re-stated', () => {
  const r = build(C12_BIO, 'Biology', {}).rulebook;
  assert.doesNotMatch(r, /write the state symbols \(s\)/);
  assert.doesNotMatch(r, /That is TWO deductions, not one/);
  assert.match(r, /For Biology: check each value point on its own/);
  assert.deepEqual(R.SWAP_MISSES, [], 'every swapped sentence was found exactly once');
});

test('the block stays under the latency cap and carries the conventions that matter', () => {
  assert.ok(BIO.length <= R.C12_RULES_MAX_CHARS, BIO.length + ' chars');
  for (const s of ['VALUE POINTS ARE INDEPENDENT', 'only the FIRST N written are marked', 'Spelling is never marked', '½ mark for any 6 correct labelling', 'any two corresponding differences',
    'accept other symbols used for the same', 'No marks will be awarded if polarity is not correctly shown', 'It should be penalized only once', 'NUMERICALS ONLY ON THIS PAPER']) assert.ok(BIO.includes(s), s);
});

test('every quotation in the block is in the evidence file, which names a paper, a question and a page for it', () => {
  const md = fs.readFileSync(path.join(__dirname, 'c12BioConventions.md'), 'utf8').replace(/−/g, '-');
  const quotes = [...BIO.matchAll(/"([^"]*)"/g)].map((m) => m[1]).filter((x) => x.length >= 12 && !/^(?:presentation|conceptual|Reference diagram|Compare and contrast|any other relevant example)/i.test(x));
  assert.ok(quotes.length > 12);
  for (const x of quotes) for (const piece of x.split(' … ')) assert.ok(md.includes(piece.replace(/−/g, '-')), 'not in c12BioConventions.md: ' + piece);
});

test('Class 10 and the other Class 12 papers never see any Biology text; the stamp needs BOTH server flags', () => {
  for (const extra of Object.values(TRANSPORTS)) for (const subject of ['Biology', 'Science', 'Maths', '']) {
    const plain = text(build({}, subject, extra));
    for (const st of [{ examSubject: 'biology' }, { examClass: 10, examSubject: 'biology' }]) assert.equal(text(build(st, subject, extra)), plain);
    for (const st of [{}, { examClass: 12 }, { examClass: 12, examSubject: 'chemistry' }, { examClass: 12, examSubject: 'physics' }]) {
      const t = text(build(st, subject, extra));
      assert.ok(!t.includes(HEADS.bio) && !t.includes('For Biology: check') && !t.includes('see UNITS and B14'));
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

test('B2: a wrong point never zeroes a later right one, even when the model calls the final answer wrong', () => {
  const steps = [right('Nucleosome'), wrong('Histones are acidic', 0.5, '× Histones are basic.'), right('Euchromatin is loosely packed, heterochromatin is densely packed', 1, { teacherAnnotation: '✓ Correct, consistent with the scheme.' })];
  const bio = grade(steps, { marks: 2 }, { finalAnswerCorrect: false });
  assert.deepEqual(marks(bio), [0.5, 0, 1]);
  assert.equal(bio.marksAwarded, 1.5);
  assert.equal(grade(steps, { marks: 2 }, { finalAnswerCorrect: false }, { examClass: 12 }).marksAwarded, 0.5, 'the Maths rule this branch keeps out of Biology');
});

/* The set-up ruling and error carried forward follow the VALUE, not the position (review of 423348dd, items 2 and 3) */
const slip = (studentWork, m, ann) => wrong(studentWork, m, ann, { mistakeType: 'calculation' });
const unpaid = (studentWork, m, ann = '× From the wrong value.') => wrong(studentWork, m, ann, { mistakeType: null });
const HW = { marks: 4, questionText: '40% of all beetles are red (bb). A. Frequency of red beetles? B. Percentage heterozygous? C. Frequency of homozygous dominant?', finalAnswer: 'A. q² = 0.4 (q = 0.63). B. About 47%. C. 0.14' };

test('set-up ruling: a value computed from the wrong relation is lost, by symbol or by value, and so is what is built on it', () => {
  const raw = { finalAnswerCorrect: false };
  assert.equal(grade([wrong('R = GPP + NPP', 0.5, '× Wrong formula.'), right('R = 4000 + 2000 = 6000')], { marks: 2, finalAnswer: 'R = 2000 g C/m²/year' }, raw).marksAwarded, 0);
  assert.equal(grade([wrong('NPP = GPP + R = 4000 + 1500 = 5500', 1, '× Wrong formula.'), right('Energy to herbivores = 10% of 5500 = 550', 1), right('Energy to carnivores = 10% of 550 = 55', 1)], { marks: 3 }, raw).marksAwarded, 0);
});
test('set-up ruling: an independent right point keeps its marks (review item 2, exact inputs)', () => {
  const raw = { finalAnswerCorrect: false };
  assert.equal(grade([wrong('Endosperm = 5+5 = 10', 1, '× Endosperm is triploid.'), right('Zygote = 5+5 = 10', 1)], { marks: 2, finalAnswer: 'Endosperm 15, zygote 10' }, raw).marksAwarded, 1);
  const maize = { marks: 3, questionText: 'If the cells in the leaves of a maize plant contain 10 chromosomes each, write the number of chromosomes in its endosperm and zygote.', finalAnswer: 'Endosperm 15 (triple fusion), zygote 10 (syngamy)' };
  assert.equal(grade([wrong('Endosperm = 5+5 = 10', 0.5, '× Triploid: 15.'), right('Triple fusion'), right('Syngamy'), right('Zygote = 5+5 = 10')], maize, raw).marksAwarded, 1.5);
  assert.equal(grade([right('q² = 0.4, q = 0.63', 1), right('p = 1 − 0.63 = 0.37', 1), wrong('Heterozygous = pq = 0.37 × 0.63 = 0.23', 1, '× The relation is 2pq.'), right('p² = 0.37 × 0.37 = 0.14', 1)], HW, raw).marksAwarded, 3);
});
test('error carried forward: a line that uses the slipped value earns its marks, with or without an operator (review item 3, exact inputs)', () => {
  const q63 = right('q = 0.63', 1);
  const p47 = slip('p = 0.47', 1, '× 1 − 0.63 is 0.37.');
  assert.equal(grade([q63, p47, unpaid('2pq = 2×0.47×0.63 = 0.59', 1)], { ...HW, marks: 3 }).marksAwarded, 2);
  assert.equal(grade([q63, p47, unpaid('2pq = 0.59', 1)], { ...HW, marks: 3 }).marksAwarded, 2);
  assert.equal(grade([q63, p47, unpaid('2pq = 0.59', 1), unpaid('p² = 0.22', 1)], HW).marksAwarded, 3);
});
test('error carried forward never pays a line that does not use the slipped value, or a worded point', () => {
  assert.equal(grade([slip('Zygote = 5 + 4 = 9', 1, '× 5 + 5 is 10.'), unpaid('Endosperm = 20', 1, '× Not right.')], { marks: 2 }).marksAwarded, 0);
  const worded = [slip('FSH causes ovulation', 1, '× LH does.'), step({ studentWork: 'Progesterone', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, status: 'partial', teacherAnnotation: '½ Function not written.' })];
  assert.deepEqual(marks(grade(worded, { marks: 2 })), [0, 0.5]);
});

/* Units: CLAUDE.md §13, ½ once, only on a number whose key has a unit (items 5a and 6) */
const NPP = { marks: 1.5, questionText: 'Calculate the respiration losses.', solutionSteps: ['[½ mark] GPP − R = NPP', '[1 mark] R = 2000 g C/m²/year'], finalAnswer: 'R = 2000 g C/m²/year' };
const short = (studentWork, ann, m = 1) => step({ studentWork, marksAvailable: m, marksAwarded: m - 0.5, marksDeducted: 0.5, status: 'partial', mistakeType: 'presentation', teacherAnnotation: ann });
test('units: a missing or wrong unit costs ½ where the key has one, and names it', () => {
  for (const ann of ['½ Unit missing.', '½ Wrong unit.']) {
    const r = grade([right('GPP − R = NPP'), short('R = 4000 − 2000 = 2000', ann)], NPP);
    assert.equal(r.marksAwarded, 1, ann);
    assert.equal(r.annotatedSteps[1].mistakeType, 'presentation');
    assert.ok(r.annotatedSteps[1].teacherAnnotation.includes('g C/m²/year'));
  }
});
test('units: never twice, never on a count, a frequency or a worded point', () => {
  const two = { marks: 2, questionText: 'Find R and the NPP.', solutionSteps: ['[1 mark] R = 2000 g/m²/year', '[1 mark] NPP = 1500 g/m²/year'], finalAnswer: 'R = 2000 g/m²/year; NPP = 1500 g/m²/year' };
  assert.equal(grade([short('R = 2000', '½ Unit missing.'), short('NPP = 1500', '½ Unit missing.')], two).marksAwarded, 1.5);
  const count = { marks: 1.5, questionText: 'How many chromosomes?', solutionSteps: ['[1½ marks] Endosperm = 15 chromosomes'], finalAnswer: 'Endosperm 15' };
  assert.equal(grade([right('Triple fusion'), short('Endosperm = 15', '½ Unit missing.')], count).marksAwarded, 1.5);
  assert.equal(grade([right('q = 0.63'), short('p = 0.37', '½ Unit missing.')], { marks: 1.5, solutionSteps: ['[1½ marks] q = 0.63, p = 0.37'], finalAnswer: 'p = 0.37' }).marksAwarded, 1.5);
});
test('units: a question that asks for the unit pays it once, however it is worded and whether or not the scheme has a point for it', () => {
  const bod = { marks: 2, questionText: 'What is the unit of BOD? Calculate it.', solutionSteps: ['[2 marks] BOD = 30 mg/L'], finalAnswer: 'BOD = 30 mg/L' };
  assert.equal(grade([right('BOD = initial − final O₂', 1), short('BOD = 30', '½ Unit missing.')], bod).marksAwarded, 1.5);
  assert.equal(grade([right('BOD = initial − final O₂', 1), short('BOD = 30', '½ Unit missing.')], { ...bod, solutionSteps: ['[2 marks] BOD = 30'], finalAnswer: '30' }).marksAwarded, 1.5);
  for (const description of ['State the unit', 'Write the unit: mg/L', 'Unit of BOD']) for (const o of [{ studentWork: '', status: 'missing' }, { studentWork: 'kg', status: 'incorrect', mistakeType: 'conceptual' }]) {
    const own = step({ description, marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, teacherAnnotation: '× Unit missing.', ...o });
    const value = short('BOD = 30', '½ Unit missing.', 1.5);
    for (const steps of [[value, own], [own, value]]) assert.equal(grade(steps, { ...bod, solutionSteps: ['[1½ marks] BOD = 30 mg/L', '[½ mark] Unit: mg/L'] }).marksAwarded, 1.5, description + ' ' + o.status);
  }
});

test('units: the shared fixed comment, word for word', () => {
  const r = grade([right('GPP − R = NPP'), short('R = 4000 − 2000 = 2000', '½ Unit missing.')], NPP);
  assert.equal(r.annotatedSteps[1].teacherAnnotation, R.unitComment('g C/m²/year'));
});
test('units: p, q, a ratio, a percentage and a count never owe one, even when the marker names a unit', () => {
  for (const [work, key] of [['p = 0.37', 'p = 0.37'], ['q = 0.63', 'q = 0.63'], ['2pq = 0.48 = 48%', '2pq = 0.48 = 48%'], ['Ratio = 3 : 1', '3 : 1'], ['Black = 900', 'black = 1500 − 600 = 900']]) {
    assert.equal(grade([right('point'), short(work, '½ Unit missing: write the unit (g).')], { marks: 1.5, questionText: 'Work it out.', solutionSteps: ['[½ mark] point', '[1 mark] ' + key], finalAnswer: key }).marksAwarded, 1.5, work);
  }
});

/* The relation of a numerical (owner, 26 Dec 2026) */
const noRelation = (o = {}) => step({ studentWork: '', description: 'Relation: GPP − R = NPP', marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, status: 'missing', teacherAnnotation: '× Formula not written.', ...o });
test('relation paid by the key: lost, as presentation, only when neither written nor applied', () => {
  const lost = grade([noRelation(), right('R = 2000 g C/m²/year', 1)], NPP);
  assert.equal(lost.marksAwarded, 1);
  assert.equal(lost.annotatedSteps[0].mistakeType, 'presentation');
  for (const status of ['missing', 'unattempted', 'incorrect']) {
    const applied = grade([noRelation({ status }), right('4000 − 2000 = 2000, so R = 2000 g C/m²/year', 1)], NPP);
    assert.equal(applied.marksAwarded, 1.5, status);
    assert.equal(applied.annotatedSteps[0].mistakeType, null);
  }
});
test('relation paid by the key: not given back beside a wrong value', () => {
  assert.equal(grade([noRelation(), slip('R = 4000 − 2000 = 3000', 1, '× 4000 − 2000 is 2000.')], NPP).marksAwarded, 0);
});
test('relation the key does not pay: no deduction, as its own step or folded into the value', () => {
  const key = { ...NPP, marks: 1, solutionSteps: ['[1 mark] R = 2000 g C/m²/year'] };
  assert.equal(grade([noRelation(), right('R = 2000 g C/m²/year')], key).marksAwarded, 1);
  assert.equal(grade([short('R = 2000 g C/m²/year', '½ Formula not written.')], { ...key, marks: 2, solutionSteps: ['[1 mark] R = 2000 g C/m²/year', '[1 mark] point'] }).annotatedSteps[0].marksAwarded, 1);
});
test('a question that asks for the equation: a blank one is an unanswered point, never given back', () => {
  assert.equal(grade([noRelation(), right('4000 − 2000 = 2000', 1)], { ...NPP, questionText: 'Write the equation for NPP and find R.' }).marksAwarded, 1);
});
test('a right relation keeps its ½ when the later work is wrong', () => {
  assert.equal(grade([right('GPP − R = NPP'), slip('R = 4000 − 2000 = 3000', 1, '× 4000 − 2000 is 2000.')], NPP, { finalAnswerCorrect: false, studentFinalAnswer: 'R = 3000' }).marksAwarded, 0.5);
});
test('a wrong relation earns nothing, nor do the values built on it; an independent point keeps its marks', () => {
  assert.equal(grade([right('Biotic parts interact', 1), wrong('R = GPP + NPP', 0.5, '× Wrong relation.'), right('R = 4000 + 2000 = 6000', 0.5)], { ...NPP, marks: 2 }, { finalAnswerCorrect: false }).marksAwarded, 1);
});
test('what is a relation, and what is not', () => {
  const B = require('./c12Bio.cjs');
  for (const x of ['R = 2000', 'p = 0.47', 'R = 2000 g C/m²/year', '44 + XXY = Klinefelter', 'Tall : dwarf = 3 : 1']) assert.equal(B.isCalculation(x), false, x);
  for (const x of ['Heterozygous = pq = 0.23', 'Zygote = 5+5 = 10', 'R = GPP + NPP']) assert.equal(B.isCalculation(x), true, x);
  for (const x of ['GPP − R = NPP', '(b) GPP − R = NPP', 'p + q = 1', 'p² + 2pq + q² = 1', 'S = CAᶻ', 'dN/dt = rN', 'log S = log C + Z log A, where Z is the slope']) assert.equal(B.isRelation(x), true, x);
  for (const x of ['R = 2000 g C/m²/year', 'Endosperm = 15 chromosomes', '1 = Klinefelter (44 + XXY)', 'p = 1 − 0.6 = 0.4', 'a = Autogamy', 'p + q = 1, so p = 0.4', 'Nucleosome', '2n = 46']) assert.equal(B.isRelation(x), false, x);
});

/* The exam-technique cap (item 4) and the printed caps (item 7) */
const fmt = (studentWork, m, ann) => wrong(studentWork, m, ann, { mistakeType: 'presentation' });
test('the exam-technique cap pays back no value point (review item 4, exact inputs)', () => {
  assert.equal(grade([1, 2, 3].map((n) => fmt('Benign tumour point ' + n, 1, '× Only one side of the difference is written.')), { marks: 3 }).marksAwarded, 0);
  assert.equal(grade([right('Polymerase works 5′ → 3′', 1), fmt('5′ GAATTC 5′', 1, '× Polarity is wrong.'), fmt('[fork, 3′ on both ends]', 1, '× Polarity is wrong.')], { marks: 3 }).marksAwarded, 1);
  assert.equal(grade([right('Capping', 1), fmt('Splicing before transcription', 1, '× Stage in the wrong place in the flow chart.'), fmt('Tailing first', 1, '× Stage in the wrong place in the flow chart.')], { marks: 3 }).marksAwarded, 1);
  const missingLabel = (n) => step({ studentWork: '', description: 'Label ' + n, marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, status: 'missing', mistakeType: 'presentation', teacherAnnotation: '× Label ' + n + ' is missing.' });
  assert.equal(grade([right('[drawing]'), ...[1, 2, 3, 4, 5].map(missingLabel)], { marks: 3 }).marksAwarded, 0.5);
});
test('the cap still holds format losses to 1 mark', () => {
  const lay = (w) => step({ studentWork: w, marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, status: 'partial', mistakeType: 'presentation', teacherAnnotation: '½ Use the scientific term.' });
  assert.equal(grade(['food pipe', 'womb', 'clotting cells'].map(lay), { marks: 3 }).marksAwarded, 2);
});
test('printed caps: a part earns at most its printed marks; labels at most theirs (review item 7, exact inputs)', () => {
  const two = { marks: 3, solutionSteps: ['[1 mark] (a) Any two uses (½ each)', '[2 marks] (b) Explanation'] };
  const r = grade([...['one', 'two', 'three', 'four'].map((w) => right('use ' + w, 0.5, { part: '(a)' })), wrong('wrong', 2, '× No.', { part: '(b)' })], two);
  assert.equal(r.marksAwarded, 1);
  assert.deepEqual(marks(r), [0.5, 0.5, 0, 0, 0]);
  const maize = { marks: 3, solutionSteps: ['[½ mark] Diagram: maize grain', '[2½ marks] Labels: any five (½ each)'] };
  assert.equal(grade([step({ studentWork: '', description: 'Diagram: maize grain', marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, status: 'missing' }), ...[1, 2, 3, 4, 5, 6].map((n) => right('part ' + n, 0.5, { description: 'Label ' + n }))], maize).marksAwarded, 2.5);
});
test('printed caps: left alone where the parts cannot be matched, and never below what is printed', () => {
  const key = ['[1 mark] (a) x', '[2 marks] (b) y'];
  assert.equal(grade([right('p', 1.5, { part: '(i)' }), right('r', 1.5, { part: '(ii)' })], { marks: 3, solutionSteps: key }).marksAwarded, 3);
  assert.equal(grade([right('p', 1, { part: '(a)' }), right('r', 2, { part: '(b)' })], { marks: 3, solutionSteps: key }).marksAwarded, 3);
});

/* Second review (af5147f2) */
test('a wrong relation pays no value put into it, however the line is written', () => {
  const Q3 = { marks: 3, questionText: 'GPP is 4000 and NPP is 2000. Find R.', solutionSteps: ['[1 mark] Meaning of GPP', '[1 mark] GPP − R = NPP', '[1 mark] R = 2000 g C/m²/year'], finalAnswer: 'R = 2000 g C/m²/year' };
  const of = (rel, work, raw) => grade([right('GPP is the total production', 1), wrong(rel, 1, '× Wrong relation.'), right(work, 1)], Q3, raw).marksAwarded;
  for (const raw of [{ finalAnswerCorrect: false }, { finalAnswerCorrect: undefined }, { finalAnswerCorrect: true }]) {
    for (const work of ['4000 + 2000 = 6000', 'Respiration = 4000 + 2000 = 6000', 'R = 4000 + 2000 = 6000', 'R = 6000']) assert.equal(of('R = GPP + NPP', work, raw), 1, work);
    assert.equal(of('R = GPP / NPP', 'R = 4000 / 2000 = 2', raw), 1);
    assert.equal(of('R = GPP × NPP', 'R = 4000 × 2000 = 8000000', raw), 1);
    assert.equal(of('R = GPP + NPP', 'R = 4000 − 2000 = 2000 g C/m²/year', raw), 2, 'the student puts the relation right');
  }
  const HW3 = { marks: 3, questionText: 'q is 0.6. Find p.', solutionSteps: ['[1 mark] point', '[1 mark] p + q = 1', '[1 mark] p = 0.4'], finalAnswer: 'p = 0.4' };
  for (const [rel, work] of [['p = 1 + q', 'p = 1 + 0.6 = 1.6'], ['p = 1 / q', 'p = 1 / 0.6 = 1.67']]) assert.equal(grade([right('point', 1), wrong(rel, 1, '× Wrong relation.'), right(work, 1)], HW3, {}).marksAwarded, 1, rel);
});
test('a right value is never lost to a wrong one it does not follow from', () => {
  for (const key of [{ finalAnswer: 'n = 5; 2n = 10', solutionSteps: ['[1 mark] n = 5', '[1 mark] 2n = 10'] }, { finalAnswer: 'a prose key', solutionSteps: ['[2 marks] both'] }]) assert.equal(grade([wrong('n = 10 + 10 = 20', 1, '× n is half of 2n.'), right('2n = 10', 1)], { marks: 2, ...key }, { finalAnswerCorrect: false }).marksAwarded, 1);
});
test('error carried forward pays no line that is wrong by itself', () => {
  const p47 = slip('p = 0.47', 1, '× 1 − 0.63 is 0.37.');
  const ask = (work, ann) => grade([right('q = 0.63', 1), p47, unpaid(work, 1, ann)], { ...HW, marks: 3 }).marksAwarded;
  assert.equal(ask('p² = 2 × 0.47', '× p² is p × p, not 2p.'), 1);
  assert.equal(ask('p² = 2 × 0.47 = 0.94', '× Lost.'), 1);
  assert.equal(ask('p² = 0.47 × 0.47 = 0.22', '× From the wrong p.'), 2);
});
test('units: read from the key, whatever they are; a counted noun is none', () => {
  const B = require('./c12Bio.cjs');
  const unit = (line) => B.keyUnits({ solutionSteps: ['[1 mark] ' + line] }).map((k) => k.unit).join();
  for (const [line, want] of [['CO₂ = 400 ppm', 'ppm'], ['Density = 25 plants per m²', 'plants per m²'], ['D = 12 plants/m², so it is high', 'plants/m²'], ['GPP = 85367 KJ m⁻² y⁻¹.', 'KJ m⁻² y⁻¹'], ['BOD = 30 mg/L', 'mg/L'], ['Peak = 45 mg/cm³ peak / CO rises', 'mg/cm³'], ['Biomass is 10 quintals per acre gives the crop', 'quintals per acre']]) assert.equal(unit(line), want, line);
  for (const line of ['Endosperm = 15 chromosomes', 'Black = 900 beetles', 'p = 0.37', '2pq = 0.48 = 48%', 'P = 6/16 show running', 'Ratio = 9 : 3 : 3 : 1', '1: diaphragm/cervical cap/vault', 'Offspring = 24 show the Running-Black phenotype']) assert.equal(unit(line), '', line);
  for (const u of ['ppm', 'plants per m²']) assert.equal(grade([right('point'), short('D = 100/4 = 25', '½ Unit missing.')], { marks: 1.5, questionText: 'Find it.', solutionSteps: ['[½ mark] point', '[1 mark] D = 25 ' + u], finalAnswer: 'D = 25 ' + u }).marksAwarded, 1, u);
});
test('printed caps: "any two" without part labels, only when the sizes leave no doubt', () => {
  const key = { marks: 3, solutionSteps: ['[1 mark] Any two uses (½ each): a / b / c / d', '[2 marks] The mechanism in full'] };
  const four = ['a', 'b', 'c', 'd'].map((w) => right('use ' + w));
  assert.equal(grade([...four, wrong('wrong', 2, '× No.')], key).marksAwarded, 1);
  assert.equal(grade([...four, right('half the mechanism', 1), wrong('other half', 1, '× No.')], { ...key, solutionSteps: [key.solutionSteps[0], '[1 mark] x (½ + ½)', '[1 mark] y'] }).marksAwarded, 3, 'another ½ point in the key: left to the marker');
});
/* Third review (9550f3aa) */
test('error carried forward: a comment that blames an EARLIER value is not a fault of the line; one that blames the line is', () => {
  const p47 = slip('p = 0.47', 1, '× 1 − 0.63 is 0.37.');
  const ask = (ann, work = '2pq = 2 × 0.47 × 0.63 = 0.59') => grade([right('q = 0.63', 1), p47, unpaid(work, 1, ann)], { ...HW, marks: 3 }).marksAwarded;
  for (const ann of ['× Not correct, because p is wrong above.', '× Not right: uses your earlier wrong p.', '× From the wrong value of p.', '× Wrong since p was wrong above']) assert.equal(ask(ann), 2, ann);
  for (const ann of ['× Not correct, because the formula is wrong.', '× p² is p × p, not 2p.', '× This is not the frequency asked for.']) assert.equal(ask(ann), 1, ann);
});
test('a value is kept only when the key gives it for the SAME quantity', () => {
  const raw = { finalAnswerCorrect: false };
  const sq = { ...HW, marks: 2, solutionSteps: ['[1 mark] q² = 0.4, so q = 0.63', '[1 mark] p² = 0.37 × 0.37 = 0.14'], finalAnswer: 'q² = 0.4; p² = 0.14' };
  assert.equal(grade([wrong('p = q = 0.63', 1, '× p is 1 − q.'), right('p² = 0.63 × 0.63 = 0.4', 1)], sq, raw).marksAwarded, 0);
  assert.equal(grade([wrong('p = q = 0.63', 1, '× p is 1 − q.'), right('q² = 0.63 × 0.63 = 0.4', 1)], sq, raw).marksAwarded, 1);
  const two = { marks: 2, questionText: 'GPP is 4000 and NPP is 2000. Find R.', solutionSteps: ['[1 mark] (a) Any 2 of the 2 reasons', '[1 mark] R = 2000 g C/m²/year'], finalAnswer: 'R = 2000 g C/m²/year' };
  assert.equal(grade([wrong('R = GPP / NPP', 1, '× Wrong relation.'), right('R = GPP / NPP = 2', 1)], two, raw).marksAwarded, 0);
  assert.equal(grade([wrong('R = GPP + NPP', 1, '× Wrong relation.'), right('Respiration = 2000 g C/m²/year', 1)], two, raw).marksAwarded, 1);
});
test('a wrong relation written the other way round, and an unnamed answer after it, pay nothing', () => {
  const key = { marks: 3, questionText: 'GPP is 4000 and NPP is 2000. Find R.', solutionSteps: ['[1 mark] point', '[1 mark] GPP − R = NPP', '[1 mark] R = 2000 g C/m²/year'], finalAnswer: 'R = 2000 g C/m²/year' };
  for (const rel of ['GPP + NPP = R', 'R = GPP + NPP']) {
    for (const work of ['4000 + 2000 = 6000', 'Ans: 6000', 'Answer = 6000 g C/m²/year', 'So 6000']) assert.equal(grade([right('point', 1), wrong(rel, 1, '× Wrong relation.'), right(work, 1)], key).marksAwarded, 1, rel + ' / ' + work);
    for (const work of ['Ans: 2000 g C/m²/year', '1500', 'Producers trap sunlight']) assert.equal(grade([right('point', 1), wrong(rel, 1, '× Wrong relation.'), right(work, 1)], key).marksAwarded, 2, rel + ' / ' + work);
  }
  assert.equal(grade([wrong('GPP + NPP = R', 1, '× Wrong.'), right('4000 + 2000 = 6000', 1), right('Ans: 6000', 1)], key).marksAwarded, 0);
});
test('an unnamed answer is kept when the key prints its number anywhere (review of 9756301b)', () => {
  const maize = { marks: 3, questionText: 'If the cells in the leaves of a maize plant contain 10 chromosomes each, write the number of chromosomes in its endosperm and zygote.', solutionSteps: ['[½ mark] Endosperm: 15 chromosomes.', '[½ mark] Zygote: 10 chromosomes.', '[½ mark] Endosperm is formed by triple fusion.', '[½ mark] Triple fusion: two polar nuclei fuse with one male gamete.', '[½ mark] The zygote is formed by syngamy.', '[½ mark] Syngamy: the egg cell fuses with a male gamete.'], finalAnswer: 'Endosperm 15 (triple fusion), zygote 10 (syngamy)' };
  const r = grade([wrong('Endosperm = 5 + 5 = 10', 0.5, '× Triploid: 15.', { description: 'Endosperm: 15 chromosomes' }), right('10', 0.5, { description: 'Zygote: 10 chromosomes' }), right('Triple fusion'), right('Syngamy')], maize, { finalAnswerCorrect: false });
  assert.equal(r.marksAwarded, 1.5);
  const weeks = { marks: 3, questionText: 'GPP is 8 and NPP is 4. Find R. Up to how many weeks is MTP safe?', solutionSteps: ['[1 mark] GPP − R = NPP', '[1 mark] R = 4', '[1 mark] MTP is safe up to 12 weeks'], finalAnswer: 'R = 4; 12 weeks' };
  assert.equal(grade([wrong('R = GPP + NPP', 1, '× Wrong relation.'), right('12 weeks', 1), right('First trimester', 1)], weeks, { finalAnswerCorrect: false }).marksAwarded, 2);
});
test('after a cut, a later worded point is not told it was "worked correctly from your own earlier value"', () => {
  const r = grade([wrong('R = GPP + NPP', 1, '× Wrong relation.'), right('R = 4000 + 2000 = 6000', 1), right('Producers trap sunlight', 1, { teacherAnnotation: '✓ Right.' })], { ...NPP, marks: 3 }, { finalAnswerCorrect: false });
  assert.equal(r.marksAwarded, 1);
  assert.equal(r.annotatedSteps[2].teacherAnnotation, '✓ Right.');
});
test('units: "per cent", "per cell" and a rate per head are none; "million bp" is one', () => {
  const B = require('./c12Bio.cjs');
  const unit = (line) => B.keyUnits({ solutionSteps: ['[1 mark] ' + line] }).map((k) => k.unit).join();
  for (const line of ['N₂ = 78 per cent', 'n = 23 per cell', 'DNA = 46 molecules per cell', 'B = 25 per 1000 people']) assert.equal(unit(line), '', line);
  for (const [line, want] of [['Genome = 3000 million bp', 'million bp'], ['D = 25 plants per m²', 'plants per m²'], ['r = 0.231 per year', 'per year']]) assert.equal(unit(line), want, line);
});
test('a perfect reply to EVERY Biology bank row keeps full marks, however the marker groups it', () => {
  const dir = path.join(__dirname, '..', '..', 'src', 'data', 'questionBanks', 'class12', 'biology');
  const half = (l) => { const m = /^\s*\[\s*(\d+)?\s*(½)?\s*marks?\s*\]\s*/.exec(l); return { m: m ? Number(m[1] || 0) + (m[2] ? 0.5 : 0) : null, text: m ? l.slice(m[0].length) : l }; };
  const nested = (text, at) => { const m = /^\s*((?:\(?[A-Za-z0-9]{1,4}[).]\s*)+)/.exec(text); const own = m ? m[1].replace(/\s/g, '') : ''; if (/^\(?[ivx]+[).]/.test(own) && /^\(?[a-hA-H][).]/.test(at.v)) return at.v.split(/(?<=[).])/)[0] + own; if (own) at.v = own; return own || at.v || null; };
  let rows = 0;
  const lost = [];
  for (const f of fs.readdirSync(dir).filter((x) => /\.(pyq|sqp|ncert|exemplar|cbq)\.ts$/.test(x))) {
    const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/=\s*(\[[\s\S]*\])\s*(?:as const)?\s*;?\s*$/);
    for (const row of JSON.parse(m[1])) {
      if (!(row.marks > 1)) continue;
      const key = row.solutionSteps.map(half);
      if (key.some((k) => k.m === null)) continue;
      rows += 1;
      const at = { v: '' };
      const own = key.map((k) => right(k.text, k.m, { description: k.text.slice(0, 90), part: nested(k.text, at) }));
      const point = (k, i) => { // each printed point ("any two (½ each): a / b / c") as its own step, extras included
        const bits = k.text.replace(/^[^:]*:\s*/, '').split(/\s\/\s|;\s/).filter(Boolean);
        const w = /½/.test(k.text) ? 0.5 : k.m / Math.max(1, Math.round(k.m));
        const n = Math.max(Math.round(k.m / w), /\bany\b/i.test(k.text) ? bits.length : 0);
        return Array.from({ length: n }, (_, j) => right(bits[j] || k.text, w, { description: (bits[j] || k.text).slice(0, 90), part: own[i].part }));
      };
      const forms = {
        named: own, unnamed: own.map((s) => ({ ...s, part: null })), combined: [right(key.map((k) => k.text).join('\n'), row.marks, { description: key[0].text.slice(0, 60) })],
        points: key.flatMap(point), pointsUnnamed: key.flatMap(point).map((s) => ({ ...s, part: null })), firstPart: own.map((s) => ({ ...s, part: (String(s.part || '').match(/^\(?[A-Za-z0-9]+[).]?/) || [null])[0] })),
      };
      for (const [name, steps] of Object.entries(forms)) for (const finalAnswerCorrect of [true, null]) {
        const got = grade(steps, { ...row, textAnswer: steps.map((s) => s.studentWork).join('\n') }, { studentFinalAnswer: row.finalAnswer, finalAnswerCorrect }).marksAwarded;
        if (got !== row.marks) lost.push(row.id + ' ' + name + ' ' + got + '/' + row.marks);
      }
    }
  }
  assert.ok(rows > 1400, rows + ' rows');
  assert.deepEqual(lost, []);
});

/* No other paper (review item 1) */
test('no other paper is touched when the last step has no working: the key comparison still takes its ½', () => {
  const raw = { studentFinalAnswer: 'x = 7' };
  for (const st of [{}, { examClass: 12 }, { examClass: 12, examSubject: 'physics' }, { examClass: 12, examSubject: 'chemistry' }]) {
    const r = P.normaliseQuestionResult({ qNumber: 1, marks: 2, questionText: 'Solve 2x+3=13', finalAnswer: '5', ...st }, { annotatedSteps: [right('', 2)], finalAnswerCorrect: true, ...raw }, { acceptsV2: true });
    const k = P.normaliseQuestionResult({ qNumber: 1, marks: 2, questionText: 'Solve 2x+3=13', finalAnswer: 'x = 5', ...st }, { annotatedSteps: [right('', 2)], finalAnswerCorrect: true, ...raw }, { acceptsV2: true });
    assert.equal(k.marksAwarded, 1.5, JSON.stringify(st));
    assert.equal(r.marksAwarded, 1.5, JSON.stringify(st));
  }
});
test('every call into c12Bio.cjs sits behind the server stamp', () => {
  const src = fs.readFileSync(path.join(__dirname, 'postprocess.cjs'), 'utf8').split('\n');
  for (const [i, l] of src.entries()) {
    if (!/\bc12Bio\.(?!cjs)|bioSetUpDependents\(steps/.test(l) || /^\s*(?:\/\/|\/\*|\*)|function bioSetUpDependents/.test(l)) continue;
    const inOwn = src.slice(0, i).join('\n').lastIndexOf('function bioSetUpDependents') > src.slice(0, i).join('\n').lastIndexOf('\nfunction c12SetUpDependents');
    assert.ok(/isC12Bio\(q\)/.test(l) || inOwn || /not evidence|its symbol/.test(l), 'postprocess.cjs:' + (i + 1) + ' ' + l.trim().slice(0, 120));
  }
});

test('biology words are not grading words: a transcription unit is no unit, a culture medium is no language, an inborn error is no verdict', () => {
  const partial = (studentWork, teacherAnnotation, mistakeType = null) => [step({ studentWork, marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, status: 'partial', mistakeType, teacherAnnotation })];
  assert.equal(grade(partial('Promoter and terminator', '½ The structural gene of the transcription unit is missing.'), { marks: 2 }).annotatedSteps[0].marksAwarded, 0.5);
  assert.equal(grade(partial('The 200 bp repeat', '½ The repeating unit of chromatin is not mentioned.'), { marks: 2 }).annotatedSteps[0].marksAwarded, 0.5);
  assert.equal(grade(partial('Cells are grown', '½ The culture medium is not named.'), { marks: 2 }).annotatedSteps[0].marksAwarded, 0.5);
  assert.equal(grade(partial('Clot cells', '½ Written in informal English.', 'presentation'), { marks: 2 }).annotatedSteps[0].marksAwarded, 1, 'a real language deduction is still given back');
  assert.equal(grade([right('It lacks an enzyme'), right('PKU is an inborn error', 1, { teacherAnnotation: '✓ PKU: an error; the incorrect gene product.' })], { marks: 1.5 }, { finalAnswerCorrect: false }).annotatedSteps[1].status !== 'incorrect', true);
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
  for (const k of [/^RIGHT/m, /PARTLY RIGHT/, /WRONG THROUGHOUT/, /DIAGRAM WITHOUT LABELS/, /FOUR RIGHT AND TWO WRONG LABELS/, /MCQ RIGHT/, /WRONG OPTION/, /MISSPELT/, /MISSING UNIT/]) assert.match(notes, k);
  assert.ok(spec.items.filter((it) => /FIRST N: WRONG FIRST, RIGHT THIRD/.test(it.note)).length >= 3, 'B3 rests on the prompt, so the live set tests it');
  const req = E.buildRequest(spec, [spec.items[0]], null);
  assert.deepEqual(req.lazytopperTestSeriesCheck, { paperKey: 'TS12B-FM-EVAL', examClass: 12, examSubject: 'biology' });
});
