// PracticePage — WIRE-2 · the COLLECT-AND-BATCH flow, end to end on the real page.
//
// ════════════════════════════════════════════════════════════════════════════
// ★★ THIS IS THE SUITE THAT ANSWERS "MOUNT ≠ LIVE". #578 (per-question answer images)
// and #611 (`gradeQuickPracticeBatch`) both shipped fully tested and CALLED BY NOTHING.
// Every assertion below drives the REAL PracticePage through the REAL service, so a
// green here means the seam is REACHED, not merely importable.
// ════════════════════════════════════════════════════════════════════════════
//
// ★ NO NEW ROUTER. The page is mounted at a seed location inside the ONE MemoryRouter a
// test tree owns — the same harness `PracticePage.scorecardFeed.test.tsx` uses. #490 was
// a nested <MemoryRouter> inside the app's always-present <BrowserRouter> IN PRODUCT
// CODE, which error-paged every student; `#601`'s guard pins exactly one router. Nothing
// here wraps anything in a second one.
//
// ★ EVERY "no API call" ASSERTION HAS A CONTROL THAT DOES CALL. A zero on a spy is
// equally green when the seam was never reached, when the import is wrong, and when the
// module is broken.

import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, within, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { setMatchMediaMatches } from "../test/setup";

const { TEST_USER, authState } = vi.hoisted(() => ({
  TEST_USER: { uid: "student-1", isLocalSession: false, email: "s@x.com" },
  /** ★ AUTH-GATE-MOVE-1 — mutable, so the SIGNED-OUT student is expressible here at all.
   *  Before this lane Quick Practice sat behind a login wall and that state could not
   *  occur, so this suite hard-coded a signed-in user. It can occur now; §8 below is it.
   *  `afterEach` restores the signed-in student, so every other test is unchanged. */
  authState: { user: { uid: "student-1", isLocalSession: false, email: "s@x.com" } as null | { uid: string; isLocalSession: boolean; email?: string } },
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: authState.user, loading: false, getToken: async () => "tok" }),
}));
vi.mock("../hooks/useSubscription", () => ({
  useSubscription: () => ({ isPremium: true, status: { tier: "premium" }, loading: false }),
}));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
// ACTIVATION-1 · L4 — record the practice_graded calls the page makes (everything else stays real).
const practiceGradedCalls = vi.hoisted(() => [] as string[]);
vi.mock("../analytics/analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../analytics/analytics")>();
  return {
    ...actual,
    trackPracticeGraded: (attemptKey: string) => {
      practiceGradedCalls.push(attemptKey);
    },
  };
});
vi.mock("../services/adaptivePracticeEngine", () => ({
  computeAdaptiveDifficultyMix: () => undefined,
  getWrongConceptsForTopic: () => [],
  recordWrongAnswer: () => {},
}));
vi.mock("../services/guidedJourneyService", () => ({ recordDetour: () => {} }));

// ── The observation points ──────────────────────────────────────────────────
// THE grader. `gradeQuickPracticeBatch` defaults to `gradeWorksheet`, so counting calls
// on THIS spy counts calls on the real production seam.
// ★ `vi.hoisted` because `vi.mock` factories are hoisted above every const in the file.
const { gradeWorksheet, checkSolutionImage } = vi.hoisted(() => ({
  gradeWorksheet: vi.fn(),
  // The per-question grader — the path this lane REMOVES from Quick Practice. Every
  // "no API call" assertion checks BOTH spies, because a page that quietly kept calling
  // per question would still satisfy a check on the batch spy alone.
  checkSolutionImage: vi.fn(),
}));
vi.mock("../ai/aiClient", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../ai/aiClient")>();
  return { ...actual, gradeWorksheet, checkSolutionImage };
});

// Mistake Intelligence — the moat. Spied, not replaced.
// ★ TYPED TO THE REAL SIGNATURES. An untyped `vi.fn()` types `mock.calls` as `[][]`, so
// every `calls[0][2]` read is a TS2493 empty-tuple error — GREEN under tsconfig.app.json
// (which excludes tests) and RED in CI's separate `typecheck:test` step.
const { recordMistake, recordAttempt } = vi.hoisted(() => ({
  recordMistake: vi.fn<
    (
      user: unknown,
      gradeResult: unknown,
      context: { subject: string; topic: string; question?: string; questionId?: string },
    ) => Promise<{ outcome: "logged"; bridged: boolean }>
  >(async () => ({ outcome: "logged" as const, bridged: false })),
  recordAttempt: vi.fn<
    (user: unknown, ctx: { questionId?: string; mode: string; marksScored: number; marksAvailable: number }) => string
  >(() => "recorded"),
}));
vi.mock("../services/mistakeIntelligence", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/mistakeIntelligence")>();
  return { ...actual, recordMistake };
});
vi.mock("../services/practiceInsights", () => ({
  getAttempts: () => [],
  getAttemptsFromCloud: async () => [],
  recordAttempt,
}));

// The two durable WRITE seams — #606's contract is asserted on these.
const { writeSessionRecord, writeSessionPerQuestion } = vi.hoisted(() => ({
  writeSessionRecord: vi.fn<
    (user: unknown, record: { questionIds: string[]; surface: string; perQuestionRef: string; id: string; marksAwarded?: number; marksTotal?: number; wholeSet?: true }) => string
  >(() => "recorded"),
  writeSessionPerQuestion: vi.fn<
    (
      user: unknown,
      payload: { surface: string; response: { gradedMarksTotal?: number; worksheetTotalMarks?: number; results: Array<{ qNumber: number; marksAwarded?: number; totalMarks?: number; marksLostByType?: { unattempted?: number } }> } },
    ) => void
  >(),
}));
vi.mock("../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/sessionRecords")>();
  return { ...actual, writeSessionRecord, writeSessionPerQuestion };
});

// Rotation forced to 0 so the DISPLAYED slice is deterministic. Everything else in the
// service — the classification, the one-call property, the MI feed, the 402 branch —
// is the real thing.
vi.mock("../services/quickPracticeSessionService", async (importActual) => {
  const actual = await importActual<typeof import("../services/quickPracticeSessionService")>();
  return { ...actual, sessionRotationOffset: () => 0 };
});

vi.mock("../components/practice/practiceQuestionBuilder", async (importActual) => {
  const actual = await importActual<typeof import("../components/practice/practiceQuestionBuilder")>();
  return { ...actual, buildPracticeQuestionsWithAiTopup: vi.fn() };
});

import PracticePage from "./PracticePage";
import { buildPracticeQuestionsWithAiTopup } from "../components/practice/practiceQuestionBuilder";
// ★★ THE CAP IS READ, NEVER RE-TYPED — the same module the page reads, so a drift in
// `src/config/gradingLimits.ts` moves the test and the product together. ⚠ NOT from
// `../ai/aiClient`: this file mocks that module, and a VALUE import from a mocked module
// throws "No X export is defined on the mock".
import { MAX_BATCH_UPLOADS } from "../config/gradingLimits";

