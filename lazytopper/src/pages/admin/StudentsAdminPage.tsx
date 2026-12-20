/**
 * StudentsAdminPage — /admin/students (STUDENT-ACTIVITY-1 PR-2, spec S1–S3).
 *
 * The LazyTopper team's view of every signed-up student: newest sign-ups first, 50 per
 * page, with summary cards and a per-student timeline. READ-ONLY.
 *
 * ★ ADMIN-ONLY. The route sits behind RequireAuth (like /admin/question-reports), and
 * every byte of student data comes from the admin-gated `/api/admin/students*` API. A
 * signed-in student who opens this URL gets 403 from the server and sees "Not
 * authorised" — the page has nothing else to show them.
 *
 * ★ HONEST DATA. Activity (days active, last active, active students, returns) is
 * recorded only since STUDENT-ACTIVITY-1 PR-1 went live; every such number carries its
 * "since" date, and a student who signed up earlier shows "—", never 0.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import StudentDetailPanel from "./StudentDetailPanel";
import GraderHealthCard from "./GraderHealthCard";
import TrueAiCostCard from "./TrueAiCostCard";
import KeyDisputesCard from "./KeyDisputesCard";
import MarkingReportsCard from "./MarkingReportsCard";
import PurchasesCard from "./PurchasesCard";
import UnpaidOrdersCard from "./UnpaidOrdersCard";
import VisitQualityCard from "./VisitQualityCard";
import VisitorsByCityCard from "./VisitorsByCityCard";
import BuyerAreasCard from "./BuyerAreasCard";
import MergeAccountsCard from "./MergeAccountsCard";
import GstInvoicesCard from "./GstInvoicesCard";
import SetClassControl from "./SetClassControl";
import AiCostSummaryCard, { useAiCostSummary } from "./AiCostSummaryCard";
import {
  AI_COST_NOTE,
  coveredCount,
  fetchAdmin,
  formatDayKey,
  formatIstDateTime,
  listUrl,
  maskEmail,
  maskPhone,
  methodLabel,
  planLabel,
  PERIOD_OPTIONS,
  PLAN_OPTIONS,
  approxCityText,
  studentClassText,
  CLASS_CHECK_OPTIONS,
  type ClassCheck,
  rowCostCell,
  summaryUrl,
  type ListResponse,
  type Period,
  type PlanFilter,
  type Refusal,
  type StudentRow,
  type SummaryResponse,
} from "./studentsAdminModel";
import { adSourceLines } from "./adSourceNames";
import BUYER_POINTS from "../../config/buyerScorePoints.json";
import "./studentsAdmin.css";
import { readGuidePreview, setGuidePreview, type GuidePreview } from "../../components/guide/guideVariant";

type ListState =
  | { status: "loading" }
  | { status: "ok"; data: ListResponse }
  | { status: "refused"; refusal: Refusal };

type SummaryState = { status: "loading" } | { status: "ok"; data: SummaryResponse } | { status: "failed" };

function NotAuthorised() {
  return (
    <div className="sa-refusal" role="alert" data-testid="sa-not-authorised">
      <h1 className="sa-title">Not authorised</h1>
      <p className="sa-muted">This page is for the LazyTopper team only.</p>
    </div>
  );
}

function SummaryCards({ state, periodLabel }: { state: SummaryState; periodLabel: string }) {
  if (state.status === "loading") return <p className="sa-muted">Loading summary…</p>;
  if (state.status === "failed") return <p className="sa-note sa-warn">The summary could not be loaded.</p>;
  const s = state.data;
  const since = formatDayKey(s.activeStudents.since);
  const ratio = (r: { returned: number; eligible: number }) => (r.eligible === 0 ? "—" : `${r.returned} / ${r.eligible}`);
  return (
    <>
      <div className="sa-cards" data-testid="sa-summary">
        <div className="sa-card">
          <span className="sa-card-label">Sign-ups</span>
          <span className="sa-card-value">{s.signUps}</span>
          <span className="sa-card-note">{periodLabel}</span>
        </div>
        <div className="sa-card">
          <span className="sa-card-label">Active students</span>
          <span className="sa-card-value">{s.activeStudents.count}</span>
          <span className="sa-card-note">≥ 1 graded answer check recorded since {since}</span>
        </div>
        {s.triedQuickPractice && (
          <div className="sa-card" data-testid="sa-tried-qp">
            <span className="sa-card-label">Tried practice (tap or QP)</span>
            <span className="sa-card-value">
              {s.triedQuickPractice.eligible === 0 ? "—" : `${s.triedQuickPractice.tried} / ${s.triedQuickPractice.eligible}`}
            </span>
            <span className="sa-card-note">
              of students who signed up on or after {formatDayKey(s.triedQuickPractice.since)} with at least one tapped or graded Quick Practice answer
            </span>
          </div>
        )}
        <div className="sa-card">
          <span className="sa-card-label">Returned on day 2</span>
          <span className="sa-card-value">{ratio(s.returnedDay2)}</span>
          <span className="sa-card-note">of students whose day 2 has ended and falls on or after {since}</span>
        </div>
        <div className="sa-card">
          <span className="sa-card-label">Returned within 7 days</span>
          <span className="sa-card-value">{ratio(s.returnedWithin7Days)}</span>
          <span className="sa-card-note">of students whose 7 days have ended and fall on or after {since}</span>
        </div>
        <div className="sa-card">
          <span className="sa-card-label">Trial starts</span>
          <span className="sa-card-value">{s.trialStarts.count}</span>
          <span className="sa-card-note">of these sign-ups, with a trial start on record</span>
        </div>
      </div>
      {s.limits.summaryTruncated && (
        <p className="sa-note sa-warn">
          Cards after sign-ups are measured on the newest {s.limits.maxSummaryStudents} of {s.signUps} sign-ups.
        </p>
      )}
    </>
  );
}

function Contact({ row, revealed, onToggle }: { row: StudentRow; revealed: boolean; onToggle: () => void }) {
  const full = row.email || row.phone;
  const masked = row.email ? maskEmail(row.email) : maskPhone(row.phone);
  return (
    <span className="sa-contact">
      <span className="sa-contact-text">{revealed ? full || "—" : masked}</span>
      {full && (
        <button
          type="button"
          className="sa-btn sa-btn-small"
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          aria-label={revealed ? "Hide email" : "Reveal email"}
        >
          {revealed ? "Hide" : "Reveal"}
        </button>
      )}
    </span>
  );
}

/**
 * SOURCE-1 — the coarse source `adminStudents.cjs` reads from `signupSources/{uid}`, or
 * null for an account from before SOURCE-1 (no doc) or a failed read. The row type in
 * studentsAdminModel.ts is deliberately not widened; this is the page's own view of it.
 */
