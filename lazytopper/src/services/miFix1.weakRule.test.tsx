// @vitest-environment jsdom
/**
 * MI-FIX-1 — the owner's rulings of 13 Dec 2026 (R1-R5), pinned end to end over the REAL read model
 * (only the cloud streams and the bank id lookup are mocked; progressStore's loss ledger, the read
 * model, the concept resolver and every surface's selector run):
 *
 *   R1  a chapter that lost only CARELESS marks (calculation / silly) is NOT weak — anywhere;
 *   R2  a chapter that lost only EXAM-TECHNIQUE marks (presentation) is NOT weak — it still puts
 *       marks on the table (Me's Start here / "what to fix first");
 *   R3  KNOWLEDGE-GAP (conceptual) marks make a chapter / concept weak;
 *   R4  NOT-ATTEMPTED marks never count;
 *   R5  a later correct answer on the SAME concept shrinks the weak marks (a DIFFERENT concept in the
 *       same chapter leaves them unchanged), and practising more never INCREASES a weakness.
 *
 * Every surface on the brief is asked the same question on the same fixture and must agree:
 *   Weak Area Practice (`weakAreasFromModel`) · Me's chapter tag + Start here (`buildChapters`) ·
 *   Quick Practice's "My weak areas" card (`loadMeConceptRows`) · the tutor's weak concepts
 *   (`briefFromModel`) · the Home / sidebar MI card's weak-area count and concept-gap chapter
 *   (`selectMiCard`) — and "Take these marks back" stays the careless action.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { PracticeAttempt } from "./practiceInsights";
import type { MarksLostByType } from "../lib/mistakeDisplay";
import type { MistakeLogEntry } from "./mistakeLogService";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 13, 6, 0);
const UID = "u-mi-fix-1";

const H = vi.hoisted(() => ({
  attempts: [] as PracticeAttempt[],
  bank: {} as Record<string, { subtopic: string; section: string; topicKey: string }>,
  mistakes: [] as MistakeLogEntry[],
  historyComplete: true,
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
  // The MI log the front door writes for each typed loss (the same cloud collection both reads use).
  getMistakeLogs: async () => H.mistakes,
  getMistakeLogHistoryFromCloud: async () => ({ entries: H.mistakes, complete: H.historyComplete }),
}));
vi.mock("./tutorSessionStore", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./tutorSessionStore")>()),
  getTutorTurnsFromCloud: async () => ({ events: [], complete: true }),
}));
vi.mock("./progressBankIndex", async () => {
  const shape = await import("./progressBankShape");
  return {
    ...shape,
    conceptForQuestionId: (id: string | null | undefined) => (id ? H.bank[String(id).trim()] ?? null : null),
  };
});

import { readStudyModel, type StudyReadModel } from "./progressReadModel";
import { weakAreasFromModel } from "./weakAreas";
import { buildChapters, loadMeConceptRows, resetMeHomeMemo } from "./meHomeSummary";
import { weakMarksOf } from "./meSplit";
import { briefFromModel } from "../pages/tutor/tutorContextBrief";
import { selectMiCard } from "../lib/mi/miCardSummary";
import { fixAreasFrom, miSummaryLine } from "../components/meProgress/fixModel";
import { lostAs } from "../test/miLossFixture";
import { loadWorksheetWeakMarks } from "../components/worksheet/worksheetWeakAreas";

const RN = "real-numbers";
const PO = "polynomials";
const TR = "triangles";
const CI = "circles";
const FTA = "Fundamental Theorem of Arithmetic";

const BANK = {
  "fta-1": { subtopic: "HCF and LCM", section: "B", topicKey: RN },
  "fta-2": { subtopic: "Prime Factorisation", section: "B", topicKey: RN },
  "irr-1": { subtopic: "Irrationality Proof", section: "C", topicKey: RN },
  "po-1": { subtopic: "Graph of Polynomial", section: "B", topicKey: PO },
  "tr-1": { subtopic: "Basic Proportionality Theorem", section: "C", topicKey: TR },
  "ci-1": { subtopic: "Tangent to a Circle", section: "C", topicKey: CI },
};

let seq = 0;
type Kind = keyof MarksLostByType | "not-attempted" | "full";
/** One graded answer (4 marks) `daysAgo`, on bank question `qid`, losing `lost` marks of `kind`. */
function answer(qid: string, daysAgo: number, kind: Kind, lost = 3): PracticeAttempt {
  seq += 1;
  const topicKey = BANK[qid as keyof typeof BANK].topicKey;
  const scored = kind === "full" ? 4 : 4 - lost;
  const base = {
    id: `a${seq}`,
    timestamp: NOW - daysAgo * DAY,
    subject: "maths",
    topicKey,
    topicName: topicKey,
    questionId: qid,
    marksScored: scored,
    marksAvailable: 4,
    correct: scored >= 4,
    mode: "graded",
  };
  if (kind === "full") return base as unknown as PracticeAttempt;
  if (kind === "not-attempted") {
    return { ...base, marksScored: 0, notAttempted: true, marksLostByType: lostAs(4, "unattempted"), marksLostByTypeVersion: 1 } as unknown as PracticeAttempt;
  }
  // The MI front door logs a typed loss (a not-attempted one has no entry, by design — R4).
  H.mistakes.push({
    id: `quick-practice::${base.id}::${qid}`,
    timestamp: new Date(base.timestamp).toISOString(),
    questionText: qid,
    questionId: qid,
    topic: topicKey,
    subject: "Maths",
    totalMarks: 4,
    marksLost: lost,
    mistakeCounts: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, ...(kind in { conceptual: 1, calculation: 1, silly: 1, presentation: 1 } ? { [kind]: 1 } : {}) },
    stepDetails: [],
    marksLostByType: lostAs(lost, kind),
    marksLostByTypeVersion: 1,
  } as unknown as MistakeLogEntry);
  return { ...base, marksLostByType: lostAs(lost, kind), marksLostByTypeVersion: 1 } as unknown as PracticeAttempt;
}
/** Eight answers on one question across the window (both halves measurable → gated rungs). */
const eight = (qid: string, kind: Kind, lost = 3): PracticeAttempt[] =>
  [27, 24, 21, 18, 15, 12, 9, 8].map((d) => answer(qid, d, kind, lost));

