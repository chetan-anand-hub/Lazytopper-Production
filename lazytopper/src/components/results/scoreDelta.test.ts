// DELTA-NA-1 R4b (owner ruling 10 Dec 2026, 20:36 IST: "a student may not really know the answers, that's also a drop"): the ▼ shows
// again; with Not-attempted marks on THIS paper it carries " · N marks not attempted". ▲ never has a note.
import { describe, expect, it } from "vitest";
import { deltaArrow, notAttemptedDeltaNote, recordNotAttemptedMarks } from "./scoreDelta";

describe("deltaArrow (R4b)", () => {
  it("★ ▲ and ▼ both always show; no change is silent", () => {
    expect(deltaArrow(4)).toBe("▲");
    expect(deltaArrow(-1)).toBe("▼");
    expect(deltaArrow(0)).toBeNull();
    expect(deltaArrow(Number.NaN)).toBeNull();
  });
});

describe("notAttemptedDeltaNote (R4b)", () => {
  it("★ ▼ with Not-attempted marks: the note carries the exact marks (singular for 1)", () => {
    expect(notAttemptedDeltaNote("▼", 75)).toBe(" · 75 marks not attempted");
    expect(notAttemptedDeltaNote("▼", 24)).toBe(" · 24 marks not attempted");
    expect(notAttemptedDeltaNote("▼", 1)).toBe(" · 1 mark not attempted");
    expect(notAttemptedDeltaNote("▼", 2.5)).toBe(" · 2.5 marks not attempted");
  });
  it("★ no note: ▼ without Not-attempted marks, ▲ even with them, and an unknown share", () => {
    expect(notAttemptedDeltaNote("▼", 0)).toBe("");
    expect(notAttemptedDeltaNote("▲", 6)).toBe("");
    expect(notAttemptedDeltaNote("▼", null)).toBe("");
    expect(notAttemptedDeltaNote(null, 6)).toBe("");
  });
});

describe("recordNotAttemptedMarks", () => {
  it("reads the versioned split only; an older record is unknown (null), never guessed", () => {
    expect(recordNotAttemptedMarks({ marksLostByType: { unattempted: 7 }, marksLostByTypeVersion: 2 })).toBe(7);
    expect(recordNotAttemptedMarks({ marksLostByType: { unattempted: 7 } })).toBeNull();
    expect(recordNotAttemptedMarks({})).toBeNull();
    expect(recordNotAttemptedMarks(null)).toBeNull();
  });
});