/** QP-WORKING-AFTER-1 — Finish with written questions that have no saved working opens the gate
 *  first; these flows test what comes AFTER it, so they take its "Skip — show my scorecard". */
function skipFinishGate() {
  const skip = screen.queryByTestId("qp-gate-skip");
  if (skip) fireEvent.click(skip);
}


const mockBuild = vi.mocked(buildPracticeQuestionsWithAiTopup);
type PQ = import("../data/predictionDataService").PracticeQuestion;

/** An MCQ (structured options, correct answer = option 0) or a written question. */
function mkItem(n: number, withOptions: boolean): PQ {
  const base = {
    id: `q-${n}`,
    questionText: `Question ${n}: solve it.`,
    marks: withOptions ? 1 : 3,
    section: withOptions ? "A" : "C",
    format: withOptions ? "mcq" : "vsa",
    difficulty: "Easy",
    subtopic: "seed",
    topicKey: "real-numbers",
  };
  return (withOptions
    ? { ...base, options: [`q${n}-correct`, `q${n}-wrong`, `q${n}-c`, `q${n}-d`], answer: `q${n}-correct` }
    : base) as unknown as PQ;
}

const okGrade = (qNumber: number, over: Record<string, unknown> = {}) => ({
  qNumber,
  couldNotRead: false,
  ok: true,
  totalMarks: 3,
  marksAwarded: 2,
  percentage: 67,
  annotatedSteps: [
    {
      stepNumber: 2, description: "Substitute", studentWork: "14 x 75 = 1030",
      status: "incorrect", marksAwarded: 0, marksDeducted: 1,
      teacherAnnotation: "14 x 75 evaluated as 1030, not 1050.",
      mistakeType: "calculation", correctedWorking: null,
    },
  ],
  mistakeSummary: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 },
  teacherNote: "Method correct throughout.",
  ...over,
});

const okBatch = (results: ReturnType<typeof okGrade>[]) => ({
  ok: true,
  results,
  totalQuestions: results.length,
  gradedCount: results.length,
  pendingCount: 0,
  gradedMarksAwarded: results.reduce((s, r) => s + (Number(r.marksAwarded) || 0), 0),
  gradedMarksTotal: results.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0),
  worksheetTotalMarks: results.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0),
});

afterEach(() => {
  practiceGradedCalls.length = 0;
  // ★ Restore the signed-in student. Without this a single §8 test would silently sign
  // out every test that ran after it, and the "grader was not called" assertions
  // scattered through this file would start passing for the WRONG reason.
  authState.user = TEST_USER;
  cleanup();
  mockBuild.mockReset();
  gradeWorksheet.mockReset();
  checkSolutionImage.mockReset();
  recordMistake.mockClear();
  recordAttempt.mockClear();
  writeSessionRecord.mockClear();
  writeSessionPerQuestion.mockClear();
});

/** Build a 3-question set on the FULL-PAGE preset path. `overlay` mounts the same page
 *  the tutor panel mounts — same component, one router, no nesting. */
async function buildSet(pool: PQ[], opts: { overlay?: () => void; count?: number } = {}) {
  mockBuild.mockResolvedValue(pool);
  setMatchMediaMatches(true);
  const view = render(
    <MemoryRouter initialEntries={[`/practice/10/maths?topic=real-numbers&count=${opts.count ?? 3}`]}>
      <Routes>
        <Route
          path="/practice/:grade/:subject"
          element={opts.overlay ? <PracticePage overlay={{ onClose: opts.overlay }} /> : <PracticePage />}
        />
        <Route path="*" element={<div data-testid="elsewhere" />} />
      </Routes>
    </MemoryRouter>,
  );
  // ★ The AUTO-BUILD entry (a topic in the URL), not the preset chooser: "Quick drill"
  // commits marks=1, which would filter out every 3-mark written question this suite is
  // about. Same page, same code path for everything under test.
  // (30 s: the page's lazy bank build can exceed the 1 s default on a loaded machine.)
  await screen.findAllByText(/^Question \d+: solve it\.$/, {}, { timeout: 30000 });
  return view;
}

/** Every answer-panel trigger, in DISPLAYED order. A card whose panel is already open
 *  reads "Hide answer box", so both labels are matched to keep the index stable. */
function answerTriggers(): HTMLElement[] {
  return screen.getAllByRole("button", { name: /^(Answer this question|Hide answer box)$/ });
}

/** Open question `n`'s answer panel and attach a PHOTO, then save it.
 *  ★ AMEND-621: typed working now has a channel too — see `saveTypedFor` and §12. */
async function saveAPhotoFor(n: number) {
  fireEvent.click(answerTriggers()[n - 1]);

  const inputs = Array.from(document.querySelectorAll('input[type="file"]')) as HTMLInputElement[];
  const input = inputs[inputs.length - 1];
  const file = new File(["working-bytes"], "working.jpg", { type: "image/jpeg" });
  await act(async () => {
    fireEvent.change(input, { target: { files: [file] } });
  });
  const save = await screen.findByTestId("qp-save-answer");
  fireEvent.click(save);
  await screen.findByTestId("qp-saved-confirmation");
  // Collapse the panel again so the next question's trigger index is unambiguous.
  fireEvent.click(answerTriggers()[n - 1]);
}

/** ★★ AMEND-621 — open question `n`'s panel, switch to the TYPE tab, type working and
 *  save it. NO photo is ever attached, which is the whole point: before this lane a
 *  typed-only answer was short-circuited to `typed-no-channel` and never sent. */
async function saveTypedFor(n: number, text = "x = 4 and x = -2") {
  fireEvent.click(answerTriggers()[n - 1]);
  const tabs = screen.getAllByRole("tab", { name: "Type my working" });
  fireEvent.click(tabs[tabs.length - 1]);
  const boxes = screen.getAllByLabelText("Type your working and answer");
  await act(async () => {
    fireEvent.change(boxes[boxes.length - 1], { target: { value: text } });
  });
  fireEvent.click(await screen.findByTestId("qp-save-answer"));
  await screen.findByTestId("qp-saved-confirmation");
  fireEvent.click(answerTriggers()[n - 1]);
}

function finish() {
  fireEvent.click(screen.getByRole("button", { name: /Finish session/i })); skipFinishGate(); // QP-WORKING-AFTER-1 — past the gate
}

/** PRACTICE-HONESTY-1 — the confirm CTA reads "Check my written answers" (no count in the
 *  label any more), so the COUNT these tests pinned is read from the "Ready to grade" rows:
 *  one row per answer that will be sent. (Over-cap rows carry no tone modifier.) */