const read = (over: Partial<Parameters<typeof readStudyModel>[1]> = {}): Promise<StudyReadModel> =>
  readStudyModel(UID, { window: "month", subject: "maths", tutor: false, nowMs: NOW, ...over });

/** Every surface's answer to "which chapters / concepts are weak?" on the current fixture. */
async function surfaces() {
  resetMeHomeMemo();
  const model = await read();
  const unscoped = await readStudyModel(UID, { window: "month", tutor: false, nowMs: NOW });
  const chapters = buildChapters(model.progress.topics, "Maths", model.mistakes.byChapter);
  const qp = await loadMeConceptRows(UID, "Maths", seq, (q) => readStudyModel(UID, { ...q, nowMs: NOW }));
  const tutor: Record<string, string[]> = {};
  for (const ch of [RN, PO, TR, CI]) {
    const chapterModel = await read({ topicKey: ch, mistakes: false });
    tutor[ch] = briefFromModel(model, ch, chapterModel).topic.weakConcepts ?? [];
  }
  const card = selectMiCard(unscoped, "maths", { source: "home", returnTo: "/" });
  return {
    model,
    weakAreas: weakAreasFromModel(model, "Maths"),
    meTagged: chapters.filter((c) => c.gapType !== null).map((c) => c.key).sort(),
    startHere: chapters.filter((c) => c.lost > 0).map((c) => c.key).sort(),
    qpConcepts: qp.map((r) => r.label),
    tutorWeak: Object.values(tutor).flat(),
    miWeakCount: card.conceptGaps,
    card,
    fixAreas: fixAreasFrom(unscoped.progress, "Maths", model.mistakes.byChapter),
  };
}

