import { describe, expect, it } from "vitest";
import type { TutorTurn } from "../../ai/tutorClient";
import { checkExcludeIds, checkToKeep, keepsCheckInThread, quickCheckTargets, refersToCheck } from "./tutorQuickCheck";
import { checkHintAsk } from "../../components/tutorSticky/TutorCheckCard";

const u = (content: string, check?: TutorTurn["check"]): TutorTurn => ({ role: "user", content, ...(check ? { check } : {}) });
const t = (over: Partial<TutorTurn> = {}): TutorTurn => ({ role: "tutor", content: "ok", ...over });

describe("TUTOR-QUICKCHECK-CTX-1 - which checks the tutor is told about", () => {
  it("the check on screen rides, with its tap", () => {
    expect(quickCheckTargets([u("hi"), t(), u("Why is the answer B?", { q: "Q1", pick: "ohm", correct: false })])).toEqual([
      { q: "Q1", pick: "ohm", correct: false, onScreen: true, hinted: false, asked: false },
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

  it("TUTOR-FIX-1219: the card's own first-wrong-tap hint ask keeps the same card for the second try", () => {
    const ask = u(checkHintAsk("C"), { q: "Q1" });
    expect(quickCheckTargets([ask])).toEqual([{ q: "Q1", onScreen: true, hinted: false, asked: true }]);
    expect(checkToKeep([ask, t({ content: "Not quite. Which ion makes a solution acidic?" })])).toBe("Q1");
  });

  it("TUTOR-LOOP-1: one hint only - the second ask on the same untapped check is marked hinted", () => {
    const once = [u("give me a hint", { q: "Q1" }), t()];
    expect(quickCheckTargets(once.slice(0, 1))[0].hinted).toBe(false);
    expect(checkToKeep(once)).toBe("Q1"); // the card stays for them to try
    const twice = [...once, u("still not getting this question", { q: "Q1" })];
    expect(quickCheckTargets(twice)).toEqual([{ q: "Q1", onScreen: true, hinted: true, asked: true }]);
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

  it("TUTOR-CHECK-FOCUS-1: a change of topic drops the older check; a run of follow-ups keeps the tapped one", () => {
    // the live case: an earlier check was asked about, then a new topic, then "a hint" for the card on screen now
    const live = [u("which options were there in that question", { q: "OLD" }), t(), u("what is a gene", { q: "X" }), t(), u("i dont know this question, give me a hint", { q: "SEX" })];
    expect(quickCheckTargets(live).map((c) => c.q)).toEqual(["SEX"]);
    const run = [u("why B?", { q: "Q1", pick: "x", correct: false }), t(), u("so why not A?", { q: "Q2" }), t(), u("and C?", { q: "Q3" })];
    expect(quickCheckTargets(run).map((c) => c.q)).toEqual(["Q1", "Q3"]);
    const topic = [...run.slice(0, 2), u("how does the heart work", { q: "X" }), t(), u("give me a hint", { q: "Q2" })];
    expect(quickCheckTargets(topic).map((c) => c.q)).toEqual(["Q2"]);
    // the live case 2: a bare ask, then a bare follow-up, are both about the card; another topic is not
    const ask = [u("give me a hint", { q: "Q1" })];
    expect(quickCheckTargets(ask)[0].asked).toBe(true);
    expect(quickCheckTargets([...ask, t(), u("still not getting it", { q: "Q1" })])[0]).toMatchObject({ hinted: true, asked: true });
    expect(quickCheckTargets([...ask, t(), u("what is a fuse wire made of", { q: "Q1" })])[0].asked).toBe(false);
    // none of these is a plain ask about the card
    const asked = (m: TutorTurn) => quickCheckTargets([m])[0].asked;
    for (const c of ["what is the role of vitamin C", "is hepatitis B a virus", "I am stuck on this question: a train travels 360 km at a uniform speed", "why does option pricing matter"])
      expect(asked(u(c, { q: "Q1" })), c).toBe(false);
    expect(asked({ ...u("Please explain this question.", { q: "Q1" }), hasImage: true })).toBe(false); // a photo doubt
    for (const c of ["give me a hint", "i dont know this question, give me a hint", "samajh nahi aaya", "is it C?"]) expect(asked(u(c, { q: "Q1" })), c).toBe(true);
    // a follow-up to the tapped check is never moved to the new card; a hint is
    const tapped = [u("why B?", { q: "Q1", pick: "x", correct: false }), t()];
    expect(quickCheckTargets([...tapped, u("but why not C?", { q: "Q2" })])[1].asked).toBe(false);
    expect(quickCheckTargets([...tapped, u("i dont get it", { q: "Q2" })])[1].asked).toBe(false);
    expect(quickCheckTargets([...tapped, u("hint", { q: "Q2" })])[1].asked).toBe(true);
    // tapping the new card makes it the only subject
    expect(quickCheckTargets([...run.slice(0, 2), u("why B?", { q: "Q2", pick: "y", correct: false })]).map((c) => c.q)).toEqual(["Q2"]);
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

describe("TUTOR-PRACTICE-RETURN-1 (item 5) — checkExcludeIds", () => {
  it("adds every check the thread recorded (a restored chat) to the ones offered on this visit, once each", () => {
    const thread = [
      { check: { q: "law-1", pick: "(b) x", correct: false } },
      { check: undefined },
      { check: { q: "law-1" } },
      { check: { q: "mirror-2", correct: true } },
    ] as Parameters<typeof checkExcludeIds>[1];
    expect(checkExcludeIds(["fresh-9"], thread)).toEqual(["fresh-9", "law-1", "mirror-2"]);
    expect(checkExcludeIds([], [])).toEqual([]);
  });
});
