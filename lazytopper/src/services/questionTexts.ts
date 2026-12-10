// src/services/questionTexts.ts — DURABLE-CI-1: moved byte-for-byte from sessionRecords.ts (which re-exports it), so the grading
// server's durable Answer Checker record bounds the stored question texts exactly as the page does. PURE.

/** Bounds for `questionTexts`: a payload doc stays small however long the detected paper is. */
const QUESTION_TEXT_MAX_CHARS = 4000;
const QUESTION_TEXT_MAX_COUNT = 60;

/** Pure: normalise detected question texts (one per result row) into the stored shape; undefined when none. */
export function boundedQuestionTexts(texts: ReadonlyArray<string | null | undefined>): string[] | undefined {
  const out = texts.slice(0, QUESTION_TEXT_MAX_COUNT).map((t) => (typeof t === "string" ? t.trim().slice(0, QUESTION_TEXT_MAX_CHARS) : ""));
  return out.some(Boolean) ? out : undefined;
}
