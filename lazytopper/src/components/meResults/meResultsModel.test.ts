// ME-RESULTS-1 - the Me / Progress "My results" list: every surface's graded Class 10 results, newest first, each opening that
// surface's OWN saved-result entry (the links Home's "See results", the Practice hub and the IQ picker already use).
import { describe, it, expect } from "vitest";
import type { SessionRecord, SessionSurface } from "../../services/sessionRecords";
import type { IqCheckRecord } from "../../services/importantQuestionsResults";
import { awayResultHref } from "../../services/gradedWhileAway";
import { buildQuickPracticeReviewHref, SCORECARD_REVIEW_PARAM } from "../../pages/tutor/scorecardReviewHref";
import { sessionsPickerHref } from "../practice/SessionsPicker";
import { seriesKeyOfWorksheetId } from "../../lib/testSeries/testSeries";
import {
  buildMeResults,
  isMeGradedResult,
  meResultCodeLine,
  meResultHref,
  rowsForTab,
  seriesParamsOf,
  withMeSource,
  ME_RESULT_LABEL,
} from "./meResultsModel";

function rec(id: string, surface: SessionSurface, over: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id,
    worksheetId: `ws-${id}`,
    surface,
    title: `${surface} ${id}`,
    subject: "maths",
    topicKeys: ["real-numbers"],
    questionIds: ["q1"],
    marksAwarded: 6,
    marksTotal: 10,
    status: "graded",
    fourType: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null,
    gradedAt: 1_000,
    perQuestionRef: id,
    dedupKey: `u1::${id}`,
    ...over,
  };
}

function iq(id: string, gradedAt: number, subject: "maths" | "science" = "science"): IqCheckRecord {
  return {
    id,
    questionId: "ple-hpq-1",
    questionText: "Explain why the sky is blue.",
    subject,
    topic: "Light",
    marksAwarded: 2,
    marksTotal: 3,
    gradedAt,
    attemptId: "a1",
    response: {
      ok: true,
      results: [
        {
          qNumber: 1, couldNotRead: false, totalMarks: 3, ok: true, marksAwarded: 2, percentage: 67, annotatedSteps: [],
          mistakeSummary: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 }, teacherNote: "",
        },
      ],
    } as unknown as IqCheckRecord["response"],
    v: 1,
  };
}

/** The Important Questions page's card mapping (`iqScorecardRecord`, pinned by iqResultsModel.test.ts) is passed in; a stand-in
 *  here keeps this pure test off the clock (that mapping builds an Answer Checker record, which reads it). */
function iqScorecardRecord(c: IqCheckRecord): SessionRecord {
  return rec(c.id, "check-improve", { subject: c.subject, marksAwarded: c.marksAwarded, marksTotal: c.marksTotal, gradedAt: c.gradedAt });
}

const params = (href: string) => new URLSearchParams(href.split("?")[1] ?? "");
const pathOf = (href: string) => href.split("?")[0];

