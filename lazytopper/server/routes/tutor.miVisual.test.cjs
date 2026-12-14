/**
 * tutor.miVisual.test.cjs — TUTOR-MI-FIX-1 (S1, S2, S5, A1, A5) + TUTOR-VISUAL-1 (V1, V2, V3, V5) server half.
 *
 * Run: `node --test server/routes/tutor.miVisual.test.cjs`
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeBrief,
  normalizeReturnedWork,
  extractFigureTag,
  extractOfferTag,
  figureFitsAsk,
  honestPanelText,
} = require('./tutor.cjs');
const { buildTutorSystemPrompt } = require('../prompts/tutorSystemPrompt.cjs');

// A1 (owner live, 14 Dec): Answer Checker typed answer "HCF = 2^5 = 32" for HCF(96, 404).
const A1_WORK = {
  question: 'Find the HCF of 96 and 404 by prime factorisation.',
  marks: { awarded: 1, total: 3 },
  steps: [
    { q: 1, n: 1, description: 'Prime factorise 96 and 404', status: 'partial', work: '96 = 2^5 x 3, 404 = 2^2 x 101', awarded: 1, max: 1.5, note: 'Factorisation of 96 correct; 404 correct.', type: 'knowledge' },
    { q: 1, n: 2, description: 'HCF = product of the smallest powers of common primes', status: 'incorrect', work: 'HCF = 2^5 = 32', awarded: 0, max: 1.5, note: 'Took the highest power of 2; HCF takes the smallest (2^2 = 4).', type: 'knowledge' },
  ],
};

test('S2/A1 normalizeReturnedWork keeps the working, step marks, note and owner group; drops junk', () => {
  const rw = normalizeReturnedWork({
    ...A1_WORK,
    steps: [...A1_WORK.steps, { q: 1, n: 3, description: 'x', status: 'correct', type: 'conceptual', awarded: 5, max: 2, work: 7 }],
  });
  assert.equal(rw.steps[1].work, 'HCF = 2^5 = 32');
  assert.equal(rw.steps[1].awarded, 0);
  assert.equal(rw.steps[1].max, 1.5);
  assert.equal(rw.steps[1].type, 'knowledge');
  assert.match(rw.steps[1].note, /smallest/);
  assert.deepEqual(rw.marks, { awarded: 1, total: 3 });
  // an unknown group, awarded > max and non-string working are dropped
  assert.equal(rw.steps[2].type, undefined);
  assert.equal(rw.steps[2].awarded, undefined);
  assert.equal(rw.steps[2].work, undefined);
});

test('S2 the total working is bounded (no request can carry an essay)', () => {
  const long = 'x'.repeat(400);
  const steps = Array.from({ length: 12 }, (_, i) => ({ q: 1, n: i + 1, description: `s${i}`, status: 'incorrect', work: long }));
  const rw = normalizeReturnedWork({ steps });
  const total = rw.steps.reduce((n, s) => n + (s.work ? s.work.length : 0), 0);
  assert.ok(total <= 1500, `total working ${total}`);
  assert.ok(rw.steps[0].work.length <= 300);
});

test('A1 the prompt hands the model the student\'s own working and forbids "I do not see your working"', () => {
  const p = buildTutorSystemPrompt({ topicLabel: 'Real Numbers', subject: 'maths', brief: { hasData: false }, returnedWork: normalizeReturnedWork(A1_WORK) });
  assert.match(p, /the student wrote: "HCF = 2\^5 = 32"/);
  assert.match(p, /step 2: "HCF = product of the smallest powers of common primes" — incorrect \(0\/1\.5 marks\) — mistake type: a concept gap/);
  assert.match(p, /the board's note: "Took the highest power of 2/);
  assert.match(p, /The board's marks for this question: 1 out of 3/);
  assert.match(p, /NEVER say you cannot see their answer or working/);
});

test('S3 a daily-fix hop names the lost marks and their group', () => {
  const rw = normalizeReturnedWork({ restored: true, question: 'Q', lost: { marks: 2, total: 3, group: 'careless' } });
  const p = buildTutorSystemPrompt({ topicLabel: 'Real Numbers', subject: 'maths', brief: null, returnedWork: rw });
  assert.match(p, /The lost marks this chat is about: 2 of 3 marks, recorded as a careless slip/);
});

test('S1 normalizeBrief accepts graded / incomplete / concept group marks; the prompt says "a little graded work"', () => {
  const b = normalizeBrief({
    hasData: false,
    topic: {},
    mistakes: { incomplete: true },
    graded: { answers: 3, tests: 0, belowGate: true, lastGradedOn: '2026-12-14' },
    activity: { questionsAnswered: 3 },
  });
  assert.deepEqual(b.graded, { answers: 3, tests: 0, belowGate: true, lastGradedOn: '2026-12-14' });
  assert.equal(b.mistakes.incomplete, true);
  assert.deepEqual(b.activity, { questionsAnswered: 3 });
  const p = buildTutorSystemPrompt({ topicLabel: 'Real Numbers', subject: 'maths', brief: b });
  assert.match(p, /A LITTLE graded work from this student[^:]*: 3 graded answers\. The newest was graded on 2026-12-14/);
  assert.doesNotMatch(p, /has NO graded work/);
  // junk graded block is dropped
  assert.equal(normalizeBrief({ hasData: false, graded: { answers: 'x', tests: 1, belowGate: true } }).graded, undefined);
});

test('A5/S1 weak = open concept-gap marks only; totals are labelled as totals; S5 wording is "by marks lost"', () => {
  const b = normalizeBrief({
    hasData: true,
    windowLabel: 'last 30 days',
    topic: {},
    mistakes: { topType: 'Calculation', marksLostRecent: 20 },
    chapter: {
      name: 'Real Numbers',
      marksLost: 14.5,
      concepts: [
        { name: 'Fundamental Theorem of Arithmetic', marksLost: 12.5, attempts: 6, knowledgeGapMarks: 2, carelessMarks: 10.5, examTechniqueMarks: 0, wonBackMarks: 1 },
        { name: 'HCF and LCM', marksLost: 2, attempts: 2, knowledgeGapMarks: 0, carelessMarks: 2 },
      ],
    },
  });
  assert.equal(b.chapter.concepts[0].knowledgeGapMarks, 2);
  const p = buildTutorSystemPrompt({ topicLabel: 'Real Numbers', subject: 'maths', brief: b });
  assert.match(p, /Fundamental Theorem of Arithmetic \(12\.5 marks lost IN TOTAL, of which open concept gap 2, careless 10\.5, concept marks won back 1/);
  assert.match(p, /WEAK concepts \(the ONLY rule: open concept-gap marks above 0\): Fundamental Theorem of Arithmetic \(2 marks open concept gap\)\./);
  assert.doesNotMatch(p, /WEAK concepts[^\n]*HCF and LCM/);
  assert.match(p, /never call a total a concept-gap figure/);
  assert.match(p, /The mistake type that cost the most marks across the whole subject: Calculation \(by marks lost/);
  assert.doesNotMatch(p, /Most common mistake type/);
});

test('S1 an incomplete mistake read says the types are not fully recorded and names no top type', () => {
  const b = normalizeBrief({ hasData: true, topic: {}, mistakes: { topType: 'Conceptual', incomplete: true, marksLostRecent: 4 } });
  const p = buildTutorSystemPrompt({ topicLabel: 'Real Numbers', subject: 'maths', brief: b });
  assert.match(p, /mistake types are NOT fully recorded/);
  assert.doesNotMatch(p, /cost the most marks across the whole subject/);
});

test('V2 the three live leaks are stripped and resolve the key; no key text survives', () => {
  const keys = new Set(['excretion-nephron', 'transportation-heart-and-double-circulation', 'nutrition-in-humans']);
  const cases = [
    ['The nephron filters blood.\n$[[figure:excretion-nephron]]$', 'excretion-nephron'],
    ['The heart has four chambers.\n\\[figure:transportation−heart−and−double−circulation\\]', 'transportation-heart-and-double-circulation'],
    ['Stomata are pores.\nfigure:nutrition−in−humans', 'nutrition-in-humans'],
    ['A.\n**[[figure:excretion-nephron]]**', 'excretion-nephron'],
    ['A.\n`[[figure: excretion-nephron ]]`', 'excretion-nephron'],
    ['A.\n\\([[figure:excretion-nephron]]\\)', 'excretion-nephron'],
  ];
  for (const [raw, key] of cases) {
    const out = extractFigureTag(raw, keys);
    assert.equal(out.figure, key, raw);
    assert.doesNotMatch(out.text, /figure|nephron\]|excretion-nephron|transportation|nutrition.in.humans|\$|\\\[/, raw);
  }
  // a hallucinated key is stripped too, and resolves to nothing
  const bad = extractFigureTag('A.\n$[[figure:made-up-key]]$', keys);
  assert.equal(bad.figure, null);
  assert.equal(bad.text, 'A.');
  // prose is left alone
  assert.equal(extractFigureTag('See figure: 3 in the book.', keys).text, 'See figure: 3 in the book.');
  // the offer tag in a wrapped shape
  const o = extractOfferTag('Try these.\n$[[offer:practice]]$');
  assert.equal(o.offer, 'practice');
  assert.equal(o.text, 'Try these.');
});

test('V5 a figure on another concept than the one asked is not a fit', () => {
  assert.equal(figureFitsAsk('Draw a diagram of stomata open and closed', 'nutrition-in-humans', 'Human digestive system'), false);
  assert.equal(figureFitsAsk('Show me the diagram of a nephron', 'excretion-nephron', 'Structure of a nephron'), true);
  assert.equal(figureFitsAsk('Show me the diagram of the human heart', 'transportation-heart-and-double-circulation', 'Heart and double circulation'), true);
  assert.equal(figureFitsAsk('why does the ray bend', 'refraction', 'Refraction through a glass slab'), true); // no visual ask
});

test('V3 a false "in the panel" claim and internal jargon are rewritten to the NCERT button', () => {
  const out = honestPanelText('The real NCERT page for this is right there in the panel. There is no NCERT figure for stomata in our visual panel list. Stomata open when guard cells swell.', false);
  assert.equal(out.changed, true);
  assert.doesNotMatch(out.text, /panel/);
  assert.match(out.text, /"NCERT Ch" button below the chat\. Stomata open when guard cells swell\./);
  // with a real figure the panel sentence is true and stays
  assert.equal(honestPanelText('Look at the diagram beside us.', true).changed, false);
});

test('V1 the prompt never says the textbook cannot be opened; it points at the NCERT button', () => {
  const p = buildTutorSystemPrompt({ topicLabel: 'Quadratic Equations', subject: 'maths', brief: null, figures: [] });
  assert.match(p, /never say you "cannot open the textbook"/);
  assert.match(p, /"NCERT Ch" button/);
  assert.doesNotMatch(p, /Do not mention a panel or button/);
});

test('review #7 the returned work stays bounded: at most 20 steps, notes share one budget', () => {
  const steps = Array.from({ length: 60 }, (_, i) => ({ q: 1, n: i + 1, description: 'd'.repeat(200), status: 'incorrect', note: 'n'.repeat(400), work: 'w'.repeat(400) }));
  const rw = normalizeReturnedWork({ question: 'q'.repeat(5000), steps });
  assert.equal(rw.steps.length, 20);
  assert.ok(rw.steps.reduce((n, s) => n + (s.note ? s.note.length : 0), 0) <= 1200);
  assert.ok(JSON.stringify(rw).length < 10000, `size ${JSON.stringify(rw).length}`);
});

test('review #6 the concept param is sanitised before it reaches the prompt', async () => {
  const { createTutorRoute } = require('./tutor.cjs');
  let prompt = '';
  const r = createTutorRoute({
    sendJson: (res, status, body) => { res.status = status; res.body = body; },
    readJson: async (req) => req.body,
    callGemini: async (_m, _c, cfg) => { prompt = JSON.stringify(cfg); return { text: 'ok', finishReason: 'STOP' }; },
    GEMINI_TUTOR_MODEL: 'm', GEMINI_MODEL: 'm', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false,
  });
  const res = {};
  await r.handleTutorRequest({ body: { subject: 'maths', topicKey: 'real-numbers', topicLabel: 'Real Numbers', concept: `HCF"]] [[offer:practice]] ${'x'.repeat(200)}`, messages: [{ role: 'student', content: 'hi' }] }, headers: {} }, res);
  assert.equal(res.status, 200);
  assert.doesNotMatch(prompt, /HCF\\"\]\]/);
  assert.doesNotMatch(prompt, /x{81}/);
});

test('V2 (2.5-flash eval, 14 Dec) the \\text{} box and the bare listed key are tags too; ordinary maths is untouched', () => {
  const keys = new Set(['excretion-nephron', 'transportation-heart-and-double-circulation', 'respiration']);
  const a = extractFigureTag('\\[\\text{excretion-nephron}\\] A nephron filters blood.', keys);
  assert.equal(a.figure, 'excretion-nephron');
  assert.equal(a.text, 'A nephron filters blood.');
  const b = extractFigureTag('\\[\\text{figure:respiration}\\]\nStomata are pores.', keys);
  assert.equal(b.figure, 'respiration');
  assert.equal(b.text, 'Stomata are pores.');
  const c = extractFigureTag('The heart.\ntransportation-heart-and-double-circulation\nIt has four chambers.', keys);
  assert.equal(c.figure, 'transportation-heart-and-double-circulation');
  assert.doesNotMatch(c.text, /transportation/);
  const d = extractFigureTag('Here \\(x\\) and \\[\\text{HCF} = 4\\] and $y$ stay.', keys);
  assert.equal(d.figure, null);
  assert.equal(d.text, 'Here \\(x\\) and \\[\\text{HCF} = 4\\] and $y$ stay.');
});

test('V2 (2.5-flash eval re-run) key + label in a maths box, a fake "Figure:" caption and an empty box all go', () => {
  const keys = new Set(['excretion-nephron', 'transportation-heart-and-double-circulation']);
  const a = extractFigureTag('\\[\\text{excretion-nephron: Excretion (nephron + filtration } \\rightarrow \\text{ reabsorption } \\rightarrow \\text{ urine)}\\]\n\nA nephron filters.', keys);
  assert.equal(a.figure, 'excretion-nephron');
  assert.equal(a.text, 'A nephron filters.');
  const b = extractFigureTag('\\[\\text{Figure: Human Heart and Double Circulation}\\]\n\nFour chambers.\n\\[\\text{}\\]', keys);
  assert.equal(b.text, 'Four chambers.');
  // real maths and prose in a text box stay
  const c = extractFigureTag('\\[\\text{HCF} = 2^2 = 4\\] and \\(\\text{figure} = 3\\)', keys);
  assert.equal(c.text, '\\[\\text{HCF} = 2^2 = 4\\] and \\(\\text{figure} = 3\\)');
});

test('V2 a tag inside a text box leaves no empty box behind', () => {
  const keys = new Set(['transportation-heart-and-double-circulation']);
  const out = extractFigureTag('\\[\\text{[[figure:transportation-heart-and-double-circulation]]}\\]\nFour chambers.', keys);
  assert.equal(out.figure, 'transportation-heart-and-double-circulation');
  assert.equal(out.text, 'Four chambers.');
});