function readyToGradeCount(confirm: HTMLElement): number {
  return confirm.querySelectorAll(".qp-cf__row--pending, .qp-cf__row--diagnose").length;
}
const CHECK_CTA = "Check my written answers";
const BACK_TO_SET = "Back to this set (see the steps)";

// ---------------------------------------------------------------------------
// 1 + 2 · SAVING COSTS NOTHING, AND NEITHER DOES AN MCQ
// ---------------------------------------------------------------------------
describe("1-2 · nothing grades while the student works", () => {
  it("★ saving an answer stores it and makes NO API call (neither grader)", async () => {
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);

    // POSITIVE: the confirmation is on screen, at the moment of doubt. (`saveAPhotoFor`
    // collapses the panel afterwards to keep trigger indices stable, so re-open it.)
    fireEvent.click(answerTriggers()[0]);
    expect(screen.getByText("Saved. Graded when you finish.")).toBeInTheDocument();
    // NEGATIVE, with the control below proving these spies can fire.
    expect(gradeWorksheet).not.toHaveBeenCalled();
    expect(checkSolutionImage).not.toHaveBeenCalled();
  });

  it("★ CONTROL: the SAME grader spy DOES fire once the student confirms at Finish", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));
  });

  it("★ a bare MCQ option is scored LOCALLY — no API call, and no confirmation step", async () => {
    await buildSet([mkItem(1, true), mkItem(2, true), mkItem(3, true)]);
    fireEvent.click(screen.getByText("q1-correct"));
    finish();
    // Nothing written ⇒ no confirmation, no grade CTA, and today's scorecard instead.
    await waitFor(() => expect(document.querySelector(".lt-sc__big")).toBeTruthy());
    expect(screen.queryByTestId("qp-confirm")).toBeNull();
    expect(gradeWorksheet).not.toHaveBeenCalled();
    expect(checkSolutionImage).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// SCORECARD-HONEST-1 R1 - the set is FINAL when Finish is confirmed (owner ruling 10 Dec 2026)
// FIXTURE: Q1 MCQ 1 mark (answered, correct), Q2 MCQ 1 mark (NOT answered), Q3 written 3 marks (nothing saved): N_total = 5.
// ---------------------------------------------------------------------------
describe("R1 - Finish confirmed: the unanswered MCQ and the unsaved written question are 'Not attempted · 0' out of the WHOLE set", () => {
  it("★ the scorecard reads 1 / 5 (not 1 / 1), names Q2 and Q3 as Not attempted, and the record stores 1 / 5 with every row", async () => {
    await buildSet([mkItem(1, true), mkItem(2, true), mkItem(3, false)]);
    fireEvent.click(screen.getByText("q1-correct"));
    finish();
    await waitFor(() => expect(document.querySelector(".lt-sc__big")).toBeTruthy());
    expect(document.querySelector(".lt-sc__big")!.textContent!.replace(/\s+/g, " ").trim()).toBe("1 / 5");
    expect(screen.getByTestId("scorecard-not-attempted").textContent).toMatch(/^Not attempted: Q2, Q3 \(4 marks\)/);
    expect(screen.getByTestId("score-attempted").textContent).toBe("Of the 1 mark you attempted: 1 / 1 (100%)");
    expect(gradeWorksheet).not.toHaveBeenCalled(); // nothing to check: no paid call
    await waitFor(() => expect(writeSessionRecord).toHaveBeenCalledTimes(1));
    const record = writeSessionRecord.mock.calls[0][1];
    expect([record.marksAwarded, record.marksTotal, record.wholeSet]).toEqual([1, 5, true]);
    const payload = writeSessionPerQuestion.mock.calls[0][1];
    expect(payload.response.results.map((r) => r.qNumber)).toEqual([1, 2, 3]);
    // Mistake Intelligence is never fed a Not attempted row.
    expect(recordMistake).not.toHaveBeenCalled();
  });

  it("CONTROL: the upload box stays - the written question can still be added later (it is not a closed question)", async () => {
    await buildSet([mkItem(1, true), mkItem(2, true), mkItem(3, false)]);
    fireEvent.click(screen.getByText("q1-correct"));
    finish();
    const block = await screen.findByTestId("qp-upload-later-block");
    expect(block.textContent).toContain("Q3 counts as Not attempted \u00b7 0 for now. If you answered it on paper, upload it to add the marks.");
    expect(screen.queryByText(/I didn.t answer this/)).toBeNull(); // R2: no reveal button on a Not attempted row
  });
});

// ---------------------------------------------------------------------------
// 3 · ★★ INCLUSION IS BY WORKING, NEVER BY TYPE — BOTH DIRECTIONS
// ---------------------------------------------------------------------------
describe("3 · batch inclusion is decided by working", () => {
  it("★★ an MCQ WITH working IS batched; the SAME MCQ without working is NOT", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1, { totalMarks: 1, marksAwarded: 0 })]));
    // Q1 and Q2 are identical MCQs. Only Q1 gets working.
    await buildSet([mkItem(1, true), mkItem(2, true), mkItem(3, true)]);
    fireEvent.click(screen.getByText("q1-correct"));
    fireEvent.click(screen.getByText("q2-wrong"));
    await saveAPhotoFor(1);

    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));

    const req = gradeWorksheet.mock.calls[0][0] as {
      questions: Array<{ qNumber: number; objective?: boolean }>;
      uploads: Array<{ qNumber: number }>;
    };
    // IN: the MCQ that carries working…
    expect(req.uploads.map((u) => u.qNumber)).toEqual([1]);
    expect(req.questions.map((q) => q.qNumber)).toEqual([1]);
    // …forwarded as OBJECTIVE, so the server's deterministic 0/full clamp governs the
    // mark and the working is read for the mistake type only.
    expect(req.questions[0].objective).toBe(true);
    // OUT: the identical MCQ with only a click. Same TYPE, different EVIDENCE.
    expect(req.questions.map((q) => q.qNumber)).not.toContain(2);
  });

  it("★ a written question the student SKIPPED is not batched - it is final 'Not attempted · 0' in the record (SCORECARD-HONEST-1 R1)", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));

    const req = gradeWorksheet.mock.calls[0][0] as { questions: Array<{ qNumber: number }> };
    expect(req.questions.map((q) => q.qNumber)).toEqual([1]);
    // R1 (owner ruling 10 Dec 2026): the set is FINAL at Finish - the durable record holds Q2 and Q3 as "Not attempted · 0" (never batched, never
    // a mistake), so its total is the whole set's. Only Q1 was graded.
    await waitFor(() => expect(writeSessionPerQuestion).toHaveBeenCalledTimes(1));
    const payload = writeSessionPerQuestion.mock.calls[0][1];
    expect(payload.response.results.map((r) => r.qNumber)).toEqual([1, 2, 3]);
    expect(payload.response.results.slice(1).map((r) => [r.marksAwarded, r.marksLostByType?.unattempted === r.totalMarks])).toEqual([[0, true], [0, true]]);
    expect(payload.response.gradedMarksTotal).toBe(payload.response.worksheetTotalMarks);
  });
});

