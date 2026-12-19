// TUTOR-PRACTICE-RETURN-1 — the handback from the tutor's Quick Practice panel, and the return opener built on it.
import { describe, it, expect } from "vitest";
import {
  buildPracticeHandback,
  practiceReturnedWork,
  unmarkedWorking,
  wrongPicks,
  MAX_HANDBACK_ITEMS,
  type PracticeHandbackQuestion,
} from "./practiceHandback";
import { MAX_STEP_WORK, MAX_TOTAL_WORK, composePracticeReturnOpener, withPracticePicks } from "./tutorRoundTrip";
import type { PracticeAttempt } from "../../services/practiceInsights";
import type { CheckSolutionResponse } from "../../ai/aiClient";

const AR_OPTIONS = [
  "Both A and R are true and R is the correct explanation of A.",
  "Both A and R are true but R is not the correct explanation of A.",
  "A is true but R is false.",
  "A is false but R is true.",
];
const WORKING =
  "The beam returns on the same path. But I think angle of incidence along the normal is 90 degrees, not 0, so the reason is false.";

function q(over: Partial<PracticeHandbackQuestion> = {}): PracticeHandbackQuestion {
  return {
    qNumber: 1,
    questionId: "sci-light-ar-01",
    questionText: "Assertion (A): A ray along the normal retraces its path. Reason (R): Its angle of incidence is 0 degrees.",
    options: AR_OPTIONS,
    pickIndex: 2,
    keyIndex: 0,
    pickCorrect: false,
    typedWorking: WORKING,
    graded: null,
    ...over,
  };
}

const attempt = (correct: boolean): PracticeAttempt =>
  ({ id: "a", questionId: "sci-light-ar-01", topicKey: "light-reflection-and-refraction", subject: "science", difficulty: "Medium", correct, timestamp: 2 }) as PracticeAttempt;

describe("buildPracticeHandback — the owner's live case (pick C, typed working, set not finished)", () => {
  it("carries the pick, the key, the verdict and the typed working, marked as NOT marked", () => {
    const hb = buildPracticeHandback([q(), q({ qNumber: 2, questionId: "untouched", pickIndex: null, pickCorrect: null, typedWorking: null })])!;
    expect(hb.questionIds).toEqual(["sci-light-ar-01", "untouched"]);
    expect(hb.items).toHaveLength(1); // the untouched question has nothing of the student's
    const it0 = hb.items[0];
    expect(it0.pick).toBe("(c) A is true but R is false.");
    expect(it0.key).toBe("(a) Both A and R are true and R is the correct explanation of A.");
    expect(it0.correct).toBe(false);
    expect(it0.work).toBe(WORKING);
    expect(it0.workMarked).toBe(false);
    expect(wrongPicks(hb)).toHaveLength(1);
    expect(unmarkedWorking(hb)).toHaveLength(1);
  });

  it("the returnedWork model context holds the practice items (no URL, no grade invented)", () => {
    const rw = practiceReturnedWork(buildPracticeHandback([q()]))!;
    expect(rw.practice?.[0].work).toContain("90 degrees");
    expect(rw.practice?.[0].marks).toBeUndefined();
    expect(rw.steps).toBeUndefined();
    expect(practiceReturnedWork(null)).toBeNull();
  });

  it("a graded question: working marked, the grader's marks, and the step digest rides `steps`", () => {
    const graded = {
      ok: true, totalMarks: 2, marksAwarded: 1, percentage: 50, teacherNote: "",
      mistakeSummary: { conceptual: 1, calculation: 0, presentation: 0, silly: 0 },
      annotatedSteps: [{ stepNumber: 1, description: "Law of reflection", status: "incorrect", marksAwarded: 0, marksDeducted: 1, studentWork: "i = 90", teacherAnnotation: "measured from the normal", mistakeType: "conceptual" }],
    } as unknown as CheckSolutionResponse;
    const hb = buildPracticeHandback([q({ pickIndex: null, pickCorrect: null, graded })])!;
    expect(hb.items[0].workMarked).toBe(true);
    expect(hb.items[0].marks).toEqual({ awarded: 1, total: 2 });
    const rw = practiceReturnedWork(hb)!;
    expect(rw.steps?.[0]).toMatchObject({ q: 1, n: 1, status: "incorrect" });
  });

  it("bounds: one question's working <= MAX_STEP_WORK, all working <= MAX_TOTAL_WORK, <= MAX_HANDBACK_ITEMS items", () => {
    const many = Array.from({ length: 14 }, (_, i) => q({ qNumber: i + 1, questionId: `id${i}`, typedWorking: "y".repeat(900) }));
    const hb = buildPracticeHandback(many)!;
    expect(hb.items.length).toBeLessThanOrEqual(MAX_HANDBACK_ITEMS);
    expect(hb.questionIds).toHaveLength(14);
    const total = hb.items.reduce((n, i) => n + (i.work?.length || 0), 0);
    expect(total).toBeLessThanOrEqual(MAX_TOTAL_WORK);
    for (const i of hb.items) expect((i.work || "").length).toBeLessThanOrEqual(MAX_STEP_WORK);
  });

  it("a key that cannot be told is never guessed", () => {
    const hb = buildPracticeHandback([q({ keyIndex: -1 })])!;
    expect(hb.items[0].key).toBeUndefined();
  });
});

