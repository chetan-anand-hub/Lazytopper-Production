import { describe, expect, it } from "vitest";
import type { TutorTurn } from "../../ai/tutorClient";
import { checkToKeep, keepsCheckInThread, quickCheckTargets, refersToCheck } from "./tutorQuickCheck";

const u = (content: string, check?: TutorTurn["check"]): TutorTurn => ({ role: "user", content, ...(check ? { check } : {}) });
const t = (over: Partial<TutorTurn> = {}): TutorTurn => ({ role: "tutor", content: "ok", ...over });

describe("TUTOR-QUICKCHECK-CTX-1 - which checks the tutor is told about", () => {
  it("the check on screen rides, with its tap", () => {
    expect(quickCheckTargets([u("hi"), t(), u("Why is the answer B?", { q: "Q1", pick: "ohm", correct: false })])).toEqual([
      { q: "Q1", pick: "ohm", correct: false, onScreen: true, hinted: false },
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

  it("TUTOR-LOOP-1: one hint only - the second ask on the same untapped check is marked hinted", () => {
    const once = [u("give me a hint", { q: "Q1" }), t()];
    expect(quickCheckTargets(once.slice(0, 1))[0].hinted).toBe(false);
    expect(checkToKeep(once)).toBe("Q1"); // the card stays for them to try
    const twice = [...once, u("still not getting this question", { q: "Q1" })];
    expect(quickCheckTargets(twice)).toEqual([{ q: "Q1", onScreen: true, hinted: true }]);
    expect(checkToKeep([...twice, t()])).toBeNull(); // answered in full: a new check may come
    // the key already given away, or a message that is not about the card: no kept card, no hint used up
    expect(checkToKeep([u("is it B?", { q: "Q1" }), t({ content: "Option B is correct, because..." })])).toBeNull();
    expect(checkToKeep([u("is it A?", { q: "Q1" }), t({ content: "Not that one. How many show the trait?" })])).toBe("Q1");
    expect(quickCheckTargets([u("How do I write a 5 mark answer", { q: "Q1" }), t(), u("hint please", { q: "Q1" })])[0].hinted).toBe(false);
    expect(quickCheckTargets([u("I don't understand meiosis", { q: "Q1" }), t(), u("hint please", { q: "Q1" })])[0].hinted).toBe(false);
    expect(quickCheckTargets([u("I don't understand", { q: "Q1" }), t(), u("hint please", { q: "Q1" })])[0].hinted).toBe(true);
    // a card moved on to another check meanwhile: the earlier one still counts as hinted
    expect(quickCheckTargets([...once, u("is it B?", { q: "Q2" })]).map((c) => [c.q, c.hinted])).toEqual([["Q1", true], ["Q2", false]]);
    // an unrelated message under the card is not a hint, and a tap ends the hint rule
    expect(quickCheckTargets([u("what are genes", { q: "Q1" }), t(), u("hint please", { q: "Q1" })])[0].hinted).toBe(false);
    expect(quickCheckTargets([...once, u("why B", { q: "Q1", pick: "x", correct: false })])[0].hinted).toBe(false);
    for (const guess of ["b", "I think it is a", "is it A?", "mujhe lagta hai c"]) expect(refersToCheck(guess), guess).toBe(true);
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