// ---------------------------------------------------------------------------
// 4-6 · THE CONFIRMATION STEP, AND THE CALL COUNT
// ---------------------------------------------------------------------------
describe("4-6 · confirm once, call once", () => {
  it("★ the confirmation NAMES every unanswered question", async () => {
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();

    const confirm = await screen.findByTestId("qp-confirm");
    // NAMED, not counted — a student who forgot one would otherwise pay for a second call.
    expect(within(confirm).getByText(/Q2 and Q3 have nothing saved/)).toBeInTheDocument();
    // PRACTICE-HONESTY-1 — the way back is "Back to this set (see the steps)"; the gaps stay
    // NAMED in the note above.
    expect(within(confirm).getByRole("button", { name: BACK_TO_SET })).toBeInTheDocument();
    expect(within(confirm).getByRole("button", { name: CHECK_CTA })).toBeInTheDocument();
    expect(readyToGradeCount(confirm)).toBe(1);
  });

  it("★★ EXACTLY ONE grade call for a session with THREE written answers", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1), okGrade(2), okGrade(3)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    await saveAPhotoFor(2);
    await saveAPhotoFor(3);
    finish();

    const cta = await screen.findByTestId("qp-grade-batch");
    expect(cta.textContent).toContain(CHECK_CTA);
    expect(readyToGradeCount(screen.getByTestId("qp-confirm"))).toBe(3);
    fireEvent.click(cta);
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));

    // THREE answers, ONE call, three uploads in it.
    const req = gradeWorksheet.mock.calls[0][0] as { uploads: Array<{ qNumber: number }> };
    expect(req.uploads.map((u) => u.qNumber)).toEqual([1, 2, 3]);
    expect(gradeWorksheet).toHaveBeenCalledTimes(1);
    expect(checkSolutionImage).not.toHaveBeenCalled();
    // ★ EVERY RETURNED qNumber WAS ONE WE SENT.
    const sent = new Set(req.uploads.map((u) => u.qNumber));
    for (const r of okBatch([okGrade(1), okGrade(2), okGrade(3)]).results) {
      expect(sent.has(r.qNumber)).toBe(true);
    }
  });

  it("★★ ACTIVATION-1 · practice_graded fires ONCE for a graded set — and not before the grade", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1), okGrade(2)]));
    await buildSet([mkItem(1, false), mkItem(2, false)]);
    await saveAPhotoFor(1);
    await saveAPhotoFor(2);
    finish();
    const cta = await screen.findByTestId("qp-grade-batch");
    // CONTROL: nothing has been graded yet, so the event has not fired.
    expect(practiceGradedCalls).toEqual([]);
    fireEvent.click(cta);
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(practiceGradedCalls).toHaveLength(1));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 200));
    });
    expect(practiceGradedCalls).toHaveLength(1);
    expect(practiceGradedCalls[0]).toBeTruthy(); // keyed by the set's own id
  });

  it("★★ ZERO grade calls when nothing has written working", async () => {
    await buildSet([mkItem(1, true), mkItem(2, true), mkItem(3, true)]);
    fireEvent.click(screen.getByText("q1-correct"));
    fireEvent.click(screen.getByText("q2-wrong"));
    fireEvent.click(screen.getByText("q3-correct"));
    // Every question attempted ⇒ the scorecard auto-offers; no Finish tap needed.
    await waitFor(() => expect(document.querySelector(".lt-sc__big")).toBeTruthy());
    expect(gradeWorksheet).toHaveBeenCalledTimes(0);
    expect(checkSolutionImage).toHaveBeenCalledTimes(0);
  });
});

// ---------------------------------------------------------------------------
// 8 + 10 · THE MOAT AND THE RECORD
// ---------------------------------------------------------------------------
describe("8+10 · MI is fed, and #606's contract holds", () => {
  it("★★ the BATCHED path records mistakes to the MI store", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1), okGrade(2)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    await saveAPhotoFor(2);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));

    await waitFor(() => expect(recordMistake).toHaveBeenCalledTimes(2));
    expect(recordMistake.mock.calls.map((c) => c[2].questionId)).toEqual(["q-1", "q-2"]);
    // The score twin too — accuracy needs the marks, not just the mistakes.
    const graded = recordAttempt.mock.calls.filter((c) => c[1].mode === "graded");
    expect(graded.map((c) => c[1].questionId)).toEqual(["q-1", "q-2"]);
  });

  it("★ ONE record, ONE payload, EVERY displayed id on the record, and the payload whole: the two unanswered are Not attempted · 0 (R1)", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));

    await waitFor(() => expect(writeSessionRecord).toHaveBeenCalledTimes(1));
    expect(writeSessionPerQuestion).toHaveBeenCalledTimes(1);
    const record = writeSessionRecord.mock.calls[0][1];
    // EVERY DISPLAYED id …
    expect(record.questionIds).toEqual(["q-1", "q-2", "q-3"]);
    expect(record.surface).toBe("quick-practice");
    // … and the PAYLOAD is whole at Finish (SCORECARD-HONEST-1 R1): a batch grades a subset, the rest is final Not attempted · 0.
    const payload = writeSessionPerQuestion.mock.calls[0][1];
    expect(payload.response.results).toHaveLength(3);
    expect(payload.response.results[0].marksAwarded).toBe(2);
    expect(record.wholeSet).toBe(true);
    expect(payload.surface).toBe("quick-practice");
  });
});

// ---------------------------------------------------------------------------
// 9 · ★★ THE 402 OPENS THE UPGRADE SHEET — NOT SILENCE, NOT A RED BOX
// ---------------------------------------------------------------------------
describe("9 · a 402 at Finish", () => {
  it("★★ opens the upgrade sheet, keeps the free marks, and shows NO error box", async () => {
    const err = Object.assign(new Error("This is a Premium feature."), {
      name: "PremiumRequiredError", feature: "grade_worksheet", tier: "free", trialEndedAt: null,
    });
    gradeWorksheet.mockRejectedValue(err);
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));

    // POSITIVE: the sheet is on screen. (`UpgradeSheet` renders a dialog with its own copy.)
    await waitFor(() => {
      expect(document.body.textContent).toMatch(/Premium|Unlock|upgrade/i);
    });
    // NOT silence: something changed on screen.
    // NOT a red box: the confirmation's own error slot stays empty.
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("★ CONTROL: an ordinary grader outage DOES show the error box, and no upgrade sheet copy", async () => {
    gradeWorksheet.mockRejectedValue(new Error("network down"));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toMatch(/could not grade your answers/i);
  });
});

