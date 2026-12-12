// src/components/grading/gradingJobNotes.ts
//
// GRADING-SO-FAR-1 (owner ruling 12 Dec 2026 18:07 IST) — two lines shown above the rows while a
// paper is grading in the background: how long it takes, and (only where it is TRUE) that the
// student may close the page.
//
// 1. EXPECTATION. Real timings, not guesses (copy per the #2100 review, 12 Dec 2026):
//    • "full-mock" (Full Mock — and the Class 12 full papers that run on that page): "Most full
//      papers are marked in 2–4 minutes; a long one can take up to 8." Since LONG-PAPER-TIME-1
//      (#2099) a job runs 8-question chunks in parallel, 120 s first call, a 270 s abort re-split
//      wall, then ONE rescue call (≤ 180 s, at most 3 in flight) for a question still without a
//      grade, inside a 450 s rescue wall (server/grading/timing.cjs jobTiming().rescue): ~7.5 min
//      server-side plus queue and polling → "up to 8". The 2–4 min band is the common case: the
//      #2099 long-sheet eval had a chunk hit the 120 s cap in 6 of 16 runs, and the open speed
//      plan's targets (FU-GRADING-SPEED-PLAN: Full Mock under 2 minutes) are still targets.
//    • "chapter-test" (Chapter Test — and the Class 12 chapter papers): "This usually takes 1–3
//      minutes." A chapter paper is one or two 8-question chunks in parallel; the speed plan's
//      target is "about 1 minute or less", not yet met.
//    • "short" (Worksheet, Quick Practice batch): a short set fits one or two 8-question chunks run
//      in parallel; a ≤ 10-question paper in one model call measured live p50 / p95 42.8 / 52.2 s
//      (handoff CURRENT_STATE, GRADER-CORE-1 PR-2), plus a locate call of ≤ 15 s on a multi-question
//      document → "about a minute". The Worksheet button already says "~30–60s".
//    • "untimed" (Answer Checker multi-question upload): any size of paper, so no time is claimed.
// 2. LEAVE THE PAGE. True only when the job was submitted WITH a record plan (DURABLE-RESULTS-1):
//    the server then writes the graded record into the student's ACCOUNT when the job ends, whether
//    or not a page is polling (server/grading/durableRecord.cjs), and the next app open on ANY
//    signed-in device finds it (services/gradedWhileAway.ts: Home's "… is graded — see results").
//    The plan is sent only for a signed-in cloud account (durablePlanWanted), so the job store's
//    `planKey` is the proof it went. Quick Practice sends no plan and keeps its job in this tab's
//    sessionStorage only, so it never shows this line.
//    CLASS 12 (review of #2100): on dev/class12 a Class 12 Test Series paper (worksheetId `ct-c12s-…` / `fm-c12a-…`,
//    lib/testSeriesC12/c12RecordsNs.ts C12_WORKSHEET = /^(ct|fm)-c12[sa]-/) does not call noteGradeSent and is saved
//    under the Class 12 records namespace, which the app-open check (gradedWhileAway) does not read — so no Home notice
//    would follow. Until that path exists the line is NEVER shown for a Class 12 paper: the job store's own `paperKey`
//    (Full Mock / Chapter Test pass the paper's worksheetId, on trunk and on dev/class12) is checked here, so the guard
//    needs no host change when this reaches dev/class12. The pattern is deliberately a little wider (`(ct|fm)-c12…`).

import type { GradingJobStore } from "../../ai/gradingJobs";

export type GradingExpectation = "full-mock" | "chapter-test" | "short" | "untimed";

export const MARKS_AS_THEY_COME = "You'll see each answer's marks as they come in.";
export const FULL_MOCK_EXPECTATION = `Most full papers are marked in 2–4 minutes; a long one can take up to 8. ${MARKS_AS_THEY_COME}`;
export const CHAPTER_TEST_EXPECTATION = `This usually takes 1–3 minutes. ${MARKS_AS_THEY_COME}`;
export const SHORT_EXPECTATION = `This usually takes about a minute. ${MARKS_AS_THEY_COME}`;
export const LEAVE_PAGE_NOTE = "You can close this page — your results will be saved and waiting for you.";

export function expectationLine(kind: GradingExpectation | null | undefined): string | null {
  switch (kind) {
    case "full-mock":
      return FULL_MOCK_EXPECTATION;
    case "chapter-test":
      return CHAPTER_TEST_EXPECTATION;
    case "short":
      return SHORT_EXPECTATION;
    case "untimed":
      return MARKS_AS_THEY_COME;
    default:
      return null;
  }
}

/** True when the background job in this store was submitted with a record plan, i.e. the server will save its result into
 *  the student's account even if this page is closed. Never throws. */
/** A Class 12 paper's worksheetId (see the CLASS 12 note above). */
export function isClass12PaperKey(paperKey: string | null | undefined): boolean {
  return /^(ct|fm)-c12/i.test(String(paperKey ?? ""));
}

export function jobSavesToAccount(store: GradingJobStore | null | undefined): boolean {
  try {
    const rec = store?.read();
    if (!rec || isClass12PaperKey(rec.paperKey)) return false;
    const k = rec.planKey;
    return typeof k === "string" && k.length > 0;
  } catch {
    return false;
  }
}
