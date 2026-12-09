'use strict';
// SCHEME-GEN-1 (23 Nov 2026): the marking-scheme generator must not be truncated by gemini-2.5-flash's thinking tokens.
// No live model call anywhere: callGemini is a stub that records the config it was handed.
const test = require('node:test');
const assert = require('node:assert/strict');
const stepSolution = require('./stepSolution.cjs');
const { extractJsonObjectFromText } = require('../services/httpUtils.cjs');
const FIXTURE = require('./fixtures/schemeGenMaxTokens.fixture.json');

const FIELDS = { question: 'Find the roots of x^2 - 5x + 6 = 0.', marks: 3, subject: 'Maths', topic: 'Quadratic Equations', qType: 'short', section: 'C', isObjective: false };
const GOOD = JSON.stringify({ totalMarks: 3, steps: [
  { stepNumber: 1, description: 'Formula', working: 'x^2-5x+6=0', marks: 1 },
  { stepNumber: 2, description: 'Factorise', working: '(x-2)(x-3)=0', marks: 1 },
  { stepNumber: 3, description: 'Roots', working: 'x=2,3', marks: 1 }], commonMistakes: ['sign slip'], examTip: 'show factors' });

function stubDeps(reply, seen = [], counts = {}) {
  return {
    GEMINI_MODEL: 'm', ACTIVE_PROVIDER: 'test', extractJsonObjectFromText,
    telemetry: { increment: (n, v = 1) => { counts[n] = (counts[n] || 0) + v; } },
    callGemini: async (_model, _contents, config) => { seen.push(config); return typeof reply === 'function' ? reply() : reply; },
  };
}
function captureWarn(fn) {
  const lines = []; const real = console.warn;
  console.warn = (...a) => lines.push(a.join(' '));
  return Promise.resolve().then(fn).then((r) => { console.warn = real; return { r, lines }; }, (e) => { console.warn = real; throw e; });
}
function withEnv(env, fn) {
  const keys = ['SCHEME_GEN_LEGACY', 'SCHEME_GEN_MAX_OUTPUT_TOKENS', 'SCHEME_GEN_THINKING_BUDGET'];
  const saved = {}; for (const k of keys) { saved[k] = process.env[k]; delete process.env[k]; }
  Object.assign(process.env, env);
  const restore = () => { for (const k of keys) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } };
  return Promise.resolve().then(fn).then((r) => { restore(); return r; }, (e) => { restore(); throw e; });
}

test('T1 the generator passes a thinking budget and an output cap with room for the JSON (>= budget + 3000)', () => withEnv({}, async () => {
  const seen = []; const counts = {};
  const gen = await stepSolution.generateModelSolution(FIELDS, stubDeps({ text: GOOD, finishReason: 'STOP' }, seen, counts));
  assert.ok(gen && gen.solution.steps.length === 3);
  assert.equal(seen.length, 1);
  assert.equal(seen[0].temperature, 0.2);
  assert.ok(seen[0].thinkingConfig && Number.isInteger(seen[0].thinkingConfig.thinkingBudget), 'thinkingConfig.thinkingBudget is passed');
  assert.ok(seen[0].maxOutputTokens >= seen[0].thinkingConfig.thinkingBudget + 3000, 'maxOutputTokens leaves >= 3000 tokens for the JSON');
  assert.equal(counts['scheme_gen.ok'], 1);
}));

test('T1b env overrides are validated; invalid values fall back to the defaults', async () => {
  const cfg = (env) => stepSolution.resolveSchemeGenConfig(env).config;
  assert.deepEqual(cfg({}), { temperature: 0.2, maxOutputTokens: 8192, thinkingConfig: { thinkingBudget: 1024 } });
  assert.deepEqual(cfg({ SCHEME_GEN_MAX_OUTPUT_TOKENS: '6000', SCHEME_GEN_THINKING_BUDGET: '512' }), { temperature: 0.2, maxOutputTokens: 6000, thinkingConfig: { thinkingBudget: 512 } });
  assert.deepEqual(cfg({ SCHEME_GEN_MAX_OUTPUT_TOKENS: 'lots', SCHEME_GEN_THINKING_BUDGET: '-5' }), cfg({}));
  assert.deepEqual(cfg({ SCHEME_GEN_MAX_OUTPUT_TOKENS: '1500', SCHEME_GEN_THINKING_BUDGET: '1400' }), cfg({}), 'a cap with no room above the budget is rejected');
});