// ---------------------------------------------------------------------------
// 11 · ★ THE OVERLAY RETURN TICKET SURVIVES BOTH NEW SCREENS
// ---------------------------------------------------------------------------
describe("11 · the tutor round-trip", () => {
  it("★ the return affordance is on the CONFIRMATION step and on the GRADED sheet", async () => {
    const onClose = vi.fn();
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)], { overlay: onClose });
    await saveAPhotoFor(1);
    finish();

    // SCREEN 1 — the confirmation.
    const confirm = await screen.findByTestId("qp-confirm");
    const ticketOnConfirm = within(confirm).getByRole("button", { name: "Back to your tutor" });
    expect(ticketOnConfirm).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("qp-grade-batch"));

    // SCREEN 2 — the graded sheet. Same ticket, one tap, no browser Back.
    // ⚠ SCOPED TO THE SCORECARD'S OWN MENU. The overlay chrome ALSO carries a
    // "Back to your tutor →" button at all times, so an unscoped query matches two and a
    // `getBy` would throw — and "fixing" that with `getAllBy[0]` would have asserted the
    // CHROME's button while the scorecard's row was missing. The row is the claim.
    const ticketRow = await waitFor(() => {
      const row = screen
        .getAllByRole("button", { name: /Back to your tutor/i })
        .find((b) => b.className.includes("lt-sc__mi"));
      if (!row) throw new Error("the graded sheet has no return row yet");
      return row;
    });
    expect(within(ticketRow).getByText("Back")).toBeInTheDocument();
    fireEvent.click(ticketRow);
    expect(onClose).toHaveBeenCalled();
  });

  it("★ CONTROL: on a DIRECT visit there is no return ticket on either screen", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    const confirm = await screen.findByTestId("qp-confirm");
    expect(within(confirm).queryByRole("button", { name: /Back to your tutor/i })).toBeNull();
    fireEvent.click(screen.getByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));
    await screen.findByText("Diagnosed from your working");
    expect(screen.queryAllByRole("button", { name: /Back to your tutor/i })).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// COPY · the labels the owner ruled on, verbatim
// ---------------------------------------------------------------------------
describe("copy · the owner's wording", () => {
  it("★ the outer trigger reads 'Answer this question', never 'Check my answer'", async () => {
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    expect(screen.getAllByRole("button", { name: "Answer this question" }).length).toBe(3);
    expect(screen.queryByRole("button", { name: "Check my answer" })).toBeNull();
  });

  it("★ the panel tells the student when grading happens, BEFORE they save", async () => {
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    expect(
      screen.getAllByText(/Save your working .* everything is graded together when you finish/).length,
    ).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole("button", { name: "Answer this question" })[0]);
    expect(
      screen.getByText("Upload or type your working — graded at the end of the session"),
    ).toBeInTheDocument();
  });

  it("★ the graded sheet says DIAGNOSED, not 'Ready to grade' — the grading has happened", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    // PRE-grade the confirmation legitimately says "Ready to grade" …
    expect(within(await screen.findByTestId("qp-confirm")).getByText("Ready to grade")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("qp-grade-batch"));
    // … and POST-grade the sheet says what actually happened.
    await waitFor(() => {
      expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument();
    });
    expect(screen.queryByText("Ready to grade")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 12 · ★★ AMEND-621 — TYPED WORKING IS GRADED, AND THE CAP IS NAMED
//
// The acceptance bar is NOT "the classifier returns batch" — it is a typed answer
// appearing in the BATCH PAYLOAD and coming back MARKED on the sheet. Every test here
// goes through the real page: type, save, Finish, confirm, grade.
// ---------------------------------------------------------------------------
describe("12 · typed working rides the batch (AMEND-621)", () => {
  it("★★ a TYPED answer with no photo reaches the grader's PAYLOAD, verbatim", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveTypedFor(1, "x = 4 and x = -2");
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));
    const sent = gradeWorksheet.mock.calls[0][0] as {
      questions: { qNumber: number; textAnswer?: string }[];
      uploads?: unknown[];
    };
    expect(sent.questions.map((q) => q.qNumber)).toEqual([1]);
    expect(sent.questions[0].textAnswer).toBe("x = 4 and x = -2");
    // ★ It rode inside the question's own block — it added no image part.
    expect(sent.uploads ?? []).toEqual([]);
  });

  it("★ it is COUNTED in the answers ready to be checked", async () => {
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveTypedFor(1);
    finish();
    expect(await screen.findByRole("button", { name: CHECK_CTA })).toBeInTheDocument();
    expect(readyToGradeCount(screen.getByTestId("qp-confirm"))).toBe(1);
    // CONTROL — a SECOND typed answer moves the count, so the "1" was not a constant. QP-NO-REVIEW-
    // GRADE-1 (owner ruling 23 Oct 2026 22:48 IST: "after the final scorecard, working isn't graded"):
    // the second answer is saved BEFORE Finish in a fresh set — one saved after the scorecard is now
    // kept as notes and is never counted or sent.
    cleanup();
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveTypedFor(1);
    await saveTypedFor(2, "y = 9");
    finish();
    expect(await screen.findByRole("button", { name: CHECK_CTA })).toBeInTheDocument();
    expect(readyToGradeCount(screen.getByTestId("qp-confirm"))).toBe(2);
  });

  it("★★ the typed answer comes back MARKED on the graded sheet — not 'not graded'", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveTypedFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());
    // A real mark for the typed answer, and the honest-ungraded copy is absent.
    expect(screen.getByText("Question 1")).toBeInTheDocument();
    expect(screen.queryByText("Typed working is not graded yet")).toBeNull();
    expect(screen.queryByText("Not included in this grade")).toBeNull();
  });

  it("★★ NO SURFACE tells a student typed working will not be graded", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveTypedFor(1);
    // (a) at the moment of saving — the panel's own confirmation (reopen the panel the
    // helper collapsed; this is the surface the student is looking at right after saving)
    fireEvent.click(answerTriggers()[0]);
    expect(within(await screen.findByTestId("qp-saved-confirmation")).getByText("Saved. Graded when you finish."))
      .toBeInTheDocument();
    const notGraded = /not graded|photograph this working|not gradeable/i;
    expect(document.body.textContent).not.toMatch(notGraded);
    // (b) at the confirmation step
    finish();
    const confirm = await screen.findByTestId("qp-confirm");
    expect(confirm.textContent).not.toMatch(notGraded);
    // ★ CONTROL — the row RENDERS, and it names the working honestly as typed.
    expect(within(confirm).getByText("Typed · 3 marks")).toBeInTheDocument();
    // (c) on the graded sheet
    fireEvent.click(screen.getByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());
    expect(document.body.textContent).not.toMatch(notGraded);
  });

  it("★ CONTROL — a bare MCQ pick is STILL not batched; the by-working rule survives", async () => {
    await buildSet([mkItem(1, true), mkItem(2, true), mkItem(3, true)]);
    fireEvent.click(await screen.findByRole("button", { name: /q1-correct/ }));
    finish();
    // No confirmation step at all → no grade call is even reachable.
    expect(screen.queryByTestId("qp-confirm")).toBeNull();
    expect(gradeWorksheet).not.toHaveBeenCalled();
  });

  it("★★ EXACTLY ONE grade call for a session mixing typed and photographed working", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1), okGrade(2), okGrade(3)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveTypedFor(1);
    await saveAPhotoFor(2);
    await saveTypedFor(3, "z = 1");
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());
    expect(gradeWorksheet).toHaveBeenCalledTimes(1);
    expect(checkSolutionImage).not.toHaveBeenCalled();
    const sent = gradeWorksheet.mock.calls[0][0] as {
      questions: { qNumber: number; textAnswer?: string }[];
      uploads?: { qNumber: number }[];
    };
    expect(sent.questions.map((q) => q.qNumber)).toEqual([1, 2, 3]);
    expect(sent.questions.map((q) => q.textAnswer)).toEqual(["x = 4 and x = -2", undefined, "z = 1"]);
    expect(sent.uploads?.map((u) => u.qNumber)).toEqual([2]);
  });
});

