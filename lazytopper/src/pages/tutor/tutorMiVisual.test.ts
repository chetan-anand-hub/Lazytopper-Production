// TUTOR-MI-FIX-1 (S2, S3, A1, A2, A3, A4) + TUTOR-VISUAL-1 (V1, V4) — the client halves, pure.
import { describe, expect, it } from "vitest";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import type { TutorBrief } from "../../ai/tutorClient";
import { buildScorecardReturnedWork, mistakeGroupOf, MAX_TOTAL_WORK } from "./tutorRoundTrip";
import { returnMetaOf, latestReturnMeta, returnResultTurn } from "./tutorReturnMeta";
import { composeProgressConceptOpener, matchChapterConcept, returnsToProgress } from "./progressArrival";
import { tutorNcertLinks, ncertRowsForTutorChapter } from "./tutorNcert";
import { dailyFixReturnedWork } from "../../lib/tutorSticky/dailyFix";
import type { MistakeLogEntry } from "../../services/mistakeLogService";
import {
  checkImproveScorecardVariant,
  storedCheckImproveScorecardVariant,
  TUTOR_ABOUT_THIS_LABEL,
} from "../../components/results/scorecardVariants";
import type { SessionRecord } from "../../services/sessionRecords";

// A1 (owner live, 14 Dec): a typed Answer Checker answer "HCF = 2^5 = 32" for the HCF of 96 and 404.
const a1Result = {
  qNumber: 1,
  couldNotRead: false,
  ok: true,
  totalMarks: 3,
  marksAwarded: 1,
  annotatedSteps: [
    { stepNumber: 1, description: "Prime factorise 96 and 404", studentWork: "96 = 2^5 x 3, 404 = 2^2 x 101", status: "correct", marksAwarded: 1.5, marksDeducted: 0, teacherAnnotation: "Correct factorisation.", mistakeType: null, correctedWorking: null },
    { stepNumber: 2, description: "HCF = product of smallest powers of common primes", studentWork: "HCF = 2^5 = 32", status: "incorrect", marksAwarded: 0, marksDeducted: 1.5, teacherAnnotation: "Took the highest power of 2; the HCF takes the smallest: 2^2 = 4.", mistakeType: "conceptual", correctedWorking: "HCF = 2^2 = 4" },
  ],
} as unknown as WorksheetQuestionGrade;

describe("S2 / A1 — the tutor gets the working, step marks, note and mistake group", () => {
  it("the A1 case: the student's own working reaches the returnedWork", () => {
    const rw = buildScorecardReturnedWork("Find the HCF of 96 and 404.", a1Result)!;
    expect(rw.question).toBe("Find the HCF of 96 and 404.");
    expect(rw.marks).toEqual({ awarded: 1, total: 3 });
    expect(rw.steps![1]).toEqual({
      q: 1,
      n: 2,
      description: "HCF = product of smallest powers of common primes",
      status: "incorrect",
      work: "HCF = 2^5 = 32",
      awarded: 0,
      max: 1.5,
      note: "Took the highest power of 2; the HCF takes the smallest: 2^2 = 4.",
      type: "knowledge",
    });
  });
  it("an objective question carries no step marks and no question marks (0-or-full on the answer)", () => {
    const rw = buildScorecardReturnedWork("Q", { ...a1Result, objective: true } as WorksheetQuestionGrade)!;
    expect(rw.marks).toBeUndefined();
    expect(rw.steps!.every((s) => s.awarded === undefined && s.max === undefined)).toBe(true);
  });
  it("owner groups: conceptual = knowledge; calculation/silly = careless; presentation = exam technique", () => {
    expect(mistakeGroupOf("conceptual")).toBe("knowledge");
    expect(mistakeGroupOf("calculation")).toBe("careless");
    expect(mistakeGroupOf("silly")).toBe("careless");
    expect(mistakeGroupOf("presentation")).toBe("examTechnique");
    expect(mistakeGroupOf(null)).toBeNull();
  });
  it("working is bounded; a faulty step keeps its working before a correct one", () => {
    const long = "y".repeat(299);
    const steps = Array.from({ length: 8 }, (_, i) => ({
      ...a1Result.annotatedSteps![1],
      stepNumber: i + 1,
      studentWork: long,
      status: i === 7 ? "incorrect" : "correct",
    }));
    const rw = buildScorecardReturnedWork("Q", { ...a1Result, annotatedSteps: steps } as WorksheetQuestionGrade)!;
    const total = rw.steps!.reduce((n, s) => n + (s.work?.length ?? 0), 0);
    expect(total).toBeLessThanOrEqual(MAX_TOTAL_WORK);
    expect(rw.steps![7].work).toBeTruthy();
  });
  it("a reopened thread keeps the record id in the opener meta, so it re-reads the steps", () => {
    const meta = returnMetaOf("qn:1", null, null, "CI-M-REA-03");
    expect(meta).toEqual({ q: "qn:1", from: "CI-M-REA-03" });
    expect(latestReturnMeta([returnResultTurn("Q1 cost you 2 marks.", meta)])).toEqual(meta);
    expect(returnMetaOf("qn:1")).toEqual({ q: "qn:1" });
  });
});

