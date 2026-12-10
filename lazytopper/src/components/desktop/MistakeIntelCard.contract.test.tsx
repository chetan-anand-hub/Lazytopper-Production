// @vitest-environment jsdom
/**
 * MistakeIntelCard — CONTRACT (SCORECARD-MI-1 PR-2, H3 / GA-23). THE REPLACEMENT PROTECTION for
 * the lifted blanket ban on `MistakeIntelCard.tsx` in `check_improve_convergence_acceptance.mjs`
 * (owner ruling 2026-10-05: "taxonomy and wording", "marks not counts").
 *
 * What this file now pins on the card's NEW behaviour:
 *   - its labels come ONLY from lib/mistakeDisplay (the owner's three groups) — no legacy label
 *     ("concept gaps", "calculation slips", "silly mistakes", "presentation issues") can render;
 *   - "checked answers" counts GRADED ANSWERS (attempts with mode "graded"), never MI log entries
 *     (a full-mark answer has no entry, so the log can only count answers that lost marks);
 *   - the biggest loss is decided in MARKS per group when entries carry versioned v2 marks, else
 *     in mistakes — every number with its unit; a group with nothing lost is never named;
 *   - the honest states are unchanged (signed out, no data).
 *
 * ME-ENGINE-1 PR-1 — the card now reads the ONE shared read model (services/progressReadModel),
 * so `computeMiCardSummary` takes a `StudyReadModel`, and the rendered card is driven through the
 * REAL read model over mocked CLOUD streams (attempts, session records, the mistake history).
 *
 * MI-CONSISTENCY-1 (owner ask, 23 Oct 2026) — the sidebar now RENDERS the ONE MI card
 * (components/mi/MiCard: the four stored types + wrong MCQ taps + left blank + no reason
 * recorded, adding up to Me's marks on the table; the same figures as Home). `computeMiCardSummary`
 * is unchanged and still pinned PURE here (checked answers = graded answers; the biggest group in
 * marks, else in counts); the rendered assertions below are re-formed onto the card it now shows.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, configure, cleanup } from "@testing-library/react";
// The first render pays the read model's cold import; the 1 s default wait is a flake source.
configure({ asyncUtilTimeout: 8000 });
import { MemoryRouter } from "react-router-dom";

const h = vi.hoisted(() => ({
  user: { uid: "u1" } as { uid: string } | null,
  entries: [] as unknown[],
  attempts: [] as unknown[],
}));
vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ user: h.user, loading: false, mistakeLogsHydrated: 0 }),
}));
vi.mock("../../services/mistakeLogService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/mistakeLogService")>()),
  getMistakeLogHistoryFromCloud: async () => ({ entries: h.entries, complete: true }),
}));
vi.mock("../../services/practiceInsights", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/practiceInsights")>()),
  getAttemptsFromCloud: async () => h.attempts,
}));
vi.mock("../../services/sessionRecords", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/sessionRecords")>()),
  getSessionRecordsFromCloud: async () => [],
  getAllSessionPerQuestionFromCloud: async () => [],
}));

import { MistakeIntelCard, computeMiCardSummary } from "./MistakeIntelCard";
import { mistakeGroupByKey, MISTAKE_TYPE_LABEL } from "../../lib/mistakeDisplay";
import { readStudyModel } from "../../services/progressReadModel";
import { MI_CARD_COPY } from "../mi/MiCard";
import { MI_ROW_LABEL } from "../../lib/mi/miCardSummary";
import { resetMiScopeForTests } from "../../lib/mi/miScope";
import type { MistakeLogEntry } from "../../services/mistakeLogService";
import type { PracticeAttempt } from "../../services/practiceInsights";
import { buildMistakeView, buildStudyActivity, type StudyReadModel } from "../../services/progressReadModel";
import { emptyWindowed } from "../../services/progressStore";
import { resetMeHomeMemo } from "../../services/meHomeSummary";

/** A read-model snapshot for the pure summary: these entries, and `graded` checked answers. */
function model(entries: MistakeLogEntry[], graded = 0, marksLost = 0): StudyReadModel {
  const end = Date.now();
  const range = { start: end - 7 * 24 * 60 * 60 * 1000, end };
  const progress = emptyWindowed("week");
  progress.activity = { ...progress.activity, gradedAnswers: graded };
  progress.totals = marksLost > 0 ? { marksScored: 0, marksAvailable: marksLost, marksLost, marksNotAttempted: 0, answers: graded } : null;
  // ME-ENGINE-1 PR-2b (C-W1) — a Maths paper ABOVE Me's gate, so the pure summary may name a
  // group (the below-gate case is pinned separately).
  progress.subjects = [{ key: "maths", label: "Maths", before: 50, now: 50, delta: 0, sampleBefore: 3, sampleNow: 3, spanDays: 5, marksScored: 6, marksAvailable: 12 }];
  progress.subjectTotals = { maths: { marksScored: 6, marksAvailable: 12, marksLost: 6, marksNotAttempted: 0, answers: 6 } };
  return {
    window: "week",
    subject: null,
    topicKey: null,
    range,
    progress,
    mistakes: buildMistakeView(entries, range, true),
    activity: buildStudyActivity(progress, [], range, true),
  };
}

