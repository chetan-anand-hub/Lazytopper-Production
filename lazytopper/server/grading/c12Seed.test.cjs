'use strict';
// C12-GRADER-RULES-1 (coordinator, --repeat 3 at 299b4898): a fixed `seed` on Class 12 GRADING calls only. geminiClient forwards
// `seed` only when the caller sets an integer; every other request body (Class 10 grading, tutor, detect …) is byte-identical.
// Zero network: fetch is stubbed.
const test = require('node:test');
const assert = require('node:assert/strict');
const { createGeminiClient } = require('../services/geminiClient.cjs');
const C = require('./c12Chunks.cjs');
const { createGradingCore } = require('./core.cjs');

const CFG = { GEMINI_API_KEY: 'test-key', HAS_REPLIT_PROXY: false, REPLIT_GEMINI_BASE_URL: '', REPLIT_GEMINI_API_KEY: '', DIRECT_GEMINI_API_KEY: 'test-key', GEMINI_TUTOR_MODEL: 'm', GEMINI_TIMEOUT_MS: 10000 };

async function bodiesOf(configs) {
  const original = globalThis.fetch;
  const bodies = [];
  globalThis.fetch = async (_url, opts) => {
    bodies.push(opts.body);
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ candidates: [{ content: { parts: [{ text: '{}' }] }, finishReason: 'STOP' }] }), text: async () => '{}' };
  };
  try {
    const client = createGeminiClient({ ...CFG, telemetry: { increment() {} } });
    for (const cfg of configs) await client.callGemini('m', [{ role: 'user', parts: [{ text: 'hi' }] }], cfg);
  } finally {
    globalThis.fetch = original;
  }
  return bodies;
}

test('geminiClient: `seed` reaches generationConfig ONLY when the caller sets an integer; otherwise the body is byte-identical', async () => {
  const base = { temperature: 0, maxOutputTokens: 100, responseMimeType: 'application/json', thinkingConfig: { thinkingBudget: 0 } };
  const [plain, undef, str, seeded] = await bodiesOf([base, { ...base, seed: undefined }, { ...base, seed: '7' }, { ...base, seed: 1212 }]);
  assert.equal(JSON.parse(plain).generationConfig.seed, undefined);
  assert.equal(undef, plain, 'seed: undefined → byte-identical body');
  assert.equal(str, plain, 'a non-integer seed is not forwarded');
  assert.equal(JSON.parse(seeded).generationConfig.seed, 1212);
  const rest = { ...JSON.parse(seeded).generationConfig }; delete rest.seed;
  assert.deepEqual(rest, JSON.parse(plain).generationConfig, 'seed is the ONLY addition');
});

test('core: a Class 12 grading call carries the fixed seed; a Class 10 call\'s config has no seed key at all', async () => {
  const run = async (examClass) => {
    const cfgs = [];
    const core = createGradingCore({
      callGemini: async (_m, contents, cfg) => {
        cfgs.push(cfg);
        const nums = [...JSON.stringify(contents).matchAll(/ {2}Q(\d+)\. \[/g)].map((m) => Number(m[1]));
        return { text: JSON.stringify({ results: nums.map((n) => ({ qNumber: n, couldNotRead: true })) }), raw: {} };
      },
      GEMINI_MODEL: 'stub', extractJsonObjectFromText: (t) => JSON.parse(t), buildGeminiImagePart: () => ({}), makeFenceNonce: () => 'n',
    });
    const questions = [3, 5].map((m, i) => ({ qNumber: i + 1, marks: m, questionText: 'Q' + (i + 1), textAnswer: 'x', ...(examClass ? { examClass } : {}) }));
    await core.gradeSet({ questions, uploadByNumber: new Map(), document: null, subject: 'Maths', acceptsV2: true });
    return cfgs;
  };
  const c12 = await run(12);
  assert.ok(c12.length > 0 && c12.every((cfg) => cfg.seed === C.C12_GRADING_SEED));
  const c10 = await run(undefined);
  assert.ok(c10.length > 0 && c10.every((cfg) => !('seed' in cfg)));
});
