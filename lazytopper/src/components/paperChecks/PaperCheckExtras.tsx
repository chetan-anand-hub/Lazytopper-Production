/**
 * PaperCheckExtras - CHECKS-POLICY-1 (owner rulings 4 + 5, 12 Dec 2026), on the scorecard of a Chapter Test / Full Mock:
 *   - a NEW Board Pass buyer's "Checks left on this paper: X of Y" (a Test Series owner already has SeriesChecksLeftLine);
 *   - "Check again after fixing — ₹29 + GST" on a FULL paper whose included check is used (the SERVER says it is on sale);
 *   - "Report a marking issue": pick the question(s), write a short reason; the owner answers in the admin panel and the reply
 *     shows here.
 * Every number comes from the SERVER (GET /api/packs/mine `testSeries` / `freeTest` / `boardPassChecks`); the server decides every check,
 * the price and the paper a re-check is for. An existing (v1) buyer sees exactly today's lines: no per-paper limit on the Board Pass,
 * 2 checks on a Test Series paper (their status carries no v2 policy), and no ₹29 offer until their own checks are used.
 */
import { useCallback, useEffect, useState } from "react";
import {
  boardPassKeyFor,
  checksOnPaper,
  checksPolicyLive,
  recheckOffered,
  RECHECK_OFFER_LABEL,
  REPORT_ISSUE_ACTION,
  type PaperChecksStatus,
} from "../../lib/checksPolicy/checksPolicy";
import { seriesPaperKeyOfWorksheetId } from "../../lib/testSeries/testSeries";
import { c12PaperKeyOfWorksheetId } from "../../lib/testSeriesC12/c12Access";
import type { BoardPassChecks, TestSeriesFreeTest, TestSeriesStatus } from "../../services/packs";
import { fetchMyMarkingReports, reportStatusLine, type MarkingReportRow, type MyMarkingReport } from "./markingReportsClient";
import ReportIssueSheet from "./ReportIssueSheet";
import "./paperChecks.css";

export interface PaperCheckRow {
  qNumber: number;
  marksAwarded?: number | null;
  totalMarks?: number | null;
  note?: string | null;
}

/** The slice of GET /api/packs/mine this component reads (services/packs MyPacks). */
export interface MineChecks {
  testSeries?: TestSeriesStatus;
  freeTest?: TestSeriesFreeTest;
  boardPassChecks?: BoardPassChecks;
}

/** Which status and key this student's checks on this paper are counted under (display only). PURE. */
export function paperChecksView(mine: MineChecks | null, worksheetId: string, premium: boolean): { status: PaperChecksStatus; key: string; boardPass: boolean } | null {
  if (!mine) return null;
  // C12-CHECKS-1: a Class 12 paper is counted on its own Class 12 product (never the Board Pass, whatever the caller's tier).
  const c12Key = c12PaperKeyOfWorksheetId(worksheetId);
  const seriesKey = c12Key ?? seriesPaperKeyOfWorksheetId(worksheetId);
  if (premium && !c12Key) {
    const key = boardPassKeyFor(worksheetId, seriesKey);
    return mine.boardPassChecks && key ? { status: mine.boardPassChecks, key, boardPass: true } : null;
  }
  if (!seriesKey) return null;
  if (mine.testSeries) return { status: mine.testSeries, key: seriesKey, boardPass: false };
  const f = mine.freeTest;
  if (f && f.paperKey === seriesKey) {
    // The free test's `checksPerPaper` is THIS paper's included allowance; it is not owned, so no paid re-check is offered on it.
    return {
      status: { checksPerPaper: f.checksPerPaper, checksPerFullPaper: f.checksPerPaper, checksPerChapterPaper: f.checksPerPaper, used: { [seriesKey]: f.used }, ...(f.extra ? { extra: f.extra } : {}), ...(f.policy ? { policy: f.policy } : {}) },
      key: seriesKey,
      boardPass: false,
    };
  }
  return null;
}

type Pay = "idle" | "paying" | "paid" | "pending" | "failed";

