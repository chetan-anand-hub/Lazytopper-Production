'use strict';
// C12-GRADER-RULES-1 (coordinator, live eval of ae97ef37): Class 12 papers are chunked by MARKS (≤ 15 per call); Class 10 unchanged.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./c12Chunks.cjs');
const { planChunks } = require('./core.cjs');

const qs = (marks, extra = {}) => marks.map((m, i) => ({ qNumber: i + 1, marks: m, questionText: 'Q' + (i + 1), ...extra }));
const sum = (c) => c.reduce((s, q) => s + q.marks, 0);

test('a Class 12 Full Mock\'s 18 subjective questions (60 marks: 5×2, 6×3, 4×5, 3×4) → chunks of ≤ 15 marks, request order kept', () => {
  const paper = qs([2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 4, 4, 4], { examClass: 12 });
  const plan = C.planChunksByMarks(paper, { maxQuestions: 8 });
  assert.deepEqual(plan.map(sum), [13, 15, 15, 13, 4]);
  assert.ok(plan.every((c) => sum(c) <= C.C12_CHUNK_MAX_MARKS && c.length <= 8));
  assert.deepEqual(plan.flat().map((q) => q.qNumber), paper.map((q) => q.qNumber));
  assert.equal(C.C12_CHUNK_MAX_MARKS, 15, 'the cap comes from the live measurement (c12Chunks.cjs): change it only with a new one');
});

test('the live sheet (3, 3, 3, 5, 5 = 19 marks; 95.2 s in one call) is split; a question above the cap goes alone; duplicate numbers never share', () => {
  assert.deepEqual(C.planChunksByMarks(qs([3, 3, 3, 5, 5])).map(sum), [14, 5]);
  assert.deepEqual(C.planChunksByMarks(qs([20, 2])).map(sum), [20, 2]);
  const dup = [{ qNumber: 1, marks: 1 }, { qNumber: 1, marks: 1 }];
  assert.equal(C.planChunksByMarks(dup).length, 2);
  assert.deepEqual(C.planChunksByMarks(qs(Array(12).fill(1)), { maxQuestions: 8 }).map((c) => c.length), [8, 4]);
});

test('the core uses the marks plan ONLY for a Class 12 group; a Class 10 paper is planned by count exactly as before', async () => {
  const { createGradingCore } = require('./core.cjs');
  const run = async (examClass) => {
    const sizes = [];
    const core = createGradingCore({
      callGemini: async (_m, contents) => {
        const text = JSON.stringify(contents);
        const nums = [...text.matchAll(/ {2}Q(\d+)\. \[/g)].map((m) => Number(m[1]));
        sizes.push(nums.length);
        return { text: JSON.stringify({ results: nums.map((n) => ({ qNumber: n, couldNotRead: true })) }), raw: {} };
      },
      GEMINI_MODEL: 'stub', extractJsonObjectFromText: (t) => JSON.parse(t), buildGeminiImagePart: () => ({}), makeFenceNonce: () => 'n',
    });
    const questions = qs([3, 3, 3, 5, 5], examClass ? { examClass } : {}).map((q) => ({ ...q, textAnswer: 'x' }));
    await core.gradeSet({ questions, uploadByNumber: new Map(), document: null, subject: 'Maths', acceptsV2: true });
    return sizes.sort();
  };
  assert.deepEqual(await run(12), [1, 4], 'Class 12: 19 marks → 3+3+3+5 (14) and 5');
  assert.deepEqual(await run(undefined), [5], 'Class 10: a 5-question paper is ONE call, as before');
  assert.deepEqual(planChunks(qs([3, 3, 3, 5, 5]), 3).map((c) => c.length), [3, 2], 'planChunks itself is unchanged');
});
