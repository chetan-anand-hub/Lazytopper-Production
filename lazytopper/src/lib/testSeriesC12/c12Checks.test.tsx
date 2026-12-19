// @vitest-environment jsdom
/**
 * C12-CHECKS-1 (owner, 12 Dec 2026) - the CLIENT side of Class 12 on the checks policy: the selling words, the full-paper key test,
 * the server's policy fields carried through the Class 12 status, and the scorecard's Rs 29 re-check + "Report a marking issue" on a
 * Class 12 full paper (never the Board Pass key, even for a Premium caller).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { C12_CHECKS_SELLING_LINE, c12ChecksShort } from "./c12ChecksCopy";
import { readC12Entry } from "./c12Ownership";
import { isFullPaperKey, recheckOffered } from "../checksPolicy/checksPolicy";
import PaperCheckExtras, { paperChecksView, type MineChecks } from "../../components/paperChecks/PaperCheckExtras";
import { MemoryRouter } from "react-router-dom";
import { PaperClassContext, type C12PaperClass } from "../../components/testSeries/paperClassContext";
import { ResultAccessSlot, SeriesOwnerNotice } from "../../components/testSeries/WrittenCheckGate";

const ROWS = [{ qNumber: 34, marksAwarded: 2, totalMarks: 5, note: "" }];
const noReports = async () => [];
const V2: MineChecks = {
  testSeries: { validUntilMs: 1, checksPerPaper: 2, checksPerFullPaper: 1, checksPerChapterPaper: 2, used: { "TS12S-FM-01": 1 }, policy: "v2", recheckBaseInr: 29 },
};

describe("C12-CHECKS-1", () => {
  it("the selling words: the owner's line word for word; the short form switches with the policy", () => {
    // C12-CHECKS-2: the final #2109 (N11) price label from the pricing module: "₹29 + GST (₹34 total)".
    expect(C12_CHECKS_SELLING_LINE).toBe("1 check per full paper, 2 per chapter test; re-check a full paper for ₹29 + GST (₹34 total); pages we couldn't read re-uploaded free");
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

  it("C12-CHECKS-2 · the Class 12 runner gate reads the server's per-paper allowance: a used full paper shows 0 of 1 + the re-check; a chapter test with 1 of 2 used still uploads", () => {
    const pc = { classLevel: "12", product: "std", tag: "S", kind: "mock", number: 1, paperKey: "TS12S-FM-01", title: "Paper 1", worksheetIdPrefix: "fm-c12s-01--",
      seriesPath: "/class-12/maths/standard/test-series", fullMarks: 80, subjectLabel: "Maths", seriesName: "Class 12 Maths Test Series · Standard (041)", productLabel: "Standard (041)", paperPath: "/x" } as unknown as C12PaperClass;
    const status = { ...V2.testSeries!, used: { "TS12S-FM-01": 1, "TS12S-CT-01": 1 } };
    const access = { canCheck: true, canDownload: true, checking: false, failed: false, ownsSeries: true, status, freeTest: null, retry: () => {} } as never;
    const { unmount } = render(
      <MemoryRouter><PaperClassContext.Provider value={pc}>
        <ResultAccessSlot access={access} uploadAllowed worksheetId="fm-c12s-01--abc" upgrade={null} upload={<p>upload</p>} />
        <SeriesOwnerNotice onClose={() => {}} worksheetId="fm-c12s-01--abc" status={status} />
      </PaperClassContext.Provider></MemoryRouter>,
    );
    expect(screen.getByTestId("series-zero-checks-line")).toHaveTextContent("0 of 1 check left on this paper");
    expect(screen.getByTestId("recheck-buy")).toHaveTextContent("₹29 + GST (₹34 total)");
    expect(screen.getByTestId("series-owner-notice")).toHaveTextContent("You've used the check on this paper (C12S-FM-01)");
    unmount();
    const ct = { ...pc, kind: "chapter", paperKey: "TS12S-CT-01", worksheetIdPrefix: "ct-c12s-01--" } as unknown as C12PaperClass;
    render(
      <MemoryRouter><PaperClassContext.Provider value={ct}>
        <ResultAccessSlot access={access} uploadAllowed worksheetId="ct-c12s-01--abc" upgrade={null} upload={<p>upload-open</p>} />
      </PaperClassContext.Provider></MemoryRouter>,
    );
    expect(screen.getByText("upload-open")).toBeTruthy();
    expect(screen.queryByTestId("series-no-checks-left")).toBeNull();
  });

  describe("C12-CHECKS-2 (review B2): the Class 12 scorecard never uses the Board Pass", () => {
    afterEach(() => vi.unstubAllEnvs());
    const BP_ONLY: MineChecks = { boardPassChecks: { checksPerPaper: 2, checksPerFullPaper: 1, checksPerChapterPaper: 2, used: { "BP|fm-c12s-01--x": 0 }, policy: "v2" } as never };

    it("a Board Pass holder WITHOUT the Class 12 product: no BP| key, no 'Checks left', no re-check and no Report a marking issue (policy live)", async () => {
      vi.stubEnv("VITE_CHECKS_POLICY_CUTOFF_MS", "2026-12-01T00:00:00Z");
      for (const ws of ["fm-c12s-01--x", "ct-c12s-01--x"]) expect(paperChecksView(BP_ONLY, ws, true)).toBeNull();
      const loads: string[] = [];
      const { container } = render(<PaperCheckExtras worksheetId="fm-c12s-01--x" rows={ROWS} premium loadMine={async () => BP_ONLY} loadReports={async () => { loads.push("r"); return []; }} />);
      await new Promise((r) => setTimeout(r, 30));
      expect(screen.queryByTestId("bp-checks-left")).toBeNull();
      expect(screen.queryByTestId("recheck-buy")).toBeNull();
      expect(screen.queryByTestId("report-issue-open")).toBeNull();
      expect(container.textContent ?? "").not.toMatch(/Checks left on this paper/);
      expect(loads).toEqual([]);
    });

    it("the Class 12 owner (policy live) gets Report a marking issue; a Class 10 Board Pass paper is unchanged (BP| key)", async () => {
      vi.stubEnv("VITE_CHECKS_POLICY_CUTOFF_MS", "2026-12-01T00:00:00Z");
      render(<PaperCheckExtras worksheetId="ct-c12s-01--x" rows={ROWS} premium={false} loadMine={async () => V2} loadReports={noReports} />);
      expect(await screen.findByTestId("report-issue-open")).toHaveTextContent("Report a marking issue");
      expect(paperChecksView(BP_ONLY, "fm-ts1-m1--x", true)).toMatchObject({ key: "BP|TS-FM-M1", boardPass: true });
    });
  });
});
