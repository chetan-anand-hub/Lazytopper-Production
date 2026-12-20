/**
 * REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41 IST) — "I didn't answer this — show the answer".
 *
 * A question of a multi-question paper whose answer was never marked (not found on the pages, could not be read, an answer to
 * another question, not marked yet) can be given up by the student. After a confirm ("You won't be able to upload an answer
 * for this question afterwards."), the question becomes "Not attempted · 0 / N" — FINAL, in the paper's total — and its model
 * answer is shown on screen and on the graded sheet. The reveal is recorded on the SERVER first (POST /api/reveal-answer,
 * server/services/revealedAnswers.cjs), which from then on refuses to mark that question of that paper; only then does the
 * page change the row and save it through the surface's own save path (device cache + the session record + its per-question
 * payload, synced to the cloud).
 *
 * Never a mistake (Mistake Intelligence gets no entry: the row is not attempted), never a paid check.
 *
 * Kill switch: VITE_REVEAL_ANSWER_DISABLED=1 hides the button (the server has its own, REVEAL_ANSWER_DISABLED).
 */
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { isGradedQuestion, notGradedReasonOf, objectiveMarksLost, withEffectiveCounts } from "./mistakeDisplay";

import { AWAITING_UPLOAD_NOTE, REVEALED_NOTE, isRevealedRow, type RevealedModel } from "./revealAnswerCopy";

export * from "./revealAnswerCopy";

/** VITE_REVEAL_ANSWER_DISABLED=1 restores today's behaviour (no button). */
export function isRevealAnswerDisabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_REVEAL_ANSWER_DISABLED;
    return /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return false;
  }
}

/**
 * A row the student may reveal: a question NOT YET GRADED - not marked (could not be read / an answer to another question / an
 * unread option / not graded) or awaiting its sheet. SCORECARD-HONEST-1 (owner ruling 10 Dec 2026, R2 "Remove them"): a row that is
 * already "Not attempted · 0" - not found on the pages, or left blank after grading - has NO reveal button (its model answer
 * stays in the graded sheet); it is a graded row. Never a question from another subject (the Answer Checker does not check it at
 * all), never one already revealed, never a graded answer.
 */
export function isRevealableRow(row: WorksheetQuestionGrade | null | undefined): boolean {
  if (!row || isRevealedRow(row)) return false;
  if (isGradedQuestion(row)) return false;
  return notGradedReasonOf(row) !== "outOfScope";
}

/** The revealable rows of a result, in paper order: their index in `results` and their question number. PURE. */
export function revealableRows(response: WorksheetGradeResponse | null | undefined): Array<{ index: number; qNumber: number }> {
  if (!response || !Array.isArray(response.results)) return [];
  return response.results.flatMap((r, index) => (isRevealableRow(r) ? [{ index, qNumber: r.qNumber }] : []));
}

/** One row as its revealed "Not attempted · 0" row. Keeps the question's identity, its stamps and (Answer Checker) its stored
 *  worked solution; drops every not-graded marker. PURE. */
export function asRevealedRow(row: WorksheetQuestionGrade, model?: RevealedModel | null): WorksheetQuestionGrade {
  const total = Number(row.totalMarks) || 0;
  const {
    couldNotRead: _c, notGraded: _n, note: _note, answerMismatch: _a, objectiveResolved: _o, notFoundOnPages: _f,
    annotatedSteps: _s, rubric: _r, pickedOption: _p, ...keep
  } = row as WorksheetQuestionGrade & Record<string, unknown>;
  return {
    ...(keep as Omit<WorksheetQuestionGrade, "couldNotRead">),
    qNumber: row.qNumber,
    couldNotRead: false,
    ok: true,
    totalMarks: total,
    marksAwarded: 0,
    percentage: 0,
    annotatedSteps: [],
    mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    teacherNote: REVEALED_NOTE,
    marksLostByType: objectiveMarksLost({ totalMarks: total, marksAwarded: 0, attempted: false }),
    revealedAnswer: true,
    // The answer shown, saved WITH the row (device cache + the per-question payload), so a reopen weeks later — on any device,
    // after the paper's saved copy is gone — still shows it. Absent when none is on record (said honestly on screen).
    ...(model ? { revealedModel: model } : {}),
  } as WorksheetQuestionGrade;
}

const half = (n: number) => Math.round(n * 2) / 2;

/**
 * The result with the rows at `indexes` revealed and its counts and graded totals recomputed from the rows (the mark-on-photo
 * rule, services/markOnPhoto.ts mergeMarkedRow). The paper's own full marks are kept. Returns `response` itself when nothing
 * changes. PURE.
 */
