// SCORECARD-HONEST-1 R4 (owner ruling 10 Dec 2026): "hide ▼ when this paper has unattempted marks; ▲ still shows; where the previous
// paper's attempted share is unknown, ▲ only". Fixture: current 21 vs previous 22 (a 1-mark drop) / 26 vs 22 (a 4-mark rise).
import { describe, expect, it } from "vitest";
import { deltaArrow, recordNotAttemptedMarks } from "./scoreDelta";

describe("deltaArrow", () => {
  it("★ ▲ always shows, whatever is blank or unknown", () => {
    expect(deltaArrow(4, 6, 0)).toBe("▲");
    expect(deltaArrow(4, null, null)).toBe("▲");
  });
  it("★ ▼ only when this paper has NO Not-attempted marks and the previous share is known", () => {
    expect(deltaArrow(-1, 0, 0)).toBe("▼");
    expect(deltaArrow(-1, 6, 0)).toBeNull(); // blanks on this paper: no ▼
    expect(deltaArrow(-1, 0.5, 0)).toBeNull();
    expect(deltaArrow(-1, 0, null)).toBeNull(); // previous share unknown: ▲ only
    expect(deltaArrow(-1, null, 0)).toBeNull(); // this paper's share unknown
    expect(deltaArrow(0, 0, 0)).toBeNull(); // no change: silent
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