describe("composePracticeReturnOpener with the handback", () => {
  it("names the pick like the scorecard opener and says the typed working is not marked yet", () => {
    const hb = buildPracticeHandback([q()]);
    const o = composePracticeReturnOpener([attempt(false)], "Light", hb);
    expect(o.text).toContain("You got 0 of 1 on that set — 1 slipped.");
    expect(o.text).toContain("On Q1 you chose C — the key is A.");
    expect(o.text).toContain("hasn't been marked yet");
    expect(o.text).toContain("Answer Checker");
    expect(o.text).not.toMatch(/\d+\s*(?:\/|out of)\s*\d+\s*marks?/i); // no grade of our own
    expect(o.text).not.toContain("90 degrees"); // the working stays out of the stored thread text
  });

  it("without a handback the opener is unchanged (attempts-only floor)", () => {
    expect(composePracticeReturnOpener([attempt(false)], "Light").text).toBe(
      "You got 0 of 1 on that set — 1 slipped. Want to go through the one that got away, together?",
    );
  });

  it("no attempts but typed working: still answers to it honestly", () => {
    const hb = buildPracticeHandback([q({ pickIndex: null, pickCorrect: null })]);
    const o = composePracticeReturnOpener([], "Light", hb);
    expect(o.text).toContain("I can see the working you typed on Q1 — it hasn't been marked yet.");
  });

  it("withPracticePicks puts the pick before a graded opener's closing question, once", () => {
    const items = buildPracticeHandback([q({ typedWorking: null })])!.items;
    const out = withPracticePicks({ text: "You scored 1 out of 3 on that Light set. Want to fix just that, or something else?" }, items);
    expect(out.text).toBe("You scored 1 out of 3 on that Light set. On Q1 you chose C — the key is A. Want to fix just that, or something else?");
    const already = { text: 'Q1 cost you 1 mark. You chose "(c) x". Want to go through it?' };
    expect(withPracticePicks(already, items)).toEqual(already);
  });
});

describe("TUTOR-PRACTICE-PHOTO-1 — uploaded (photo / PDF) working", () => {
  const photoGraded = {
    ok: true, totalMarks: 3, marksAwarded: 1, percentage: 33, teacherNote: "",
    mistakeSummary: { conceptual: 1, calculation: 0, presentation: 0, silly: 0 },
    annotatedSteps: [
      { stepNumber: 1, description: "Mirror formula", status: "correct", marksAwarded: 1, marksDeducted: 0, marksAvailable: 1, studentWork: "1/v + 1/u = 1/f", teacherAnnotation: "" },
      { stepNumber: 2, description: "Sign convention for u", status: "incorrect", marksAwarded: 0, marksDeducted: 1, marksAvailable: 1, studentWork: "u = +20 cm", teacherAnnotation: "object distance is negative", mistakeType: "conceptual" },
    ],
  } as unknown as CheckSolutionResponse;

  it("a finished set whose PHOTO was graded reaches the tutor as the grader's digest: what it read, marks, notes", () => {
    const hb = buildPracticeHandback([q({ pickIndex: null, pickCorrect: null, typedWorking: null, uploadedWorking: true, graded: photoGraded })])!;
    expect(hb.items[0]).toMatchObject({ q: 1, uploaded: true, workMarked: true, marks: { awarded: 1, total: 3 } });
    const rw = practiceReturnedWork(hb)!;
    const s2 = rw.steps?.find((s) => s.n === 2);
    expect(s2).toMatchObject({ q: 1, status: "incorrect", work: "u = +20 cm", note: "object distance is negative", awarded: 0, max: 1, type: "knowledge" });
    // same shape as typed working that was graded
    const typed = practiceReturnedWork(buildPracticeHandback([q({ pickIndex: null, pickCorrect: null, typedWorking: "u = +20", graded: photoGraded })]))!;
    expect(typed.steps).toEqual(rw.steps);
    expect(unmarkedWorking(hb)).toHaveLength(0);
    expect(composePracticeReturnOpener([], "Light", hb).text).not.toContain("hasn't been marked");
  });

  it("a photo uploaded but not marked: said so, offers marking, never reads it or gives marks", () => {
    const hb = buildPracticeHandback([q({ qNumber: 2, pickIndex: null, pickCorrect: null, typedWorking: null, uploadedWorking: true })])!;
    expect(hb.items[0]).toEqual({ q: 2, question: expect.any(String), uploaded: true, workMarked: false });
    expect(practiceReturnedWork(hb)?.steps).toBeUndefined();
    expect(unmarkedWorking(hb)).toHaveLength(1);
    const o = composePracticeReturnOpener([], "Light", hb);
    expect(o.text).toContain("You uploaded a photo of your working on Q2 — it hasn't been marked yet, and I can't see photos.");
    expect(o.text).toContain("Answer Checker can mark it");
    expect(o.text).not.toMatch(/\d+\s*(?:\/|out of)\s*\d+/);
  });

  it("the image itself is never in the handback", () => {
    const withImage = { ...photoGraded, imageBase64: "AAAA/9j/BIGPHOTO", imageMimeType: "image/jpeg" } as unknown as CheckSolutionResponse;
    const hb = buildPracticeHandback([q({ uploadedWorking: true, graded: withImage })]);
    const wire = JSON.stringify(practiceReturnedWork(hb));
    expect(wire).not.toContain("BIGPHOTO");
    expect(wire).not.toMatch(/imageBase64|image\/jpeg|base64/);
  });
});