interface RowSource {
  ref: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  /** SOURCE-3: the Google Ads keyword; present only when stored. */
  utm_term?: string | null;
  landing: string | null;
  gclid: boolean;
  /** ATTRIB-1: iOS app-campaign click ids; present only when the server sends them. */
  gbraid?: boolean;
  wbraid?: boolean;
  fbclid: boolean;
  /** C12-SIGNUP-FLOW-1: the first page after sign-up; present only when stored. */
  postSignupLanding?: string | null;
}

/** Hover text: every coarse field, so a campaign can be read exactly. */
function sourceTitle(source: RowSource | null | undefined): string | undefined {
  if (!source) return "No source recorded";
  const parts = [
    source.utm_source && `source: ${source.utm_source}`,
    source.utm_medium && `medium: ${source.utm_medium}`,
    source.utm_campaign && `campaign: ${source.utm_campaign}`,
    source.utm_content && `content: ${source.utm_content}`,
    source.utm_term && `keyword: ${source.utm_term}`,
    source.ref && `referrer: ${source.ref}`,
    source.landing && `landed on: ${source.landing}`,
    source.postSignupLanding && `after sign-up: ${source.postSignupLanding}`,
    source.gclid && "Google Ads click (gclid)",
    (source.gbraid || source.wbraid) && "Google Ads app-campaign click (gbraid/wbraid)",
    source.fbclid && "Meta click (fbclid)",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

/** SOURCE-3: campaign + ad group on line 1, keyword + landing page (small) on line 2. */
function SourceCell({ source }: { source: RowSource | null | undefined }) {
  const { main, detail } = adSourceLines(source);
  return (
    <>
      <span className="sa-source-main">{main}</span>
      {detail ? <span className="sa-source-detail">{detail}</span> : null}
    </>
  );
}

function Covered({ count, coverage, since }: { count: number | null; coverage: "full" | "partial"; since?: string }) {
  const c = coveredCount(count, coverage, since);
  return (
    <span className="sa-covered" title={c.note || undefined}>
      {c.text}
      {c.note && <span className="sa-covered-note">{c.note}</span>}
    </span>
  );
}

/** COST-1 — a row's 30-day AI cost: "—" when not recorded or unreadable, never ₹0.00 for those. */
function CostCell({ row, since }: { row: StudentRow; since?: string }) {
  const c = rowCostCell(row.aiCost, since);
  return (
    <span className="sa-covered" title={c.note || undefined}>
      {c.text}
      {c.note && <span className="sa-covered-note">{c.note}</span>}
    </span>
  );
}

/** PREVIEW-1 — the three choices of the "Guide preview" panel. */
const GUIDE_PREVIEW_CHOICES = [
  { value: "off", label: "Off" },
  { value: "guide", label: "Show Byte" },
  { value: "control", label: "Show control" },
] as const;
type GuidePreviewChoice = (typeof GUIDE_PREVIEW_CHOICES)[number]["value"];

/** GUIDE-ALL-1 — the A/B panel's status line (the uid-hash split ended 22 Oct 2026). */
export const GUIDE_AB_ENDED_LABEL = "A/B ended 22 Oct 2026 — all students on guide";

export const GUIDE_PREVIEW_HELP = "Applies to any account signed in on this browser for 7 days. Students never see this.";

/**
 * PREVIEW-1 — "Guide preview (this browser)". Rendered by the page ONLY once the admin API has
 * answered OK (the server's ADMIN_FIREBASE_UIDS gate), never in a 401/403/503 state. It writes
 * one DEVICE key (`lazytopper.guidePreview`, guideVariant.ts) that forces the Byte-guide arm for
 * any account signed in on this browser for 7 days, with the guide's analytics suppressed. No
 * server call, nothing about any student.
 */
export function GuidePreviewPanel() {
  const [preview, setPreview] = useState<GuidePreview | null>(() => readGuidePreview());
  const current: GuidePreviewChoice = preview ? preview.arm : "off";
  const choose = (c: GuidePreviewChoice) => setPreview(setGuidePreview(c === "off" ? null : c));
  return (
    <section className="gh-card gp-card" aria-labelledby="gp-title" data-testid="guide-preview">
      <h2 id="gp-title" className="gh-title">
        Guide preview (this browser)
      </h2>
      {/* GUIDE-ALL-1 (owner ruling 22 Oct 2026): the split is over; history is kept on each student. */}
      <p className="gh-note" data-testid="guide-ab-ended">
        <strong>{GUIDE_AB_ENDED_LABEL}</strong>
      </p>
      <p className="sa-muted gh-note">{GUIDE_PREVIEW_HELP}</p>
      <div className="gp-choices" role="radiogroup" aria-labelledby="gp-title">
        {GUIDE_PREVIEW_CHOICES.map((c) => (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={current === c.value}
            className={current === c.value ? "sa-btn gp-choice is-on" : "sa-btn gp-choice"}
            data-testid={`guide-preview-${c.value}`}
            onClick={() => choose(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <p className="gp-state" data-testid="guide-preview-state" aria-live="polite">
        {preview
          ? `Now: ${preview.arm === "guide" ? "showing Byte" : "showing control"} on this browser until ${formatIstDateTime(preview.until)}.`
          : "Now: off. Every account on this browser sees Byte, like every student."}
      </p>
    </section>
  );
}

export default function StudentsAdminPage() {
  const { getToken } = useAuth();
  const [period, setPeriod] = useState<Period>("all");
  const [plan, setPlan] = useState<PlanFilter>("all");
  const [page, setPage] = useState(1);
  // ADMIN-SET-CLASS-1: the "Class 12 source, no class saved" filter, and a reload after a class is set.
  const [classCheck, setClassCheck] = useState<ClassCheck>("all");
  const [reloadKey, setReloadKey] = useState(0);
  const [list, setList] = useState<ListState>({ status: "loading" });
  const [summary, setSummary] = useState<SummaryState>({ status: "loading" });
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<string | null>(null);

  // The fetch effects must not re-run when the auth context hands out a new function
  // identity (that would refetch in a loop); read the latest getToken through a ref.
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  const stableGetToken = useCallback(() => getTokenRef.current(), []);

  // COST-1: the AI cost summary, held here so it survives the card re-mounting. It reads many
  // ledger days, so it loads only when the admin asks, once per period per page visit.
  const aiCost = useAiCostSummary(period, stableGetToken);

  useEffect(() => {
    let cancelled = false;
    setList({ status: "loading" });
    void fetchAdmin<ListResponse>(listUrl(period, plan, page, classCheck), stableGetToken).then((r) => {
      if (cancelled) return;
      setList(r.ok ? { status: "ok", data: r.data } : { status: "refused", refusal: r.refusal });
    });
    return () => {
      cancelled = true;
    };
  }, [period, plan, page, classCheck, reloadKey, stableGetToken]);

  useEffect(() => {
    let cancelled = false;
    setSummary({ status: "loading" });
    void fetchAdmin<SummaryResponse>(summaryUrl(period), stableGetToken).then((r) => {
      if (cancelled) return;
      setSummary(r.ok ? { status: "ok", data: r.data } : { status: "failed" });
    });
    return () => {
      cancelled = true;
    };
  }, [period, stableGetToken]);

  // BUYER-SCORE-1: the column exists only while the server sends the field (BUYER_SCORE_ADMIN_DISABLED=1 omits it).
  const showBuyer = list.status === "ok" && list.data.rows.some((r) => r.buyerScore !== undefined);

  if (list.status === "refused" && list.refusal === "not-authorised") {
    return (
      <main className="sa-page">
        <NotAuthorised />
      </main>
    );
  }

  const periodLabel = PERIOD_OPTIONS.find((p) => p.value === period)?.label || "";

  return (
    <main className="sa-page">
      <header className="sa-header">
        <h1 className="sa-title">Students</h1>
        <p className="sa-muted">Every signed-up student, newest first. Read-only. Times are IST.</p>
      </header>

      {selected ? (
        <StudentDetailPanel uid={selected} getToken={stableGetToken} onBack={() => setSelected(null)} />
      ) : (
        <>
          <div className="sa-filters">
            <label className="sa-filter">
              <span>Signed up</span>
              <select
                value={period}
                onChange={(e) => {
                  setPeriod(e.target.value as Period);
                  setPage(1);
                }}
              >
                {PERIOD_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="sa-filter">
              <span>Plan</span>
              <select
                value={plan}
                onChange={(e) => {
                  setPlan(e.target.value as PlanFilter);
                  setPage(1);
                }}
              >
                {PLAN_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="sa-filter">
              <span>Class check</span>
              <select
                value={classCheck}
                data-testid="sa-class-check"
                onChange={(e) => {
                  setClassCheck(e.target.value as ClassCheck);
                  setPage(1);
                }}
              >
                {CLASS_CHECK_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {list.status !== "refused" && <SummaryCards state={summary} periodLabel={periodLabel} />}

          {/* COST-1: read-only, loads on request, only once the admin API has answered OK. */}
          {list.status === "ok" && (
            <AiCostSummaryCard
              period={period}
              state={aiCost.state}
              onRequest={aiCost.request}
              onRetry={aiCost.retry}
              onOpenStudent={setSelected}
            />
          )}

          {/* HARDEN-1 PR-2: read-only, loads on request, only once the admin API has answered. */}
          {list.status === "ok" && <GraderHealthCard getToken={stableGetToken} />}

          {/* COST-TRUTH-1: true AI cost from the global ledger (every Gemini call), read-only, loads on request. */}
          {list.status === "ok" && <TrueAiCostCard getToken={stableGetToken} />}

          {/* TUTOR-KEY-TRUST-1: disputed answer keys, loads on request, admin API answered OK. */}
          {list.status === "ok" && <KeyDisputesCard getToken={stableGetToken} />}

          {/* CHECKS-POLICY-1: students' marking reports (Test Series / Board Pass papers) - free re-mark or no change with a reply. */}
          {list.status === "ok" && <MarkingReportsCard getToken={stableGetToken} />}

          {/* ADMIN-PURCHASES-1: who bought what (paid orders only), loads on request, admin API answered OK. */}
          {list.status === "ok" && <PurchasesCard getToken={stableGetToken} />}

          {/* UNPAID-ORDERS-LIST-1: ordered-not-paid list (24 h / 7 days), read-only; contact masked unless consent; hidden when the server switch is off. */}
          {list.status === "ok" && <UnpaidOrdersCard getToken={stableGetToken} />}

          {/* QUICK-LEAVE-1: left-without-engaging rate by source x landing page, counts only, loads on request. */}
          {list.status === "ok" && <VisitQualityCard getToken={stableGetToken} />}

          {/* VISITOR-GEO-1: visits / sign-ups / checkouts / buyers / revenue by approximate city, counts only, loads on request. */}
          {list.status === "ok" && <VisitorsByCityCard getToken={stableGetToken} />}

          {/* BUYER-GEO-1: paying buyers by state / PIN area (counts + revenue only, a full PIN only when 3+ buyers share it), loads on request. */}
          {list.status === "ok" && <BuyerAreasCard getToken={stableGetToken} />}

          {/* ADMIN-MERGE-REAL-1: merge two real accounts (keep one, remove the other). Collapsed; typed confirmation; the server decides. */}
          {list.status === "ok" && <MergeAccountsCard getToken={stableGetToken} />}

          {/* GST-INVOICE-1: seller-config warning, held orders and the GSTR-1 CSVs. Loads on request, admin API answered OK. */}
          {list.status === "ok" && <GstInvoicesCard getToken={stableGetToken} />}

          {/* PREVIEW-1: only once the admin API has answered OK (never on 401/403/503). */}
          {list.status === "ok" && <GuidePreviewPanel />}

          {list.status === "loading" && <p className="sa-muted">Loading students…</p>}
          {list.status === "refused" && (
            <p className="sa-error" role="alert">
              {list.refusal === "unconfigured"
                ? "Admin access is not configured on the server (ADMIN_FIREBASE_UIDS)."
                : "Students could not be loaded."}
            </p>
          )}
          {list.status === "ok" && (
            <>
              <p className="sa-note">
                Days active and last active are recorded since {formatDayKey(list.data.sources.activityLog.since)}. C&amp;I
                sessions (one per checked Answer Checker paper, however many questions it had) and tests taken (chapter tests + full mocks) are counted since{" "}
                {formatDayKey(list.data.sources.sessionRecords.since)}. “—” means not recorded, not zero.
              </p>
              <p className="sa-note" data-testid="sa-cost-note">
                AI cost (30 days) is the last 30 IST days from the usage ledger, recorded since{" "}
                {formatDayKey(list.data.sources.usageLedger.since)}. {AI_COST_NOTE}
              </p>
              {list.data.limits.authTruncated && (
                <p className="sa-note sa-warn">Only the first {list.data.limits.authUsersScanned} accounts were scanned.</p>
              )}
              {list.data.limits.planScanTruncated && (
                <p className="sa-note sa-warn">
                  The plan filter checked the newest {list.data.limits.maxPlanScan} sign-ups in this period.
                </p>
              )}
              {list.data.rows.length === 0 ? (
                <p className="sa-empty" data-testid="sa-empty">
                  No students match these filters.
                </p>
              ) : (
                <div className="sa-table-wrap">
                  <table className="sa-table">
                    <thead>
                      <tr>
                        <th scope="col">Signed up</th>
                        <th scope="col">Email</th>
                        <th scope="col">Method</th>
                        <th scope="col">Source</th>
                        {showBuyer ? <th scope="col">Buyer score</th> : null}
                        <th scope="col">Plan</th>
                        <th scope="col">Days active</th>
                        <th scope="col">C&amp;I sessions</th>
                        <th scope="col">Tests</th>
                        <th scope="col">Practice answers (QP + taps)</th>
                        <th scope="col">Last active</th>
                        <th scope="col">AI cost (30 days, INR)</th>
                        <th scope="col">City (approx.)</th>
                        <th scope="col">Class</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.data.rows.map((row) => (
                        <tr
                          key={row.uid}
                          className="sa-row"
                          tabIndex={0}
                          onClick={() => setSelected(row.uid)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") setSelected(row.uid);
                          }}
                          data-testid="sa-row"
                        >
                          <td data-label="Signed up">{formatIstDateTime(row.createdMs)}</td>
                          <td data-label="Email">
                            <Contact
                              row={row}
                              revealed={revealed[row.uid] === true}
                              onToggle={() => setRevealed((r) => ({ ...r, [row.uid]: !r[row.uid] }))}
                            />
                          </td>
                          <td data-label="Method">{methodLabel(row.signInMethods)}</td>
                          <td data-label="Source" title={sourceTitle((row as { source?: RowSource | null }).source)}>
                            <SourceCell source={(row as { source?: RowSource | null }).source} />
                          </td>
                          {showBuyer ? (
                            <td data-label="Buyer score" title={`Source + landing page + sign-up hour. Hot ${BUYER_POINTS.tiers.hot} or more, Warm ${BUYER_POINTS.tiers.warm} to ${BUYER_POINTS.tiers.hot - 1}.`}>
                              {row.buyerScore ? (
                                <span data-testid="sa-buyer-score">
                                  {row.buyerScore.points}{" "}
                                  <span className={`sa-plan sa-buyer-${row.buyerScore.tier}`}>
                                    {row.buyerScore.tier === "hot" ? "Hot" : row.buyerScore.tier === "warm" ? "Warm" : "Cold"}
                                  </span>
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>
                          ) : null}
                          <td data-label="Plan">
                            <span className={`sa-plan sa-plan-${row.plan.kind}`}>{planLabel(row.plan)}</span>
                          </td>
                          <td data-label="Days active">
                            <Covered
                              count={row.activity.daysActive}
                              coverage={row.activity.coverage}
                              since={list.data.sources.activityLog.since}
                            />
                          </td>
                          <td data-label="C&I sessions">
                            <Covered
                              count={row.answerChecks.count}
                              coverage={row.answerChecks.coverage}
                              since={list.data.sources.sessionRecords.since}
                            />
                          </td>
                          <td data-label="Tests">
                            <Covered
                              count={row.testsTaken.count}
                              coverage={row.testsTaken.coverage}
                              since={list.data.sources.sessionRecords.since}
                            />
                          </td>
                          <td data-label="Practice answers (QP + taps)">
                            {row.quickPractice ? (
                              <Covered
                                count={row.quickPractice.count}
                                coverage={row.quickPractice.coverage}
                                since={list.data.sources.practiceAttempts.since}
                              />
                            ) : (
                              "—"
                            )}
                          </td>
                          <td data-label="Last active">
                            {row.activity.lastActiveMs === null && row.activity.coverage === "partial"
                              ? `— (no data before ${formatDayKey(list.data.sources.activityLog.since)})`
                              : formatIstDateTime(row.activity.lastActiveMs)}
                          </td>
                          <td data-label="AI cost (30 days, INR)" className="sa-num" data-testid="sa-ai-cost">
                            <CostCell row={row} since={list.data.sources.usageLedger.since} />
                          </td>
                          <td data-label="City (approx.)" data-testid="sa-city">{approxCityText(row.approxCity)}</td>
                          <td data-label="Class" data-testid="sa-class">
                            {studentClassText(row.studentClass)}
                            {row.c12SourceNoClass ? (
                              <span className="sa-plan sa-class-mismatch" data-testid="sa-class-mismatch" title="Came from a Class 12 ad or page, but no class is saved, so the account is treated as Class 10.">
                                Class 12 source, no class saved
                              </span>
                            ) : null}
                            {row.studentClass !== undefined ? (
                              <SetClassControl
                                uid={row.uid}
                                studentLabel={`${row.email ? maskEmail(row.email) : maskPhone(row.phone)} (uid ${row.uid})`}
                                currentClass={row.studentClass}
                                signupClassSaved={row.signupClassSaved === true}
                                source={(row as { source?: RowSource | null }).source}
                                getToken={stableGetToken}
                                onChanged={() => setReloadKey((k) => k + 1)}
                              />
                            ) : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <nav className="sa-pager" aria-label="Pages">
                <button type="button" className="sa-btn" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  Previous
                </button>
                <span className="sa-muted">
                  Page {list.data.page} of {list.data.totalPages} · {list.data.total} students
                </span>
                <button
                  type="button"
                  className="sa-btn"
                  disabled={page >= list.data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </nav>
            </>
          )}
        </>
      )}
    </main>
  );
}
