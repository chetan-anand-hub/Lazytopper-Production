'use strict';
// PHYS-GRADER-1 (20 Dec 2026): the Class 12 PHYSICS conventions block (rules.cjs CLASS12_PHYS_RULES) is rendered ONLY for a Class 12
// Physics paper (examClass 12 + examSubject 'physics', both stamped server-side by checkSolution.cjs from the Test Series admission of
// the manifest family 'c12-phys'). A Physics question also shows its model-answer figure spec ("Reference diagram (model answer)").
// Maths and Chemistry papers keep their blocks; Class 10 is untouched. Zero model calls.
// Run: pnpm --filter lazytopper run test:server:c12-grader-rules
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const R = require('./rules.cjs');
const P = require('./postprocess.cjs');
const { buildGradingContents, questionBlock } = require('./prompt.cjs');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');
const TSC = require('../services/testSeriesChecks.cjs');

const PHYS = R.CLASS12_PHYS_RULES;
const CHEM = R.CLASS12_CHEM_RULES;
const MATHS = R.CLASS12_MATHS_RULES;
const PHYS_HEAD = 'CLASS 12 PHYSICS PAPER — CBSE CLASS XII PHYSICS (042) MARKING-SCHEME CONVENTIONS';
const CHEM_HEAD = 'CLASS 12 CHEMISTRY PAPER — CBSE CLASS XII CHEMISTRY (043) MARKING-SCHEME CONVENTIONS';
const MATHS_HEAD = 'CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS';
const FIG = 'Objective and eyepiece lenses separated by f0 + fe; parallel rays from a distant object converge at the common focal point and emerge parallel from the eyepiece.';
const REF_LINE = R.PHYS_REFERENCE_DIAGRAM_LABEL + ': ' + FIG;
// C12P-PYQ-2019-55-2-1-09A (bank row, verbatim)
const Q = { qNumber: 1, marks: 2, topic: 'c12-phys-ray-optics',
  questionText: 'Draw the ray diagram of an astronomical telescope showing image formation in the normal adjustment position. Write the expression for its magnifying power.',
  solutionSteps: ['[1½ marks] Diagram: ray diagram in normal adjustment with arrows and labels (objective, eyepiece, final image at infinity)', '[½ mark] Magnifying power m = f0/fe'],
  finalAnswer: 'm = f0/fe', solutionFigureSpec: FIG, textAnswer: '[ray diagram described] m = f0/fe' };
const TRANSPORTS = {
  typedOnly: {},
  perQuestionParts: { uploadByNumber: new Map([[1, { imageBase64: 'AA', imageMimeType: 'image/jpeg' }]]) },
  document: { document: { imageBase64: 'AA', imageMimeType: 'application/pdf' } },
};
const build = (stamp, subject, extra, q = Q) => buildGradingContents({
  questions: [{ ...q, ...stamp }], uploadByNumber: new Map(), document: null, subject, nonce: 'n0nce',
  buildGeminiImagePart: () => ({ inlineData: { mimeType: 'stub', data: 'stub' } }), ...extra,
});
const text = (b) => JSON.stringify(b.contents);
const C12_PHYS = { examClass: 12, examSubject: 'physics' };

/* ── the prompt: block + reference diagram ─────────────────────────────────────────────────────────────────────────────────────── */

test('a Class 12 Physics paper carries the Physics block INSTEAD of the Maths block, on every transport and subject mode — and nothing else in the rulebook changes', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    for (const subject of ['Physics', '', 'Science']) {
      const phys = build(C12_PHYS, subject, extra).rulebook;
      const maths12 = build({ examClass: 12 }, subject, extra).rulebook;
      assert.ok(phys.endsWith('\n\n' + PHYS), name + '/' + subject + ': the block ends the rulebook');
      assert.ok(!phys.includes(MATHS_HEAD) && !phys.includes(CHEM_HEAD), name + '/' + subject + ': no Maths or Chemistry conventions');
      assert.doesNotMatch(phys, /Class 10/, name + '/' + subject + ': no Class 10 wording');
      assert.equal(phys.replace('\n\n' + PHYS, ''), maths12.replace('\n\n' + MATHS, '').replace('the wrong sign convention u = +20 for a real object', 'two sign conventions mixed, f = −15 with u = +20 for a real object'),
        name + '/' + subject + ': only the block and the ruler sign example (PHYS-GRADER-2) differ');
    }
  }
});

