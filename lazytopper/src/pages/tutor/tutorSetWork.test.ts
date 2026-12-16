import { describe, expect, it } from "vitest";
import { composeSetReturnOpener, lostQuestionIds, setRefOf, setWorkFromAttempts, setWorkFromRecord, trimSetWork } from "./tutorSetWork";

const row = (id: string, over = {}) => ({ id, questionText: `Text ${id}`, options: ["one", "two", "three", "four"], answer: "two", format: "MCQ", marks: 1, ...over });
const rows = new Map(["a", "b", "c"].map((id) => [id, row(id)] as const));
const tap = (qNumber: number, marksAwarded: number, pickedOption?: string) => ({
  qNumber, ok: true, couldNotRead: false, totalMarks: 1, marksAwarded, percentage: 0, annotatedSteps: [], objective: true,
  mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, ...(pickedOption ? { pickedOption } : {}),
});
const record = (over = {}) => ({ id: "QP-1", surface: "quick-practice", title: "Heredity", questionIds: ["a", "b", "c"], marksAwarded: 1, marksTotal: 3, topicKeys: ["heredity"], ...over }) as never;
const payload = (results: unknown[], over = {}) => ({ response: { results }, ...over }) as never;

describe("TUTOR-LOOP-1 - the whole set the student came back from", () => {
  it("a tap-only set: every question with its options, key, pick and verdict", () => {
    const set = setWorkFromRecord(record(), payload([tap(1, 1, "two"), tap(2, 0, "three"), tap(3, 0, "one")]), rows)!;
    expect(set).toMatchObject({ surface: "Quick Practice set", awarded: 1, total: 3, finished: true });
    expect(set.questions[1]).toMatchObject({
      n: 2, result: "zero", awarded: 0, total: 1, questionText: "Text b", options: ["A. one", "B. two", "C. three", "D. four"],
      answerLetter: "B", studentPick: "three", verdict: "wrong",
    });
    expect(set.questions[0]).toMatchObject({ n: 1, result: "full", studentPick: "two", verdict: "right" });
    expect(composeSetReturnOpener(set, "Heredity")).toMatchObject({
      text: "You scored 1 out of 3 on that Heredity set. Q2 and Q3 slipped. Want to go through Q2 first?",
      follow: { send: "Let's go through Q2 from my practice set." },
    });
  });

  it("written work: the steps that lost marks come with the working and the note; another chapter has no text", () => {
    const written = {
      ...tap(1, 1), totalMarks: 3, objective: false,
      annotatedSteps: [
        { stepNumber: 1, description: "Formula", status: "correct", marksAwarded: 1, marksDeducted: 0 },
        { stepNumber: 2, description: "Substitution", status: "incorrect", marksAwarded: 0, marksDeducted: 2, studentWork: "v = u - at", teacherAnnotation: "Sign is wrong", mistakeType: "conceptual" },
      ],
    };
    const set = setWorkFromRecord(record({ surface: "full-mock", questionIds: ["zz"] }), payload([written]), rows)!;
    expect(set.surface).toBe("Full Mock");
    expect(set.questions[0]).toMatchObject({ n: 1, result: "partial", awarded: 1, total: 3 });
    expect(set.questions[0].questionText).toBeUndefined();
    expect(set.questions[0].marked).toHaveLength(1);
    expect(set.questions[0].marked![0]).toMatchObject({ description: "Substitution", work: "v = u - at", note: "Sign is wrong" });
  });

  it("an Answer Checker sheet uses the student's own saved question words", () => {
    const set = setWorkFromRecord(record({ surface: "check-improve", questionIds: [] }), payload([tap(1, 0)], { questionTexts: ["Own question"] }), rows)!;
    expect(set.questions[0].questionText).toBe("Own question");
  });

  it("a long paper keeps full detail on the lost marks only", () => {
    const ids = Array.from({ length: 39 }, (_x, i) => `q${i + 1}`);
    const many = new Map(ids.map((id) => [id, row(id)] as const));
    const results = ids.map((_id, i) => tap(i + 1, i >= 30 ? 0 : 1));
    expect(lostQuestionIds(record({ questionIds: ids }), payload(results))).toEqual(ids.slice(30)); // only these chapters load
    const set = trimSetWork(setWorkFromRecord(record({ questionIds: ids }), payload(results), many)!, []);
    expect(set.questions).toHaveLength(39);
    expect(set.questions.filter((q) => q.options).length).toBe(12);
    expect(set.questions.slice(30).every((q) => q.options)).toBe(true);
  });

  it("a scorecard hop: the opened question is named by number; a misaligned saved paper gets no bank text", () => {
    const res = [tap(1, 1), tap(2, 0), tap(3, 0)];
    expect(setWorkFromRecord(record({ surface: "chapter-test" }), payload(res), rows, "b")!.openedOn).toBe(2);
    expect(setWorkFromRecord(record(), payload(res), rows)!.openedOn).toBeUndefined();
    const off = setWorkFromRecord(record({ surface: "chapter-test" }), payload(res.slice(0, 2)), rows)!;
    expect(off.questions.every((q) => !q.questionText)).toBe(true);
  });

  it("TUTOR-PAPER-TEXT-1: the detail follows the student through a long paper", () => {
    const ids = Array.from({ length: 38 }, (_x, i) => `q${i + 1}`);
    const many = new Map(ids.map((id) => [id, row(id)] as const));
    const full = setWorkFromRecord(record({ questionIds: ids }), payload(ids.map((_id, i) => tap(i + 1, 0))), many)!;
    const detailed = (msgs: Parameters<typeof trimSetWork>[1]) => trimSetWork(full, msgs).questions.filter((q) => q.options).map((q) => q.n);
    expect(detailed([])).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const on = detailed([{ role: "tutor", content: "Q20: the answer is B. Ready for the next one?" }, { role: "user", content: "yes next" }]);
    expect(on[0]).toBe(20);
    expect(on).toContain(21);
    expect(trimSetWork(full, [{ role: "user", content: "explain Q30" }]).order!.slice(0, 2)).toEqual([30, 31]);
    const listed = { role: "tutor" as const, content: "You lost marks on Q2, Q4, Q6 and Q24. Where shall we start?" };
    expect(trimSetWork(full, [listed, { role: "user", content: "Q24 please" }]).order![0]).toBe(24);
    expect(detailed([{ role: "user", content: "explain question 38" }])).toContain(38);
  });

  it("an unfinished set: the answers so far, newest answer per question, and no numbered opener", () => {
    const at = (questionId: string, correct: boolean, timestamp: number, over = {}) => ({ id: `${questionId}${timestamp}`, questionId, correct, timestamp, topicKey: "heredity", ...over }) as never;
    const set = setWorkFromAttempts([at("b", false, 2, { pickedOption: "(c) three" }), at("a", false, 1), at("a", true, 3)], rows)!;
    expect(set.finished).toBe(false);
    expect(set.questions.map((q) => [q.n, q.questionText, q.result])).toEqual([[1, "Text a", "full"], [2, "Text b", "zero"]]);
    expect(composeSetReturnOpener(set, "Heredity")).toBeNull();
  });

  it("the newest return opener decides which set the thread is about", () => {
    const back = (over = {}) => ({ role: "tutor" as const, content: "x", kind: "return-result" as const, ...over });
    expect(setRefOf([back({ set: { id: "QP-1" } }), { role: "user", content: "ok" }])).toEqual({ id: "QP-1" });
    expect(setRefOf([back({ meta: { q: "a", from: "CT-1" } })])).toEqual({ id: "CT-1", q: "a" });
    expect(setRefOf([back({ set: { id: "QP-1" } }), back()])).toBeNull();
  });
});
