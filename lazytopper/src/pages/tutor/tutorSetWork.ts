// src/pages/tutor/tutorSetWork.ts
// TUTOR-LOOP-1 - the tutor gets the WHOLE set or paper the student has just done, not only a score line.
//
// Coming back from Quick Practice the tutor used to receive an opener ("You got 3 of 5") and nothing else: the
// model never saw the questions, the picks or the key, so "go through the ones I missed" had nothing behind it.
// A scorecard hop (worksheet / chapter test / full mock / Answer Checker) handed over one question only.
// The return opener now stores a small reference (the student's OWN record id, or the practice time window when
// the set was left unfinished); every request of that thread rebuilds the set from the saved record + the bank.
// Nothing here grades: every mark is the saved one. Pure over the rows it is given.

import type { TutorReturnedStep, TutorSetQuestion, TutorSetRef, TutorSetWork, TutorTurn } from "../../ai/tutorClient";
import type { SessionPerQuestionPayload, SessionRecord } from "../../services/sessionRecords";
import type { PracticeAttempt } from "../../services/practiceInsights";
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import { isGradedQuestion, isQuestionNotAttempted } from "../../lib/mistakeDisplay";
import { buildAnchorQuestion, type AnchorBankRow } from "./tutorAnchorQuestion";
import { buildReturnedWork, findScorecardQuestion, isSavedPaperRecord, type ReturnOpener } from "./tutorRoundTrip";

/** Questions sent with their full text, options, key and steps (lost marks first); the rest go as a marks line. */
const MAX_DETAILED = 12;
const MAX_QUESTIONS = 45;

const SURFACE_LABEL: Record<string, string> = {
  "quick-practice": "Quick Practice set",
  worksheet: "Worksheet",
  "chapter-test": "Chapter Test",
  "full-mock": "Full Mock",
  "check-improve": "Answer Checker sheet",
};

/** The set this thread is about now: the NEWEST return opener decides (one with no set means the thread moved on). */
export function setRefOf(messages: readonly TutorTurn[]): TutorSetRef | null {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (m.kind !== "return-result") continue;
    if (m.set && (m.set.id || typeof m.set.since === "number")) return m.set;
    return m.meta?.from ? { id: m.meta.from, q: m.meta.q } : null;
  }
  return null;
}

/** Is `turn` the thread's NEWEST return opener already: same words, same paper, same question? */
export function isNewestArrival(messages: readonly TutorTurn[], turn: TutorTurn): boolean {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (m.kind !== "return-result") continue;
    if (m.content !== turn.content) return false;
    return !m.meta || (m.meta.q === turn.meta?.q && m.meta.from === turn.meta?.from); // an old thread's opener has no meta
  }
  return false;
}

export const setRefKey = (r: TutorSetRef): string => (r.id ? `${r.id}|${r.q ?? ""}` : undefined) ?? `${r.since}-${r.until ?? ""}`;

/** A question that lost marks or was left blank: the ones the tutor is asked about. */
export function lostQuestionIds(record: SessionRecord, payload: SessionPerQuestionPayload | null): string[] {
  const ids = record.questionIds ?? [];
  return (payload?.response?.results ?? [])
    .filter((r) => isGradedQuestion(r) && (Number(r.marksAwarded) || 0) < (Number(r.totalMarks) || 0))
    .map((r) => String(ids[r.qNumber - 1] ?? ""))
    .filter(Boolean);
}

const Q_MENTION = /\b(?:q|ques|question|sawaa?l)\s{0,3}\.?\s{0,3}(?:no\.?|number)?\s{0,3}(\d{1,2})\b/gi;

/**
 * What one request carries: full detail for the questions the thread is on. First the ones named in the last few turns,
 * then the lost marks that come AFTER the latest of them (so "next one" works on the 13th mistake as on the first), then
 * the other lost marks, then the rest. Everything else goes as a marks line.
 */
export function trimSetWork(work: TutorSetWork, messages: readonly TutorTurn[]): TutorSetWork {
  const named: number[] = []; // newest mention first
  for (const m of messages.slice(-4).reverse()) {
    const found = [...m.content.slice(0, 4000).matchAll(Q_MENTION)].map((x) => Number(x[1]));
    named.push(...found.filter((n) => !named.includes(n)));
  }
  const at = work.questions.some((q) => q.n === named[0]) ? named[0] : 0;
  const rank = (q: TutorSetQuestion) => (named.includes(q.n) ? 0 : q.result === "full" ? 3 : q.n > at ? 1 : 2);
  const order = [...work.questions].sort((a, b) => rank(a) - rank(b) || (rank(a) === 0 ? named.indexOf(a.n) - named.indexOf(b.n) : a.n - b.n)).slice(0, MAX_DETAILED).map((q) => q.n);
  const keep = new Set(order);
  return {
    ...work,
    order,
    questions: work.questions.slice(0, MAX_QUESTIONS).map((q) => {
      if (keep.has(q.n)) return q;
      const { n, result, awarded, total, questionText } = q;
      return { n, result, ...(awarded !== undefined ? { awarded } : {}), ...(total !== undefined ? { total } : {}), ...(questionText ? { questionText: questionText.slice(0, 120) } : {}) };
    }),
  };
}