describe("S3 — the daily-fix hop hands the tutor THAT mistake", () => {
  const entry = {
    id: "ml-1",
    timestamp: "2026-12-10T10:00:00.000Z",
    questionText: "Find the HCF of 96 and 404.",
    topic: "Real Numbers",
    subject: "Maths",
    totalMarks: 3,
    marksLost: 2,
    mistakeCounts: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 },
    stepDetails: [],
  } as unknown as MistakeLogEntry;
  it("question, lost marks of total and the group; flagged as an earlier marked question", () => {
    expect(dailyFixReturnedWork(entry)).toEqual({
      restored: true,
      question: "Find the HCF of 96 and 404.",
      lost: { marks: 2, total: 3, group: "knowledge" },
    });
  });
  it("a won-back or untyped entry hands nothing", () => {
    expect(dailyFixReturnedWork({ ...entry, resolvedAt: "2026-12-11", resolvedBy: "later-correct-attempt" })).toBeNull();
    expect(dailyFixReturnedWork({ ...entry, mistakeCounts: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 } })).toBeNull();
    expect(dailyFixReturnedWork(null)).toBeNull();
  });
});

describe("A2 / A3 — Answer Checker: 'Ask the tutor about this' and a saved paper opens its graded sheet", () => {
  const response = {
    ok: true,
    results: [a1Result],
    totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 1, gradedMarksTotal: 3, worksheetTotalMarks: 3,
  } as unknown as WorksheetGradeResponse;
  const onAsk = () => undefined;
  it("a one-question check offers the tutor in the what-next menu (same hop as the row)", () => {
    const v = checkImproveScorecardVariant({
      topicName: "Real Numbers", code: "CI-M-REA-03", topicSource: "confirmed", response, saved: true,
      onReadSheet: () => undefined, tutorAskFor: () => ({ onAsk }),
    });
    const a = v.actions.find((x) => x.label === TUTOR_ABOUT_THIS_LABEL);
    expect(a?.onClick).toBe(onAsk);
  });
  it("CONTROL: no hop -> no menu item", () => {
    const v = checkImproveScorecardVariant({
      topicName: "Real Numbers", code: "CI-M-REA-03", topicSource: "confirmed", response, saved: true, onReadSheet: () => undefined,
    });
    expect(v.actions.some((x) => x.label === TUTOR_ABOUT_THIS_LABEL)).toBe(false);
  });
  it("the stored (My results) card offers the graded sheet and the tutor", () => {
    const record = {
      id: "CI-M-TRIG-08", surface: "check-improve", title: "Trigonometry · Paper #8", marksAwarded: 1, marksTotal: 3,
      topicSource: "confirmed", fourType: null, gradedAt: 0, questionIds: [], topicKeys: ["trigonometry"],
    } as unknown as SessionRecord;
    const onRead = () => undefined;
    const v = storedCheckImproveScorecardVariant(record, {
      gradedDateLabel: "8 Dec 2026", onDone: () => undefined, response, tutorAskFor: () => ({ onAsk }), onReadSheet: onRead,
    });
    expect(v.actions[0]).toMatchObject({ label: "Read my graded answer sheet", tone: "primary" });
    expect(v.actions[0].onClick).toBe(onRead);
    expect(v.actions.some((x) => x.label === TUTOR_ABOUT_THIS_LABEL)).toBe(true);
  });
});