export default function PaperCheckExtras({
  worksheetId,
  paperCode = null,
  paperTitle = null,
  rows,
  premium,
  refreshKey,
  loadMine,
  loadReports = fetchMyMarkingReports,
}: {
  worksheetId: string;
  paperCode?: string | null;
  paperTitle?: string | null;
  rows: ReadonlyArray<PaperCheckRow>;
  /** A PAID Board Pass holder (isPaidPremium). */
  premium: boolean;
  /** Changes after a grade, so the counts are read again. */
  refreshKey?: unknown;
  /** Test seam: the server's /api/packs/mine, already parsed. */
  loadMine?: () => Promise<MineChecks | null>;
  loadReports?: () => Promise<MyMarkingReport[]>;
}) {
  const [mine, setMine] = useState<MineChecks | null>(null);
  const [reports, setReports] = useState<MyMarkingReport[]>([]);
  const [pay, setPay] = useState<Pay>("idle");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [bump, setBump] = useState(0);

  const reload = useCallback(() => setBump((n) => n + 1), []);
  useEffect(() => {
    let live = true;
    const c12Key = c12PaperKeyOfWorksheetId(worksheetId);
    // C12-CHECKS-1: a Class 12 paper reads ITS product's state (GET /api/packs/mine?c12=1), never the Class 10 fetch.
    const readC12 = async (): Promise<MineChecks | null> => {
      const { readC12Ownership } = await import("../../lib/testSeriesC12/c12Ownership");
      // CHEM-PRODUCT-1: + TS12C; PHYS-PRODUCT-1: + TS12P; BIO-PRODUCT-1: + TS12B.
      const o = await readC12Ownership(
        c12Key!.startsWith("TS12S-") ? "standard" : c12Key!.startsWith("TS12C-") ? "chemistry" : c12Key!.startsWith("TS12P-") ? "physics" : c12Key!.startsWith("TS12B-") ? "biology" : "applied",
      );
      if (!o) return null;
      return { ...(o.owns && o.status ? { testSeries: o.status as TestSeriesStatus } : {}), ...(o.freeTest ? { freeTest: o.freeTest as TestSeriesFreeTest } : {}) };
    };
    const read = loadMine ?? (c12Key ? readC12 : async () => (await import("../../services/packs")).fetchMyPacks());
    read().then((m) => live && setMine(m), () => undefined);
    return () => {
      live = false;
    };
  }, [worksheetId, refreshKey, bump, loadMine]);

  const view = paperChecksView(mine, worksheetId, premium);
  const counts = view ? checksOnPaper(view.status, view.key) : null;
  const offer = view ? recheckOffered(view.status, view.key) : false;
  // The report button: once the policy is live (the client's switch) or the server already speaks it for this student.
  // C12-CHECKS-2: on a Class 12 paper only when the student's OWN Class 12 state counts it (owned product / their free test) - the
  // server accepts a Class 12 report only then (the Board Pass never covers a Class 12 paper).
  const isC12 = c12PaperKeyOfWorksheetId(worksheetId) !== null;
  const reportOn = isC12 ? Boolean(view) && (checksPolicyLive() || Boolean(view?.status.policy)) : checksPolicyLive() || Boolean(view && view.status.policy);
  // The student's reports are read ONLY when reporting is on: a dormant build (no cutoff) makes no new request at all.
  useEffect(() => {
    if (!reportOn) return undefined;
    let live = true;
    loadReports().then((r) => live && setReports(r.filter((x) => x.worksheetId === worksheetId)), () => undefined);
    return () => {
      live = false;
    };
  }, [reportOn, worksheetId, refreshKey, bump, loadReports]);
  if (!view && !reportOn && reports.length === 0) return null;

  const buy = async () => {
    if (pay === "paying") return;
    setPay("paying");
    const { buyRecheck } = await import("./recheckBuy");
    const out = await buyRecheck(worksheetId);
    setPay(out.status === "paid" ? "paid" : out.status === "pending" ? "pending" : out.status === "dismissed" ? "idle" : "failed");
    if (out.status === "paid") reload();
  };

  const reportRows: MarkingReportRow[] = rows.map((r) => ({
    q: r.qNumber,
    awarded: typeof r.marksAwarded === "number" ? r.marksAwarded : null,
    total: typeof r.totalMarks === "number" ? r.totalMarks : null,
    note: typeof r.note === "string" ? r.note : "",
  }));

  return (
    <div className="lt-pcx" data-testid="paper-check-extras">
      {view && view.boardPass && counts && (
        <p className="lt-pcx__checks" role="status" data-testid="bp-checks-left">
          Checks left on this paper: {counts.left} of {counts.allowed}
        </p>
      )}
      {offer && pay !== "paid" && (
        <div className="lt-pcx__recheck" data-testid="recheck-offer">
          <p className="lt-pcx__line">This paper's check is used. Fix your answers, then have it checked again.</p>
          <button type="button" className="lt-pcx__btn" onClick={buy} disabled={pay === "paying"} data-testid="recheck-buy">
            {pay === "paying" ? "Opening payment…" : RECHECK_OFFER_LABEL}
          </button>
          {pay === "pending" && <p className="lt-pcx__note" role="status">Your payment is being confirmed. Your extra check appears here in a minute.</p>}
          {pay === "failed" && <p className="lt-pcx__note" role="alert">The payment didn't go through. Nothing was charged twice - please try again.</p>}
        </div>
      )}
      {pay === "paid" && (
        <p className="lt-pcx__note" role="status" data-testid="recheck-paid">
          Your extra check is ready. Upload your corrected answers to have this paper checked again.
        </p>
      )}
      {reports.map((r) => (
        <p key={r.id} className={`lt-pcx__report lt-pcx__report--${r.status}`} data-testid="report-status">
          {reportStatusLine(r)}
        </p>
      ))}
      {reportOn && rows.length > 0 && (
        <button type="button" className="lt-pcx__link" onClick={() => setSheetOpen(true)} data-testid="report-issue-open">
          {REPORT_ISSUE_ACTION}
        </button>
      )}
      {sheetOpen && (
        <ReportIssueSheet
          worksheetId={worksheetId}
          paperCode={paperCode}
          paperTitle={paperTitle}
          rows={reportRows}
          onClose={() => setSheetOpen(false)}
          onSent={() => {
            setSheetOpen(false);
            reload();
          }}
        />
      )}
    </div>
  );
}
