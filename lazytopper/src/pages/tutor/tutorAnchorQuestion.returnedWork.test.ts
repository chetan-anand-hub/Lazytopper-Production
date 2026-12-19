import { describe, it, expect } from "vitest";
import { returnedWorkForAnchor } from "./tutorAnchorQuestion";

const anchor = { id: "B", questionText: "The following reaction is an example of a(n) ____ 4NH3 + 5O2" };
describe("returnedWorkForAnchor", () => {
  it("keeps returnedWork when there is no anchor", () => {
    const rw = { question: "zinc question" };
    expect(returnedWorkForAnchor(rw, null)).toBe(rw);
  });
  it("drops a returnedWork about a different question when an anchor is present", () => {
    expect(returnedWorkForAnchor({ question: "Assertion: zinc displaces copper" }, anchor)).toBeNull();
  });
  it("keeps it when it is about the same question", () => {
    const rw = { question: "The following reaction is an example of a(n) ____ 4NH3 + 5O2" };
    expect(returnedWorkForAnchor(rw, anchor)).toBe(rw);
  });
  it("drops an image-only returnedWork next to an anchor; null stays null", () => {
    expect(returnedWorkForAnchor({ hasImageQuestion: true }, anchor)).toBeNull();
    expect(returnedWorkForAnchor(null, anchor)).toBeNull();
  });
});

describe("TUTOR-PRACTICE-RETURN-1 (review #2173) — a practice handback rides an anchored chat", () => {
  it("keeps the practice items (and the set's digest) whatever question the chat was opened about", () => {
    const anchor = { id: "x", questionText: "Which mirror is used as a rear-view mirror?" } as Parameters<typeof returnedWorkForAnchor>[1];
    const rw = { practice: [{ q: 1, pick: "(c) x", correct: false, work: "incidence is 90" }], steps: [{ q: 1, n: 1, description: "d", status: "incorrect" }] };
    expect(returnedWorkForAnchor(rw, anchor)).toEqual(rw);
    expect(returnedWorkForAnchor({ question: "zinc and copper sulphate" }, anchor)).toBeNull();
  });
});