test('Class 12 Maths and Chemistry papers are unchanged: never the Physics block, never a reference diagram line', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    const m = build({ examClass: 12 }, 'Maths', extra);
    assert.ok(m.rulebook.endsWith('\n\n' + MATHS) && !text(m).includes(PHYS_HEAD), name + ': Maths');
    assert.ok(!text(m).includes(R.PHYS_REFERENCE_DIAGRAM_LABEL + ': '), name + ': Maths carries no reference line even with a spec');
    const c = build({ examClass: 12, examSubject: 'chemistry' }, 'Chemistry', extra);
    assert.ok(c.rulebook.endsWith('\n\n' + CHEM) && !text(c).includes(PHYS_HEAD), name + ': Chemistry');
    assert.ok(!text(c).includes(R.PHYS_REFERENCE_DIAGRAM_LABEL + ': '), name + ': Chemistry carries no reference line');
  }
});

test('Class 10 is byte-identical: examSubject physics or a figure spec without the server\'s examClass 12 changes nothing', () => {
  const { solutionFigureSpec, ...bare } = Q; // eslint-disable-line no-unused-vars
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    for (const subject of ['Physics', 'Science', 'Maths', '']) {
      const plain = build({}, subject, extra, bare);
      for (const stamp of [{}, { examSubject: 'physics' }, { examClass: 10, examSubject: 'physics' }, { examClass: 10 }]) {
        assert.equal(text(build(stamp, subject, extra)), text(plain), name + '/' + subject + '/' + JSON.stringify(stamp));
      }
      assert.ok(!text(plain).includes(PHYS_HEAD));
    }
  }
});

test('reference diagram: a Class 12 Physics question shows its figure spec after the scheme, as one capped line; without a spec the block is as before', () => {
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    const t = text(build(C12_PHYS, 'Physics', extra));
    assert.ok(t.includes(JSON.stringify(REF_LINE).slice(1, -1)), name + ': the reference line');
    assert.ok(t.indexOf('Final answer: m = f0/fe') < t.indexOf(R.PHYS_REFERENCE_DIAGRAM_LABEL + ': '), name + ': after the scheme');
  }
  const { solutionFigureSpec, ...bare } = Q; // eslint-disable-line no-unused-vars
  assert.equal(questionBlock({ ...bare, ...C12_PHYS }, 'n'), questionBlock({ ...bare, examClass: 12 }, 'n'), 'no spec: no line');
  const long = questionBlock({ ...Q, ...C12_PHYS, solutionFigureSpec: 'ray\n\n' + 'x'.repeat(2000) }, 'n');
  const line = long.split('\n').find((l) => l.includes(R.PHYS_REFERENCE_DIAGRAM_LABEL + ': '));
  assert.ok(line && line.length < R.PHYS_REFERENCE_DIAGRAM_MAX_CHARS + 60 && line.endsWith('…'), 'capped, one line');
  // the cap is above every spec in the bank, so no real spec is cut (bounds pinned, not the number)
  const dir = path.join(__dirname, '..', '..', 'src', 'data', 'questionBanks', 'class12', 'physics');
  let longest = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /\.(pyq|sqp|ncert|exemplar|cbq)\.ts$/.test(x))) {
    const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/=\s*(\[[\s\S]*\])\s*(?:as const)?\s*;?\s*$/);
    for (const r of JSON.parse(m[1])) longest = Math.max(longest, String(r.solutionFigureSpec || '').replace(/\s+/g, ' ').trim().length);
  }
  assert.ok(longest > 0 && longest <= R.PHYS_REFERENCE_DIAGRAM_MAX_CHARS, 'longest bank spec ' + longest + ' fits under the cap');
});

test('BOTH grading paths build the prompt with the SAME rulebook and question block: a one-question set (handleCheckSolution shape) and a structured set render the Physics block and the reference line alike', () => {
  // handleCheckSolution grades a SET OF ONE through core.gradeSet → buildGradingContents; gradeStructuredSet grades the set the same way.
  const single = build(C12_PHYS, 'Physics', {}, { ...Q, subject: 'Physics', topicLabel: 'Ray Optics', pickedOption: '' });
  const structured = buildGradingContents({ questions: [{ ...Q, ...C12_PHYS }, { ...Q, ...C12_PHYS, qNumber: 2 }], uploadByNumber: new Map(), document: null,
    subject: 'Physics', nonce: 'n0nce', buildGeminiImagePart: () => ({}) });
  assert.equal(single.rulebook, structured.rulebook, 'one rulebook');
  for (const b of [single, structured]) {
    assert.ok(b.rulebook.endsWith('\n\n' + PHYS));
    assert.ok(text(b).includes(JSON.stringify(REF_LINE).slice(1, -1)));
  }
});