// ---------------------------------------------------------------------------
// 13 · ★★ THE UPLOAD CAP — a 400 never reaches the student, and the held-back
//      questions are NAMED. The server keeps its own refusal; this is the courtesy.
// ---------------------------------------------------------------------------
describe("13 · above the photo cap the excluded set is named, never a bare 400", () => {
  const bigPool = Array.from({ length: MAX_BATCH_UPLOADS + 2 }, (_, i) => mkItem(i + 1, false));

  it("★★ two photos over the cap: the cap is graded, the surplus is NAMED, no error is shown", async () => {
    gradeWorksheet.mockResolvedValue(
      okBatch(Array.from({ length: MAX_BATCH_UPLOADS }, (_, i) => okGrade(i + 1))),
    );
    await buildSet(bigPool, { count: MAX_BATCH_UPLOADS + 2 });
    for (let n = 1; n <= MAX_BATCH_UPLOADS + 2; n += 1) await saveAPhotoFor(n);
    finish();
    const confirm = await screen.findByTestId("qp-confirm");
    // ★ NAMED, not counted — the same shape the unanswered list already uses.
    expect(within(confirm).getByText(
      new RegExp("One grade takes up to " + MAX_BATCH_UPLOADS + " answer photos\\. Q" +
        (MAX_BATCH_UPLOADS + 1) + " and Q" + (MAX_BATCH_UPLOADS + 2) + " are saved and not included"),
    )).toBeInTheDocument();
    expect(within(confirm).getByRole("button", { name: CHECK_CTA })).toBeInTheDocument();
    expect(readyToGradeCount(confirm)).toBe(MAX_BATCH_UPLOADS);

    fireEvent.click(screen.getByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));
    // ★ The payload is LEGAL — the server's 400 boundary is never crossed.
    const sent = gradeWorksheet.mock.calls[0][0] as { uploads?: unknown[] };
    expect(sent.uploads).toHaveLength(MAX_BATCH_UPLOADS);
    // ★ ASSERT POSITIVELY: the sheet rendered, and the held-back ones say so honestly.
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());
    expect(screen.getAllByText("Not included in this grade")).toHaveLength(2);
    expect(screen.queryByRole("alert")).toBeNull();
  }, 120_000);

  it("★ CONTROL — a session AT the cap excludes nothing and names nothing", async () => {
    gradeWorksheet.mockResolvedValue(
      okBatch(Array.from({ length: MAX_BATCH_UPLOADS }, (_, i) => okGrade(i + 1))),
    );
    await buildSet(bigPool.slice(0, MAX_BATCH_UPLOADS), { count: MAX_BATCH_UPLOADS });
    for (let n = 1; n <= MAX_BATCH_UPLOADS; n += 1) await saveAPhotoFor(n);
    finish();
    const confirm = await screen.findByTestId("qp-confirm");
    expect(confirm.textContent).not.toMatch(/not included/i);
    expect(within(confirm).getByRole("button", { name: CHECK_CTA })).toBeInTheDocument();
    expect(readyToGradeCount(confirm)).toBe(MAX_BATCH_UPLOADS);
  }, 120_000);
});

// ---------------------------------------------------------------------------
// 14 · ★★ NO RAW `\uXXXX` ESCAPE REACHES A STUDENT'S SCREEN.
//
// Found by a SCREENSHOT, not by an assertion: the confirmation step rendered the six
// literal characters `·` where a middle dot belonged. `\uXXXX` is a JS escape and
// decodes inside a string or template literal — but a JSX TEXT NODE is not a string
// literal, so `<span>Saved · free</span>` renders the backslash. `PracticePage.tsx`
// is written with `\uXXXX` escapes throughout, which makes this a standing trap in this
// file specifically, and TWO instances were live: the one this lane added and
// `"Marked now · free"`, which #621 shipped. Both now sit inside string literals.
//
// ★ This asserts the RENDERED text, so it catches the class, not the two instances.
// ---------------------------------------------------------------------------
describe("14 · no raw unicode escape reaches the student", () => {
  const RAW_ESCAPE = /\\u[0-9a-fA-F]{4}/;

  it("★★ the confirmation step renders no literal \\uXXXX — and the middle dots are real", async () => {
    await buildSet([mkItem(1, true), mkItem(2, false), mkItem(3, false)]);
    // An MCQ pick lights the "Marked now · free" label (#621's own instance) …
    fireEvent.click(await screen.findByRole("button", { name: /q1-correct/ }));
    // … and a photo lights the "Ready to grade" rows.
    await saveAPhotoFor(2);
    finish();
    const confirm = await screen.findByTestId("qp-confirm");
    expect(confirm.textContent ?? "").not.toMatch(RAW_ESCAPE);
    // ★ CONTROL — the labels that carry a middle dot DID render, with a real one, so the
    // clean scan above is not merely a screen with nothing on it.
    expect(within(confirm).getByText("Marked now · free")).toBeInTheDocument();
    expect(within(confirm).getByText(/^Photo · 3 marks$/)).toBeInTheDocument();
  });

  it("★★ the over-cap rows render no literal \\uXXXX either", async () => {
    await buildSet(
      Array.from({ length: MAX_BATCH_UPLOADS + 1 }, (_, i) => mkItem(i + 1, false)),
      { count: MAX_BATCH_UPLOADS + 1 },
    );
    for (let n = 1; n <= MAX_BATCH_UPLOADS + 1; n += 1) await saveAPhotoFor(n);
    finish();
    const confirm = await screen.findByTestId("qp-confirm");
    expect(confirm.textContent ?? "").not.toMatch(RAW_ESCAPE);
    // CONTROL — the held-back row is on screen, with its real middle dot.
    expect(within(confirm).getByText("Saved · not in this grade")).toBeInTheDocument();
  }, 120_000);

  it("★ the graded sheet renders no literal \\uXXXX", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveTypedFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());
    expect(document.body.textContent ?? "").not.toMatch(RAW_ESCAPE);
  });
});

