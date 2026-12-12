'use strict';
// server/grading/gradingCost.test.cjs — GRADING-COST-1 (owner, 12 Dec 2026): cut the cost of grading a paper without
// changing a mark.
//   §K1 lever 1 — the explicit context cache of a paper's shared prefix (rulebook + document)
//   §K2 lever 2 — page subsets from the locate map (pageSubset.cjs)
// Stubbed model and cache: no network. Every section has a CONTROL (kill switch / fail-open) that must stay byte-identical.
//
// Run: node --test server/grading/gradingCost.test.cjs   (from lazytopper/)

const test = require('node:test');
const assert = require('node:assert/strict');
const { PDFDocument } = require('pdf-lib');

const { createGradingCore } = require('./core.cjs');
const S = require('./pageSubset.cjs');

function lenient(text) { try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch { return null; } }
const textOf = (contents) => contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
const isLocate = (call) => call.genConfig && call.genConfig.chunkKey === 'locate';
const isLook = (call) => call.genConfig && String(call.genConfig.chunkKey || '').startsWith('look2:');

async function pdfOf(pages) {
  const d = await PDFDocument.create();
  for (let i = 0; i < pages; i++) d.addPage([200 + i, 300]); // a distinct width per page, so a page can be recognised
  return Buffer.from(await d.save()).toString('base64');
}
async function widthsOf(b64) {
  const d = await PDFDocument.load(Buffer.from(b64, 'base64'));
  return d.getPages().map((p) => Math.round(p.getWidth()));
}
const docOf = (contents) => {
  for (const c of contents) for (const p of c.parts) if (p.inlineData) return p.inlineData;
  return null;
};