/* ── evidence, budget, switches ───────────────────────────────────────────────────────────────────────────────────────────────── */

test('every convention P1..P13 has a row in c12PhysConventions.md citing a staged CBSE Physics document page (or marked our convention)', () => {
  const md = fs.readFileSync(path.join(__dirname, 'c12PhysConventions.md'), 'utf8');
  const ids = [...PHYS.matchAll(/\n {3}(P\d+)\. /g)].map((m) => m[1]);
  assert.deepEqual(ids, Array.from({ length: 13 }, (_, i) => 'P' + (i + 1)));
  for (const id of ids) {
    const row = md.split('\n').find((l) => l.startsWith('| ' + id + ' |'));
    assert.ok(row, id + ' has an evidence row');
    assert.match(row, /(P2[345][a-g]|A24b?|Q27|S27) p\.\d+|\*\*Our convention\*\*/, id + ' cites a scheme page');
  }
  for (const key of ['P23a', 'P23b', 'P23c', 'P23d', 'P24a', 'P24b', 'P24c', 'P25e', 'P25f', 'P25g', 'A24', 'A24b', 'Q27', 'S27']) {
    assert.match(md, new RegExp('\\*\\*' + key + '\\*\\*.*042'), key + ' names its document');
  }
});

test('every phrase the block QUOTES ("...") appears in the evidence file — nothing quoted is invented', () => {
  const fold = (s) => s.replace(/[·]/g, '.').replace(/\s+/g, ' ').toLowerCase();
  const md = fold(fs.readFileSync(path.join(__dirname, 'c12PhysConventions.md'), 'utf8').replace(/\\\|/g, '|'));
  const ours = new Set(['conceptual', 'presentation', 'calculation', 'incorrect', 'silly']); // the grader's own field values, not quotes
  const quotes = [...PHYS.matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((q) => !ours.has(q));
  assert.ok(quotes.length >= 20, 'the block quotes the schemes (' + quotes.length + ')');
  for (const q of quotes) assert.ok(md.includes(fold(q)), 'evidence file carries: ' + q);
});

test('latency budget: the Physics block is within C12_RULES_MAX_CHARS, like the Maths and Chemistry blocks', () => {
  assert.ok(PHYS.length <= R.C12_RULES_MAX_CHARS, 'block is ' + PHYS.length + ' chars');
});

test('kill switches: GRADER_C12_PHYS_RULES_DISABLED=1 (or GRADER_C12_RULES_DISABLED=1) omits the block and the reference line; Maths, Chemistry and Class 10 unaffected', () => {
  const script = "const {buildGradingContents}=require('./prompt.cjs');" +
    "const b=(s)=>JSON.stringify(buildGradingContents({questions:[{qNumber:1,questionText:'Q?',marks:3,solutionFigureSpec:'FIG',...s}],uploadByNumber:new Map(),document:null,subject:'Physics',nonce:'n',buildGeminiImagePart:()=>({})}).contents);" +
    "process.stdout.write(JSON.stringify([b({examClass:12,examSubject:'physics'}),b({examClass:12}),b({examClass:12,examSubject:'chemistry'}),b({})]));";
  const run = (env) => JSON.parse(spawnSync(process.execPath, ['-e', script], { cwd: __dirname, env: { ...process.env, GRADER_C12_RULES_DISABLED: '', GRADER_C12_PHYS_RULES_DISABLED: '', ...env }, encoding: 'utf8' }).stdout);
  const [on12p, on12m, on12c, on10] = run({});
  const [off12p, off12m, off12c, off10] = run({ GRADER_C12_PHYS_RULES_DISABLED: '1' });
  const [all12p] = run({ GRADER_C12_RULES_DISABLED: '1' });
  assert.ok(on12p.includes(PHYS_HEAD) && on12p.includes(R.PHYS_REFERENCE_DIAGRAM_LABEL + ': FIG'));
  assert.ok(!off12p.includes(PHYS_HEAD) && !off12p.includes(MATHS_HEAD), 'phys switch: no block (never the Maths one in its place)');
  assert.ok(!off12p.includes(R.PHYS_REFERENCE_DIAGRAM_LABEL + ': FIG'), 'phys switch: no reference line');
  assert.ok(!all12p.includes(PHYS_HEAD));
  assert.equal(off12m, on12m, 'the phys switch leaves Maths alone');
  assert.equal(off12c, on12c, 'and Chemistry');
  assert.equal(off10, on10, 'and Class 10');
});

/* ── server-side family → subject ─────────────────────────────────────────────────────────────────────────────────────────────── */

test('examSubjectOfPaper: a registered c12-phys family is Physics, c12-chem Chemistry; Maths families and Class 10 are null', () => {
  assert.equal(TSC.C12_PHYS_FAMILY, 'c12-phys');
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS12S-CT-01', family: 'c12-std' }), null);
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS12A-CT-01', family: 'c12-app' }), null);
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS-CT-M01' }), null);
  assert.equal(TSC.examSubjectOfPaper(null), null);
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS12C-CT-01', family: 'c12-chem' }), 'chemistry', 'Chemistry unchanged');
  // Until the Physics product lane registers 'c12-phys' in FAMILIES (with its SKU), a paper naming it is NOT a Class 12 paper: no stamp.
  const registered = Object.prototype.hasOwnProperty.call(TSC.FAMILIES, 'c12-phys');
  assert.equal(TSC.examSubjectOfPaper({ key: 'TS12P-CT-01', family: 'c12-phys' }), registered ? 'physics' : null);
  if (registered) assert.equal(TSC.FAMILIES['c12-phys'].examClass, 12, 'the physics family grades as Class 12');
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
const ws = (extra, q = {}) => ({ worksheetId: 'fm-tsc12p-1--t', imageBase64: 'BASE64', imageMimeType: 'application/pdf', subject: 'Physics',
  questions: [{ qNumber: 1, marks: 2, questionText: Q.questionText, solutionSteps: Q.solutionSteps, finalAnswer: Q.finalAnswer, solutionFigureSpec: FIG, ...q }], ...extra });
const REF_JSON = JSON.stringify(REF_LINE).slice(1, -1);

test('route (structured path): a Class 12 Physics admission carries the Physics block AND the reference diagram (document and typed); Maths and Chemistry admissions keep theirs', async () => {
  for (const q of [{}, { textAnswer: '[ray diagram described] m = f0/fe' }]) {
    const h = route();
    await h.r.handleGradeWorksheet(ws({ lazytopperTestSeriesCheck: { paperKey: 'TS12P-FM-01', examClass: 12, examSubject: 'physics' } }, q), {});
    assert.ok(h.text().includes(PHYS_HEAD) && !h.text().includes(MATHS_HEAD) && !h.text().includes(CHEM_HEAD));
    assert.ok(h.text().includes(REF_JSON), 'the model sees the reference diagram');
    const m = route();
    await m.r.handleGradeWorksheet(ws({ lazytopperTestSeriesCheck: { paperKey: 'TS12S-FM-01', examClass: 12 } }, q), {});
    assert.ok(m.text().includes(MATHS_HEAD) && !m.text().includes(PHYS_HEAD) && !m.text().includes(REF_JSON));
    const c = route();
    await c.r.handleGradeWorksheet(ws({ lazytopperTestSeriesCheck: { paperKey: 'TS12C-FM-01', examClass: 12, examSubject: 'chemistry' } }, q), {});
    assert.ok(c.text().includes(CHEM_HEAD) && !c.text().includes(PHYS_HEAD) && !c.text().includes(REF_JSON));
  }
});

test('route: the Physics block is never reachable from the client — forged examSubject / examClass, a Class 10 admission, the single path', async () => {
  const cases = [
    ws({}, { examSubject: 'physics', examClass: 12 }),
    { ...ws({}), examSubject: 'physics', examClass: 12 },
    ws({ lazytopperTestSeriesCheck: { paperKey: 'TS-CT-S01', used: 1, left: 1, checksPerPaper: 2, examSubject: 'physics' } }),
  ];
  for (const req of cases) {
    const h = route();
    await h.r.handleGradeWorksheet(req, {});
    assert.ok(h.text().length > 0, 'the model was called');
    assert.ok(!h.text().includes(PHYS_HEAD) && !h.text().includes(MATHS_HEAD) && !h.text().includes(REF_JSON));
    assert.match(h.text(), /CBSE Class 10 board examiner/);
  }
  const h = route();
  await h.r.handleCheckSolution({ question: Q.questionText, marks: 2, subject: 'Physics', textAnswer: 'm = f0/fe', solutionSteps: Q.solutionSteps,
    finalAnswer: Q.finalAnswer, solutionFigureSpec: FIG, examClass: 12, examSubject: 'physics' }, {});
  assert.ok(h.text().length > 0);
  assert.ok(!h.text().includes(PHYS_HEAD) && !h.text().includes(REF_JSON), 'the single-question Answer Checker path never stamps examClass / examSubject');
});

/* ── replay-style (hand-made answers, no model): the server's post-processing on a Class 12 Physics question ────────────────────── */

const clone = (o) => JSON.parse(JSON.stringify(o));
const norm = (q, raw) => P.normaliseQuestionResult(clone(q), clone(raw), { acceptsV2: true });
const step = (n, description, studentWork, status, avail, awarded, teacherAnnotation, mistakeType = null, correctedWorking = null) =>
  ({ stepNumber: n, description, studentWork, status, marksAvailable: avail, marksAwarded: awarded, marksDeducted: Math.max(0, avail - awarded), teacherAnnotation, mistakeType, correctedWorking });
// C12P-PYQ-2023-55-1-3-22 (bank row, verbatim)
const QL = { qNumber: 1, marks: 2, subject: 'Physics', ...C12_PHYS, finalAnswer: 'λ ≈ 658 nm',
  questionText: 'The ground state energy of hydrogen atom is −13.6 eV in Bohr model. An electron makes a transition from an energy level of −1.51 eV to that of −3.4 eV. Calculate the wavelength of the spectral line emitted.',
  solutionSteps: ['[½ mark] ΔE = E₂ − E₁ = (−1.51) − (−3.4) eV', '[½ mark] ΔE = 1.89 eV = 1.89 × 1.6×10⁻¹⁹ J', '[½ mark] ΔE = hc/λ', '[½ mark] λ = hc/ΔE = (6.63×10⁻³⁴ × 3×10⁸)/(1.89 × 1.6×10⁻¹⁹) = 6.58 × 10⁻⁷ m = 658 nm'] };
const precisionRaw = (last = '6.6 × 10⁻⁷ m', note = '½ Write the answer to three significant figures.') => ({ qNumber: 1, couldNotRead: false, addressesQuestion: 'yes', studentFinalAnswer: last, finalAnswerCorrect: true, annotatedSteps: [
  step(1, 'ΔE', 'ΔE = 1.89 eV', 'correct', 0.5, 0.5, '✓'),
  step(2, 'ΔE in J', '1.89 × 1.6 × 10⁻¹⁹ = 3.024 × 10⁻¹⁹ J', 'correct', 0.5, 0.5, '✓'),
  step(3, 'formula', 'ΔE = hc/λ', 'correct', 0.5, 0.5, '✓'),
  step(4, 'λ', 'λ = ' + last, 'partial', 0.5, 0, note, 'presentation', 'λ = 6.58 × 10⁻⁷ m'),
], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 1 }, teacherNote: 'Good.' });

test('replay P5: a right wavelength written to fewer significant figures gets its ½ back (2/2, no mistake type) — whatever the model typed it', () => {
  const out = norm(QL, precisionRaw());
  assert.equal(out.marksAwarded, 2);
  assert.equal(out.annotatedSteps[3].mistakeType, null);
  assert.match(out.annotatedSteps[3].teacherAnnotation, /Significant figures are not marked in Class 12 Physics/);
  const raw = precisionRaw(); raw.annotatedSteps[3].mistakeType = 'calculation';
  assert.equal(norm(QL, raw).marksAwarded, 2, 'typed calculation, same sole fault');
  // the summary note no longer mentions the deduction that was given back
  const noted = precisionRaw(); noted.teacherNote = 'Good working. Write your final answer to three significant figures.';
  const n = norm(QL, noted);
  assert.equal(n.marksAwarded, 2);
  assert.doesNotMatch(n.teacherNote, /significant figures/i, 'note: ' + n.teacherNote);
  assert.match(n.teacherNote, /Good working/);
});

test('replay P5: the precision ½ stands where the question asks for it, where another fault is named, and off a Class 12 Physics question', () => {
  assert.equal(norm({ ...QL, questionText: QL.questionText + ' Give your answer to three significant figures.' }, precisionRaw()).marksAwarded, 1.5, 'asked for');
  assert.equal(norm(QL, precisionRaw('6.6 × 10⁻⁷ m', '½ Wrong value: rounded too early.')).marksAwarded, 1.5, 'another fault named');
  const m12 = { ...QL }; delete m12.examSubject;
  assert.equal(norm(m12, precisionRaw()).marksAwarded, 1.5, 'Class 12 without the physics stamp unchanged');
  const c10 = { ...QL, subject: 'Science' }; delete c10.examClass; delete c10.examSubject;
  assert.equal(norm(c10, precisionRaw()).marksAwarded, 1.5, 'Class 10 unchanged');
});

test('replay P5: a value that is WRONG (key comparison mismatch) is never given back as "rounding"', () => {
  const out = norm(QL, precisionRaw('8.2 × 10⁻⁷ m', '½ Rounded off wrongly.'));
  assert.ok(out.marksAwarded <= 1.5, 'got ' + out.marksAwarded);
  const judgedWrong = precisionRaw('8.2 × 10⁻⁷ m', '½ Write the answer to three significant figures.'); judgedWrong.finalAnswerCorrect = false;
  assert.ok(norm(QL, judgedWrong).marksAwarded <= 1.5, 'an answer judged wrong keeps its loss');
});

test('replay P4: the right wavelength without its unit keeps 1½ / 2 — the unit ½ is "presentation" and is not given back', () => {
  const raw = precisionRaw('658', R.unitComment('nm'));
  const out = norm(QL, raw);
  assert.equal(out.marksAwarded, 1.5);
  assert.equal(out.annotatedSteps[3].mistakeType, 'presentation');
});

// C12P-PYQ-2019-55-4-1-09B (bank row, verbatim)
const QM = { qNumber: 1, marks: 2, subject: 'Physics', ...C12_PHYS, finalAnswer: 'Object distance = 20 cm in front of the mirror',
  questionText: 'An object is kept in front of a concave mirror of focal length 15 cm. The image formed is real and three times the size of the object. Calculate the distance of the object from the mirror.',
  solutionSteps: ['[½ mark] m = +3? Real image: m = v/u = 3 (magnitude), so v = 3u; f = –15 cm', '[½ mark] Mirror formula: 1/f = 1/v + 1/u', '[½ mark] 1/(–15) = 1/(3u) + 1/u', '[½ mark] u = –20 cm (object 20 cm from the mirror)'] };

test('replay P6 + set-up ruling: MIXED conventions (Cartesian f = −15 cm with v = −3u for a real image) zero the steps built on the sign; the formula keeps its ½', () => {
  const raw = { qNumber: 1, couldNotRead: false, addressesQuestion: 'yes', studentFinalAnswer: 'u = −10 cm', finalAnswerCorrect: false, annotatedSteps: [
    step(1, 'signs', 'f = −15 cm, v = −3u', 'incorrect', 0.5, 0, '× Conventions mixed: for a real image v and u have the same sign, so v = 3u', 'conceptual', 'v = 3u'),
    step(2, 'mirror formula', '1/f = 1/v + 1/u', 'correct', 0.5, 0.5, '✓ Mirror formula'),
    step(3, 'substitution', '−1/15 = 1/(−3u) + 1/u', 'correct', 0.5, 0.5, '✓ Worked correctly from your sign (error carried forward)'),
    step(4, 'answer', 'u = −10 cm', 'correct', 0.5, 0.5, '✓ ECF'),
  ], mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: 'Use the sign convention.' };
  const out = norm(QM, raw);
  assert.ok(out.marksAwarded <= 0.5, 'steps built on the wrong sign earn nothing (got ' + out.marksAwarded + ')');
  assert.equal(out.annotatedSteps[0].mistakeType, 'conceptual');
  assert.equal(out.annotatedSteps[1].marksAwarded, 0.5, 'the correct formula keeps its ½ (P2)');
});

// C12P-PYQ-2023-55-3-1-06 (bank row, verbatim)
const QMCQ = { qNumber: 1, marks: 1, subject: 'Physics', ...C12_PHYS, section: 'A', format: 'MCQ',
  questionText: 'An inductor, a capacitor and a resistor are connected in series across an ac source of voltage. If the frequency of the source is decreased gradually, the reactance of :',
  options: ['both the inductor and the capacitor decreases.', 'inductor decreases and the capacitor increases.', 'both the inductor and the capacitor increases.', 'inductor increases and the capacitor decreases.'],
  answer: 'inductor decreases and the capacitor increases.', finalAnswer: 'inductor decreases and the capacitor increases.',
  solutionSteps: ['[1 mark] Option (B): X_L = ωL decreases and X_C = 1/ωC increases as the frequency decreases.'] };
const mcqRaw = (pick, status, awarded, note, type) => ({ qNumber: 1, couldNotRead: false, addressesQuestion: 'yes', studentFinalAnswer: pick, finalAnswerCorrect: status === 'correct', annotatedSteps: [
  step(1, 'option', pick, status, 1, awarded, note, type),
], mistakeSummary: { conceptual: type === 'conceptual' ? 1 : 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: '.' });

test('objective invariant on a Class 12 Physics MCQ: the right option is 1 and a wrong one 0, whatever the working says (no Physics rule reaches it)', () => {
  const right = norm({ ...QMCQ, pickedOption: 'B' }, mcqRaw('(B) inductor decreases and the capacitor increases.', 'partial', 0.5, '½ Round your reasoning off with significant figures.', 'presentation'));
  assert.equal(right.marksAwarded, 1, 'right pick: full');
  const wrong = norm({ ...QMCQ, pickedOption: 'D' }, mcqRaw('(D) inductor increases and the capacitor decreases.', 'correct', 1, '✓ X_L = ωL and X_C = 1/(ωC) are right', null));
  assert.equal(wrong.marksAwarded, 0, 'wrong pick: 0 — the working never rescues it');
});

/* ── the golden eval fixture (scripts/grading/c12Eval.physics.typed.json): real bank rows, the Physics admission ───────────────── */

test('golden fixture: ≥ 12 Physics answers on real bank rows (fields verbatim), graded under the Physics admission, every required case present', async () => {
  const E = await import('../../scripts/grading/c12Eval.mjs');
  const spec = E.loadInput(path.join(__dirname, '..', '..', 'scripts', 'grading', 'c12Eval.physics.typed.json'));
  assert.ok(spec.items.length >= 12, spec.items.length + ' items');
  const req = E.buildRequest(spec, spec.items, null);
  assert.deepEqual(req.lazytopperTestSeriesCheck, { paperKey: 'TS12P-FM-EVAL', examClass: 12, examSubject: 'physics' });
  assert.ok(req.__payload.questions.some((q) => q.solutionFigureSpec), 'figure specs travel as the app sends them');
  // every question is filled at load from the CURRENT Class 12 Physics bank row (fixture "bank": "c12-physics"), so a later fix to a
  // row (symbols, scheme) reaches the eval with no fixture edit; the fixture itself carries no question text to go stale.
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'scripts', 'grading', 'c12Eval.physics.typed.json'), 'utf8'));
  assert.equal(raw.bank, 'c12-physics');
  assert.ok(raw.items.every((it) => it.question === undefined), 'no copied question fields in the fixture');
  const bank = E.physicsBankRows();
  for (const it of spec.items) {
    const row = bank.get(it.questionId);
    assert.ok(row, it.questionId + ' is a bank row');
    for (const k of E.BANK_QUESTION_FIELDS) assert.deepEqual(it.question[k], row[k] == null ? undefined : row[k], it.questionId + '.' + k);
    assert.ok(typeof it.expected.marks === 'number' && it.expected.marks <= row.marks, it.questionId + ' expected marks');
  }
  const notes = spec.items.map((it) => it.note).join('\n');
  for (const c of [/CORRECT/, /SIGN-CONVENTION ERROR/, /ALTERNATIVE SIGN CONVENTION/, /MISSING UNIT/, /RAY DIAGRAM WITHOUT ARROWS/, /ECF/, /WRONG FORMULA/, /MCQ RIGHT/, /MCQ WRONG/,
    /SIGNIFICANT FIGURES/, /WRONG CIRCUIT/, /DIRECTION MISSING/, /GRAPH WITH UNNAMED AXES/,
    /ABSURD MAGNITUDE/, /WRONG DIRECTION/, /DIMENSIONALLY WRONG FORMULA/, /WRONG-PHYSICS STATEMENT/, /VALID ALTERNATIVE METHOD/, /CORRECT EVERYDAY WORDING/]) assert.match(notes, c);
});