export function applyReveal(
  response: WorksheetGradeResponse,
  indexes: ReadonlyArray<number>,
  modelOf?: (row: WorksheetQuestionGrade, index: number) => RevealedModel | null,
): WorksheetGradeResponse {
  const pick = new Set(indexes.filter((i) => isRevealableRow(response.results[i])));
  if (pick.size === 0) return response;
  const results = response.results.map((r, i) => (pick.has(i) ? asRevealedRow(r, modelOf ? modelOf(r, i) : storedSolutionOf(r)) : r));
  const done = results.filter((r) => isGradedQuestion(r));
  return withEffectiveCounts({
    ...response,
    results,
    totalQuestions: results.length,
    gradedCount: done.length,
    pendingCount: results.length - done.length,
    gradedMarksAwarded: half(done.reduce((s, r) => s + (Number(r.marksAwarded) || 0), 0)),
    gradedMarksTotal: half(done.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0)),
    worksheetTotalMarks: response.worksheetTotalMarks,
  });
}

/** A bank question's model answer (steps, final answer, options with the key ✓). Null when there is nothing to show. PURE. */
export function bankModelOf(q: {
  /** SOLUTION-DIAGRAMS-1 — carried onto the model so the reveal can show the row's reference diagram. */
  id?: string | number | null;
  solutionSteps?: ReadonlyArray<string> | null;
  finalAnswer?: string | null;
  options?: ReadonlyArray<string> | null;
  answer?: string | null;
  correctOption?: string | null;
} | null | undefined): RevealedModel | null {
  if (!q) return null;
  const steps = (q.solutionSteps ?? []).map((s) => String(s ?? "").trim()).filter(Boolean);
  const opts = (q.options ?? []).map((o) => String(o ?? "").trim()).filter(Boolean);
  const key = String(q.answer ?? "").trim();
  const letterKey = String(q.correctOption ?? "").trim().toLowerCase().replace(/[^a-d]/g, "");
  const strip = (s: string) => s.replace(/^\(?[a-dA-D][).:]\s*/, "").trim().toLowerCase();
  const options = opts.length > 0
    ? opts.map((text, i) => {
        const letter = String.fromCharCode(97 + i);
        const correct = (letterKey !== "" && letter === letterKey) || (key !== "" && (strip(text) === strip(key) || text.toLowerCase() === key.toLowerCase()));
        return { letter, text: text.replace(/^\(?[a-dA-D][).:]\s*/, ""), correct };
      })
    : null;
  const finalAnswer = String(q.finalAnswer ?? "").trim() || (options ? null : key || null);
  if (steps.length === 0 && !finalAnswer && !(options && options.some((o) => o.correct))) return null;
  const questionId = q.id !== undefined && q.id !== null && String(q.id).trim() ? String(q.id) : null;
  return questionId ? { steps, finalAnswer, options, questionId } : { steps, finalAnswer, options };
}

/** The Answer Checker's stored worked solution of a row (AC-SOLUTION-1), as lines. Null when none was stored. PURE. */
export function storedSolutionOf(row: WorksheetQuestionGrade | null | undefined): RevealedModel | null {
  const sol = (row as { modelSolution?: { steps?: ReadonlyArray<{ description?: string; working?: string }> | null } | null } | null)?.modelSolution;
  const steps = (Array.isArray(sol?.steps) ? sol!.steps! : [])
    .map((x) => [String(x?.description ?? "").trim(), String(x?.working ?? "").trim()].filter(Boolean).join(" — "))
    .filter(Boolean);
  return steps.length > 0 ? { steps, generated: true } : null;
}

/** The answer a revealed row shows: the one saved with it, else (Answer Checker) its stored worked solution. PURE. */
export function revealedModelOf(row: WorksheetQuestionGrade | null | undefined): RevealedModel | null {
  const saved = (row as { revealedModel?: RevealedModel | null } | null | undefined)?.revealedModel;
  if (saved && Array.isArray(saved.steps)) return saved;
  return storedSolutionOf(row);
}

/**
 * A later grade of the paper returns a revealed question as the SERVER's "Not attempted · 0" row, which carries no answer: the
 * bank answer is put back on it from the paper's own questions (by number). Rows that are not revealed, or already carry their
 * answer, are untouched; `response` itself is returned when nothing changes. PURE.
 */
