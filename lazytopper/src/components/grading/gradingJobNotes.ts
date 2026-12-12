// src/components/grading/gradingJobNotes.ts
//
// GRADING-SO-FAR-1 (owner ruling 12 Dec 2026 18:07 IST) — two lines shown above the rows while a
// paper is grading in the background: how long it takes, and (only where it is TRUE) that the
// student may close the page.
//
// 1. EXPECTATION. Real timings, not guesses:
//    • "full-paper" (Full Mock, Chapter Test — and the Class 12 papers that run on those pages):
//      the owner's line. A background job runs 8-question chunks in parallel, 120 s per call, a
//      180 s wall, abort re-split up to 270 s (server/grading/timing.cjs jobTiming), and the open speed
//      plan's targets (FU-GRADING-SPEED-PLAN: "Chapter Test about 1 minute or less, Full Mock under
//      2 minutes") are still targets — so "2–4 minutes" is the honest band today.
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

import type { GradingJobStore } from "../../ai/gradingJobs";

export type GradingExpectation = "full-paper" | "short" | "untimed";

export const MARKS_AS_THEY_COME = "You'll see each answer's marks as they come in.";
export const FULL_PAPER_EXPECTATION = `A full paper takes 2–4 minutes. ${MARKS_AS_THEY_COME}`;
export const SHORT_EXPECTATION = `This usually takes about a minute. ${MARKS_AS_THEY_COME}`;
export const LEAVE_PAGE_NOTE = "You can close this page — your results will be saved and waiting for you.";

export function expectationLine(kind: GradingExpectation | null | undefined): string | null {
  switch (kind) {
    case "full-paper":
      return FULL_PAPER_EXPECTATION;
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
export function jobSavesToAccount(store: GradingJobStore | null | undefined): boolean {
  try {
    const k = store?.read()?.planKey;
    return typeof k === "string" && k.length > 0;
  } catch {
    return false;
  }
}