const LEGACY = /concept gaps|calculation slips|silly mistakes|presentation issues|Top pattern/i;
const counts = (c: Partial<Record<"conceptual" | "calculation" | "silly" | "presentation", number>>) => ({
  conceptual: 0, calculation: 0, silly: 0, presentation: 0, ...c,
});
const v2 = (m: Record<string, number>) => ({
  marksLostByType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, ...m },
  marksLostByTypeVersion: 1,
});
let seq = 0;
const entry = (marksLost: number, c: Parameters<typeof counts>[0], extra: Record<string, unknown> = {}) =>
  ({ id: `e${++seq}`, timestamp: new Date().toISOString(), topic: "Real Numbers", subject: "Maths", marksLost, mistakeCounts: counts(c), ...extra }) as unknown as MistakeLogEntry;
const attempt = (mode: string, agoMs = 1000) =>
  ({ mode, subject: "maths", topicKey: "real-numbers", marksScored: 1, marksAvailable: 2, timestamp: Date.now() - agoMs }) as unknown as PracticeAttempt;
/** ME-ENGINE-1 PR-2b (C-W1) — 8 graded answers spread over the week: ABOVE Me's naming gate. */
const aboveGate = () => [0.2, 0.4, 20, 30, 50, 70, 100, 130].map((h) => attempt("graded", h * 60 * 60 * 1000));

const renderCard = () => render(<MemoryRouter><MistakeIntelCard /></MemoryRouter>);

beforeEach(() => {
  // MI-HOME-SYNC — the card's read is memoised per tab; each test is a fresh tab.
  resetMeHomeMemo();
  resetMiScopeForTests();
  localStorage.clear();
  h.user = { uid: "u1" };
  h.entries = [];
  h.attempts = [];
});

describe("H3 — checked answers are GRADED ANSWERS, not log entries", () => {
  it("★ 5 graded attempts and 2 MI entries → 5 checked answers (MCQ clicks are not checked answers)", async () => {
    h.entries = [entry(1, { silly: 1 }), entry(2, { conceptual: 1 })];
    h.attempts = [attempt("graded"), attempt("graded"), attempt("graded"), attempt("graded"), attempt("graded"), attempt("mcq")];
    const m = await readStudyModel("u1", { window: "month", tutor: false });
    expect(computeMiCardSummary(m).checkedCount).toBe(5);
  });

  it("★ ME-ENGINE-1 G3 — 'marks lost' is the window's graded-stream loss (Me's 'on the table'), not the MI-entry sum", async () => {
    // 8 graded attempts + 1 MCQ, each (2 available, 1 scored) = 9 marks lost in the graded stream
    // (an MCQ is not a checked answer, but its lost mark is on the table); the two MI entries
    // alone name only 3. The card says 9 — the number Me shows for the same window.
    h.entries = [entry(1, { silly: 1 }), entry(2, { conceptual: 1 })];
    h.attempts = [...aboveGate(), attempt("mcq")];
    renderCard();
    await waitFor(() => expect(screen.getByTestId("mi-card-lost").textContent).toBe("9 marks lost to mistakes"));
  });

  it("★ ME-ENGINE-1 PR-2b (C-W1) — below Me's gate (2 graded answers) the card names NOTHING: no group, no marks figure", async () => {
    h.entries = [entry(2, { conceptual: 1 }, v2({ conceptual: 2 })), entry(2, { conceptual: 1 }, v2({ conceptual: 2 }))];
    h.attempts = [attempt("graded"), attempt("graded")];
    renderCard();
    await waitFor(() => expect(screen.getByTestId("mi-card-thin").textContent).toMatch(/We will not name a weakness from one or two questions/));
    expect(screen.queryByTestId("mi-card-chance")).toBeNull();
    expect(screen.queryAllByTestId("mi-card-tile")).toHaveLength(0);
    expect(screen.getByTestId("sidebar-mi-card").textContent).not.toMatch(/\d/);
  });

  it("the rendered card says it, and never a legacy label", async () => {
    h.entries = [entry(1, { silly: 1 }, v2({ silly: 1 }))];
    h.attempts = aboveGate();
    renderCard();
    await waitFor(() => expect(screen.getByTestId("sidebar-mi-card").getAttribute("data-state")).toBe("ready"));
    expect(screen.getByTestId("sidebar-mi-card").textContent).not.toMatch(LEGACY);
  });
});