test('T2 a cut-off reply (MAX_TOKENS) -> null, ONE log line with finish=MAX_TOKENS and token counts but never the text, nothing stored', async () => {
  const saved = [];
  stepSolution.__setPoolForTests({ query: async (sql, params) => {
    if (/^SELECT/i.test(sql)) return { rows: [] };
    if (/^INSERT/i.test(sql)) { saved.push(params[0]); return { rows: [] }; }
    return { rows: [] };
  } });
  try {
    await withEnv({}, async () => {
      const counts = {}; const cut = FIXTURE[0].text;
      const deps = stubDeps({ text: cut, finishReason: 'MAX_TOKENS', raw: { usageMetadata: { candidatesTokenCount: 700, thoughtsTokenCount: 1090 } } }, [], counts);
      const { r, lines } = await captureWarn(() => stepSolution.getOrCreateModelSolution(FIELDS, deps));
      assert.equal(r, null);
      assert.equal(saved.length, 0, 'saveSolution never called');
      const genLines = lines.filter((l) => l.startsWith('[scheme-gen]'));
      assert.equal(genLines.length, 1, 'exactly one [scheme-gen] line');
      assert.match(genLines[0], /finish=MAX_TOKENS/);
      assert.match(genLines[0], /candidates_tokens=700/);
      assert.match(genLines[0], /thoughts_tokens=1090/);
      assert.match(genLines[0], new RegExp('text_len=' + cut.length + '\\b'));
      assert.ok(!lines.some((l) => l.includes('Prime factor') || l.includes('"totalMarks"')), 'the model text is never logged');
      assert.equal(counts['scheme_gen.max_tokens'], 1);
      assert.equal(counts['scheme_gen.ok'], undefined);
    });
  } finally { stepSolution.__setPoolForTests(null); }
});

test('T2b a complete-but-unparseable reply counts parse_fail, and a thrown model call counts error and still rejects', async () => {
  await withEnv({}, async () => {
    const counts = {};
    const { r, lines } = await captureWarn(() => stepSolution.generateModelSolution(FIELDS, stubDeps({ text: 'sorry, I cannot', finishReason: 'STOP' }, [], counts)));
    assert.equal(r, null);
    assert.match(lines.find((l) => l.startsWith('[scheme-gen]')), /finish=STOP/);
    assert.equal(counts['scheme_gen.parse_fail'], 1);
    const deps = stubDeps(() => { throw new Error('boom'); }, [], counts);
    await assert.rejects(() => captureWarn(() => stepSolution.generateModelSolution(FIELDS, deps)), /boom/);
    assert.equal(counts['scheme_gen.error'], 1);
  });
});

test('T3 SCHEME_GEN_LEGACY=1 hands callGemini exactly the old config (no thinkingConfig, 1800)', () => withEnv({ SCHEME_GEN_LEGACY: '1', SCHEME_GEN_MAX_OUTPUT_TOKENS: '9999' }, async () => {
  const seen = [];
  await stepSolution.generateModelSolution(FIELDS, stubDeps({ text: GOOD, finishReason: 'STOP' }, seen));
  assert.deepEqual(seen, [{ temperature: 0.2, maxOutputTokens: 1800 }]);
  assert.ok(!('thinkingConfig' in seen[0]));
  // the kill switch keeps the new LOGGING: a failure under it is still reported, marked legacy=1
  const { r, lines } = await captureWarn(() => stepSolution.generateModelSolution(FIELDS, stubDeps({ text: FIXTURE[0].text, finishReason: 'MAX_TOKENS' })));
  assert.equal(r, null);
  assert.match(lines.find((l) => l.startsWith('[scheme-gen]')) || '', /finish=MAX_TOKENS.*legacy=1/);
}));

