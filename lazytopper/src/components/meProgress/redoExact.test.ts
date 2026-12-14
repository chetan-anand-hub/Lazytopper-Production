// REDO-EXACT-1 - "Re-do these N" serves the EXACT bank questions behind careless slips on every paper surface, across chapters.
import { describe, expect, it } from "vitest";
import { bankIndexEntries } from "../../data/bankChapters/bankIdIndex";
import { paperLookupFromRecords, parsePaperQuestionId, planMistakeRetry } from "../../services/mistakeRetry";
import { redoGroupsFrom, redoPlanFrom } from "./fixModel";

const rows = Array.from(bankIndexEntries());
const pick = (subject: string, topic: string, n: number) =>
  rows.filter(([, q]) => String(q.topicKey).toLowerCase() === topic).slice(0, n).map(([id, q]) => ({ id, subtopic: String(q.subtopic || "").trim() }));
const maths = pick("Maths", "real-numbers", 3);
const sci = pick("Science", "life-processes", 3);
const CTX = { source: "me", returnTo: "/me" } as const;

const entry = (id: string, questionId: string | undefined, topic: string, subject: string, concept?: string) =>
  ({
    id, timestamp: "2026-12-10T10:00:00.000Z", questionText: "q", topic, subject, totalMarks: 2, marksLost: 1,
    mistakeCounts: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 },
    stepDetails: [{ stepNumber: 1, mistakeType: "calculation", marksDeducted: 1 }],
    ...(questionId ? { questionId } : {}), ...(concept ? { concept } : {}),
  }) as never;

const records = [
  { worksheetId: "ws-abc-1", questionIds: ["", ...maths.map((m) => m.id)].slice(1) }, // worksheet
  { worksheetId: "ct-real-numbers-x1", questionIds: maths.map((m) => m.id) }, // chapter test
  { worksheetId: "fm-m-x2", questionIds: [...maths.map((m) => m.id), ...sci.map((s) => s.id)] }, // full mock (Maths + Science)
  { worksheetId: "ct-ts1-life-processes--x3", questionIds: sci.map((s) => s.id) }, // test series chapter paper
  { worksheetId: "ci:CI-1", questionIds: [] }, // answer checker: no bank identity
];
const lookup = paperLookupFromRecords(records);

describe("paper-scoped ids are taken apart", () => {
  it("parses every surface prefix, the #k repeat, and rejects bank ids", () => {
    expect(parsePaperQuestionId("fm:fm-m-x2:q4")).toEqual({ surface: "fm", worksheetId: "fm-m-x2", qNumber: 4, occurrence: 1 });
    expect(parsePaperQuestionId("ci:CI-1:q10#2")).toEqual({ surface: "ci", worksheetId: "CI-1", qNumber: 10, occurrence: 2 });
    expect(parsePaperQuestionId(maths[0].id)).toBeNull();
  });
});

describe("each id shape resolves through its paper's saved list", () => {
  it.each([
    ["worksheet ws:", "ws:ws-abc-1:q2", maths[1].id],
    ["chapter test ct:", "ct:ct-real-numbers-x1:q3", maths[2].id],
    ["full mock fm: (Maths)", "fm:fm-m-x2:q1", maths[0].id],
    ["full mock fm: (Science part)", "fm:fm-m-x2:q4", sci[0].id],
    ["test series ct:", "ct:ct-ts1-life-processes--x3:q2", sci[1].id],
  ])("%s", (_n, qid, bank) => {
    const plan = planMistakeRetry({ questionId: qid, topic: "t", totalMarks: 2 }, lookup);
    expect(plan.kind).toBe("exact");
    expect(plan.kind === "exact" && plan.bankQuestionId).toBe(bank);
  });

  it("bare bank id (Quick Practice) is exact with or without a lookup", () => {
    expect(planMistakeRetry({ questionId: maths[0].id }).kind).toBe("exact");
  });

  it("cannot resolve: unknown paper, number past the list, Answer Checker (own question), repeat #k, no id", () => {
    for (const qid of ["ws:ws-gone:q1", "fm:fm-m-x2:q99", "ci:CI-1:q1", "ci:CI-1:q1#2", "ws:ws-abc-1:q1#2"]) {
      expect(planMistakeRetry({ questionId: qid }, lookup).kind, qid).toBe("similar");
    }
    expect(planMistakeRetry({ questionId: "ws:ws-abc-1:q1" }).kind).toBe("similar"); // no lookup given
    expect(planMistakeRetry({}, lookup).kind).toBe("none");
  });

  it("a saved id that is not a bank row, or contradicts the entry's own concept, is never served", () => {
    const l = paperLookupFromRecords([{ worksheetId: "w1", questionIds: ["not-a-bank-id", maths[0].id] }]);
    expect(planMistakeRetry({ questionId: "ws:w1:q1" }, l).kind).toBe("similar");
    expect(planMistakeRetry({ questionId: "ws:w1:q2", concept: "A concept that is not this row's" }, l).kind).toBe(maths[0].subtopic ? "similar" : "exact");
    expect(planMistakeRetry({ questionId: "ws:w1:q2", concept: maths[0].subtopic || undefined }, l).kind).toBe("exact");
  });
});