function detailOf(row: AnchorBankRow | undefined, pick: string, correct: boolean | null): Partial<TutorSetQuestion> {
  const a = buildAnchorQuestion(row, pick && correct !== null ? { pick, correct } : null);
  if (!a) return {};
  const { id: _id, source: _source, marks: _marks, ...rest } = a;
  void _id;
  void _source;
  void _marks;
  return rest;
}

/** A finished set / paper, from the student's own saved record. Null when no question result was saved. */
export function setWorkFromRecord(
  record: SessionRecord,
  payload: SessionPerQuestionPayload | null,
  rowsById: ReadonlyMap<string, AnchorBankRow>,
  openedId?: string | null,
): TutorSetWork | null {
  const results = payload?.response?.results ?? [];
  if (results.length === 0) return null;
  // A saved paper is joined to the bank by position only when its results line up 1:1 with its ids.
  const ids = isSavedPaperRecord(record) && results.length !== (record.questionIds ?? []).length ? [] : record.questionIds ?? [];
  const questions = results.map((r, i): TutorSetQuestion => {
    const total = Number(r.totalMarks) || 0;
    const graded = isGradedQuestion(r);
    const awarded = graded ? Math.max(0, Number(r.marksAwarded) || 0) : undefined;
    const result: TutorSetQuestion["result"] = !graded
      ? "not-graded"
      : awarded! >= total
        ? "full"
        : isQuestionNotAttempted(r)
          ? "not-attempted"
          : awarded! > 0
            ? "partial"
            : "zero";
    const stored = (r as { pickedOption?: unknown }).pickedOption;
    const pick = typeof stored === "string" ? stored.trim() : "";
    const own = String(payload?.questionTexts?.[i] ?? "").trim();
    const marked = (buildReturnedWork({ response: { results: [r] } as unknown as WorksheetGradeResponse, includeDigest: true })?.steps ?? [])
      .filter((s: TutorReturnedStep) => s.status !== "correct")
      .slice(0, 4);
    return {
      n: r.qNumber,
      result,
      ...(awarded !== undefined ? { awarded } : {}),
      total,
      ...(own ? { questionText: own } : detailOf(rowsById.get(String(ids[r.qNumber - 1] ?? "")), pick, graded ? result === "full" : null)),
      ...(marked.length > 0 && result !== "not-attempted" ? { marked } : {}),
    };
  });
  const openedOn = openedId ? findScorecardQuestion(record, payload, openedId)?.qNumber : undefined;
  return {
    ...(openedOn ? { openedOn } : {}),
    title: String(record.title || "").trim(),
    surface: SURFACE_LABEL[record.surface] ?? "graded set",
    awarded: Number(record.marksAwarded) || 0,
    total: Number(record.marksTotal) || 0,
    finished: true,
    questions,
  };
}

/** A practice set left unfinished: the answers given so far, in the order they were answered. */
export function setWorkFromAttempts(
  attempts: readonly PracticeAttempt[],
  rowsById: ReadonlyMap<string, AnchorBankRow>,
): TutorSetWork | null {
  const latest = new Map<string, PracticeAttempt>();
  for (const a of [...attempts].sort((x, y) => x.timestamp - y.timestamp)) latest.set(a.questionId || a.id, a);
  const questions = [...latest.values()].map((a, i): TutorSetQuestion => {
    const total = typeof a.marksAvailable === "number" ? a.marksAvailable : 1;
    const awarded = typeof a.marksScored === "number" ? a.marksScored : a.correct ? total : 0;
    return {
      n: i + 1,
      result: a.correct ? "full" : a.notAttempted ? "not-attempted" : awarded > 0 ? "partial" : "zero",
      awarded,
      total,
      ...detailOf(rowsById.get(a.questionId), String(a.pickedOption ?? "").trim(), a.correct),
    };
  });
  if (questions.length === 0) return null;
  return {
    title: "",
    surface: "Quick Practice set",
    awarded: questions.reduce((s, q) => s + (q.awarded ?? 0), 0),
    total: questions.reduce((s, q) => s + (q.total ?? 0), 0),
    finished: false,
    questions,
  };
}

const listQ = (ns: number[]) => ns.map((n) => `Q${n}`).join(", ").replace(/, ([^,]*)$/, " and $1");

/** The opener for a finished set that lost marks but has no quotable step (tap-only sets): it names the questions. */
export function composeSetReturnOpener(set: TutorSetWork | null, topicLabel: string): ReturnOpener | null {
  if (!set || !set.finished || set.total <= 0) return null;
  const missed = set.questions.filter((q) => q.result === "zero" || q.result === "partial").map((q) => q.n);
  const blank = set.questions.filter((q) => q.result === "not-attempted").map((q) => q.n);
  const first = missed[0] ?? blank[0];
  if (first === undefined) return null;
  const bits = [
    missed.length > 0 ? `${listQ(missed.slice(0, 5))}${missed.length > 5 ? ` and ${missed.length - 5} more` : ""} slipped.` : "",
    blank.length > 0 ? `${blank.length === 1 ? `Q${blank[0]} was` : `${blank.length} questions were`} left blank.` : "",
  ].filter(Boolean);
  return {
    text: `You scored ${set.awarded} out of ${set.total} on that ${topicLabel} set. ${bits.join(" ")} Want to go through ${missed.length + blank.length === 1 ? "it" : `Q${first} first`}?`,
    follow: { label: `Go through Q${first}`, send: `Let's go through Q${first} from my practice set.` },
  };
}