export function withRevealedModels<R extends { results: WorksheetQuestionGrade[] }>(
  response: R,
  questions: ReadonlyArray<Parameters<typeof bankModelOf>[0] & { qNumber: number }> | null | undefined,
): R {
  if (!response || !Array.isArray(response.results) || !response.results.some((r) => isRevealedRow(r) && !r.revealedModel)) return response;
  // REVIEW B1: a number that two of the paper's questions share names neither of them — nothing is guessed for it.
  const count = new Map<number, number>();
  for (const q of questions ?? []) count.set(q.qNumber, (count.get(q.qNumber) ?? 0) + 1);
  const byNumber = new Map((questions ?? []).filter((q) => count.get(q.qNumber) === 1).map((q) => [q.qNumber, q]));
  return {
    ...response,
    results: response.results.map((r) => {
      if (!isRevealedRow(r) || r.revealedModel) return r;
      const model = bankModelOf(byNumber.get(r.qNumber));
      return model ? { ...r, revealedModel: model } : r;
    }),
  };
}

/** The rows a reveal names (one index or several), kept only when revealable, with each question's number and text for the
 *  server (from the paper's questions, by number). Null when nothing is revealable. PURE. */
export function revealPick(
  response: WorksheetGradeResponse,
  index: number | ReadonlyArray<number>,
  questions: ReadonlyArray<{ qNumber: number; questionText?: string | null }> | null | undefined,
): { indexes: number[]; questions: Array<{ qNumber: number; questionText: string | null }> } | null {
  const want = (Array.isArray(index) ? index : [index]) as number[];
  const indexes = [...new Set(want)].filter((i) => isRevealableRow(response.results[i]));
  if (indexes.length === 0) return null;
  return {
    indexes,
    questions: indexes.map((i) => {
      const n = response.results[i].qNumber;
      return { qNumber: n, questionText: (questions ?? []).find((q) => q.qNumber === n)?.questionText ?? null };
    }),
  };
}

/**
 * REVEAL-ANSWER-1 (coordinator ruling, 10 Dec 2026) — a paper with NOTHING uploaded yet: every question "awaiting upload", so the
 * reveal can be offered before any grade exists (a Worksheet the student downloaded and never uploaded). Totals: nothing graded.
 * PURE.
 */
export function awaitingUploadResponse(
  worksheetId: string,
  questions: ReadonlyArray<{ qNumber: number; marks?: number | null }>,
  totalMarks?: number | null,
): WorksheetGradeResponse {
  const results = [...questions]
    .sort((a, b) => a.qNumber - b.qNumber)
    .map((q) => ({ qNumber: q.qNumber, couldNotRead: true, totalMarks: Number(q.marks) || 0, note: AWAITING_UPLOAD_NOTE }) as WorksheetQuestionGrade);
  const all = results.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0);
  return {
    ok: true,
    worksheetId,
    results,
    totalQuestions: results.length,
    gradedCount: 0,
    pendingCount: results.length,
    gradedMarksAwarded: 0,
    gradedMarksTotal: 0,
    worksheetTotalMarks: Number(totalMarks) || all,
  };
}

/**
 * A later check of the SAME paper returns a revealed question as the server's final 0, without the worked solution the earlier
 * check stored (AC-SOLUTION-1) — so the answer is carried forward from the earlier saved row of that question (its
 * `modelSolution` and the answer saved with the reveal). Rows that are not revealed, or already carry their answer, are untouched;
 * `next` itself is returned when nothing changes. PURE.
 */
export function carryRevealedAnswers<R extends { results: WorksheetQuestionGrade[] }>(
  previous: { results: ReadonlyArray<WorksheetQuestionGrade> } | null | undefined,
  next: R,
): R {
  if (!previous || !next.results.some((r) => isRevealedRow(r) && !r.modelSolution && !r.revealedModel)) return next;
  // REVIEW B1 — BY OCCURRENCE, never by number alone: an Answer Checker paper can print two different questions with the same
  // number, and the k-th "Q5" of this check is the k-th "Q5" of the earlier one (the detect order, as detectedTextForResult reads
  // it). Only a row that was itself REVEALED on the earlier check gives its answer away.
  const key = (rows: ReadonlyArray<WorksheetQuestionGrade>) => {
    const seen = new Map<number, number>();
    return rows.map((r) => {
      const k = seen.get(r.qNumber) ?? 0;
      seen.set(r.qNumber, k + 1);
      return `${r.qNumber}#${k}`;
    });
  };
  const prevKeys = key(previous.results);
  const before = new Map(previous.results.map((r, i) => [prevKeys[i], r]));
  const nextKeys = key(next.results);
  return {
    ...next,
    results: next.results.map((r, i) => {
      if (!isRevealedRow(r) || r.modelSolution || r.revealedModel) return r;
      const old = before.get(nextKeys[i]);
      if (!old || !isRevealedRow(old)) return r;
      return {
        ...r,
        ...(old.modelSolution ? { modelSolution: old.modelSolution } : {}),
        ...(old.revealedModel ? { revealedModel: old.revealedModel } : {}),
      };
    }),
  };
}