test('T4 every committed MAX_TOKENS scheme text from the eval runs parses to null and the generator reports it as max_tokens', async () => {
  assert.ok(FIXTURE.length >= 3);
  for (const f of FIXTURE) {
    assert.equal(f.finishReason, 'MAX_TOKENS');
    assert.equal(extractJsonObjectFromText(f.text), null, 'cut-off JSON from ' + f.source + ' is unusable');
    const counts = {};
    const { r, lines } = await captureWarn(() => stepSolution.generateModelSolution(FIELDS, stubDeps({ text: f.text, finishReason: 'MAX_TOKENS' }, [], counts)));
    assert.equal(r, null);
    assert.equal(counts['scheme_gen.max_tokens'], 1);
    assert.ok(lines.some((l) => /^\[scheme-gen\].*finish=MAX_TOKENS/.test(l)));
  }
});

// ── SCHEME-GEN-1 follow-up: part-marks rules in the generator prompt ──────────────────────────────────────────
const SCIENCE_FIELDS = { question: 'A kettle of power 750 W works on 220 V. Can a 3 A fuse be used? Give reason.', marks: 2, subject: 'Science', topic: 'Electricity', qType: 'short', section: 'B', isObjective: false };
const MCQ_FIELDS = { question: 'Which gas is evolved? (a) H2 (b) O2', marks: 1, subject: 'Science', topic: 'Acids', qType: 'mcq', section: 'A', isObjective: true, existingAnswer: '(a)', existingExplanation: 'Metal + acid gives hydrogen.' };
const GENETICS_FIELDS = { question: 'Cross tall and dwarf pea plants. Give phenotypic ratio [1½] and genotypic ratio [1½].', marks: 3, subject: 'Science', topic: 'Heredity', qType: 'short', section: 'C', isObjective: false, existingAnswer: '3:1; 1:2:1' };
// sha256 of the FULL prompt text the trunk generator (66ffe1f7) builds for FIELDS, SCIENCE_FIELDS, MCQ_FIELDS, GENETICS_FIELDS.
const TRUNK_PROMPT_SHA256 = [
  '757ac6edc3904d00a7d6826be5d3e8efdeea85f96befedd3d49ba88d12032712',
  '634cd24c3d0761cb2d8f8659a4d6e747e3342400b062a78104e75878d069aa5d',
  'f096cd970e0ba1ed02fd267421a5321ff1c64e177f5d058c9ffb4037c39a3ed0',
  '68d7288f408945f39b559b6bb16ced6c228e3aa204841bd418e2afcf4aeae27e',
];
async function promptFor(fields) {
  let text = '';
  const deps = stubDeps({ text: GOOD, finishReason: 'STOP' });
  deps.callGemini = async (_m, contents) => { text = contents[0].parts[0].text; return { text: GOOD, finishReason: 'STOP' }; };
  await stepSolution.generateModelSolution(fields, deps);
  return text;
}
const sha = (t) => require('node:crypto').createHash('sha256').update(t).digest('hex');

test('T5 rules a-d: part-marks rule (all non-objective), Science-only marks-to-asked-items and decision rules, and the zinc displacement example are in the prompt (SCHEME-SCOPE-1 off: the trunk examples)', () => withEnv({ SCHEME_SCOPE_1_DISABLED: '1' }, async () => {
  const sci = await promptFor(SCIENCE_FIELDS);
  assert.ok(sci.includes('13. If the question prints marks for its parts (e.g. "[1½]", "(1 mark)", "[2]", "1 mark"), the steps for each part MUST sum to exactly that part\'s printed marks; never move marks to working the question does not ask for.'));
  assert.ok(sci.includes('14. Marks go to what the question explicitly asks for (each asked value, ratio, decision, reason). Working the question does not ask for (for example a cross or Punnett diagram) earns at most 0.5. In a numerical, the correct formula still earns 0.5 and correct substitution/calculation steps earn their usual credit.'));
  assert.ok(sci.includes('15. For "Can/Should/Is ... ? Give reason" questions, the decision plus the reason together carry at least half the marks; each supporting calculated value carries at most 0.5.'));
  assert.ok(sci.includes('Can zinc displace iron from iron sulphate solution? Give reason.'));
  assert.ok(sci.includes('Zn(s) + FeSO₄(aq) → ZnSO₄(aq) + Fe(s).'), 'example equation carries state symbols (rule 6)');
  assert.ok(!/kettle/i.test(sci.split('RESPOND with')[0].replace(SCIENCE_FIELDS.question, '')), 'the example is not the golden CP04-Q03 kettle/fuse scenario');
  assert.match(sci, /Step 1: desc="Stating the positions in the reactivity series"[^\n]*marks=0\.5\nStep 2: desc="Stating the decision"[^\n]*marks=0\.5\nStep 3: desc="Giving the reason"[^\n]*marks=1\n/);
  assert.ok(sci.includes('name the type of reaction when iron reacts'), 'the Fe example now asks for the reaction type it awards a step for');
  const maths = await promptFor(FIELDS);
  assert.ok(maths.includes('13. If the question prints marks for its parts'));
  assert.ok(!maths.includes('14. Marks go to what') && !maths.includes('15. For "Can/Should/Is'), 'Maths method-step marking is untouched by 14/15');
  const mcq = await promptFor(MCQ_FIELDS);
  assert.ok(!/\n1[345]\. /.test(mcq), 'objective questions get none of the new rules');
  assert.equal(sha(mcq), TRUNK_PROMPT_SHA256[2], 'the objective prompt is byte-identical to trunk');
}));

