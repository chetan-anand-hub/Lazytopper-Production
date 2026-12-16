import { describe, expect, it } from "vitest";
import type { TutorTurn } from "../../ai/tutorClient";
import { keepsCheckInThread, quickCheckTargets, refersToCheck } from "./tutorQuickCheck";

const u = (content: string, check?: TutorTurn["check"]): TutorTurn => ({ role: "user", content, ...(check ? { check } : {}) });
const t = (over: Partial<TutorTurn> = {}): TutorTurn => ({ role: "tutor", content: "ok", ...over });

describe("TUTOR-QUICKCHECK-CTX-1 - which checks the tutor is told about", () => {
  it("the check on screen rides, with its tap", () => {
    expect(quickCheckTargets([u("hi"), t(), u("Why is the answer B?", { q: "Q1", pick: "ohm", correct: false })])).toEqual([
      { q: "Q1", pick: "ohm", correct: false, onScreen: true },
    ]);
  });

  it("a follow-up keeps the discussed check alongside the new untapped one, oldest first", () => {
    const out = quickCheckTargets([u("why B?", { q: "Q1", pick: "x", correct: false }), t(), u("so why not A?", { q: "Q2" })]);
    expect(out.map((c) => [c.q, c.onScreen])).toEqual([["Q1", false], ["Q2", true]]);
    const hint = quickCheckTargets([u("give me a hint", { q: "Q1" }), t(), u("is it B?", { q: "Q2" })]);
    expect(hint.map((c) => c.q)).toEqual(["Q1", "Q2"]);
  });

  it("an ignored earlier check, a check before a newer return, and an old one are dropped", () => {
    expect(quickCheckTargets([u("explain genes", { q: "Q1" }), t(), u("and traits?", { q: "Q2" })]).map((c) => c.q)).toEqual(["Q2"]);
    expect(quickCheckTargets([u("why B?", { q: "Q1", pick: "x", correct: false }), t({ kind: "return-result" }), u("why?")])).toEqual([]);
    const later = Array.from({ length: 6 }, () => [t(), u("next")]).flat();
    expect(quickCheckTargets([u("why B?", { q: "Q1", pick: "x", correct: false }), ...later])).toEqual([]);
  });

  it("an untapped check stays in the thread only when the student asked about it", () => {
    expect(keepsCheckInThread(u("what are genes", { q: "Q1" }))).toBe(false);
    expect(keepsCheckInThread(u("what does this question mean", { q: "Q1" }))).toBe(true);
    expect(keepsCheckInThread(u("what are genes", { q: "Q1", pick: "x", correct: true }))).toBe(true);
    expect(refersToCheck("why not C")).toBe(true);
    expect(refersToCheck("A gene is what")).toBe(false);
    expect(refersToCheck("ye sawal samjhao")).toBe(true);
  });
});