beforeEach(() => {
  seq = 0;
  H.bank = { ...BANK };
  H.attempts = [];
  H.mistakes = [];
  H.historyComplete = true;
});

describe("MI-FIX-1 · R1-R4 — what makes a chapter weak, asked of EVERY surface on one fixture", () => {
  const CASES: Array<{ name: string; kind: Kind; weak: boolean; onTable: boolean }> = [
    { name: "R1 · calculation slips only → careless, NOT weak", kind: "calculation", weak: false, onTable: true },
    { name: "R1 · silly slips only → careless, NOT weak", kind: "silly", weak: false, onTable: true },
    { name: "R2 · presentation only → exam technique (still 'what to fix first'), NOT weak", kind: "presentation", weak: false, onTable: true },
    { name: "R3 · conceptual → WEAK", kind: "conceptual", weak: true, onTable: true },
    { name: "R4 · not attempted → no mistake, NOT weak, nothing on the table", kind: "not-attempted", weak: false, onTable: false },
    { name: "no reason recorded (a v2 untyped deduction) → NOT weak", kind: "untyped", weak: false, onTable: true },
  ];

  it.each(CASES)("$name", async ({ kind, weak, onTable }) => {
    // Real Numbers carries the case; Circles is a full-marks chapter so the paper passes Me's gate.
    H.attempts = [...eight("fta-1", kind), ...eight("ci-1", "full")];
    const s = await surfaces();
    const weakKeys = s.weakAreas.map((a) => a.topicKey);
    expect(weakKeys).toEqual(weak ? [RN] : []); // Weak Area Practice
    expect(s.meTagged).toEqual(weak ? [RN] : []); // Me's chapter tag
    expect(s.qpConcepts).toEqual(weak ? [FTA] : []); // Quick Practice "My weak areas"
    expect(s.tutorWeak).toEqual(weak ? [FTA] : []); // the tutor's weak concepts
    expect(s.miWeakCount).toBe(weak ? 1 : 0); // the MI card's weak-area count
    expect(s.startHere).toEqual(onTable ? [RN] : []); // Me's Start here: marks on the table (attempted)
    if (weak) expect(s.weakAreas[0].marksLost).toBe(24); // 8 × 3 knowledge-gap marks
  });

  it("★ mixed chapter: only the knowledge-gap marks rank it (careless marks never add to a weakness)", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 1), ...eight("irr-1", "calculation", 3), ...eight("ci-1", "full")];
    const s = await surfaces();
    expect(s.weakAreas.map((a) => [a.topicKey, a.marksLost])).toEqual([[RN, 8]]);
    expect(s.qpConcepts).toEqual([FTA]); // Irrationality Proofs lost more marks, all careless — not named
    expect(s.tutorWeak).toEqual([FTA]);
  });
});

describe("ME-PROGRESS-5 · the Progress page reconciles to the sidebar card on the same data", () => {
  it("★ Fix these first lists every weak area the card counts, with the same open marks; the summary line adds up to the card", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 3), ...eight("po-1", "conceptual", 2), ...eight("tr-1", "calculation", 1), ...eight("ci-1", "full")];
    const s = await surfaces();
    expect(s.miWeakCount).toBe(2);
    expect(s.fixAreas.map((a) => a.key)).toEqual(s.weakAreas.map((a) => a.topicKey));
    expect(s.fixAreas).toHaveLength(s.miWeakCount);
    expect(s.fixAreas.map((a) => a.marks)).toEqual(s.weakAreas.map((a) => a.marksLost));
    const line = miSummaryLine(s.card, "this month");
    expect(line).toBe(`${s.card.lost} marks lost this month: 40 concept gap · 8 easy`);
    const by = (k: string) => s.card.rows.find((r) => r.key === k)?.marks ?? 0;
    expect(by("conceptual") + by("calculation") + by("silly") + by("presentation") + by("wrongTap") + by("unrecorded")).toBe(s.card.lost);
  });
});

