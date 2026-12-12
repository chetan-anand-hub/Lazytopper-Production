// @vitest-environment jsdom
/**
 * C12-CHECKS-1 (owner, 12 Dec 2026) - the CLIENT side of Class 12 on the checks policy: the selling words, the full-paper key test,
 * the server's policy fields carried through the Class 12 status, and the scorecard's Rs 29 re-check + "Report a marking issue" on a
 * Class 12 full paper (never the Board Pass key, even for a Premium caller).
 */
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { C12_CHECKS_SELLING_LINE, c12ChecksShort } from "./c12Products";
import { readC12Entry } from "./c12Ownership";
import { isFullPaperKey, recheckOffered } from "../checksPolicy/checksPolicy";
import PaperCheckExtras, { paperChecksView, type MineChecks } from "../../components/paperChecks/PaperCheckExtras";

const ROWS = [{ qNumber: 34, marksAwarded: 2, totalMarks: 5, note: "" }];
const noReports = async () => [];
const V2: MineChecks = {
  testSeries: { validUntilMs: 1, checksPerPaper: 2, checksPerFullPaper: 1, checksPerChapterPaper: 2, used: { "TS12S-FM-01": 1 }, policy: "v2", recheckBaseInr: 29 },
};

describe("C12-CHECKS-1", () => {
  it("the selling words: the owner's line word for word; the short form switches with the policy", () => {
    expect(C12_CHECKS_SELLING_LINE).toBe("1 check per full paper, 2 per chapter test; re-check a full paper for ₹29 + GST; pages we couldn't read re-uploaded free");
    expect(c12ChecksShort(true)).toBe("1 check per full paper, 2 per chapter test");
    expect(c12ChecksShort(false)).toBe("2 checks per paper");
  });

  it("a Class 12 full-length key is a full paper; a chapter test is not", () => {
    expect(isFullPaperKey("TS12S-FM-01")).toBe(true);
    expect(isFullPaperKey("TS12A-FM-50")).toBe(true);
    expect(isFullPaperKey("TS12S-CT-07")).toBe(false);
    expect(recheckOffered(V2.testSeries!, "TS12S-FM-01")).toBe(true);
  });

  it("readC12Entry keeps the server's policy fields and clamps a count to that paper's allowance (+ extra)", () => {
    const raw = { std: { owns: true, status: { validUntilMs: 9, checksPerPaper: 2, checksPerFullPaper: 1, checksPerChapterPaper: 2, policy: "v2", recheckBaseInr: 29,
      extra: { "TS12S-FM-02": 1, "bogus": 3 }, used: { "TS12S-FM-01": 5, "TS12S-FM-02": 2, "TS12S-CT-01": 2 } } } };
    const o = readC12Entry(raw, [], "standard");
    expect(o.status).toMatchObject({ policy: "v2", checksPerFullPaper: 1, checksPerChapterPaper: 2, recheckBaseInr: 29, extra: { "TS12S-FM-02": 1 } });
    expect(o.status!.used).toEqual({ "TS12S-FM-01": 1, "TS12S-FM-02": 2, "TS12S-CT-01": 2 });
    const old = readC12Entry({ std: { owns: true, status: { validUntilMs: 9, checksPerPaper: 2, used: { "TS12S-FM-01": 2 } } } }, [], "standard");
    expect(old.status).toEqual({ validUntilMs: 9, checksPerPaper: 2, used: { "TS12S-FM-01": 2 } });
  });

  it("the scorecard on a Class 12 full paper whose check is used: the Rs 29 re-check and the report button - for a Premium caller too (never the Board Pass key)", async () => {
    expect(paperChecksView(V2, "fm-c12s-01--abc", true)).toMatchObject({ key: "TS12S-FM-01", boardPass: false });
    render(<PaperCheckExtras worksheetId="fm-c12s-01--abc" rows={ROWS} premium loadMine={async () => V2} loadReports={noReports} />);
    expect(await screen.findByTestId("recheck-buy")).toHaveTextContent("Check again after fixing — ₹29 + GST");
    expect(screen.getByTestId("report-issue-open")).toHaveTextContent("Report a marking issue");
    expect(screen.queryByTestId("bp-checks-left")).toBeNull();
  });
});