const Q = (n) => ({ qNumber: n, marks: 2, topic: 'Polynomials', topicLabel: 'Polynomials', questionText: 'Question ' + n + ': find the zeroes of x² − ' + n + 'x.', textAnswer: '' });
const PAPER = () => [Q(1), Q(2), Q(3), Q(4)];
const St = (work) => ({ description: 'Step', studentWork: work, status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null });
const numsOf = (call) => [...textOf(call.contents).matchAll(/^ {2}Q(\d+)\. \[/gm)].map((m) => Number(m[1]));
const gradeAll = (call, { notFound = [] } = {}) => {
  const nums = numsOf(call);
  return {
    pageInventory: [{ page: 1, questionsSeen: nums.filter((n) => !notFound.includes(n)).map((n) => ({ qNumber: n, firstLine: 'line ' + n })) }],
    unplacedAnswers: [],
    results: nums.map((n) => (notFound.includes(n) ? { qNumber: n, couldNotRead: true, note: 'not found on the uploaded pages' }
      : { qNumber: n, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: [St('line ' + n), St('done ' + n)], teacherNote: 'ok' })),
    summary: 'Summary.',
  };
};

/** A stub model + a stub explicit cache. `grade(call)` answers grading calls; `locate` the locate call. */
function stubs({ grade = gradeAll, locate = null, create = null } = {}) {
  const calls = [];
  const caches = { created: [], removed: [] };
  const callGemini = async (model, contents, genConfig) => {
    const call = { model, contents, genConfig };
    calls.push(call);
    let r = isLocate(call) ? (locate || new Error('no locate')) : grade(call, calls);
    if (typeof r === 'function') r = await r(call);
    if (r instanceof Error) throw r;
    return { text: JSON.stringify(r), raw: {} };
  };
  const geminiCache = {
    create: async (model, contents, cfg) => {
      caches.created.push({ model, contents, cfg, at: Date.now() });
      if (create) return create(model, contents, cfg);
      return { name: 'cachedContents/c' + caches.created.length, tokens: 20000 };
    },
    remove: async (name) => { caches.removed.push(name); return true; },
  };
  return { calls, caches, callGemini, geminiCache };
}
function core(m, deps = {}) {
  return createGradingCore({
    callGemini: m.callGemini, GEMINI_MODEL: 'gemini-3.8-flash', extractJsonObjectFromText: lenient,
    buildGeminiImagePart: ({ mimeType, base64 }) => ({ inlineData: { mimeType, data: base64 } }),
    makeFenceNonce: () => 'testnonce', telemetry: { increment: () => {} }, geminiCache: m.geminiCache, ...deps,
  });
}
const JOB = { wallMs: 60000, perCallMs: 30000, chunkQuestions: 2 };
async function withEnv(env, fn) {
  const keys = Object.keys(env);
  const before = keys.map((k) => process.env[k]);
  keys.forEach((k) => { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; });
  try { return await fn(); } finally { keys.forEach((k, i) => { if (before[i] === undefined) delete process.env[k]; else process.env[k] = before[i]; }); }
}
const OFF = { GRADING_LOCATE_DISABLED: '1', GRADING_DOC_CACHE_DISABLED: undefined, GRADING_PAGE_SUBSET_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: undefined };

/* ══ §K1 · the explicit cache ═══════════════════════════════════════════════════ */

test('§K1.1 ★ a chunked one-document paper: ONE cache of [rulebook, document]; every chunk sends only its own part and names the cache; prefix + part == the inline request', async () => {
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const base = await withEnv({ ...OFF, GRADING_DOC_CACHE_DISABLED: '1' }, async () => {
    const m = stubs();
    const out = await core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB });
    return { m, out };
  });
  assert.equal(base.m.caches.created.length, 0, 'kill switch: no cache');
  const got = await withEnv(OFF, async () => {
    const m = stubs();
    const out = await core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB });
    return { m, out };
  });
  assert.equal(got.m.caches.created.length, 1, 'one cache for the paper');
  const made = got.m.caches.created[0];
  assert.equal(made.model, 'gemini-3.8-flash');
  assert.equal(made.contents[0].parts.length, 2);
  assert.ok(made.contents[0].parts[0].text.includes('GRADING RULES:'), 'the rulebook');
  assert.equal(made.contents[0].parts[1].inlineData.data, DOC.imageBase64, 'the whole document');
  const g = got.m.calls;
  assert.equal(g.length, 2, 'two chunks');
  for (const c of g) {
    assert.equal(c.genConfig.cachedContent, 'cachedContents/c1');
    assert.equal(c.contents[0].parts.length, 1, 'only the chunk\'s own part is sent');
    assert.ok(!textOf(c.contents).includes('GRADING RULES:'));
    assert.equal(docOf(c.contents), null, 'the document is not resent');
  }
  // The model sees exactly the inline request: cached prefix + this call's part.
  base.m.calls.forEach((b, i) => {
    const same = got.m.calls.find((c) => c.genConfig.chunkKey === b.genConfig.chunkKey);
    assert.equal(JSON.stringify(made.contents[0].parts.concat(same.contents[0].parts)), JSON.stringify(b.contents[0].parts), 'chunk ' + b.genConfig.chunkKey);
  });
  assert.deepEqual(got.out.results.map((r) => r.marksAwarded), base.out.results.map((r) => r.marksAwarded));
  assert.deepEqual(got.m.caches.removed, ['cachedContents/c1'], 'the cache is deleted when the paper is done');
});

test('§K1.2 CONTROL: no cache dep, a failed create, a one-chunk paper, typed answers → no cache use and requests byte-identical to the kill switch', async () => {
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const runWith = (env, m, o = {}) => withEnv(env, () => core(m, o.deps).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB, ...(o.input || {}) }));
  const kill = stubs();
  await runWith({ ...OFF, GRADING_DOC_CACHE_DISABLED: '1' }, kill);
  const failing = stubs({ create: () => { throw Object.assign(new Error('too small'), { status: 400 }); } });
  const out = await runWith(OFF, failing);
  assert.equal(failing.caches.created.length, 1);
  assert.equal(failing.calls.length, kill.calls.length);
  failing.calls.forEach((c, i) => {
    assert.equal(JSON.stringify(c.contents), JSON.stringify(kill.calls[i].contents));
    assert.equal(c.genConfig.cachedContent, undefined);
  });
  assert.ok(out.results.every((r) => r.marksAwarded === 2));
  const noDep = stubs();
  noDep.geminiCache = undefined;
  await runWith(OFF, noDep, { deps: { geminiCache: undefined } });
  noDep.calls.forEach((c, i) => assert.equal(JSON.stringify(c.contents), JSON.stringify(kill.calls[i].contents)));
  const oneChunk = stubs();
  await runWith(OFF, oneChunk, { input: { jobTiming: { ...JOB, chunkQuestions: 8 } } });
  assert.equal(oneChunk.caches.created.length, 0, 'one chunk: nothing to share');
  const typed = stubs();
  await withEnv(OFF, () => core(typed).gradeSet({ questions: PAPER().map((q) => ({ ...q, textAnswer: 'x = 0' })), subject: 'Maths', label: '[t]', jobTiming: JOB }));
  assert.equal(typed.caches.created.length, 0, 'no document: no cache');
});