describe("MI-FIX-1 · R5 — a weakness recovers when the marks are won back", () => {
  const weakOf = (m: StudyReadModel, key: string) =>
    weakMarksOf(m.progress.topics.find((r) => r.key === key)) ?? 0;
  const conceptWeak = (m: StudyReadModel, label: string) =>
    weakMarksOf(m.progress.concepts.find((r) => r.label === label)) ?? 0;

  it("★ a later fully-correct answer on the SAME concept (a different question) shrinks it, mark for mark", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 3), ...eight("ci-1", "full")];
    const before = await read();
    expect(weakOf(before, RN)).toBe(24);
    H.attempts.push(answer("fta-2", 2, "full")); // 4 marks won back
    const after = await read();
    expect(weakOf(after, RN)).toBe(20);
    expect(conceptWeak(after, FTA)).toBe(20);
    expect(weakAreasFromModel(after, "Maths")[0].marksLost).toBe(20);
  });

  it("★ the SAME question answered right in a later, separate attempt (e.g. a paper question re-practised) counts too", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 3), ...eight("ci-1", "full"), answer("fta-1", 1, "full")];
    expect(weakOf(await read(), RN)).toBe(20);
  });

  it("★ a correct answer on a DIFFERENT concept in the same chapter leaves it unchanged", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 3), ...eight("ci-1", "full"), answer("irr-1", 2, "full"), answer("irr-1", 1, "full")];
    const m = await read();
    expect(weakOf(m, RN)).toBe(24);
    expect(conceptWeak(m, FTA)).toBe(24);
  });

  it("an EARLIER correct answer, or a partial one, wins nothing back", async () => {
    H.attempts = [answer("fta-2", 29, "full"), ...eight("fta-1", "conceptual", 3), ...eight("ci-1", "full"), answer("fta-2", 1, "calculation", 1)];
    expect(weakOf(await read(), RN)).toBe(24);
  });

  it("★ won back in full → no longer weak on ANY surface", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 1), ...eight("ci-1", "full"), ...[3, 2.5, 2].map((d) => answer("fta-2", d, "full"))];
    const s = await surfaces();
    expect([s.weakAreas, s.meTagged, s.qpConcepts, s.tutorWeak, s.miWeakCount]).toEqual([[], [], [], [], 0]);
  });

  it("★ practising more never INCREASES a chapter's weakness (each extra correct answer only shrinks it)", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 3), ...eight("ci-1", "full")];
    let last = weakOf(await read(), RN);
    const trail = [last];
    for (const [i, qid] of ["fta-2", "irr-1", "fta-1", "fta-2", "irr-1", "fta-2", "fta-1", "fta-2"].entries()) {
      H.attempts.push(answer(qid, 6 - i * 0.5, "full"));
      const now = weakOf(await read(), RN);
      expect(now).toBeLessThanOrEqual(last);
      trail.push(now);
      last = now;
    }
    expect(trail[0]).toBe(24);
    expect(trail[trail.length - 1]).toBe(0); // six FTA answers × 4 marks ≥ 24
  });
});

