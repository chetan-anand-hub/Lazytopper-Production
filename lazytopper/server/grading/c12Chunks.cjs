'use strict';
// server/grading/c12Chunks.cjs — C12-GRADER-RULES-1 (coordinator, live eval of ae97ef37, 12 Dec 2026). CLASS 12 ONLY: a Class 12 paper
// is cut into model calls by MARKS, not by question count. core.cjs uses this only when a routed group carries examClass 12 (stamped
// server-side); every other paper keeps planChunks exactly as before.
//
// WHY 15 MARKS. Measured live on the job path: one call grading a real 5-question Class 12 sheet (3 + 3 + 3 + 5 + 5 = 19 marks) took
// 95.2 s of its 120 s per-call cap (6,389 thinking + 7,364 output tokens) — about 5 s per mark, ~19 s per 3–5-mark question. The job
// plan's 8 questions per call would put four 5-markers and four 4-markers (36 marks, ~180 s) in one call: a certain timeout. At most
// 15 marks per call predicts ~75 s, leaving ~45 s (≈37%) of the 120 s cap for variance; 20 marks (~100 s) would leave too little.
// All chunks run in parallel, as today, so the paper's time is its slowest chunk.
//
// Rollback without a revert: GRADER_C12_CHUNK_DISABLED=1 at process start → a Class 12 paper is chunked by count again.

const C12_CHUNK_MAX_MARKS = 15;
const C12_CHUNK_OFF = process.env.GRADER_C12_CHUNK_DISABLED === '1';

// The fixed sampling seed of every Class 12 GRADING call (core.cjs genConfig → geminiClient buildBody `seed`). Live --repeat 3 at
// 299b4898 (temperature already 0): a 5-mark question scored 2.5 / 3.5 / 2.5. A pinned seed removes the sampling part of that spread.
// Rollback without a revert: GRADER_C12_SEED_DISABLED=1 at process start.
const C12_GRADING_SEED = 1212;
const C12_SEED_OFF = process.env.GRADER_C12_SEED_DISABLED === '1';

const marksOf = (q) => (Number(q && q.marks) > 0 ? Number(q.marks) : 1);

/**
 * Split `questions` (request order kept) into chunks of at most `maxMarks` marks and at most `maxQuestions` questions. A question worth
 * more than `maxMarks` goes alone. Two questions with the SAME printed number never share a chunk (as planChunks), so a chunk's reply,
 * keyed by qNumber, is never ambiguous.
 */
function planChunksByMarks(questions, { maxMarks = C12_CHUNK_MAX_MARKS, maxQuestions = Infinity } = {}) {
  const out = [];
  let cur = [];
  let sum = 0;
  const cap = Math.max(1, Number(maxQuestions) || Infinity);
  for (const q of questions || []) {
    const m = marksOf(q);
    const dup = cur.some((x) => Number(x.qNumber) === Number(q.qNumber));
    if (cur.length > 0 && (sum + m > maxMarks || cur.length >= cap || dup)) {
      out.push(cur);
      cur = [];
      sum = 0;
    }
    cur.push(q);
    sum += m;
  }
  if (cur.length) out.push(cur);
  return out;
}

const isClass12Group = (questions) => (questions || []).some((q) => q && q.examClass === 12);

module.exports = { planChunksByMarks, isClass12Group, marksOf, C12_CHUNK_MAX_MARKS, C12_CHUNK_OFF, C12_GRADING_SEED, C12_SEED_OFF };
