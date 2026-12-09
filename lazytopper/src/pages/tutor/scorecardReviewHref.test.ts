// ENTRY-SLIM-1 — the `review=<id>` helpers moved out of tutorRoundTrip.ts so the tutor openers leave
// the entry chunk. Same functions (re-exported, identical objects), same output, and the always-loaded
// Pending papers bell imports the small module — never tutorRoundTrip again.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as roundTrip from "./tutorRoundTrip";
import * as reviewHref from "./scorecardReviewHref";

describe("scorecardReviewHref (ENTRY-SLIM-1)", () => {
  it("tutorRoundTrip re-exports the very same helpers, so every existing importer is unchanged", () => {
    expect(roundTrip.SCORECARD_REVIEW_PARAM).toBe("review");
    expect(roundTrip.SCORECARD_REVIEW_PARAM).toBe(reviewHref.SCORECARD_REVIEW_PARAM);
    expect(roundTrip.withScorecardReviewParam).toBe(reviewHref.withScorecardReviewParam);
    expect(roundTrip.buildQuickPracticeReviewHref).toBe(reviewHref.buildQuickPracticeReviewHref);
  });

  it("builds the same hrefs as before the move", () => {
    expect(reviewHref.withScorecardReviewParam("/chapter-test/10/maths/Polynomials", "CT-1")).toBe(
      "/chapter-test/10/maths/Polynomials?review=CT-1",
    );
    expect(reviewHref.withScorecardReviewParam("/full-mock?a=1&review=old", "FM-2")).toBe("/full-mock?a=1&review=FM-2");
    expect(reviewHref.buildQuickPracticeReviewHref({ id: "QP-1", subject: "science", topicKeys: ["mixed:x", "light"] })).toBe(
      "/practice/10/Science?topic=light&review=QP-1",
    );
    expect(reviewHref.buildQuickPracticeReviewHref({ id: "QP-2", subject: "maths", topicKeys: [] })).toBe(
      "/practice/10/Maths?review=QP-2",
    );
    // The helper that stayed in tutorRoundTrip still reads the same param.
    expect(roundTrip.searchWithoutReview("?a=1&review=X")).toBe("?a=1");
  });

  it("the always-loaded Pending papers model never imports tutorRoundTrip (it would pull the tutor openers into first load)", () => {
    const src = readFileSync(resolve(__dirname, "../../components/home/pendingPapers.ts"), "utf8");
    expect(src).toMatch(/from "\.\.\/\.\.\/pages\/tutor\/scorecardReviewHref"/);
    expect(src).not.toMatch(/from "\.\.\/\.\.\/pages\/tutor\/tutorRoundTrip"/);
  });
});