describe("MI-FIX-1 · THE TUTOR (owner, 13 Dec 12:47: \"the tutor knows your mistakes\") — same fixture, same rule", () => {
  // What the tutor is told about the open chapter: its weak concepts (the ONE rule), the chapter's
  // marks by group (Me's split: knowledge gap / careless / exam technique / not attempted) and its
  // top group, and the subject's most common mistake type.
  const brief = async () => {
    const model = await read();
    const chapterModel = await read({ topicKey: RN, mistakes: false });
    return briefFromModel(model, RN, chapterModel);
  };
  const CASES: Array<{ kind: Kind; group: "knowledge" | "careless" | "examTechnique" | null; weak: string[]; topType: string | undefined }> = [
    { kind: "conceptual", group: "knowledge", weak: [FTA], topType: "knowledge gap" },
    { kind: "calculation", group: "careless", weak: [], topType: "careless" },
    { kind: "silly", group: "careless", weak: [], topType: "careless" },
    { kind: "presentation", group: "examTechnique", weak: [], topType: "exam technique" },
    { kind: "not-attempted", group: null, weak: [], topType: undefined },
  ];

  it.each(CASES)("$kind → weak concepts $weak, chapter's top group $group", async ({ kind, group, weak, topType }) => {
    H.attempts = [...eight("fta-1", kind), ...eight("ci-1", "full")];
    const b = await brief();
    expect(b.topic.weakConcepts ?? []).toEqual(weak); // a weakness ONLY for a knowledge gap
    expect(b.chapter?.topGroup).toBe(group ?? undefined);
    expect(b.mistakes.topType).toBe(topType);
    const by = b.chapter?.byGroup;
    expect(by).toBeDefined();
    const marks = kind === "not-attempted" ? 32 : 24;
    expect(by).toEqual({
      knowledge: kind === "conceptual" ? marks : 0,
      careless: kind === "calculation" || kind === "silly" ? marks : 0,
      examTechnique: kind === "presentation" ? marks : 0,
      notAttempted: kind === "not-attempted" ? marks : 0, // never a mistake group (R4)
      unrecorded: 0,
    });
  });

  it("★ recovery reaches the tutor: a gap won back in full is no longer named weak", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 1), ...eight("ci-1", "full")];
    expect((await brief()).topic.weakConcepts).toEqual([FTA]);
    H.attempts.push(...[3, 2.5].map((d) => answer("fta-2", d, "full")));
    expect((await brief()).topic.weakConcepts).toBeUndefined();
  });
});

describe("MI-FIX-1 · tutor audit T1-T3 — what the brief tells the tutor", () => {
  const brief = async () => {
    const model = await read();
    const chapterModel = await read({ topicKey: RN, mistakes: false });
    return briefFromModel(model, RN, chapterModel);
  };

  it("★ T1 — right after a graded question (below Me's gate) the brief still says graded work EXISTS", async () => {
    H.attempts = [answer("fta-1", 1, "conceptual"), answer("fta-2", 0.5, "full")];
    const b = await brief();
    expect(b.graded).toEqual({ answers: 2, tests: 0, belowGate: true, lastGradedOn: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) });
    expect(b.activity?.questionsAnswered).toBe(2);
    expect(b.topic.weakConcepts).toBeUndefined(); // still names no weakness below the gate
    // CONTROL — above the gate the same block says so.
    H.attempts.push(...eight("ci-1", "full"));
    expect((await brief()).graded?.belowGate).toBe(false);
    // and with no graded work at all there is no block (never an invented 0).
    H.attempts = [];
    expect((await brief()).graded).toBeUndefined();
  });

  it.each([
    ["conceptual", { knowledgeGapMarks: 24, carelessMarks: 0, examTechniqueMarks: 0, marksLost: 24 }],
    ["calculation", { knowledgeGapMarks: 0, carelessMarks: 24, examTechniqueMarks: 0, marksLost: 24 }],
    ["presentation", { knowledgeGapMarks: 0, carelessMarks: 0, examTechniqueMarks: 24, marksLost: 24 }],
    ["not-attempted", null],
  ] as const)("★ T2 — %s: the concept's marks reach the tutor by group, attempted only", async (kind, want) => {
    H.attempts = [...eight("fta-1", kind as Kind), ...eight("ci-1", "full")];
    const fta = (await brief()).chapter?.concepts?.find((c) => c.name === FTA);
    if (!want) {
      expect(fta?.marksLost ?? 0).toBe(0); // a not-attempted question is no lost mark for teaching
      expect(fta?.knowledgeGapMarks ?? 0).toBe(0);
      return;
    }
    expect(fta).toMatchObject(want);
  });

  it("★ T2 — a weakness leads the tutor's concept list even when a careless concept lost more", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 1), ...eight("irr-1", "calculation", 3), ...eight("ci-1", "full")];
    const concepts = (await brief()).chapter?.concepts ?? [];
    expect(concepts.map((c) => [c.name, c.knowledgeGapMarks, c.carelessMarks])).toEqual([
      [FTA, 8, 0],
      ["Irrationality Proofs", 0, 24],
    ]);
  });

  it("★ T2 + R5 — won-back marks reach the tutor's concept row", async () => {
    H.attempts = [...eight("fta-1", "conceptual", 3), ...eight("ci-1", "full"), answer("fta-2", 1, "full")];
    const fta = (await brief()).chapter?.concepts?.find((c) => c.name === FTA);
    expect(fta).toMatchObject({ knowledgeGapMarks: 20, wonBackMarks: 4 });
  });

  it("★ T3 — an incomplete mistake read sends NO type figures (never 'all unrecorded'), and says it is incomplete", async () => {
    H.attempts = [...eight("fta-1", "conceptual"), ...eight("ci-1", "full")];
    const full = await brief();
    expect(full.chapter?.byGroup).toBeDefined(); // CONTROL — a complete read carries them
    expect(full.mistakes.incomplete).toBeUndefined();
    H.historyComplete = false;
    const b = await brief();
    expect(b.mistakes.incomplete).toBe(true);
    expect(b.mistakes.topType).toBeUndefined();
    expect(b.chapter?.byGroup).toBeUndefined();
    expect(b.chapter?.topGroup).toBeUndefined();
    expect(b.chapter?.recent).toBeUndefined();
    expect(b.topic.weakConcepts).toEqual([FTA]); // the rung-based weakness does not depend on the log
  });
});