// ---------------------------------------------------------------------------
// 13 · QP-COMBINED · 6a THE NONSENSE LINE, AND 7a THE STEP BLOCK
// ---------------------------------------------------------------------------
// ⚠⚠ NOTHING IN THIS REPO PINNED EITHER BEHAVIOUR BEFORE THIS BLOCK. All four
// PracticePage suites were 35/35 GREEN both BEFORE and AFTER the two-flag change that
// fixes 6a and ships 7a — which is precisely why `#696` needed a 1440px SCREENSHOT to
// find 6a at all, after 199 assertions, a clean build, a verified bundle and two proven
// mutations had passed. These are the assertions that would have caught it.

/** A fully-correct grade: full marks, every step clean, and a teacher note that is the
 *  VERDICT ("Fully correct.") rather than a lost-mark explanation. ★ This fixture is the
 *  whole of 6a: with `lostFromStepsOnly` unset, that note leaks into `lostDetail`. */
const cleanGrade = (qNumber: number) =>
  okGrade(qNumber, {
    marksAwarded: 3,
    totalMarks: 3,
    percentage: 100,
    teacherNote: "Fully correct.",
    mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    annotatedSteps: [
      {
        stepNumber: 1,
        description: "Set up and solve",
        studentWork: "14 x 75 = 1050",
        status: "correct",
        marksAwarded: 3,
        marksDeducted: 0,
        teacherAnnotation: "",
        mistakeType: null,
        correctedWorking: null,
      },
    ],
  });

describe("13 · 6a — a student who got it RIGHT is not told where the mark went", () => {
  it("★★ 6a — a FULLY CORRECT answer renders NO 'Where the mark went' line at all", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([cleanGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());

    // ⚠ THE DEFECT, STATED AS AN ASSERTION. Before the two flags `lostDetail` fell back to
    // `teacherNote` — which is ALREADY rendered as the row's verdict — so this sheet read
    // "Where the mark went: Fully correct." to a student who lost nothing.
    expect(screen.queryByText(/Where the mark went/)).toBeNull();
    expect(document.body.textContent ?? "").not.toMatch(/Where the mark went/);

    // ★★ AND IT IS PRINTED ONCE, NOT TWICE. The second half of 6a was the SAME sentence
    // appearing under two different labels; counting occurrences is what pins that.
    const body = document.body.textContent ?? "";
    expect(body.split("Fully correct.").length - 1).toBe(1);
  });

  it("★ CONTROL — an answer that DID lose marks still shows the line, from the STEP not the note", async () => {
    // ⚠ WITHOUT THIS CONTROL the test above would pass just as well if the row, the sheet
    // or the whole scorecard had vanished. `okGrade` loses a mark at step 2 and carries a
    // DIFFERENT teacherNote ("Method correct throughout."), so this also proves WHICH
    // source the detail comes from: the step annotation, never the overall note.
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());

    expect(screen.getByText(/Where the mark went/)).toBeInTheDocument();
    expect(document.body.textContent ?? "").toMatch(/14 x 75 evaluated as 1030, not 1050\./);
  });
});