describe("H3 — the biggest loss, in the owner's groups and in MARKS when entries carry them", () => {
  it("★ marks decide: 1 conceptual mark vs 1.5 careless marks → Careless (1.5 marks)", () => {
    const s = computeMiCardSummary(
      model([
        entry(1, { conceptual: 1 }, v2({ conceptual: 1 })),
        entry(1.5, { calculation: 1, silly: 2 }, v2({ calculation: 1, silly: 0.5 })),
      ]),
    );
    expect(s.topLoss).toEqual({ group: "careless", label: mistakeGroupByKey("careless").label, amount: "1.5 marks", basis: "marks" });
  });

  it("★ the label comes from lib/mistakeDisplay — calculation is CARELESS, never a concept gap", async () => {
    h.entries = [entry(2, { calculation: 2 }, v2({ calculation: 2 }))];
    h.attempts = aboveGate();
    renderCard();
    const what = await screen.findByTestId("mi-card-chance-what");
    expect(what.textContent).toBe(`${MISTAKE_TYPE_LABEL.calculation} — 2 marks`);
    // careless → Me's "Take these marks back" sheet (a slip-fixing worksheet), never a concept drill
    expect(screen.getByTestId("mi-card-action").getAttribute("href")).toMatch(/^\/practice\/worksheets\?.*mistakeAware=1/);
  });

  it("CONTROL — a count-only window is decided in MISTAKES, with the unit (never called marks)", () => {
    const s = computeMiCardSummary(model([entry(3, { conceptual: 2, presentation: 1 })]));
    expect(s.topLoss).toEqual({ group: "knowledge", label: mistakeGroupByKey("knowledge").label, amount: "2 mistakes", basis: "counts" });
  });

  it("not attempted and reason-not-recorded marks are never a 'biggest loss' (never a mistake group)", () => {
    const s = computeMiCardSummary(model([entry(3, {}, v2({ unattempted: 2, untyped: 1 }))]));
    expect(s.topLoss).toBeNull();
  });
});

describe("honest states unchanged", () => {
  it("signed out → the sign-in prompt, no numbers", async () => {
    h.user = null;
    renderCard();
    expect(await screen.findByText(/Sign in to see mistake patterns/)).toBeTruthy();
  });
  it("no entries → the no-data prompt", async () => {
    renderCard();
    expect(await screen.findByText(MI_CARD_COPY.emptyTitle)).toBeTruthy();
  });
});

describe("MI-HOME-SYNC — MCQ-only marks on the table (owner's live case) are never 'no patterns yet'", () => {
  it("★★ MCQ picks lost marks, no MI entry → '<N> marks lost', all of it a wrong-tap tile, never 'no patterns yet'", async () => {
    // Eight MCQ picks spread over the week, each 1 of 2 → 8 marks on the table in Me; no MI entry.
    h.attempts = [0.2, 0.4, 20, 30, 50, 70, 100, 130].map((hr) => attempt("mcq", hr * 60 * 60 * 1000));
    renderCard();
    await waitFor(() => expect(screen.getByTestId("mi-card-lost").textContent).toBe("8 marks lost to mistakes"));
    const tap = screen.getAllByTestId("mi-card-tile").find((t) => t.getAttribute("data-row") === "wrongTap")!;
    expect(tap.textContent).toBe(`8${MI_ROW_LABEL.wrongTap}`);
    expect(screen.queryByText(MI_CARD_COPY.emptyTitle)).toBeNull();
  });

  it("★ MI-COPY — untyped: the honest line, and 'Check a written answer →' to Check & Improve", async () => {
    h.attempts = [0.2, 0.4, 20, 30, 50, 70, 100, 130].map((hr) => attempt("mcq", hr * 60 * 60 * 1000));
    renderCard();
    const chance = await screen.findByTestId("mi-card-chance");
    expect(chance.textContent).toContain(MI_CARD_COPY.chanceEmpty);
    const check = screen.getByTestId("mi-card-check");
    expect(check.textContent).toBe("Check a written answer →");
    // MI-CONSISTENCY-1 — the sidebar's links come back to the page the student is on (here "/").
    expect(check.getAttribute("href")).toBe("/check-improve?source=me&returnTo=%2F");
  });

  it("MI-COPY CONTROL — the no-data and typed states carry no untyped line", async () => {
    renderCard();
    expect(await screen.findByText(MI_CARD_COPY.emptyTitle)).toBeTruthy();
    expect(screen.queryByTestId("mi-card-chance")).toBeNull();
    cleanup();
    h.entries = [entry(1, { silly: 1 }, v2({ silly: 1 }))];
    h.attempts = aboveGate();
    resetMeHomeMemo();
    h.user = { uid: "u2" };
    renderCard();
    await waitFor(() => expect(screen.getByTestId("mi-card-chance").getAttribute("data-type")).toBe("silly"));
    expect(screen.getByTestId("mi-card-chance").textContent).not.toContain(MI_CARD_COPY.chanceEmpty);
  });
});
