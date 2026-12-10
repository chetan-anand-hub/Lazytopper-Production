// DURABLE-CI-1 — the Answer Checker's result is built by ONE set of pure builders for the page AND the grading server: parity
// (the server's record IS the page's), per-question filing of a mixed-subject paper exactly as before, the MI rules, and the moved
// functions identical where their old homes re-export them.
import { describe, it, expect } from "vitest";
import type { CheckSolutionResponse, WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { ciMiItem, ciPaperMixLabel, ciPaperRecord, ciPaperShown, ciSingleRecord, singleCheckToWorksheetResponse } from "./ciRecordBuilders";
import { finalizeRecordPlan, isRecordPlan, planWorksheetId, type CiPaperRecordPlan, type CiSingleRecordPlan } from "./durableRecordPlan";
import { buildCheckImproveSessionRecord } from "./sessionRecordBuilders";
import { withEffectiveCounts } from "../lib/mistakeDisplay";
import { ciPaperMixLabel as fromVariants, countResolvedTopics as countFromVariants } from "../components/results/scorecardVariants";
import { countResolvedTopics } from "./ciRecordBuilders";
import * as detection from "../utils/checkImproveDetection";
import * as pure from "../utils/checkImprovePaper";
import { deriveTopicSource as deriveFromService, singleCheckToWorksheetResponse as adaptFromService } from "./checkImproveGradeService";

const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const row = (qNumber: number, m: number, extra: Partial<WorksheetQuestionGrade> = {}): WorksheetQuestionGrade =>
  ({ qNumber, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: m, percentage: Math.round((m / 3) * 100), annotatedSteps: [{ stepNumber: 1, description: "d", status: m < 3 ? "incorrect" : "correct", marksAwarded: m, marksDeducted: 3 - m, mistakeType: m < 3 ? "calculation" : null }], mistakeSummary: { ...zero, calculation: m < 3 ? 1 : 0 }, teacherNote: "t", ...extra }) as unknown as WorksheetQuestionGrade;
const notFound = (qNumber: number) => ({ qNumber, couldNotRead: true, totalMarks: 3, note: "not found on the uploaded pages" }) as WorksheetQuestionGrade;
// the server's own counts (buildWorksheetBody): graded rows only
const body = (results: WorksheetQuestionGrade[]): WorksheetGradeResponse => {
  const g = results.filter((r) => !r.couldNotRead);
  return { ok: true, worksheetId: "ci:CI-M-MIX-03", results, totalQuestions: results.length, gradedCount: g.length, pendingCount: results.length - g.length, gradedMarksAwarded: g.reduce((t, r) => t + (r.marksAwarded ?? 0), 0), gradedMarksTotal: g.reduce((t, r) => t + r.totalMarks, 0), worksheetTotalMarks: 12, summary: "" };
};

const PLAN: CiPaperRecordPlan = {
  v: 1, key: "c".repeat(32), kind: "ci-paper", code: "CI-M-MIX-03", title: "Answer Checker · CI-M-MIX-03",
  filing: { subject: "Maths", topicName: "Real Numbers", topicSlug: "real-numbers" }, topicSource: "inferred",
  topics: [
    { qNumber: 1, topicSlug: "real-numbers", topicName: "Real Numbers", subject: "Maths" },
    { qNumber: 2, topicSlug: "chemical-reactions-and-equations", topicName: "Chemical Reactions and Equations", subject: "Science" },
    { qNumber: 3, topicSlug: "", topicName: "", subject: "Science" }, // W4: no chapter, but its own subject named
  ],
  detected: [
    { questionNumber: 1, questionText: "Prove root 2 is irrational", section: "C", readMarksSource: "printed", objective: false },
    { questionNumber: 2, questionText: "Balance Fe + H2O", section: "B" },
    { questionNumber: 3, questionText: "Define a catalyst" },
    { questionNumber: 4, questionText: "Q four" },
  ],
};
const RAW = () => body([row(1, 2), row(2, 3), row(3, 1), notFound(4)]);

describe("DURABLE-CI-1 · whole paper — one builder for the page and the server", () => {
  it("the plan is a valid plan; its paper identity is the record's anchor", () => {
    expect(isRecordPlan(JSON.parse(JSON.stringify(PLAN)))).toBe(true);
    expect(planWorksheetId(PLAN)).toBe("ci:CI-M-MIX-03");
    expect(isRecordPlan({ ...PLAN, code: "XX-1" })).toBe(false);
    expect(isRecordPlan({ ...PLAN, filing: { subject: "Art" } })).toBe(false);
  });

  it("PARITY: the server's record + payload equal the page's (the same composition, the same inputs)", () => {
    const pageShown = ciPaperShown({ raw: RAW(), topics: PLAN.topics, detected: PLAN.detected, earlier: null });
    const page = ciPaperRecord({ code: PLAN.code, title: PLAN.title, filing: PLAN.filing, topicSource: PLAN.topicSource, shown: pageShown, detected: PLAN.detected, uid: "u1" })!;
    const server = finalizeRecordPlan(JSON.parse(JSON.stringify(PLAN)), RAW(), "u1")!;
    const strip = <T extends { gradedAt?: unknown }>(x: T) => ({ ...x, gradedAt: 0 });
    expect(strip(server.record)).toEqual(strip(page.record));
    expect(strip(server.payload)).toEqual(strip(page.payload));
    expect(server.mi.ci).toEqual(page.items);
  });

  it("MIXED paper (Maths + Science): titled with its real mix, no single chapter; each question filed under its OWN subject and chapter", () => {
    const built = finalizeRecordPlan(PLAN, RAW(), "u1")!;
    expect(built.record.topicSource).toBe("mixed");
    expect(built.record.topicKeys).toEqual([]);
    expect(built.record.title).toBe("Maths + Science · 2 chapters · CI-M-MIX-03");
    expect(built.mi.ci!.map((it) => [it.questionId, it.filing.subject, it.filing.topicSlug, it.question])).toEqual([
      ["ci:CI-M-MIX-03:q1", "Maths", "real-numbers", "Prove root 2 is irrational"],
      ["ci:CI-M-MIX-03:q2", "Science", "chemical-reactions-and-equations", "Balance Fe + H2O"],
      // unresolved on a MIXED paper: unfiled (never the first question's chapter), its own subject kept (W4)
      ["ci:CI-M-MIX-03:q3", "Science", "", "Define a catalyst"],
    ]);
  });

  it("not found on the pages = 'Not attempted · 0' (in the total, never MI); the read's section stamped", () => {
    const built = finalizeRecordPlan(PLAN, RAW(), "u1")!;
    const q4 = built.payload.response.results[3] as WorksheetQuestionGrade & { notFoundOnPages?: boolean };
    expect(q4.notFoundOnPages).toBe(true);
    expect(built.payload.response.pendingCount).toBe(0);
    expect(built.mi.ci!.some((it) => it.questionId.endsWith(":q4"))).toBe(false);
    expect((built.payload.response.results[0] as { section?: string }).section).toBe("C");
    expect(built.payload.questionTexts).toEqual(["Prove root 2 is irrational", "Balance Fe + H2O", "Define a catalyst", "Q four"]);
  });

  it("a single-chapter paper keeps its chapter and provenance; an unresolved question inherits the paper's chapter", () => {
    const plan: CiPaperRecordPlan = { ...PLAN, topics: [{ qNumber: 1, topicSlug: "real-numbers", topicName: "Real Numbers", subject: "Maths" }] };
    const built = finalizeRecordPlan(plan, body([row(1, 2), row(2, 1)]), "u1")!;
    expect(built.record.topicSource).toBe("inferred");
    expect(built.record.topicKeys).toEqual(["real-numbers"]);
    expect(built.record.title).toBe("Answer Checker · CI-M-MIX-03");
    expect(built.mi.ci!.map((it) => it.filing.topicSlug)).toEqual(["real-numbers", "real-numbers"]);
  });

  it("nothing graded -> no record (as on the page)", () => {
    expect(finalizeRecordPlan(PLAN, body([{ qNumber: 1, couldNotRead: true, totalMarks: 3, note: "blurry" } as WorksheetQuestionGrade]), "u1")).toBeNull();
  });

  it("the MI rules: unreadable, not found and revealed rows are never fed", () => {
    const results = [row(1, 2), { qNumber: 2, couldNotRead: true, totalMarks: 3 } as WorksheetQuestionGrade, row(3, 0, { revealedAnswer: true } as never)];
    const ids = pure.ciQuestionIds("CI-X-1", results);
    expect(ciMiItem(results[0], 0, results, ids, "CI-X-1", PLAN.filing, false, PLAN.detected)).not.toBeNull();
    expect(ciMiItem(results[1], 1, results, ids, "CI-X-1", PLAN.filing, false, PLAN.detected)).toBeNull();
    expect(ciMiItem(results[2], 2, results, ids, "CI-X-1", PLAN.filing, false, PLAN.detected)).toBeNull();
    expect(ciMiItem(results[0], 0, results, ids, "CI-X-1", PLAN.filing, false, null)).toBeNull();
  });
});

describe("DURABLE-CI-1 · single question — one builder for the page and the server", () => {
  const graded = { ok: true, totalMarks: 2, marksAwarded: 1, percentage: 50, annotatedSteps: [], mistakeSummary: { ...zero, calculation: 1 }, teacherNote: "n", modelSolution: "x" } as unknown as CheckSolutionResponse;
  const plan: CiSingleRecordPlan = { v: 1, key: "s".repeat(32), kind: "ci-single", code: "CI-M-REAL-02", title: "Real Numbers · Check #2", subject: "Maths", topicName: "Real Numbers", topicSlug: "real-numbers", topicSource: "confirmed", question: "Find the HCF", marksSource: "printed", detectionOverride: null };

  it("PARITY with the page's old save: the same record (persistCheckImproveSession's builder over the same adapter)", () => {
    const server = finalizeRecordPlan(plan, graded as never, "u1")!;
    const old = buildCheckImproveSessionRecord({ code: plan.code, title: plan.title, subject: "maths", topicSlug: plan.topicSlug, topicSource: plan.topicSource, response: withEffectiveCounts(singleCheckToWorksheetResponse(graded)), uid: "u1" });
    expect({ ...server.record, gradedAt: 0 }).toEqual({ ...old, gradedAt: 0 });
    expect(server.payload.questionTexts).toEqual(["Find the HCF"]);
    expect(server.mi.ciSingle).toEqual({ subject: "Maths", topicName: "Real Numbers", topicSlug: "real-numbers", question: "Find the HCF", marksSource: "printed", detectionOverride: null, graded });
    const page = ciSingleRecord({ ...plan, graded, uid: "u1" })!;
    expect({ ...page.record, gradedAt: 0 }).toEqual({ ...server.record, gradedAt: 0 });
  });

  it("an answer that was not graded saves nothing; an interrupted (paper-shaped) body saves nothing", () => {
    expect(finalizeRecordPlan(plan, { ...graded, couldNotRead: true } as never, "u1")).toBeNull();
    expect(finalizeRecordPlan(plan, body([row(1, 1)]), "u1")).toBeNull();
  });
});

describe("DURABLE-CI-1 · the moved functions are the same functions where their old homes re-export them", () => {
  it("identity", () => {
    expect(fromVariants).toBe(ciPaperMixLabel);
    expect(countFromVariants).toBe(countResolvedTopics);
    expect(adaptFromService).toBe(singleCheckToWorksheetResponse);
    expect(deriveFromService("", false)).toBe("mixed");
    for (const k of ["countDistinctTopics", "isMixedPaper", "perQuestionFiling", "ciQuestionIds", "detectedTextForResult", "detectedItemForResult"] as const) {
      expect((detection as Record<string, unknown>)[k]).toBe((pure as Record<string, unknown>)[k]);
    }
  });
});

describe("DURABLE-CI-1 · LOCK-STEP with the page (the MI moat keeps the page's own lines; the server's copies must match them)", () => {
  it("multiQuestionToCsr: the page's function and the builders' copy are the same text", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const fnText = (file: string) => {
      const src = fs.readFileSync(path.join(__dirname, file), "utf8");
      const m = /function multiQuestionToCsr\(g: WorksheetQuestionGrade\): CheckSolutionResponse \{[\s\S]*?\n\}/.exec(src);
      return m ? m[0] : null;
    };
    const page = fnText("../pages/desktop/DesktopCheckImprovePage.tsx");
    const copy = fnText("./ciRecordBuilders.ts");
    expect(page).not.toBeNull();
    expect(copy).toBe(page);
  });

  it("recordCiQuestion (page) and ciMiItem + recordCiMiItem (shared) make the SAME MI calls for a question", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const page = fs.readFileSync(path.join(__dirname, "../pages/desktop/DesktopCheckImprovePage.tsx"), "utf8");
    const service = fs.readFileSync(path.join(__dirname, "./checkImproveGradeService.ts"), "utf8");
    // the fields the page sends recordMistake / recordAttempt for a paper question, in its order, mapped to the shared item's names
    const pageMistake = /const rec = await recordMistake\(user, csr, \{([\s\S]*?)\}\);/.exec(page)![1];
    const sharedMistake = /const rec = await recordMistake\(user \?\? null, it\.csr, \{([\s\S]*?)\}\);/.exec(service)![1];
    // the same fields, in the same order (shorthand `questionId,` counts as the field it names)
    const fields = (t: string) =>
      t.replace(/\/\/.*$/gm, "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => x.split(":")[0].trim());
    expect(fields(sharedMistake)).toEqual(fields(pageMistake));
    expect(fields(pageMistake)).toEqual(["subject", "topic", "topicKey", "question", "questionId", "surface", "submissionId"]);
    expect(sharedMistake).toContain('surface: "check-improve"');
    // the single check: the page's persistMistakeLog and the shared recordCiSingleMi
    const pageSingle = /const rec = await recordMistake\(user, graded, \{([\s\S]*?)\}\);/.exec(page)![1];
    const sharedSingle = /const rec = await recordMistake\(user \?\? null, mi\.graded, \{([\s\S]*?)\}\);/.exec(service)![1];
    expect(fields(sharedSingle)).toEqual(fields(pageSingle));
  });
});