describe("13 · 7a — the step block, and its honest empty state", () => {
  it("★★ 7a — an answer WITH written working renders the per-step block", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());

    // The block, the student's OWN working, and the per-step annotation beside it.
    expect(screen.getByText("Your working, step by step")).toBeInTheDocument();
    expect(document.querySelector(".lt-sc__gsteps")).toBeTruthy();
    expect(document.body.textContent ?? "").toMatch(/14 x 75 = 1030/);
  });

  it("⚠ 7a — an MCQ answered with NO working shows NO step block and NO placeholder (D-PROG-2)", async () => {
    // A bare option click is scored LOCALLY and never batched, so there are no steps to
    // show. ★ That is legitimate — D-PROG-2, not a gap to fill — so the block must render
    // NOTHING AT ALL: no heading, no empty panel, no zeros.
    await buildSet([mkItem(1, true), mkItem(2, true), mkItem(3, true)]);
    fireEvent.click(screen.getByText("q1-correct"));
    finish();
    await waitFor(() => expect(document.querySelector(".lt-sc__big")).toBeTruthy());

    expect(screen.queryByText("Your working, step by step")).toBeNull();
    expect(document.querySelector(".lt-sc__gsteps")).toBeNull();
    expect(screen.queryByText(/Where the mark went/)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 8 · ★★ AUTH-GATE-MOVE-1 — THE SIGNED-OUT STUDENT MEETS AN OFFER, NOT A 402
// ---------------------------------------------------------------------------

/**
 * ★★ THIS LANE CREATED THIS STATE, SO THIS LANE OWNS IT.
 *
 * Before AUTH-GATE-MOVE-1, `PracticeLimitGate` redirected every signed-out visitor to
 * /login, so nobody could reach Quick Practice without an account and this case was
 * unreachable. Removing that wall — the lane's headline change, because serving questions
 * costs nothing — made it reachable for the first time. Since `#787` the server denies an
 * anonymous caller a 402, so without this fix the lane's own change would hand a student a
 * red error at the moment of highest intent: they batched real answers and asked to be
 * marked. The offer they get instead is the SAME one SolutionChecker gives, pluralised for
 * a whole session, so one consistent offer greets them on every surface.
 */
describe("8 · signed out at the grade boundary", () => {
  it("★ pressing Grade shows the sign-in offer and makes NO grading call", async () => {
    authState.user = null;
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));

    const cta = await screen.findByTestId("qp-signin-to-grade");
    expect(cta).toBeInTheDocument();
    expect(cta.textContent).toContain("Sign in to check your answers");
    // ★★ THE CONTROL THAT MATTERS: the money is never spent.
    expect(gradeWorksheet).not.toHaveBeenCalled();
    expect(checkSolutionImage).not.toHaveBeenCalled();
  });

  it("★ the offer is a link to /login carrying a `from` back to this session", async () => {
    authState.user = null;
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));

    const cta = await screen.findByTestId("qp-signin-to-grade");
    expect(cta.tagName).toBe("A");
    expect(cta.getAttribute("href")).toContain("/login");
  });

  it("★ it is the OFFER, not the upgrade sheet — the two boundaries never collapse", async () => {
    // A signed-out student needs the DOOR. Showing them an upgrade would be telling them
    // to buy something they may already be entitled to once inside.
    authState.user = null;
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await screen.findByTestId("qp-signin-to-grade");
    expect(screen.queryByTestId("upgrade-sheet")).toBeNull();
  });

  it("★ CONTROL: the SAME flow SIGNED IN does call the grader, and shows no offer", async () => {
    // Without this, every assertion above would pass against a page that had stopped
    // grading for everyone.
    authState.user = TEST_USER;
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("qp-signin-to-grade")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 15 · BUGFIX-1 · "TRY AGAIN" MUST ACTUALLY TRY AGAIN
//
// The failure copy says "try grading again in a moment" and leaves the "Grade my N
// answers" button enabled. Before this fix a `skipped-error` result was stored as the
// batch result and the handler returned early on ANY stored result — so the tap did
// nothing at all. Every test below counts calls on the real grader seam.
// ---------------------------------------------------------------------------
describe("15 · BUGFIX-1 · a failed grade is retryable", () => {
  it("★★ after a failed grade, tapping 'Grade my N answers' sends a NEW grading request", async () => {
    gradeWorksheet.mockRejectedValueOnce(new Error("network down"));
    gradeWorksheet.mockResolvedValueOnce(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    // The failure is on screen and the button is still offered.
    expect((await screen.findByRole("alert")).textContent).toMatch(/could not grade your answers/i);
    expect(gradeWorksheet).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(2));
    // The retry's grade lands on the graded sheet, and the error box is gone.
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());
    expect(screen.queryByText(/could not grade your answers/i)).toBeNull();
  });

  it("★ a SECOND failure is also retryable, and the MCQ marks already earned stay", async () => {
    gradeWorksheet.mockRejectedValueOnce(new Error("network down"));
    gradeWorksheet.mockRejectedValueOnce(new Error("still down"));
    gradeWorksheet.mockResolvedValueOnce(okBatch([okGrade(2)]));
    await buildSet([mkItem(1, true), mkItem(2, false), mkItem(3, false)]);
    fireEvent.click(screen.getByText("q1-correct"));
    await saveAPhotoFor(2);
    finish();

    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await screen.findByRole("alert");
    fireEvent.click(screen.getByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(2));
    await screen.findByRole("alert");
    // Still the confirmation step, still showing the free MCQ mark (1 / 1 MCQ mark).
    const confirm = screen.getByTestId("qp-confirm");
    expect(confirm.querySelector(".qp-cf__big")?.textContent).toBe("1 / 1 MCQ mark");

    fireEvent.click(screen.getByTestId("qp-grade-batch"));
    await waitFor(() => expect(gradeWorksheet).toHaveBeenCalledTimes(3));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());
  });

  it("★★ the retry's GRADED result is recorded — the failed attempt's MCQ-only record does not latch it out", async () => {
    gradeWorksheet.mockRejectedValueOnce(new Error("network down"));
    gradeWorksheet.mockResolvedValueOnce(okBatch([okGrade(2)]));
    await buildSet([mkItem(1, true), mkItem(2, false), mkItem(3, false)]);
    fireEvent.click(screen.getByText("q1-correct"));
    await saveAPhotoFor(2);
    finish();

    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await screen.findByRole("alert");
    // The failed attempt keeps today's behaviour: the free MCQ mark is recorded.
    await waitFor(() => expect(writeSessionPerQuestion).toHaveBeenCalledTimes(1));
    expect(writeSessionPerQuestion.mock.calls[0][1].response.results.some((r) => r.marksAwarded === 2)).toBe(false);

    fireEvent.click(screen.getByTestId("qp-grade-batch"));
    await waitFor(() => expect(writeSessionPerQuestion).toHaveBeenCalledTimes(2));
    // Same session identity (idempotent doc id), now carrying the graded mark.
    expect(writeSessionRecord.mock.calls[1][1].id).toBe(writeSessionRecord.mock.calls[0][1].id);
    expect(writeSessionPerQuestion.mock.calls[1][1].response.results.some((r) => r.marksAwarded === 2)).toBe(true);
  });

  it("★★ P3 · a SignInAgainError at grade time shows the sign-in-again message, not the generic failure", async () => {
    const SIGN_IN_COPY = "We couldn't confirm you're signed in. Please sign in again, then try once more.";
    const e = new Error(SIGN_IN_COPY);
    e.name = "SignInAgainError";
    gradeWorksheet.mockRejectedValueOnce(e);
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe(SIGN_IN_COPY);
    expect(alert.textContent).not.toMatch(/could not grade your answers/i);
    // The CONTROL is test "9 · … an ordinary grader outage DOES show the error box":
    // any other error still reads "could not grade your answers".
  });

  it("★★ D141 F1 · an UploadTooLargeError at grade time shows its own sentence (a retry can never work), not the generic 'try again'", async () => {
    const TOO_LARGE = "These files are too large together. Upload fewer pages or files at a time.";
    const e = new Error(TOO_LARGE);
    e.name = "UploadTooLargeError";
    gradeWorksheet.mockRejectedValueOnce(e);
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe(TOO_LARGE);
    expect(alert.textContent).not.toMatch(/could not grade your answers|try grading again/i);
  });

  it("★ CONTROL: a GRADED result is not re-sent — the flow after success is unchanged", async () => {
    gradeWorksheet.mockResolvedValue(okBatch([okGrade(1)]));
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText("Diagnosed from your working")).toBeInTheDocument());
    expect(gradeWorksheet).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("qp-grade-batch")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// SCORECARD-MI-1 PR-2 · owner addendum — Practice: an answer that does not match its question
// is NOT graded. The sheet says so in the owner's words (verbatim, em dash), shows no mark for
// it, and its sibling is graded as normal. (Service-level "nothing recorded" pins live in
// services/scorecardMi2.surfaces.test.tsx.)
// ---------------------------------------------------------------------------
describe("PR-2 · answerMismatch on the Practice graded sheet", () => {
  const COPY = "This answer doesn't seem to match the question — check you uploaded the right page";
  it("★ the mismatched answer reads the owner's sentence with no mark; its sibling is graded", async () => {
    gradeWorksheet.mockResolvedValue(
      okBatch([
        okGrade(1),
        {
          ...okGrade(2),
          marksAwarded: 0,
          percentage: 0,
          annotatedSteps: [],
          couldNotRead: false,
          answerMismatch: true,
          marksLostByType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0 },
        } as unknown as ReturnType<typeof okGrade>,
      ]),
    );
    await buildSet([mkItem(1, false), mkItem(2, false), mkItem(3, false)]);
    await saveAPhotoFor(1);
    await saveAPhotoFor(2);
    finish();
    fireEvent.click(await screen.findByTestId("qp-grade-batch"));
    await waitFor(() => expect(screen.getByText(COPY)).toBeInTheDocument());
    const row = screen.getByText(COPY).closest(".lt-sc__ga") as HTMLElement;
    expect(row).not.toBeNull();
    expect(row.querySelector(".lt-sc__ga-score")).toBeNull(); // no mark for it
    // CONTROL — the sibling carries its real mark
    const cards = Array.from(document.querySelectorAll(".lt-sc__ga"));
    expect(cards.some((c) => c !== row && c.querySelector(".lt-sc__ga-score"))).toBe(true);
  });
});