test('T6 SCHEME_GEN_LEGACY=1 -> the prompt is byte-identical to trunk 66ffe1f7 (4 shapes); default differs only where intended', async () => {
  const shapes = [FIELDS, SCIENCE_FIELDS, MCQ_FIELDS, GENETICS_FIELDS];
  await withEnv({ SCHEME_GEN_LEGACY: '1' }, async () => {
    for (let i = 0; i < shapes.length; i++) assert.equal(sha(await promptFor(shapes[i])), TRUNK_PROMPT_SHA256[i], 'legacy prompt #' + i + ' == trunk');
  });
  await withEnv({}, async () => {
    for (const i of [0, 1, 3]) assert.notEqual(sha(await promptFor(shapes[i])), TRUNK_PROMPT_SHA256[i], 'default prompt #' + i + ' carries the new rules');
  });
});

test('T7 a rejected thinking budget (HTTP 400) retries ONCE without thinkingConfig, logs and counts; other errors do not retry', () => withEnv({}, async () => {
  const seen = []; const counts = {}; let n = 0;
  const deps = stubDeps(() => {
    n++;
    if (n === 1) { const e = new Error('Invalid thinking budget for this model'); e.status = 400; throw e; }
    return { text: GOOD, finishReason: 'STOP' };
  }, seen, counts);
  const { r, lines } = await captureWarn(() => stepSolution.generateModelSolution(FIELDS, deps));
  assert.ok(r && r.solution.steps.length === 3);
  assert.equal(seen.length, 2);
  assert.ok(seen[0].thinkingConfig, 'first attempt carries the thinking budget');
  assert.equal(seen[1].thinkingConfig, undefined, 'retry has no thinkingConfig');
  assert.equal(seen[1].maxOutputTokens, seen[0].maxOutputTokens);
  assert.equal(counts['scheme_gen.thinking_retry'], 1);
  assert.equal(lines.filter((l) => l === '[scheme-gen] thinking rejected, retried without').length, 1);
  // a 400 that is not about thinking, and a 500, are not retried
  for (const [status, msg] of [[400, 'bad request: malformed contents'], [500, 'thinking service down']]) {
    const seen2 = []; const c2 = {};
    const d2 = stubDeps(() => { const e = new Error(msg); e.status = status; throw e; }, seen2, c2);
    await captureWarn(() => assert.rejects(() => stepSolution.generateModelSolution(FIELDS, d2)));
    assert.equal(seen2.length, 1); assert.equal(c2['scheme_gen.thinking_retry'], undefined); assert.equal(c2['scheme_gen.error'], 1);
  }
  // if the retry itself fails, that error surfaces (counted once as error)
  const seen3 = []; const c3 = {};
  const d3 = stubDeps(() => { const e = new Error('thinking budget rejected'); e.status = 400; throw e; }, seen3, c3);
  await captureWarn(() => assert.rejects(() => stepSolution.generateModelSolution(FIELDS, d3)));
  assert.equal(seen3.length, 2); assert.equal(c3['scheme_gen.error'], 1);
}));

test('T7b legacy config has no thinkingConfig, so a 400 about thinking is never retried', () => withEnv({ SCHEME_GEN_LEGACY: '1' }, async () => {
  const seen = []; const counts = {};
  const d = stubDeps(() => { const e = new Error('thinking budget'); e.status = 400; throw e; }, seen, counts);
  await captureWarn(() => assert.rejects(() => stepSolution.generateModelSolution(FIELDS, d)));
  assert.equal(seen.length, 1); assert.equal(counts['scheme_gen.thinking_retry'], undefined);
}));