describe("every surface's graded results, in one list", () => {
  const records = [
    rec("WS-M-RN-01", "worksheet", { gradedAt: 6_000 }),
    rec("CT-M-RN-01", "chapter-test", { gradedAt: 5_000 }),
    rec("FM-S-01", "full-mock", { subject: "science", gradedAt: 4_000 }),
    rec("CI-M-01", "check-improve", { gradedAt: 3_000 }),
    rec("QP-M-01", "quick-practice", { gradedAt: 2_000 }),
  ];
  const rows = buildMeResults(records, [iq("IQ-S-abcd1234", 7_000)], iqScorecardRecord);

  it("lists each surface kind, newest first", () => {
    expect(rows.map((r) => r.kind)).toEqual([
      "important-questions",
      "worksheet",
      "chapter-test",
      "full-mock",
      "check-improve",
      "quick-practice",
    ]);
  });

  it("each row opens its surface's own saved-result entry (with Me's back-nav)", () => {
    const by = new Map(rows.map((r) => [r.kind, r.href]));
    for (const r of records.filter((x) => x.surface !== "quick-practice")) {
      const own = awayResultHref({ code: r.id, surface: r.surface as "worksheet", subject: r.subject, topicKeys: r.topicKeys });
      expect(pathOf(by.get(r.surface)!)).toBe(pathOf(own));
      expect(params(by.get(r.surface)!).get(SCORECARD_REVIEW_PARAM)).toBe(r.id);
    }
    expect(pathOf(by.get("chapter-test")!)).toBe("/chapter-test/10/Maths/real-numbers");
    expect(pathOf(by.get("full-mock")!)).toBe("/full-mock/10/Science");
    expect(pathOf(by.get("check-improve")!)).toBe("/check-improve");
    expect(pathOf(by.get("worksheet")!)).toBe("/practice/worksheets");
    const qp = by.get("quick-practice")!;
    expect(pathOf(qp)).toBe(pathOf(buildQuickPracticeReviewHref(records[4])));
    expect(params(qp).get(SCORECARD_REVIEW_PARAM)).toBe("QP-M-01");
    // Important Questions: that page's own "My results" (the Practice hub picker's link).
    expect(pathOf(by.get("important-questions")!)).toBe(pathOf(sessionsPickerHref("important-questions", "10", "Science")));
    expect(params(by.get("important-questions")!).get("history")).toBe("1");
    for (const r of rows) {
      expect(params(r.href).get("source")).toBe("me");
      expect(params(r.href).get("returnTo")).toBe("/me");
    }
  });

  it("the code line names the surface (an Important Questions check shows no internal id)", () => {
    const ct = rows.find((r) => r.kind === "chapter-test")!;
    expect(meResultCodeLine(ct)).toBe("Chapter Test · CT-M-RN-01");
    expect(meResultCodeLine(rows.find((r) => r.kind === "check-improve")!)).toBe("Answer Checker · CI-M-01");
    expect(meResultCodeLine(rows[0])).toBe("Important Questions");
    expect(Object.values(ME_RESULT_LABEL).join(" ")).not.toMatch(/Check & Improve/);
  });

  it("marks come from the record (the IQ card shape is the page's own mapping)", () => {
    expect(rows[0].record.marksAwarded).toBe(2);
    expect(rows[0].record.marksTotal).toBe(3);
    expect(rows.find((r) => r.kind === "worksheet")!.record.marksAwarded).toBe(6);
  });
});

describe("Full Mocks - Maths, Science and Test Series full papers (parent feedback 13 Dec 09:12)", () => {
  const rows = buildMeResults(
    [
      rec("FM-M-03", "full-mock", { gradedAt: 3 }),
      rec("FM-S-02", "full-mock", { subject: "science", gradedAt: 2 }),
      // a Test Series full-length paper is a Full Mock record (its worksheetId names the series paper)
      rec("FM-S-01", "full-mock", { subject: "science", worksheetId: "fm-ts1-s1--mz1abc-7f3", gradedAt: 1 }),
    ],
    [],
    iqScorecardRecord,
  );
  it("every one is listed, each opening its own subject's Full Mock page on THAT paper (whose card offers the graded sheet)", () => {
    expect(rows.map((r) => [r.record.id, pathOf(r.href), params(r.href).get(SCORECARD_REVIEW_PARAM)])).toEqual([
      ["FM-M-03", "/full-mock/10/Maths", "FM-M-03"],
      ["FM-S-02", "/full-mock/10/Science", "FM-S-02"],
      ["FM-S-01", "/full-mock/10/Science", "FM-S-01"],
    ]);
    expect(rows.map((r) => meResultCodeLine(r))).toEqual(["Full Mock · FM-M-03", "Full Mock · FM-S-02", "Full Mock · FM-S-01"]);
  });
  it("a Science mock saved under the wrong subject still opens on the Science page once shown as the surfaces show it", () => {
    // meResultsData applies withPaperSubjects first (REVEAL-SUBJECT-1); the model then routes by the record's subject.
    expect(pathOf(meResultHref(rec("FM-S-04", "full-mock", { subject: "science" })))).toBe("/full-mock/10/Science");
  });
});

describe("only graded Class 10 results", () => {
  it("Class 12 records never appear", () => {
    const c12 = rec("CT-C12S-01-S1", "chapter-test");
    expect(isMeGradedResult(c12)).toBe(false);
    expect(buildMeResults([c12, rec("CT-M-RN-01", "chapter-test")], [], iqScorecardRecord).map((r) => r.record.id)).toEqual([
      "CT-M-RN-01",
    ]);
  });
  it("a paper still waiting for its answer sheet is not a result", () => {
    expect(isMeGradedResult(rec("WS-1", "worksheet", { status: "pending-upload" }))).toBe(false);
    // Chapter Test / Full Mock: the surfaces' own rule - partial counts only once the written sheet was graded.
    expect(isMeGradedResult(rec("CT-1", "chapter-test", { status: "partial" }))).toBe(false);
    expect(isMeGradedResult(rec("CT-2", "chapter-test", { status: "partial", writtenGraded: true }))).toBe(true);
    expect(isMeGradedResult(rec("FM-1", "full-mock", { status: "partial", writtenGraded: false }))).toBe(false);
    // A worksheet graded with some questions left shows (as "partial", like its own list).
    expect(isMeGradedResult(rec("WS-2", "worksheet", { status: "partial" }))).toBe(true);
  });
  it("one row per code (the newest copy)", () => {
    const rows = buildMeResults(
      [rec("WS-1", "worksheet", { gradedAt: 1, marksAwarded: 1 }), rec("WS-1", "worksheet", { gradedAt: 9, marksAwarded: 9 })],
      [],
      iqScorecardRecord,
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].record.marksAwarded).toBe(9);
  });
});

