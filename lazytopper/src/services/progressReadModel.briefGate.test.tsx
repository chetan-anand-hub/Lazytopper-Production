// @vitest-environment jsdom
/**
 * ME-ENGINE-1 PR-2b — [FU-ME2-BRIEF-CONCEPTS-BELOW-GATE]: ONE gate for NAMING a weakness.
 *
 * The OR-LIVE student after #968: two graded Maths answers (Arithmetic Progression, 0/2 each), two
 * synced mistakes whose recorded concepts are "Identification of AP" and "Sum of n Terms". Me said
 * "We will not name a weakness from one or two questions" while the Tutor brief sent both labels.
 * Here, for the SAME student and window (Month, Me's default and the brief's):
 *   - at 2 graded answers Me's RENDERED page withholds and the brief names nothing — no concept,
 *     no figure, no mistake group;
 *   - above the gate (12 graded answers, 6 on each concept's bank questions) Me names (its hero
 *     split renders) and the brief names the same student's real concepts and Me's "marks on the
 *     table" — and, under COFOUNDER DECISION 61a (the STRICT brief), only concepts that HAVE a row
 *     on Me's Concepts tab for the same window, so each concept carries ≥ MIN_HALF_SAMPLE (3)
 *     graded answers in each half.
 *
 * Mutations this file turns RED: G — `briefFromModel` names concepts without asking
 * `weaknessNamingRung` (the #968 rule); WG (PR-2b, C-W1) — the MI widget names a group without
 * asking `modelNamesWeakness`.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import type { PracticeAttempt } from "./practiceInsights";
import type { MistakeLogEntry } from "./mistakeLogService";

const HOUR = 60 * 60 * 1000;
const NOW = Date.now();

const H = vi.hoisted(() => ({
  attempts: [] as PracticeAttempt[],
  mistakes: [] as MistakeLogEntry[],
  // ME-CONCEPT-1 — the two mistakes' BANK rows (served labels the concept map rolls up to the
  // Exam Trends concepts "nth Term" and "Sum of n Terms"); every other id resolves to nothing.
  bank: {
    "AP-N-EXEM-5-VSA-001": { subtopic: "AP from nth Term", section: "B", topicKey: "arithmetic-progression" },
    "AP-E16": { subtopic: "AP from Sum Formula", section: "C", topicKey: "arithmetic-progression" },
  } as Record<string, { subtopic: string; section: string; topicKey: string }>,
}));

vi.mock("./practiceInsights", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./practiceInsights")>()),
  getAttemptsFromCloud: async (_uid: string, { start }: { start?: number } = {}) =>
    H.attempts.filter((a) => start === undefined || a.timestamp >= start),
}));
vi.mock("./sessionRecords", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./sessionRecords")>()),
  getSessionRecordsFromCloud: async () => [],
  getAllSessionPerQuestionFromCloud: async () => [],
}));
vi.mock("./mistakeLogService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./mistakeLogService")>()),
  getMistakeLogs: async () => [],
  getMistakeLogHistoryFromCloud: async (_uid: string, startMs: number) => ({
    entries: H.mistakes.filter((e) => Date.parse(e.timestamp) >= startMs),
    complete: true,
  }),
}));
vi.mock("./tutorSessionStore", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./tutorSessionStore")>()),
  getTutorTurnsFromCloud: async () => ({ events: [], complete: true }),
}));
vi.mock("./progressBankIndex", () => ({
  conceptForQuestionId: (id: string | null | undefined) => (id ? H.bank[String(id)] ?? null : null),
}));
vi.mock("../components/subscription/UpgradeSheet", () => ({ UpgradeSheet: () => null }));
vi.mock("../hooks/useIsDesktop", () => ({ useIsDesktop: () => true }));
vi.mock("../hooks/useSubscription", () => ({ useSubscription: () => ({ isPremium: true }) }));
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "u-gate", displayName: "Asha Rao" }, loading: false, mistakeLogsHydrated: 0 }),
}));

import { readStudyModel, subjectRungOf, weaknessNamingRung } from "./progressReadModel";
import MeProgressPage, { splitPaperMarks } from "../pages/MeProgressPage";
import { assembleTutorBrief, briefFromModel, TUTOR_BRIEF_WINDOW } from "../pages/tutor/tutorContextBrief";
import { MistakeIntelCard, computeMiCardSummary } from "../components/desktop/MistakeIntelCard";
import { zeroMarksLost } from "../lib/mistakeDisplay";
import { resetMeHomeMemo } from "./meHomeSummary";
import { lostAs } from "../test/miLossFixture";

const UID = "u-gate";
const CHAPTER = "arithmetic-progression";
const WITHHOLD = /We will not name a weakness from one or two questions/;

let n = 0;
function attempt(agoMs: number, scored: number, available: number, questionId?: string): PracticeAttempt {
  n += 1;
  return {
    id: `a${n}`,
    timestamp: NOW - agoMs,
    subject: "maths",
    topicKey: CHAPTER,
    topicName: "Arithmetic Progression",
    questionId: questionId ?? `q${n}`,
    marksScored: scored,
    marksAvailable: available,
    mode: "graded",
    // MI-FIX-1 — the fixture's losses are knowledge gaps (only those make a concept weak).
    ...(scored < available ? { marksLostByType: lostAs(available - scored), marksLostByTypeVersion: 1 } : {}),
  } as unknown as PracticeAttempt;
}
function mistake(id: string, agoMs: number, concept: string, questionId: string): MistakeLogEntry {
  return {
    id,
    questionId,
    timestamp: new Date(NOW - agoMs).toISOString(),
    questionText: "Q",
    topic: "Arithmetic Progression",
    subject: "Maths",
    totalMarks: 2,
    marksLost: 2,
    concept,
    mistakeCounts: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 },
    stepDetails: [],
    marksLostByType: { ...zeroMarksLost(), conceptual: 2 },
    marksLostByTypeVersion: 1,
  } as MistakeLogEntry;
}
const MISTAKES = () => [
  mistake("quick-practice::AP1::AP-N-EXEM-5-VSA-001", 0.5 * HOUR, "Identification of AP", "AP-N-EXEM-5-VSA-001"),
  mistake("quick-practice::AP1::AP-E16", 0.5 * HOUR, "Sum of n Terms", "AP-E16"),
];

async function renderMe(): Promise<void> {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/me"]}>
      <MeProgressPage />
    </MemoryRouter>,
  );
  await user.click(await screen.findByTestId("me-paper-maths"));
}

beforeEach(() => {
  cleanup();
  n = 0;
  // MI-HOME-SYNC — the sidebar's read is memoised per tab; each test is a fresh tab.
  resetMeHomeMemo();
});

describe("[FU-ME2-BRIEF-CONCEPTS-BELOW-GATE] Me and the Tutor brief share ONE gate for naming a weakness", () => {
  it("★ 2 graded answers (the OR-LIVE student): Me withholds, and the brief names NOTHING", async () => {
    H.attempts = [attempt(0.5 * HOUR, 0, 2), attempt(0.5 * HOUR, 0, 2)];
    H.mistakes = MISTAKES();

    const m = await readStudyModel(UID, { window: TUTOR_BRIEF_WINDOW, subject: "maths", nowMs: NOW });
    // Precondition (not vacuous): the chapter HAS two live mistakes with real recorded concepts.
    expect((m.mistakes.byChapter[CHAPTER] ?? []).map((e) => e.concept).sort()).toEqual(["Identification of AP", "Sum of n Terms"]);
    // Me's gate: no hero split → Me names no weakness.
    const both = await readStudyModel(UID, { window: TUTOR_BRIEF_WINDOW, nowMs: NOW });
    expect(splitPaperMarks(subjectRungOf(both.progress, "maths"), m.mistakes.entries)).toBeNull();
    expect(weaknessNamingRung(m)).toBeNull();

    const brief = await assembleTutorBrief({ uid: UID, topicKey: CHAPTER, subject: "maths", nowMs: NOW });
    expect(brief.topic.weakConcepts).toBeUndefined();
    expect(brief.mistakes).toEqual({});
    expect(brief).toEqual(briefFromModel(m, CHAPTER));
    // ME-CONCEPT-1 — below the gate the model fills NO per-concept mistakes either.
    expect(m.mistakes.byConcept).toEqual({});

    // The RENDERED Me says so.
    await renderMe();
    await waitFor(() => expect(screen.getByText(WITHHOLD)).toBeTruthy());
    expect(screen.queryByTestId("me-fix-list")).toBeNull();
    cleanup();

    // PR-2b (C-W1) — the sidebar MI widget names nothing either: no group, no marks figure.
    // MI-HOME-SYNC — the widget reads Me's default window (the month), not the week.
    const week = await readStudyModel(UID, { window: TUTOR_BRIEF_WINDOW, nowMs: NOW });
    const card = computeMiCardSummary(week);
    expect(card.namesWeakness).toBe(false);
    expect(card.topLoss).toBeNull();
    render(
      <MemoryRouter>
        <MistakeIntelCard />
      </MemoryRouter>,
    );
    // MI-CONSISTENCY-1 — the sidebar renders the ONE MI card: below the gate it is the thin state,
    // Me's sentence, with no tile, no chance and no figure at all.
    expect((await screen.findByTestId("mi-card-thin", {}, { timeout: 8000 })).textContent).toMatch(WITHHOLD);
    expect(screen.queryByTestId("mi-card-chance")).toBeNull();
    expect(screen.queryAllByTestId("mi-card-tile")).toHaveLength(0);
    expect(screen.getByTestId("sidebar-mi-card").textContent).not.toMatch(/marks? lost|\d/);
    cleanup();
  });

  it("★ above the gate (12 graded answers): Me names, and the brief names the same student's real concepts and Me's figure", async () => {
    // COFOUNDER DECISION 61a — the answers are on bank questions of the two concepts (6 each, so each
    // concept has a Me row: ≥ 3 per half in the Month), never a full mark (nothing is won back).
    const ROWS = ["AP from nth Term", "AP from Sum Formula"] as const;
    H.attempts = [0.2, 0.4, 20, 30, 50, 70, 100, 130, 160, 200, 250, 300].map((h, i) => {
      const qid = `AP-GATE-${i % 2}-${i}`;
      H.bank[qid] = { subtopic: ROWS[i % 2], section: "B", topicKey: CHAPTER };
      return attempt(h * HOUR, Math.floor(i / 2) % 2, 2, qid);
    });
    H.mistakes = MISTAKES();

    const m = await readStudyModel(UID, { window: TUTOR_BRIEF_WINDOW, subject: "maths", nowMs: NOW });
    const both = await readStudyModel(UID, { window: TUTOR_BRIEF_WINDOW, nowMs: NOW });
    const split = splitPaperMarks(subjectRungOf(both.progress, "maths"), m.mistakes.entries);
    expect(split).not.toBeNull();
    expect(weaknessNamingRung(m)).not.toBeNull();

    const brief = await assembleTutorBrief({ uid: UID, topicKey: CHAPTER, subject: "maths", nowMs: NOW });
    // ME-CONCEPT-1 — the brief names the EXAM TRENDS concepts each mistake's questionId resolves
    // to (never the stored labels "Identification of AP" / "Sum of n Terms").
    expect(brief.topic.weakConcepts).toEqual(["nth Term", "Sum of n Terms"]);
    // == Me: each named concept is a row on Me's Concepts tab for the same subject and window.
    const meRows = m.progress.concepts.filter((r) => r.examConcept).map((r) => r.label).sort();
    expect(meRows).toEqual(["Sum of n Terms", "nth Term"]);
    expect(brief.mistakes.marksLostRecent).toBe(split!.lost);
    expect(brief.mistakes.topType).toBe("knowledge gap");

    await renderMe();
    // ME-PROGRESS-3: above the gate Me does not withhold (no "will not name" card); its concept rows are the model's weak rule.
    await screen.findByTestId("me-summary", {}, { timeout: 8000 });
    expect(screen.queryByTestId("me-fix-held")).toBeNull();
    expect(screen.queryByText(WITHHOLD)).toBeNull();
    cleanup();

    // PR-2b (C-W1) — above the gate the widget names too: the model's group, the model's figure.
    // MI-HOME-SYNC — the widget reads Me's default window (the month), not the week.
    const week = await readStudyModel(UID, { window: TUTOR_BRIEF_WINDOW, nowMs: NOW });
    const card = computeMiCardSummary(week);
    expect(card.namesWeakness).toBe(true);
    expect(card.topLoss?.label).toBe("Knowledge gap");
    render(
      <MemoryRouter>
        <MistakeIntelCard />
      </MemoryRouter>,
    );
    // MI-CONSISTENCY-1 — the ONE MI card names the same weakness: its biggest chance is the
    // concept gap (Me's knowledge group), and its headline is Me's marks on the table.
    const chance = await screen.findByTestId("mi-card-chance", {}, { timeout: 8000 });
    expect(chance.getAttribute("data-type")).toBe("conceptual");
    expect(screen.getByTestId("mi-card-lost").textContent).toBe(`${split!.lost} marks lost`);
    expect(screen.queryByTestId("mi-card-thin")).toBeNull();
    cleanup();
  });
});
