/**
 * TS-OR-CHOICE-1 - the internal-choice MERGE: the two rows of an OR question (the question n and its alternative, sent as
 * orAltQNumber(n)) become ONE row numbered n. The rule and its evidence are in lib/orChoice.ts (header); this file holds only the
 * merge, apart from the display helpers, because it reads the grade-state predicates (lib/mistakeDisplay).
 */
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { gradeStateOf, isGradedQuestion, isNotFoundOnPages, isQuestionNotAttempted } from "./mistakeDisplay";
import { hasOrChoices, orAltQNumber, type Q } from "./orChoice";

/** An option the student answered: a graded row with real work (not blank, not "not found", not revealed). PURE. */
function attempted(r: WorksheetQuestionGrade): boolean {
  return isGradedQuestion(r) && !isQuestionNotAttempted(r) && r.revealedAnswer !== true && r.notFoundOnPages !== true;
}

/** Neither option attempted: which row says the most (lower = keep). PURE. */
function evidenceRank(r: WorksheetQuestionGrade): number {
  if (isGradedQuestion(r)) return 0; // a blank / not-attempted 0 the grader saw on the page
  const s = gradeStateOf(r);
  if (s === "not-graded") return 1; // not graded yet (interrupted, timed out): grading it again finds it
  if (s === "could-not-read" && isNotFoundOnPages(r)) return 3; // nothing on the pages
  return 2; // unreadable, an unread option, an answer to another question: the student wrote something
}

const half = (n: number): number => Math.round(n * 2) / 2;

/**
 * ONE row per internal-choice question (see the header). Acts only on rows numbered orAltQNumber(n) whose paper question n carries
 * an alternative; returns the SAME body when there is none (every paper without OR choices). Idempotent. PURE.
 */
export function mergeOrResponse<B extends WorksheetGradeResponse | null | undefined>(paperQuestions: ReadonlyArray<Q> | null | undefined, body: B): B {
  if (!body || !Array.isArray(body.results) || !hasOrChoices(paperQuestions)) return body;
  const primaryOfAlt = new Map<number, Q>();
  for (const q of paperQuestions ?? []) if (q?.orAlternative) primaryOfAlt.set(orAltQNumber(q.qNumber), q);
  const rows = body.results;
  if (!rows.some((r) => primaryOfAlt.has(r.qNumber))) return body;
  const altRowOf = new Map<number, WorksheetQuestionGrade>();
  for (const r of rows) {
    const q = primaryOfAlt.get(r.qNumber);
    if (q) altRowOf.set(q.qNumber, r);
  }
  const dropped: WorksheetQuestionGrade[] = [];
  const out: WorksheetQuestionGrade[] = [];
  const placed = new Set<number>();
  const choose = (q: Q, p: WorksheetQuestionGrade | undefined, a: WorksheetQuestionGrade): WorksheetQuestionGrade => {
    const alt = q.orAlternative as NonNullable<Q["orAlternative"]>;
    const stamp = (graded: "primary" | "alternative", bothAttempted: boolean) => ({
      graded,
      questionId: String(graded === "primary" ? q.id : alt.id),
      otherQuestionId: String(graded === "primary" ? alt.id : q.id),
      bothAttempted,
    });
    if (!p) return { ...a, qNumber: q.qNumber, ...(attempted(a) ? { orChoice: stamp("alternative", false) } : {}) };
    const pa = attempted(p);
    const aa = attempted(a);
    let keepAlt: boolean;
    if (pa && aa) keepAlt = (Number(a.marksAwarded) || 0) > (Number(p.marksAwarded) || 0); // OR_BOTH_ATTEMPTED_RULE; tie -> first
    else if (pa || aa) keepAlt = aa;
    else keepAlt = evidenceRank(a) < evidenceRank(p);
    dropped.push(keepAlt ? p : a);
    const kept = keepAlt ? a : p;
    return { ...kept, qNumber: q.qNumber, ...(pa || aa ? { orChoice: stamp(keepAlt ? "alternative" : "primary", pa && aa) } : {}) };
  };
  const primaryNumbers = new Set([...primaryOfAlt.values()].map((q) => q.qNumber));
  const qOf = new Map([...primaryOfAlt.values()].map((q) => [q.qNumber, q]));
  for (const r of rows) {
    if (primaryOfAlt.has(r.qNumber)) {
      // An alternative: placed with its primary; alone (its primary not in this reply) it takes the primary's place here.
      const q = primaryOfAlt.get(r.qNumber) as Q;
      if (!rows.some((x) => x.qNumber === q.qNumber) && !placed.has(q.qNumber)) {
        out.push(choose(q, undefined, r));
        placed.add(q.qNumber);
      }
      continue;
    }
    if (primaryNumbers.has(r.qNumber) && altRowOf.has(r.qNumber) && !placed.has(r.qNumber)) {
      out.push(choose(qOf.get(r.qNumber) as Q, r, altRowOf.get(r.qNumber) as WorksheetQuestionGrade));
      placed.add(r.qNumber);
      continue;
    }
    out.push(r);
  }
  const gradedDropped = dropped.filter((r) => isGradedQuestion(r));
  const sum = (xs: WorksheetQuestionGrade[], f: (r: WorksheetQuestionGrade) => unknown) => xs.reduce((s, r) => s + (Number(f(r)) || 0), 0);
  const n = (v: unknown) => Number(v) || 0;
  const merged = {
    ...body,
    results: out,
    totalQuestions: out.length,
    gradedCount: Math.max(0, n(body.gradedCount) - gradedDropped.length),
    pendingCount: Math.max(0, n(body.pendingCount) - (dropped.length - gradedDropped.length)),
    gradedMarksAwarded: half(n(body.gradedMarksAwarded) - sum(gradedDropped, (r) => r.marksAwarded)),
    gradedMarksTotal: half(n(body.gradedMarksTotal) - sum(gradedDropped, (r) => r.totalMarks)),
    worksheetTotalMarks: half(n(body.worksheetTotalMarks) - sum(dropped, (r) => r.totalMarks)),
  };
  return merged as B;
}