describe("MI-FIX-1 · review fixes", () => {
  const weakRN = async () => weakMarksOf((await read()).progress.topics.find((r) => r.key === RN)) ?? 0;
  /** A fanned paper question (the id Worksheet / Chapter Test / Full Mock write), on Real Numbers. */
  const slot = (id: string, msAfter: number, kind: Kind, lost = 3): PracticeAttempt => {
    const a = answer("fta-1", 3, kind, lost);
    return { ...a, id: `att-${id}`, questionId: id, timestamp: a.timestamp + msAfter } as PracticeAttempt;
  };

  it("★ (1) questions of the SAME paper never win each other back (Q1 wrong, Q5 right 1 ms later)", async () => {
    // One 8-question worksheet: Q1-Q4 lose 3 knowledge-gap marks each, Q5-Q8 (same chapter) are right
    // 1 ms later — same paper, so nothing is won back (the chapter's rung needs ≥ 6 answers).
    H.attempts = [
      ...eight("ci-1", "full"),
      ...[1, 2, 3, 4].map((q) => slot(`ws:W1:q${q}`, 0, "conceptual", 3)),
      ...[5, 6, 7, 8].map((q) => slot(`ws:W1:q${q}`, 1, "full")),
    ];
    expect(await weakRN()).toBe(12);
    // CONTROL — a later, SEPARATE paper does win it back.
    H.attempts.push(...[1, 2, 3].map((q) => slot(`ws:W2:q${q}`, 60_000, "full")));
    expect(await weakRN()).toBe(0);
  });

  it.each([
    ["calculation", false],
    ["silly", false],
    ["presentation", false],
    ["conceptual", true],
  ] as const)("★ (2) Worksheet: a chapter with only %s marks is named weak = %s (the shared rule)", async (kind, weak) => {
    H.attempts = [...eight("fta-1", kind), ...eight("ci-1", "full")];
    // The worksheet's loader reads at "now" (it takes no clock): pin now to the fixture's NOW so the
    // test is clock-safe (CI runs it at 2030 and at IST midnight).
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    const marks = await loadWorksheetWeakMarks(UID, [{ key: RN, label: "Real Numbers" }, { key: CI, label: "Circles" }]);
    expect([...marks.keys()]).toEqual(weak ? [RN] : []);
    vi.useRealTimers();
  });
});