// ── SCHEME-SCOPE-1 (owner 9 Dec 2026): Science value points follow the question's marks and the items it asks ─────────────
// Live defect: "Where do plants get each of the raw materials required for photosynthesis?" [2] was generated as
// 0.5 CO2 + 0.5 water + 1.0 "sunlight AND chlorophyll", and the grader docked that lumped point for detail never asked.
const Q15_FIELDS = { question: 'Where do plants get each of the raw materials required for photosynthesis?', marks: 2, subject: 'Science', topic: 'Life Processes', qType: '', section: '', isObjective: false };
// sha256 of the FULL prompt the trunk generator (04aeb6a3) builds for FIELDS, SCIENCE_FIELDS, GENETICS_FIELDS, Q15_FIELDS.
const TRUNK_04AEB6A3_PROMPT_SHA256 = [
  '99c7ed5030cef8a47d2908efbaf050e38cd4c23598040e00430f5211d7804171',
  '08bcf1c502f7113832d5b9727aecb4408bae923a3fe949ff0b658639ebc408a8',
  'bf6f312e6f10644ec154df4c5476b9e82e71e3523dfd21ce27a4a6924a0768b9',
  'fc7f3cde0235aa9c94748b4868a620e7f30deda254b5626f1ebe962852b1f42e',
];
const RULE_12_VALUE_POINTS = '12. Value points follow the question\'s MARKS and the items it asks for, as in CBSE marking schemes. ' +
  'Each separately asked item gets its OWN point, and the points sum to the total marks. ' +
  'Typical shapes: 1 mark = one item; 2 marks = two 1-mark items, or 0.5-mark points one per item when it asks for more items (for example 1 + 0.5 + 0.5); ' +
  '3 marks = three; 4-mark case = the marks printed for each part; 5 marks = five. ' +
  'A point may be split into 0.5 halves where CBSE marks them separately: balanced equation 0.5 + state symbols/conditions 0.5; ' +
  'diagram 0.5–1 + labels 0.5 each; formula 0.5 + substitution + answer with unit 0.5. ' +
  'NEVER lump two separately asked items into one point. ' +
  'A question worth 1 mark (and any MCQ, assertion-reason or other objective item) gets ONE value point of 1 mark, never 0.5 splits: ' +
  'the 0.5 splits above apply only to questions of 2 marks or more.';
const RULE_16_ASKED_ONLY = '16. Each point asks ONLY for what the question asks. A point is earned by what a full-marks CBSE answer of this mark value writes for that item; ' +
  'NEVER require detail the question does not ask for (for example where a source comes from, the organelle or location of a process, or an example) unless the question asks for it, ' +
  'and add a chemical equation only when the question asks for one or asks what happens in a reaction. ' +
  'The "working" of a point states the answer that earns it and adds no further fact a student would have to write; rule 8 never adds requirements to a point.';
const SCOPE_KEYS = ['SCHEME_SCOPE_1_DISABLED', 'SCHEME_GEN_LEGACY'];
function withScopeEnv(env, fn) {
  const saved = {}; for (const k of SCOPE_KEYS) { saved[k] = process.env[k]; delete process.env[k]; }
  Object.assign(process.env, env);
  const restore = () => { for (const k of SCOPE_KEYS) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } };
  return Promise.resolve().then(fn).then((r) => { restore(); return r; }, (e) => { restore(); throw e; });
}