describe("one combined cross-chapter set", () => {
  const all = [
    entry("a", "ws:ws-abc-1:q1", "real-numbers", "maths"),
    entry("b", "ct:ct-real-numbers-x1:q2", "real-numbers", "maths"),
    entry("c", "ci:CI-1:q1", "real-numbers", "maths", "Euclid division"), // leftover
  ];

  it("Maths: served ids are exactly the resolved ones, label counts only them, leftover is listed separately", () => {
    const groups = redoGroupsFrom(all, "Maths", CTX, lookup);
    const plan = redoPlanFrom(groups, "Maths", CTX);
    expect(plan.count).toBe(2);
    const q = new URLSearchParams((plan.path ?? "").split("?")[1]);
    const served = (q.get("focusBankIds") ?? "").split(",");
    expect(served).toEqual([maths[0].id, maths[1].id]);
    expect(q.get("strictFocus")).toBe("true");
    expect(q.get("count")).toBe("2");
    expect(plan.fallbacks).toHaveLength(1);
    expect(plan.fallbacks[0].marks).toBe(1);
    expect(plan.fallbacks[0].path).not.toContain("focusBankIds");
    expect(plan.marks).toBe(2);
  });

  it("Science: the Science half of a full mock resolves on the Science paper, not on Maths", () => {
    const sciEntries = [entry("s1", "fm:fm-m-x2:q4", "life-processes", "science"), entry("s2", "ct:ct-ts1-life-processes--x3:q2", "life-processes", "science")];
    const plan = redoPlanFrom(redoGroupsFrom(sciEntries, "Science", CTX, lookup), "Science", CTX);
    const q = new URLSearchParams((plan.path ?? "").split("?")[1]);
    expect((q.get("focusBankIds") ?? "").split(",")).toEqual([sci[0].id, sci[1].id]);
    expect(plan.path).toContain("/practice/10/Science");
    expect(plan.count).toBe(2);
    expect(redoPlanFrom(redoGroupsFrom(sciEntries, "Maths", CTX, lookup), "Maths", CTX).path).toBeNull();
  });

  it("two chapters fold into ONE strict set with topics; served ids are a subset of focusBankIds", () => {
    const mixed = [
      entry("a", "ws:ws-abc-1:q1", "real-numbers", "maths"),
      entry("b", "fm:fm-m-x2:q3", "real-numbers", "maths"),
      entry("c", sci[0].id, "life-processes", "science"),
    ];
    const plan = redoPlanFrom(redoGroupsFrom(mixed, "Maths", CTX, lookup), "Maths", CTX);
    expect(plan.count).toBe(2);
  });

  it("with nothing resolvable the label is not a Re-do count", () => {
    const plan = redoPlanFrom(redoGroupsFrom([entry("c", "ci:CI-1:q1", "real-numbers", "maths", "Euclid division")], "Maths", CTX, lookup), "Maths", CTX);
    expect(plan.count).toBe(0);
    expect(plan.path).toContain("focus=Euclid");
  });
});