/* ── P13 PHYSICAL SENSE (owner instruction 20 Dec 2026): re-derivation + the Science fact check + plausibility, on both paths ───── */

const SCIFACT_HEAD = 'CHECK EVERY FACT IN A SCIENCE DESCRIPTIVE ANSWER';
const C12_LEVEL = 'Judge truth at the NCERT Class 12 level';

test('P13: a Class 12 Physics paper carries READING FIDELITY, the Science fact check at the Class 12 level and the PHYSICAL SENSE rule — on every transport, whatever subject string the request carries', () => {
  assert.match(PHYS, /P13\. PHYSICAL SENSE/);
  assert.match(PHYS, /Correct physics in everyday words is never a physical-sense or "conceptual" fault \(a missing NCERT term still costs its ½/, 'P13(d) agrees with the terminology rule');
  assert.match(PHYS, /applied CONSISTENTLY earns full credit \(P1\)/, 'P6: a consistent alternative convention earns full credit');
  assert.match(PHYS, /MIXING conventions in one solution/);
  // PHYS-GRADER-2: the closing set-up ruling must not take back what P6 gives (golden eval 21 Dec 2026, case 2: 0.5 / 2 for a consistent convention)
  assert.doesNotMatch(PHYS, /a sign against the Cartesian convention/);
  assert.match(PHYS, /no sign faulted/);
  assert.match(PHYS, /loses the circuit point ONLY: a derivation correct for the RIGHT circuit keeps its marks/);
  assert.doesNotMatch(PHYS, /or a wrong circuit\)/);
  const shared = /the wrong sign convention u = \+20 for a real object/;
  assert.doesNotMatch(build(C12_PHYS, 'Physics', {}).rulebook, shared, 'the shared ruler example would contradict P6');
  assert.match(build(C12_PHYS, 'Physics', {}).rulebook, /two sign conventions mixed, f = −15 with u = \+20/);
  assert.match(build({ examClass: 12, examSubject: 'chemistry' }, 'Chemistry', {}).rulebook, shared);
  assert.match(build({}, 'Science', {}).rulebook, shared, 'Class 10 unchanged');
  for (const needle of ['dimensionally consistent', 'a speed above c', '|sin θ| or |cos θ| > 1', 'n < 1 for an ordinary medium', 'Lenz', 'does NOT earn the final-answer step', 'earlier steps keep what their method earns (ECF)', '"current is consumed in a resistor"', 'nor is a valid alternative method (P1)']) {
    assert.ok(PHYS.includes(needle), 'P13 says: ' + needle);
  }
  for (const [name, extra] of Object.entries(TRANSPORTS)) {
    for (const subject of ['Physics', '', 'Science', 'Maths']) {
      const r = build(C12_PHYS, subject, extra).rulebook;
      assert.ok(r.includes('READING FIDELITY — QUOTE, NEVER RECONSTRUCT'), name + '/' + subject + ': re-derivation rule');
      assert.ok(r.includes(SCIFACT_HEAD) && r.includes(C12_LEVEL), name + '/' + subject + ': the fact check, Class 12 level');
      assert.ok(r.endsWith('\n\n' + PHYS), name + '/' + subject + ': P13 in the block');
    }
    // a Physics paper labelled "Maths" by a client is graded as Science — exactly the Physics-labelled rulebook
    assert.equal(build(C12_PHYS, 'Maths', extra).rulebook, build(C12_PHYS, 'Physics', extra).rulebook, name + ': subject label cannot drop the checks');
    // ... and that override touches nothing else: a Class 12 Maths paper labelled Maths keeps the Maths mode (no fact check)
    assert.ok(!build({ examClass: 12 }, 'Maths', extra).rulebook.includes(SCIFACT_HEAD), name + ': Maths unchanged');
  }
});

test('P13 on BOTH paths: the single-question set and the structured set carry the same physical-sense rulebook', () => {
  const single = build(C12_PHYS, 'Physics', {}, { ...Q, subject: 'Physics', pickedOption: '' }).rulebook;
  const structured = buildGradingContents({ questions: [{ ...Q, ...C12_PHYS }, { ...Q, ...C12_PHYS, qNumber: 2 }], uploadByNumber: new Map(), document: null,
    subject: 'Physics', nonce: 'x', buildGeminiImagePart: () => ({}) }).rulebook;
  assert.equal(single, structured);
  assert.ok(single.includes('P13. PHYSICAL SENSE') && single.includes(SCIFACT_HEAD));
});