/**
 * A background grade's PROGRESS on a paper with internal choices: the job counts each option as a question, the student counts one
 * question. Returns an onProgress that reports `total` and `done` in the paper's questions (`altCount` = the alternatives the request
 * sent; a choice is done when both its options are) and the rows one per question (a choice's row once both options landed, merged
 * exactly as the final reply will be; until then its first option's row, not final). Every choice's alternative is in the request
 * (withOrAlternatives sends all of them). The SAME listener when there is no listener or
 * the request sent no alternative. PURE wrapper.
 */
export function orJobProgress<P extends { total: number; done: number; rows: Array<WorksheetQuestionGrade & { index: number; final: boolean }> }>(
  paperQuestions: ReadonlyArray<Q> | null | undefined,
  altCount: number,
  onProgress: ((p: P) => void) | undefined,
): ((p: P) => void) | undefined {
  if (!onProgress || altCount <= 0 || !hasOrChoices(paperQuestions)) return onProgress;
  const primaryOfAlt = new Map<number, number>();
  for (const q of paperQuestions ?? []) if (q?.orAlternative) primaryOfAlt.set(orAltQNumber(q.qNumber), q.qNumber);
  const primaries = new Set(primaryOfAlt.values());
  return (p: P) => {
    const altRowOf = new Map<number, P["rows"][number]>();
    for (const r of p.rows) {
      const n = primaryOfAlt.get(r.qNumber);
      if (n !== undefined) altRowOf.set(n, r);
    }
    const rows: P["rows"] = [];
    let done = 0;
    for (const r of p.rows) {
      if (primaryOfAlt.has(r.qNumber)) continue;
      const a = primaries.has(r.qNumber) ? altRowOf.get(r.qNumber) : undefined;
      if (!primaries.has(r.qNumber)) {
        // A plain question: as the job reports it.
        rows.push(r);
        if (r.final) done += 1;
      } else if (a && r.final && a.final) {
        const body = { ok: true, results: [r, a], totalQuestions: 2, gradedCount: 0, pendingCount: 0, gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 0 } as WorksheetGradeResponse;
        rows.push({ ...mergeOrResponse(paperQuestions, body).results[0], index: r.index, final: true });
        done += 1;
      } else {
        rows.push({ ...r, final: false });
      }
    }
    const total = Math.max(0, p.total - altCount);
    onProgress({ ...p, total, done: Math.min(done, total), rows });
  };
}