describe("subject tabs", () => {
  const rows = buildMeResults(
    [
      rec("WS-M", "worksheet"),
      rec("FM-S", "full-mock", { subject: "science" }),
      rec("CI-X", "check-improve", {
        questionTopics: [
          { qNumber: 1, subject: "maths", topicSlug: "real-numbers" },
          { qNumber: 2, subject: "science", topicSlug: "light" },
        ],
      }),
    ],
    [],
    iqScorecardRecord,
  );
  it("All / Maths / Science; an Answer Checker paper with both subjects is under both", () => {
    expect(rowsForTab(rows, "all")).toHaveLength(3);
    expect(rowsForTab(rows, "maths").map((r) => r.record.id).sort()).toEqual(["CI-X", "WS-M"]);
    expect(rowsForTab(rows, "science").map((r) => r.record.id).sort()).toEqual(["CI-X", "FM-S"]);
  });
});

describe("withMeSource", () => {
  it("keeps the link's own query", () => {
    const h = withMeSource("/full-mock/10/Maths?review=FM-M-01");
    expect(params(h).get("review")).toBe("FM-M-01");
    expect(params(h).get("source")).toBe("me");
    expect(meResultHref(rec("FM-M-01", "full-mock"))).toBe(h);
  });
});

describe("Test Series papers keep their series context (the page reopens the paper AS that series paper)", () => {
  it("Full Mock: paper=<n> from the record's worksheet id", () => {
    const h = meResultHref(rec("FM-S-02", "full-mock", { subject: "science", worksheetId: "fm-ts1-s7--mz1abc-7f3" }));
    expect(pathOf(h)).toBe("/full-mock/10/Science");
    expect(params(h).get("paper")).toBe("7");
    expect(params(h).get(SCORECARD_REVIEW_PARAM)).toBe("FM-S-02");
  });
  it("Chapter Test: series=1 + paper=<k> (paper 1 when the id names none)", () => {
    const p1 = meResultHref(rec("CT-M-RN-01", "chapter-test", { worksheetId: "ct-ts1-real-numbers--mz1-ab" }));
    expect([params(p1).get("series"), params(p1).get("paper"), params(p1).get("review")]).toEqual(["1", "1", "CT-M-RN-01"]);
    const p3 = meResultHref(rec("CT-M-RN-02", "chapter-test", { worksheetId: "ct-ts1p3-real-numbers--mz1-ab" }));
    expect(params(p3).get("paper")).toBe("3");
  });
  it("an ordinary paper, a focus set, a custom mock: no series params", () => {
    for (const r of [
      rec("FM-M-01", "full-mock", { worksheetId: "fm-mz1abc-7f3" }),
      rec("FM-M-02", "full-mock", { worksheetId: "fm-tsfs-mla1--mz1abc" }),
      rec("FM-M-03", "full-mock", { worksheetId: "fm-cu1-m-abc--mz1" }),
      rec("CT-M-01", "chapter-test", { worksheetId: "ct-mz1-ab" }),
    ]) {
      expect(seriesParamsOf(r)).toEqual({});
      expect(params(meResultHref(r)).has("paper")).toBe(false);
    }
  });
  it("LOCK-STEP: the copied id patterns read exactly what seriesKeyOfWorksheetId reads", () => {
    const ids = [
      "fm-ts1-m1--a", "fm-ts1-s12--a", "fm-ts1-m3-a", "fm-tsfs-mla1--a", "fm-a-b",
      "ct-ts1-real-numbers--a", "ct-ts1p2-life-processes--a", "ct-ts1p9-x--a", "ct-a-b", "",
    ];
    for (const id of ids) {
      const k = seriesKeyOfWorksheetId(id);
      const fm = seriesParamsOf({ surface: "full-mock", worksheetId: id });
      const ct = seriesParamsOf({ surface: "chapter-test", worksheetId: id });
      expect(fm, id).toEqual(k && k.kind === "mock" ? { paper: String(k.n) } : {});
      expect(ct, id).toEqual(k && k.kind === "chapter" ? { series: "1", paper: String(k.paper) } : {});
    }
  });
});