test('§K1.3 ★ a cache MISS (expired / deleted) is re-sent inline at once; the rest of the paper goes inline; marks unchanged', async () => {
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const miss = Object.assign(new Error('Gemini request failed: 403'), { status: 403, body: '{"error":{"code":403,"message":"CachedContent not found (or permission denied)"}}' });
  const m = stubs({ grade: (call) => (call.genConfig.cachedContent ? miss : gradeAll(call)) });
  const out = await withEnv(OFF, () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  assert.ok(out.results.every((r) => r.marksAwarded === 2), 'every question graded');
  const viaCache = m.calls.filter((c) => c.genConfig.cachedContent);
  const inline = m.calls.filter((c) => !c.genConfig.cachedContent);
  assert.ok(viaCache.length >= 1 && viaCache.length <= 2, 'at most one try per chunk in flight before the cache is marked dead');
  assert.equal(inline.length, 2, 'each chunk graded inline');
  for (const c of inline) assert.ok(textOf(c.contents).includes('GRADING RULES:') && docOf(c.contents));
  // CONTROL: any other error from a cached call is NOT treated as a miss (the ordinary retry path handles it).
  const http500 = Object.assign(new Error('boom'), { status: 500 });
  let n = 0;
  const m2 = stubs({ grade: (call) => (call.genConfig.cachedContent && (n += 1) === 1 ? http500 : gradeAll(call)) });
  const out2 = await withEnv(OFF, () => core(m2).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  assert.ok(out2.results.every((r) => r.marksAwarded === 2));
  assert.ok(m2.calls.filter((c) => c.genConfig.attempt === 2).every((c) => c.genConfig.cachedContent === 'cachedContents/c1'), 'the retry still reads the cache');
});

test('§K1.4 the cache is made for the model the calls are SENT to; a call on another model goes inline', async () => {
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const m = stubs();
  await withEnv(OFF, () => core(m, { GRADING_MODEL: 'gemini-3.8-flash', GRADING_MODE: 'router', GRADING_LIGHT_MODEL: 'gemini-2.5-flash' }).gradeSet({
    questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  for (const made of m.caches.created) {
    for (const c of m.calls.filter((x) => x.genConfig.cachedContent === 'cachedContents/c' + (m.caches.created.indexOf(made) + 1))) assert.equal(c.model, made.model);
  }
});

/* ══ §K1R · review #2104 notes ═════════════════════════════════════════════════════ */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test('§K1R.1 ★ note 1: the cache create runs IN PARALLEL with the locate step (not after it)', async () => {
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const LOC = { answers: [{ page: 1, labelAsWritten: '1)', firstLine: 'line 1', answersQuestion: 1 }] };
  let locateStart = 0;
  let locateEnd = 0;
  const m = stubs({ locate: async () => { locateStart = Date.now(); await sleep(400); locateEnd = Date.now(); return LOC; },
    create: async () => { await sleep(400); return { name: 'cachedContents/p1', tokens: 1 }; } });
  const t0 = Date.now();
  const out = await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined }, () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  assert.ok(out.results.every((r) => r.marksAwarded === 2));
  assert.equal(m.caches.created.length, 1);
  assert.ok(m.caches.created[0].at < locateEnd, 'the create started before the locate step finished');
  assert.ok(Date.now() - t0 < 750, 'locate 400 ms and create 400 ms overlap (took ' + (Date.now() - t0) + ' ms)');
  assert.ok(m.calls.filter((c) => !isLocate(c)).every((c) => c.genConfig.cachedContent === 'cachedContents/p1'));
  assert.ok(locateStart > 0);
});

test('§K1R.2 ★ note 1: a create slower than the cap is abandoned — the paper is graded INLINE, and the late cache is deleted', async () => {
  const { DOC_CACHE_CREATE_TIMEOUT_MS } = require('./core.cjs');
  assert.equal(DOC_CACHE_CREATE_TIMEOUT_MS, 4000);
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const m = stubs({ create: async (_m, _c, cfg) => { assert.equal(cfg.timeoutMs, 4000, 'the client aborts at the cap too'); await sleep(4300); return { name: 'cachedContents/late', tokens: 1 }; } });
  const t0 = Date.now();
  const out = await withEnv(OFF, () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  const took = Date.now() - t0;
  assert.ok(took >= 3900 && took < 4250, 'waited the cap, not the create (' + took + ' ms)');
  assert.ok(out.results.every((r) => r.marksAwarded === 2));
  for (const c of m.calls) {
    assert.equal(c.genConfig.cachedContent, undefined);
    assert.ok(textOf(c.contents).includes('GRADING RULES:') && docOf(c.contents), 'inline');
  }
  await sleep(500);
  assert.deepEqual(m.caches.removed, ['cachedContents/late'], 'the late cache is deleted, never used');
});

test('§K1R.3 note 1: the SYNCHRONOUS path (a chunked paper, no job) gets the cache too', async () => {
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const many = Array.from({ length: 12 }, (_, i) => Q(i + 1));
  const m = stubs();
  const out = await withEnv(OFF, () => core(m).gradeSet({ questions: many, document: DOC, subject: 'Maths', label: '[t]' }));
  assert.equal(out.ok, true);
  const g = m.calls;
  assert.ok(g.length >= 2, 'a chunked synchronous paper');
  assert.equal(m.caches.created.length, 1);
  assert.ok(g.every((c) => c.genConfig.cachedContent === 'cachedContents/c1'));
});

test('§K1R.4 note 2: the cache write is metered under the SAME workload class as the chunk calls that read it', async () => {
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const m = stubs();
  await withEnv(OFF, () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  const classes = new Set(m.calls.map((c) => c.genConfig.workloadClass));
  assert.equal(classes.size, 1);
  assert.equal(m.caches.created[0].cfg.workloadClass, [...classes][0]);
  assert.equal(m.caches.created[0].cfg.workloadClass, 'worksheet');
});

test('§K1R.5 ★ note 3: a model outside the explicit-cache allow-list never pays a create; its requests are byte-identical to the kill switch', async () => {
  const { explicitCacheSupported } = require('./core.cjs');
  for (const ok of ['gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-3-pro-preview']) assert.equal(explicitCacheSupported(ok), true, ok);
  for (const no of ['gemini-4-argon', 'gemini-4.0-flash', 'gemini-2.0-flash', 'test-model', '', null]) assert.equal(explicitCacheSupported(no), false, String(no));
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const kill = stubs();
  await withEnv({ ...OFF, GRADING_DOC_CACHE_DISABLED: '1' }, () => core(kill, { GEMINI_MODEL: 'gemini-4-argon' }).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  const m = stubs();
  await withEnv(OFF, () => core(m, { GEMINI_MODEL: 'gemini-4-argon' }).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  assert.equal(m.caches.created.length, 0, 'no create on an unsupported model');
  assert.equal(m.calls.length, kill.calls.length);
  m.calls.forEach((c, i) => assert.equal(JSON.stringify(c.contents), JSON.stringify(kill.calls[i].contents)));
});

/* ══ §K2 · page subsets ═══════════════════════════════════════════════════════════ */

test('§K2.0 ★ lever 2 is OFF by default: no env → no subset even with a full locate map; _ENABLED turns it on; _DISABLED wins', async () => {
  assert.equal(S.pageSubsetDisabled({}), true);
  assert.equal(S.pageSubsetDisabled({ GRADING_PAGE_SUBSET_ENABLED: '1' }), false);
  assert.equal(S.pageSubsetDisabled({ GRADING_PAGE_SUBSET_ENABLED: '1', GRADING_PAGE_SUBSET_DISABLED: 'true' }), true);
  const DOC = { imageBase64: await pdfOf(10), imageMimeType: 'application/pdf' };
  const m = stubs({ locate: LOCATE_ALL });
  await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: '1', GRADING_PAGE_SUBSET_ENABLED: undefined, GRADING_DOC_CACHE_DISABLED: '1' },
    () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  for (const c of m.calls.filter((x) => !isLocate(x))) assert.equal(docOf(c.contents).data, DOC.imageBase64);
});

test('§K2.1 pagesFor: located pages ±1, ascending; any unlocated question, a page out of range, or a subset that is the whole → null', () => {
  const map = new Map([[1, [{ page: 2, label: '1)', firstLine: 'a' }]], [2, [{ page: 5, label: null, firstLine: 'b' }, { page: 6, label: null, firstLine: 'c' }]], [3, []], [4, null]]);
  assert.deepEqual(S.pagesFor([Q(1)], map, 10), [1, 2, 3]);
  assert.deepEqual(S.pagesFor([Q(1), Q(2)], map, 10), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(S.pagesFor([Q(1), Q(3)], map, 10), null, 'located nowhere → whole document');
  assert.equal(S.pagesFor([Q(4)], map, 10), null, 'a repeated number (null) → whole document');
  assert.equal(S.pagesFor([Q(9)], map, 10), null, 'not in the map → whole document');
  assert.equal(S.pagesFor([Q(1)], map, 3), null, 'pages 1-3 of 3 is the whole document');
  assert.equal(S.pagesFor([Q(2)], new Map([[2, [{ page: 12 }]]]), 10), null, 'a page past the end → whole document');
  assert.equal(S.pagesFor([Q(1)], null, 10), null);
});

test('§K2.2 createPageSource: a subset PDF holds exactly the asked pages, built once; an image or an unreadable PDF → null', async () => {
  const src = S.createPageSource({ imageBase64: await pdfOf(6), imageMimeType: 'application/pdf' });
  assert.equal(await src.pageCount(), 6);
  const a = await src.subset([2, 3, 5]);
  assert.deepEqual(await widthsOf(a.document.imageBase64), [201, 202, 204]);
  assert.deepEqual(a.pages, [2, 3, 5]);
  assert.equal(a.total, 6);
  assert.equal(await src.subset([2, 3, 5]), a, 'memoised');
  assert.equal(await src.subset([1, 2, 3, 4, 5, 6]), null, 'the whole document is not a subset');
  assert.equal(await S.createPageSource({ imageBase64: 'abcd', imageMimeType: 'image/jpeg' }).pageCount(), null);
  assert.equal(await S.createPageSource({ imageBase64: 'bm90IGEgcGRm', imageMimeType: 'application/pdf' }).subset([1]), null);
  const re = S.renumberLocated(new Map([[1, [{ page: 5, label: 'x', firstLine: 'y' }, { page: 9, label: null, firstLine: 'z' }]]]), [4, 5, 6]);
  assert.deepEqual(re.get(1), [{ page: 2, label: 'x', firstLine: 'y' }, { page: null, label: null, firstLine: 'z' }]);
});

const LOCATE_ALL = { answers: [
  { page: 1, labelAsWritten: '1)', firstLine: 'line 1', answersQuestion: 1 },
  { page: 2, labelAsWritten: '2)', firstLine: 'line 2', answersQuestion: 2 },
  { page: 7, labelAsWritten: '3)', firstLine: 'line 3', answersQuestion: 3 },
  { page: 8, labelAsWritten: '4)', firstLine: 'line 4', answersQuestion: 4 },
] };

test('§K2.3 ★ with a locate map, each chunk gets ONLY its pages ±1 (renumbered hints, the PAGES sentence); the cache then holds the rulebook alone', async () => {
  const DOC = { imageBase64: await pdfOf(10), imageMimeType: 'application/pdf' };
  const m = stubs({ locate: LOCATE_ALL });
  const out = await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: '1' }, () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  assert.ok(out.results.every((r) => r.marksAwarded === 2));
  assert.equal(m.caches.created.length, 1);
  assert.equal(m.caches.created[0].contents[0].parts.length, 1, 'rulebook only');
  const g = m.calls.filter((c) => !isLocate(c));
  assert.equal(g.length, 2);
  const byChunk = Object.fromEntries(g.map((c) => [c.genConfig.chunkKey, c]));
  assert.deepEqual(await widthsOf(docOf(byChunk['q0+q1'].contents).data), [200, 201, 202], 'Q1 p1 + Q2 p2 → pages 1-3');
  assert.deepEqual(await widthsOf(docOf(byChunk['q2+q3'].contents).data), [205, 206, 207, 208], 'Q3 p7 + Q4 p8 → pages 6-9');
  const t = textOf(byChunk['q2+q3'].contents);
  assert.ok(t.includes('PAGES: the attached PDF holds only pages 6, 7, 8, 9 of the student\'s 10-page answer sheet'));
  assert.ok(t.includes('Q3 — located beforehand: the answer on page 2,'), 'page 7 is page 2 of this PDF');
  for (const c of g) assert.equal(c.genConfig.cachedContent, 'cachedContents/c1');
  // CONTROL: the kill switch → whole document, no PAGES sentence, cache holds the document too.
  const k = stubs({ locate: LOCATE_ALL });
  await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: '1', GRADING_PAGE_SUBSET_DISABLED: '1' }, () => core(k).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  assert.equal(k.caches.created[0].contents[0].parts.length, 2);
  for (const c of k.calls.filter((x) => !isLocate(x))) assert.ok(!textOf(c.contents).includes('PAGES: the attached PDF'));
});

test('§K2.4 ★ fail-open: a chunk with an unlocated question gets the WHOLE document; no locate map → no subsets at all', async () => {
  const DOC = { imageBase64: await pdfOf(10), imageMimeType: 'application/pdf' };
  const partial = { answers: LOCATE_ALL.answers.filter((a) => a.answersQuestion !== 4) };
  const m = stubs({ locate: partial });
  await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: '1', GRADING_DOC_CACHE_DISABLED: '1' }, () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  const byChunk = Object.fromEntries(m.calls.filter((c) => !isLocate(c)).map((c) => [c.genConfig.chunkKey, c]));
  assert.equal((await widthsOf(docOf(byChunk['q0+q1'].contents).data)).length, 3);
  assert.equal(docOf(byChunk['q2+q3'].contents).data, DOC.imageBase64, 'Q4 unlocated → whole document');
  const failed = stubs({ locate: new Error('locate down') });
  await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: '1', GRADING_DOC_CACHE_DISABLED: '1' }, () => core(failed).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  for (const c of failed.calls.filter((x) => !isLocate(x))) assert.equal(docOf(c.contents).data, DOC.imageBase64);
});

test('§K2.5 ★ a question its subset call did not find is looked for AGAIN on the WHOLE document (second look), even with no unplaced answer', async () => {
  const DOC = { imageBase64: await pdfOf(10), imageMimeType: 'application/pdf' };
  // The first reading (subset) misses Q3; the second look (whole document) finds it.
  const grade = (call) => (isLook(call)
    ? { pageInventory: [{ page: 9, questionsSeen: [{ qNumber: 3, firstLine: 'line 3' }] }], unplacedAnswers: [],
      results: [{ qNumber: 3, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: [St('line 3'), St('done 3')], teacherNote: 'ok' }], summary: 'S2.' }
    : gradeAll(call, { notFound: [3] }));
  const m = stubs({ locate: LOCATE_ALL, grade });
  const out = await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: '1', GRADING_DOC_CACHE_DISABLED: '1' }, () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  const look = m.calls.filter(isLook);
  assert.equal(look.length, 1, 'one second look');
  assert.equal(docOf(look[0].contents).data, DOC.imageBase64, 'the second look sees the whole sheet');
  assert.ok(!textOf(look[0].contents).includes('PAGES: the attached PDF'));
  assert.equal(out.results[2].marksAwarded, 2, 'Q3 rescued');
  // CONTROL: the same miss on the WHOLE document (subsets off) with no unplaced answer → no second look (G0 unchanged).
  const k = stubs({ locate: LOCATE_ALL, grade });
  await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: '1', GRADING_DOC_CACHE_DISABLED: '1', GRADING_PAGE_SUBSET_DISABLED: '1' }, () => core(k).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  assert.equal(k.calls.filter(isLook).length, 0);
});

test('§K2.6 the second look reads the explicit cache too (rulebook + whole document after it)', async () => {
  const DOC = { imageBase64: await pdfOf(10), imageMimeType: 'application/pdf' };
  const grade = (call) => (isLook(call)
    ? { pageInventory: [{ page: 9, questionsSeen: [{ qNumber: 3, firstLine: 'line 3' }] }], unplacedAnswers: [],
      results: [{ qNumber: 3, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: [St('line 3'), St('done 3')], teacherNote: 'ok' }], summary: 'S2.' }
    : gradeAll(call, { notFound: [3] }));
  const m = stubs({ locate: LOCATE_ALL, grade });
  await withEnv({ ...OFF, GRADING_LOCATE_DISABLED: undefined, GRADING_PAGE_SUBSET_ENABLED: '1' }, () => core(m).gradeSet({ questions: PAPER(), document: DOC, subject: 'Maths', label: '[t]', jobTiming: JOB }));
  const look = m.calls.filter(isLook)[0];
  assert.equal(look.genConfig.cachedContent, 'cachedContents/c1');
  assert.equal(look.contents[0].parts.length, 2, 'the whole document + the look\'s own part');
  assert.equal(docOf(look.contents).data, DOC.imageBase64);
});

/* ══ GRADING-COST-1 × C12-GRADER-CONSENSUS-2 · a consensus re-grade reads the paper's explicit cache ═══════════════════════════ */

test('§K1C.1 ★ a Class 12 one-document job paper: the consensus re-grade calls name the SAME explicit cache as the chunk calls (no resent document)', async () => {
  const DOC = { imageBase64: await pdfOf(4), imageMimeType: 'application/pdf' };
  const C12Q = (n) => ({ qNumber: n, marks: 5, topic: 'Integrals', topicLabel: 'Integrals', questionText: 'Question ' + n + ': evaluate the integral.', textAnswer: '', finalAnswer: 'x = 7', examClass: 12 });
  // Every reply: 5/5 with a final answer that MISMATCHES the key -> verify.cjs's key trigger (b) re-grades each 5-marker.
  const full = (call) => {
    const nums = numsOf(call);
    return { pageInventory: [{ page: 1, questionsSeen: nums.map((n) => ({ qNumber: n, firstLine: 'line ' + n })) }], unplacedAnswers: [],
      results: nums.map((n) => ({ qNumber: n, couldNotRead: false, addressesQuestion: 'yes', studentFinalAnswer: 'x = 9',
        annotatedSteps: [St('a'), St('b'), St('c'), St('d'), St('x = 9')], teacherNote: 'ok' })), summary: 'S.' };
  };
  const C12JOB = { wallMs: 180000, perCallMs: 120000, chunkQuestions: 2 };
  const got = await withEnv({ ...OFF, C12_CONSENSUS_DISABLED: undefined }, async () => {
    const m = stubs({ grade: full });
    await core(m).gradeSet({ questions: [C12Q(1), C12Q(2), C12Q(3), C12Q(4)], document: DOC, subject: 'Maths', label: '[t]', jobTiming: C12JOB });
    return m;
  });
  const cons = got.calls.filter((c) => /^c12cons[23]:/.test(String(c.genConfig.chunkKey || '')));
  const run1 = got.calls.filter((c) => !/^c12cons/.test(String(c.genConfig.chunkKey || '')) && !isLocate(c));
  assert.equal(got.caches.created.length, 1, 'one cache for the paper');
  assert.ok(run1.length >= 2 && run1.every((c) => c.genConfig.cachedContent === 'cachedContents/c1'), 'the chunk calls read the cache');
  assert.ok(cons.length > 0, 'the key trigger re-graded the 5-markers');
  for (const c of cons) {
    assert.equal(c.genConfig.cachedContent, 'cachedContents/c1', c.genConfig.chunkKey);
    assert.equal(c.genConfig.workloadClass, 'grade-consensus', 'still labelled (and metered) as consensus');
    assert.equal(docOf(c.contents), null, 'the document is not resent');
  }
});