test('SS1 Science non-objective prompt carries the marks-dependent value-point rule 12, the asked-only rule 16 and the 4 x 0.5 example', () => withScopeEnv({}, async () => {
  for (const f of [Q15_FIELDS, SCIENCE_FIELDS, GENETICS_FIELDS]) {
    const p = await promptFor(f);
    assert.ok(p.includes('\n' + RULE_12_VALUE_POINTS + '\n13. '), 'rule 12 (value points) replaces the step-count rule, before rule 13');
    assert.ok(!p.includes('12. Total steps:'), 'the old step-count rule 12 is gone for Science');
    assert.ok(p.endsWith('\n' + RULE_16_ASKED_ONLY), 'rule 16 is the last rule');
    assert.ok(p.includes('15. For "Can/Should/Is'), 'rules 13-15 are kept');
    assert.match(p, /Step 1: desc="Function of salivary amylase"[^\n]*marks=0\.5\nStep 2: desc="Function of hydrochloric acid"[^\n]*marks=0\.5\nStep 3: desc="Function of bile juice"[^\n]*marks=0\.5\nStep 4: desc="Function of villi"[^\n]*marks=0\.5\n/);
  }
  // review item C: the worked examples obey rule 12 themselves (no unasked reactivity-series point, no unasked equation)
  const sci = await promptFor(SCIENCE_FIELDS);
  assert.match(sci, /Step 1: desc="Balanced chemical equation"[^\n]*marks=0\.5\nStep 2: desc="State symbols"[^\n]*marks=0\.5\nStep 3: desc="Type of reaction", working="Displacement reaction\.", marks=1\n/);
  assert.match(sci, /Give reason\." ---\nStep 1: desc="Stating the decision"[^\n]*marks=1\nStep 2: desc="Giving the reason", working="Zinc is more reactive than iron\.", marks=1\n/);
  assert.ok(!sci.includes('positions in the reactivity series') && !sci.includes('Zn(s) + FeSO'), 'the unasked point and equation are gone');
  const q15 = await promptFor(Q15_FIELDS);
  assert.ok(!/photosynthesis|stomata|chlorophyll/i.test(q15.split('RESPOND with')[0].replace(Q15_FIELDS.question, '')), 'no example is the live defect question');
}));

test('SS2 Maths and objective prompts are byte-identical to trunk 04aeb6a3 (the change is Science-subjective only)', () => withScopeEnv({}, async () => {
  assert.equal(sha(await promptFor(FIELDS)), TRUNK_04AEB6A3_PROMPT_SHA256[0]);
  assert.equal(sha(await promptFor(MCQ_FIELDS)), TRUNK_PROMPT_SHA256[2]);
  const nonScience = await promptFor({ ...Q15_FIELDS, subject: 'English' });
  assert.ok(!nonScience.includes(RULE_12_VALUE_POINTS) && !nonScience.includes('16. Each point'), 'only a Science subject gets the new rules');
}));

test('SS3 SCHEME_SCOPE_1_DISABLED=1 -> every prompt byte-identical to trunk 04aeb6a3; SCHEME_GEN_LEGACY=1 still gives the 66ffe1f7 prompt', async () => {
  const shapes = [FIELDS, SCIENCE_FIELDS, GENETICS_FIELDS, Q15_FIELDS];
  for (const v of ['1', 'true', 'ON']) {
    await withScopeEnv({ SCHEME_SCOPE_1_DISABLED: v }, async () => {
      for (let i = 0; i < shapes.length; i++) assert.equal(sha(await promptFor(shapes[i])), TRUNK_04AEB6A3_PROMPT_SHA256[i], 'kill switch ' + v + ' prompt #' + i);
    });
  }
  await withScopeEnv({ SCHEME_GEN_LEGACY: '1' }, async () => {
    assert.equal(sha(await promptFor(SCIENCE_FIELDS)), TRUNK_PROMPT_SHA256[1]);
    assert.ok(!(await promptFor(Q15_FIELDS)).includes('16. Each point'));
  });
  await withScopeEnv({}, async () => {
    for (const i of [1, 2, 3]) assert.notEqual(sha(await promptFor(shapes[i])), TRUNK_04AEB6A3_PROMPT_SHA256[i]);
  });
});

test('SS4 cache key: v5 by default; v4 (the pre-fix rows) under either kill switch; read at call time', () => withScopeEnv({}, async () => {
  const crypto = require('node:crypto');
  const h = (v) => crypto.createHash('sha256').update(v + '|solve x|3').digest('hex');
  assert.equal(stepSolution.activeCacheVersion(), 'v5');
  assert.equal(stepSolution.computeQuestionHash('Solve x', 3), h('v5'));
  process.env.SCHEME_SCOPE_1_DISABLED = '1';
  assert.equal(stepSolution.activeCacheVersion(), 'v4');
  assert.equal(stepSolution.computeQuestionHash('Solve x', 3), h('v4'));
  delete process.env.SCHEME_SCOPE_1_DISABLED;
  process.env.SCHEME_GEN_LEGACY = '1';
  assert.equal(stepSolution.computeQuestionHash('Solve x', 3), h('v4'));
  delete process.env.SCHEME_GEN_LEGACY;
  assert.equal(stepSolution.computeQuestionHash('Solve x', 3), h('v5'));
}));

test('SS5 a v4 row is never served under v5: the generator runs and the new scheme is stored under the v5 key only', () => withScopeEnv({}, async () => {
  const crypto = require('node:crypto');
  const norm = stepSolution.normalizeQuestionForKey(Q15_FIELDS.question);
  const v4 = crypto.createHash('sha256').update('v4|' + norm + '|2').digest('hex');
  const v5 = crypto.createHash('sha256').update('v5|' + norm + '|2').digest('hex');
  const rows = new Map([[v4, { totalMarks: 2, steps: [{ description: 'CO2', working: 'air', marks: 0.5 }, { description: 'water', working: 'soil', marks: 0.5 }, { description: 'Source of sunlight and chlorophyll', working: 'Sun; chloroplasts', marks: 1 }] }]]);
  stepSolution.__setPoolForTests({ query: async (sql, params) => {
    if (/^SELECT/i.test(sql)) return { rows: rows.has(params[0]) ? [{ solution_json: rows.get(params[0]) }] : [] };
    if (/^INSERT/i.test(sql)) { if (!rows.has(params[0])) rows.set(params[0], JSON.parse(params[1])); return { rows: [] }; }
    return { rows: [] };
  } });
  try {
    const FOUR = JSON.stringify({ totalMarks: 2, steps: [
      { description: 'Source of carbon dioxide', working: 'From the air, through stomata.', marks: 0.5 },
      { description: 'Source of water', working: 'From the soil, absorbed by roots.', marks: 0.5 },
      { description: 'Source of minerals', working: 'From the soil, absorbed by roots.', marks: 0.5 },
      { description: 'Source of light energy', working: 'Sunlight.', marks: 0.5 }], commonMistakes: [], examTip: 'x' });
    let calls = 0;
    const deps = stubDeps(() => { calls++; return { text: FOUR, finishReason: 'STOP' }; });
    const r = await stepSolution.getOrCreateModelSolution(Q15_FIELDS, deps);
    assert.equal(calls, 1, 'the v4 row is not a hit: the scheme is regenerated');
    assert.equal(r.fromCache, false);
    assert.equal(r.hash, v5);
    assert.deepEqual(r.schemeSteps.map((s) => s.match(/\[(\S+) marks?\]$/)[1]), ['0.5', '0.5', '0.5', '0.5']);
    assert.ok(rows.has(v5) && rows.has(v4), 'v5 written; the v4 row is left untouched (never deleted)');
    // kill switch -> the v4 row is served again, no generation
    process.env.SCHEME_SCOPE_1_DISABLED = '1';
    const back = await stepSolution.getOrCreateModelSolution(Q15_FIELDS, deps);
    delete process.env.SCHEME_SCOPE_1_DISABLED;
    assert.equal(calls, 1); assert.equal(back.fromCache, true); assert.equal(back.hash, v4);
  } finally { stepSolution.__setPoolForTests(null); }
}));

test('SS6 marks structures survive normalisation and the quality gate: 1 -> 1 point, 2 -> 4 x 0.5, 2 x 1 or 1 + 0.5 + 0.5, 3 -> 3 x 1, 4 case -> per part, 5 -> 5 x 1', () => withScopeEnv({}, async () => {
  const shapes = [[1, [1]], [2, [0.5, 0.5, 0.5, 0.5]], [2, [1, 1]], [2, [1, 0.5, 0.5]], [3, [1, 1, 1]], [3, [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]], [4, [1, 1, 1, 1]], [5, [1, 1, 1, 1, 1]]];
  for (const [marks, pts] of shapes) {
    const reply = JSON.stringify({ totalMarks: marks, steps: pts.map((m, i) => ({ stepNumber: i + 1, description: 'Item ' + (i + 1), working: 'Answer ' + (i + 1), marks: m })), commonMistakes: [], examTip: 't' });
    const gen = await stepSolution.generateModelSolution({ ...Q15_FIELDS, marks }, stubDeps({ text: reply, finishReason: 'STOP' }));
    assert.deepEqual(gen.solution.steps.map((s) => s.marks), pts, marks + '-mark ' + JSON.stringify(pts) + ' kept as generated');
    assert.equal(gen.solution.steps.reduce((a, s) => a + s.marks, 0), marks, 'sum equals the marks');
    if (marks >= 2) assert.deepEqual(stepSolution.validateSolutionQuality(gen.solution, marks, false), { ok: true, reasons: [] });
  }
  // the prompt states the structure for the question's own marks
  for (const [marks, phrase] of [[1, '1 mark = one item'], [2, '0.5-mark points one per item when it asks for more items (for example 1 + 0.5 + 0.5)'], [3, '3 marks = three'], [4, '4-mark case = the marks printed for each part'], [5, '5 marks = five']]) {
    const p = await promptFor({ ...Q15_FIELDS, marks });
    assert.ok(p.includes(phrase), marks + ' marks: ' + phrase);
    assert.ok(p.includes('The marks of all steps MUST sum to EXACTLY ' + marks + '\n'));
  }
}));

test('SS7 owner ruling 9 Dec: a 1-mark question is ONE 1-mark point — the wording is in rule 12, and a 0.5 + 0.5 reply is collapsed (Science only)', () => withScopeEnv({}, async () => {
  const ONE = { question: 'Write the balanced chemical equation, with state symbols, for the reaction of zinc with dilute sulphuric acid.', marks: 1, subject: 'Science', topic: 'Chemical Reactions', qType: '', section: '', isObjective: false };
  const p = await promptFor(ONE);
  assert.ok(p.includes('A question worth 1 mark (and any MCQ, assertion-reason or other objective item) gets ONE value point of 1 mark, never 0.5 splits: the 0.5 splits above apply only to questions of 2 marks or more.'));
  const split = JSON.stringify({ totalMarks: 1, steps: [
    { description: 'Balanced equation', working: 'Zn + H2SO4 -> ZnSO4 + H2', marks: 0.5 },
    { description: 'State symbols', working: 'Zn(s) + H2SO4(aq) -> ZnSO4(aq) + H2(g)', marks: 0.5 }], commonMistakes: [], examTip: 't' });
  const gen = await stepSolution.generateModelSolution(ONE, stubDeps({ text: split, finishReason: 'STOP' }));
  assert.deepEqual(gen.solution.steps, [{ stepNumber: 1, description: 'Balanced equation; State symbols', working: 'Zn + H2SO4 -> ZnSO4 + H2 Zn(s) + H2SO4(aq) -> ZnSO4(aq) + H2(g)', marks: 1 }]);
  const rendered = stepSolution.renderSolutionSchemeSteps(gen.solution);
  assert.equal(rendered.length, 1); assert.ok(rendered[0].endsWith(' [1 mark]'), 'the grader sees ONE 1-mark point');
  // a 2-mark question keeps its 0.5 splits
  const two = await stepSolution.generateModelSolution({ ...ONE, marks: 2 }, stubDeps({ text: JSON.stringify({ totalMarks: 2, steps: [
    { description: 'a', working: 'a', marks: 1 }, { description: 'b', working: 'b', marks: 0.5 }, { description: 'c', working: 'c', marks: 0.5 }] }), finishReason: 'STOP' }));
  assert.deepEqual(two.solution.steps.map((x) => x.marks), [1, 0.5, 0.5]);
  // kill switch -> the trunk behaviour (no collapse) and the trunk prompt
  process.env.SCHEME_SCOPE_1_DISABLED = '1';
  const off = await stepSolution.generateModelSolution(ONE, stubDeps({ text: split, finishReason: 'STOP' }));
  assert.ok(!(await promptFor(ONE)).includes('A question worth 1 mark'));
  delete process.env.SCHEME_SCOPE_1_DISABLED;
  assert.deepEqual(off.solution.steps.map((x) => x.marks), [0.5, 0.5]);
  // Maths is untouched (its prompt is pinned to trunk in SS2): no collapse either
  const maths = await stepSolution.generateModelSolution({ ...ONE, subject: 'Maths' }, stubDeps({ text: split, finishReason: 'STOP' }));
  assert.deepEqual(maths.solution.steps.map((x) => x.marks), [0.5, 0.5]);
}));