describe("A4 — Progress -> tutor on a concept", () => {
  it("accepts only the chapter's own concepts, in the chapter's spelling", () => {
    const names = ["Fundamental Theorem of Arithmetic", "HCF and LCM"];
    expect(matchChapterConcept("fundamental theorem of arithmetic", names)).toBe("Fundamental Theorem of Arithmetic");
    expect(matchChapterConcept("Photosynthesis", names)).toBeNull();
    expect(matchChapterConcept("", names)).toBeNull();
  });
  it("returnTo /me gets the named Progress back", () => {
    expect(returnsToProgress("/me")).toBe(true);
    expect(returnsToProgress("/me?tab=progress")).toBe(true);
    expect(returnsToProgress("/topic-hub/10/maths/real-numbers")).toBe(false);
    expect(returnsToProgress(null)).toBe(false);
  });
  const brief = {
    hasData: true, topic: {}, mistakes: {}, windowLabel: "last 30 days",
    chapter: {
      concepts: [
        { name: "Fundamental Theorem of Arithmetic", marksLost: 12.5, attempts: 6, lastSeen: "2026-12-12", knowledgeGapMarks: 2, carelessMarks: 10.5 },
        { name: "HCF and LCM", marksLost: 2, attempts: 2, knowledgeGapMarks: 0, carelessMarks: 2 },
      ],
    },
  } as TutorBrief;
  it("opens with the concept and the last graded work: total labelled, gap only when > 0 (A5)", () => {
    const o = composeProgressConceptOpener("Fundamental Theorem of Arithmetic", brief, "Real Numbers");
    expect(o.text).toContain("You opened Fundamental Theorem of Arithmetic (Real Numbers) from Progress.");
    expect(o.text).toContain("Your last graded question on it was on 2026-12-12.");
    expect(o.text).toContain("You lost 12.5 marks on it in total in the last 30 days. 2 marks of that is still a concept gap");
    const slip = composeProgressConceptOpener("HCF and LCM", brief, "Real Numbers");
    expect(slip.text).toContain("None of it is a concept gap: the marks went to slips, not to the concept.");
  });
  it("the brief lists the concept as untouched: says no graded question is recorded, invents nothing", () => {
    const b = { ...brief, chapter: { ...brief.chapter, untouched: ["Decimal expansions"] } } as TutorBrief;
    const o = composeProgressConceptOpener("Decimal expansions", b, "Real Numbers");
    expect(o.text).toContain("No graded question on it is recorded in the last 30 days yet");
    expect(o.text).not.toMatch(/lost/);
  });
  it("review #1: no brief, a size-trimmed brief, or a concept beyond the list -> 'can't see', never 'none'", () => {
    const cant = "I can't see your record for this concept right now";
    // (a) the brief failed to load
    expect(composeProgressConceptOpener("HCF and LCM", null, "Real Numbers").text).toContain(cant);
    // (b) trimmed to 6 concepts by fitBriefSize (the row and the untouched list are gone)
    const trimmed = { ...brief, chapter: { concepts: brief.chapter!.concepts!.slice(0, 1) } } as TutorBrief;
    const t = composeProgressConceptOpener("HCF and LCM", trimmed, "Real Numbers").text;
    expect(t).toContain(cant);
    expect(t).not.toMatch(/No graded question/);
    // (c) beyond MAX_CHAPTER_CONCEPTS: neither a row nor untouched
    expect(composeProgressConceptOpener("Decimal expansions", brief, "Real Numbers").text).toContain(cant);
  });
});

describe("V1 / V4 — the permanent NCERT button", () => {
  it("every Class 10 chapter has a row from the Hub source; trigonometry has two", () => {
    expect(ncertRowsForTutorChapter("real-numbers").map((r) => r.chapter)).toEqual([1]);
    expect(ncertRowsForTutorChapter("trigonometry").map((r) => r.chapter)).toEqual([8, 9]);
    expect(ncertRowsForTutorChapter("life-processes").map((r) => r.chapter)).toEqual([5]);
  });
  it("links to the Hub reader with returnTo = this tutor thread", () => {
    const [l] = tutorNcertLinks("quadratic-equations", "/tutor/10/Maths/quadratic-equations?source=me", null);
    expect(l.label).toBe("NCERT Ch 4");
    expect(l.code).toBe("jemh104");
    const u = new URL(l.to, "https://x.test");
    expect(u.pathname).toBe("/ncert-class-10");
    expect(u.searchParams.get("read")).toBe("jemh104");
    expect(u.searchParams.get("returnTo")).toBe("/tutor/10/Maths/quadratic-equations?source=me");
    expect(u.searchParams.get("page")).toBeNull();
  });
  it("a figure's NCERT page opens the reader at the page WITHIN the chapter file; another chapter's page does not", () => {
    const [l] = tutorNcertLinks("life-processes", "/tutor/x", { subject: "biology", chapter: 5, page: 90 });
    const page = Number(new URL(l.to, "https://x.test").searchParams.get("page"));
    expect(Number.isInteger(page) && page >= 1 && page < 90).toBe(true);
    const [m] = tutorNcertLinks("life-processes", "/tutor/x", { subject: "physics", chapter: 11, page: 200 });
    expect(new URL(m.to, "https://x.test").searchParams.get("page")).toBeNull();
  });
});

describe("review #8 — the NCERT Hub's returnTo uses the tutor's safe redirect", () => {
  it("rejects external, protocol-relative and backslash forms", async () => {
    const { safeInternalReturnTo } = await import("./tutorPath");
    expect(safeInternalReturnTo("/tutor/10/maths/trigonometry?source=me")).toBe("/tutor/10/maths/trigonometry?source=me");
    expect(safeInternalReturnTo("//evil.com")).toBeNull();
    expect(safeInternalReturnTo("/\\evil.com")).toBeNull();
    expect(safeInternalReturnTo("https://evil.com")).toBeNull();
  });
});
