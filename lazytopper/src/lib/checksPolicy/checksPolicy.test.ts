import { describe, expect, it } from "vitest";
import {
  boardPassKeyFor,
  checksAllowedOn,
  checksOnPaper,
  checksPolicyCutoffMs,
  checksPolicyLive,
  isFullPaperKey,
  NEW_BUYER_CHECKS_LINE,
  CHECKS_FAQ_A,
  RECHECK_OFFER_LABEL,
  recheckOffered,
} from "./checksPolicy";
import { testSeriesChecksCopy, testSeriesChecksExplainer, TEST_SERIES_CHECKS_PER_PAPER_COPY, TEST_SERIES_CHECKS_EXPLAINER } from "../packs/packLabels";
import { boardPassUpsellLine, checksUsedLine } from "../../components/testSeries/WrittenCheckGate";

const CUTOFF = Date.parse("2026-12-14T00:00:00+05:30");
const ENV = { VITE_CHECKS_POLICY_CUTOFF_MS: String(CUTOFF) };

describe("CHECKS-POLICY-1 client switch", () => {
  it("is OFF without a cutoff (today's words), ON from the cutoff instant, OFF again under the kill switch", () => {
    expect(checksPolicyCutoffMs({})).toBeNull();
    expect(checksPolicyLive(CUTOFF + 1, {})).toBe(false);
    expect(checksPolicyLive(CUTOFF - 1, ENV)).toBe(false);
    expect(checksPolicyLive(CUTOFF, ENV)).toBe(true);
    expect(checksPolicyLive(CUTOFF + 1, { ...ENV, VITE_CHECKS_POLICY_DISABLED: "1" })).toBe(false);
    expect(checksPolicyCutoffMs({ VITE_CHECKS_POLICY_CUTOFF_MS: "2026-12-14T00:00:00+05:30" })).toBe(CUTOFF);
    expect(checksPolicyCutoffMs({ VITE_CHECKS_POLICY_CUTOFF_MS: "soon" })).toBeNull();
  });

  it("the owner's words, verbatim (ruling 5 + 6)", () => {
    // Review N11: the house price format "₹X + GST (₹Y total)" wherever the price is named.
    expect(NEW_BUYER_CHECKS_LINE).toBe("1 check per full paper, 2 per chapter test; re-check any full paper for ₹29 + GST (₹34 total); unreadable pages re-uploaded free");
    expect(RECHECK_OFFER_LABEL).toBe("Check again after fixing — ₹29 + GST (₹34 total)");
    expect(CHECKS_FAQ_A).toContain("₹29 + GST (₹34 total)");
  });

  it("selling copy: today's '2 checks per paper' until the cutoff, the new-buyer words after it (the suite runs without a cutoff)", () => {
    expect(TEST_SERIES_CHECKS_PER_PAPER_COPY).toBe("2 checks per paper");
    expect(TEST_SERIES_CHECKS_EXPLAINER).toMatch(/checked twice/);
    expect(testSeriesChecksCopy(false)).toBe("2 checks per paper");
    expect(testSeriesChecksCopy(true)).toBe("1 check per full paper, 2 per chapter test");
    expect(testSeriesChecksExplainer(true)).toMatch(/full paper is checked once and each chapter test twice/);
    expect(testSeriesChecksExplainer(true)).toContain("₹29 + GST (₹34 total)");
    expect(testSeriesChecksExplainer(true)).toMatch(/re-uploaded free/);
    expect(boardPassUpsellLine(false)).toBe("The Board Pass checks every answer, with no per-paper limit.");
    expect(boardPassUpsellLine(true)).not.toMatch(/no per-paper limit/);
  });

  it("checks-used sentence: 'the check' for a 1-check paper, 'both checks' for an existing buyer's 2", () => {
    expect(checksUsedLine("FM-M1", 1)).toBe("You've used the check on this paper (FM-M1). Your other papers have their own checks.");
    expect(checksUsedLine("FM-M1", 2)).toMatch(/^You've used both checks on this paper \(FM-M1\)/);
  });
});

describe("CHECKS-POLICY-1 display arithmetic (server numbers only)", () => {
  it("full-paper keys: Test Series full / custom papers and Board Pass full mocks; never chapter tests or focus sets", () => {
    for (const k of ["TS-FM-M1", "TS-CU-M-ABC", "BP|TS-FM-S4", "BP|fm-mz9k2a-x1y2z3"]) expect(isFullPaperKey(k)).toBe(true);
    for (const k of ["TS-CT-M01", "TS-FS-M-LA-1", "BP|ct-mz9k2a-a1", "BP|fm-tsfs-mla1--x", "", null]) expect(isFullPaperKey(k)).toBe(false);
  });

  it("a v2 owner: 1 on a full paper, 2 on a chapter test, + extra; a v1 owner (no policy fields): 2 everywhere", () => {
    const v2 = { checksPerPaper: 2, checksPerFullPaper: 1, checksPerChapterPaper: 2, used: { "TS-FM-M1": 1, "TS-CT-M01": 1 }, extra: { "TS-FM-M1": 1 }, recheckBaseInr: 29 };
    expect(checksOnPaper(v2, "TS-FM-M1")).toEqual({ used: 1, allowed: 2, left: 1 });
    expect(checksOnPaper(v2, "TS-CT-M01")).toEqual({ used: 1, allowed: 2, left: 1 });
    const v1 = { checksPerPaper: 2, used: { "TS-FM-M1": 2 } };
    expect(checksAllowedOn(v1, "TS-FM-M1")).toBe(2);
    expect(recheckOffered(v1, "TS-FM-M1")).toBe(false);
  });

  it("the ₹29 offer: only a full paper whose checks are all used, and only when the server says it is on sale", () => {
    const st = { checksPerPaper: 2, checksPerFullPaper: 1, checksPerChapterPaper: 2, used: { "TS-FM-M1": 1, "TS-CT-M01": 2 }, recheckBaseInr: 29 };
    expect(recheckOffered(st, "TS-FM-M1")).toBe(true);
    expect(recheckOffered(st, "TS-CT-M01")).toBe(false);
    expect(recheckOffered({ ...st, used: {} }, "TS-FM-M1")).toBe(false);
    expect(recheckOffered({ ...st, recheckBaseInr: undefined }, "TS-FM-M1")).toBe(false);
    expect(recheckOffered(null, "TS-FM-M1")).toBe(false);
  });

  it("Board Pass key: BP|<series key> for a series paper, BP|<worksheetId> otherwise (the server's rule)", () => {
    expect(boardPassKeyFor("fm-ts1-m1--abc", "TS-FM-M1")).toBe("BP|TS-FM-M1");
    expect(boardPassKeyFor("fm-mz9k2a-x1y2z3", null)).toBe("BP|fm-mz9k2a-x1y2z3");
    expect(boardPassKeyFor("FM BAD", null)).toBeNull();
  });
});
