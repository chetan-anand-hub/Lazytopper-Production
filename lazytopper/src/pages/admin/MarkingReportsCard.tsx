/**
 * MarkingReportsCard - CHECKS-POLICY-1 (owner ruling 4, 12 Dec 2026). "Marking reports" on /admin/students: a student's "Report a
 * marking issue" from the scorecard of a Test Series / Board Pass paper - the paper, the questions, the reason, the student, and the
 * graded rows (marks + teacher note) of those questions as the student's page showed them. The owner answers:
 *   "Free re-mark"  -> the server adds ONE extra check to that paper (not counted against the student) and tells the student to
 *                      upload again;
 *   "No change"     -> a short reply the student sees on the scorecard.
 * Loads on request, only once the admin API has answered OK (the parent decides). Every number is the server's. Sends no email or
 * WhatsApp.
 */
import { useState } from "react";
import { fetchAdmin, formatIstDateTime } from "./studentsAdminModel";

export const MARKING_REPORTS_URL = "/api/admin/marking-reports";
export const MARKING_REPORTS_RESOLVE_URL = "/api/admin/marking-reports/resolve";

export interface MarkingReportItem {
  id: string;
  uid: string;
  student: string | null;
  worksheetId: string;
  paperCode: string | null;
  paperTitle?: string | null;
  /** N10: "server" = derived from the paper key; "student" = the student's (scrubbed) text, shown labelled. */
  paperTitleSource?: "server" | "student" | null;
  paperKey: string | null;
  product: "test_series" | "board_pass" | null;
  kind: "full-mock" | "chapter-test";
  questions: number[];
  reason: string;
  rows: { q: number; awarded: number | null; total: number | null; note: string }[];
  /**
   * Review N7: the marks read on the SERVER for these questions. "server" = our grading record for the paper (server-only, ~24 h);
   * "saved" = the saved result in the student's account (written by our server or the student's app). null = could not be read.
   * Absent for answered reports.
   */
  stored?: { source: "server" | "saved"; rows: { q: number; awarded: number | null; total: number | null; note: string }[]; atMs: number | null } | null;
  status: "open" | "resolved";
  resolution: "free_remark" | "no_change" | null;
  reply: string | null;
  createdAtMs: number | null;
  resolvedAtMs: number | null;
}
export interface MarkingReportsResponse {
  ok: true;
  items: MarkingReportItem[];
  open: number;
}

type State = { status: "idle" } | { status: "loading" } | { status: "ok"; items: MarkingReportItem[]; open: number } | { status: "failed" };

export async function postResolveReport(
  id: string,
  action: "free_remark" | "no_change",
  reply: string,
  getToken: () => Promise<string | null>,
): Promise<{ ok: boolean; extraCheckGranted?: boolean; error?: string }> {
  try {
    const token = await getToken();
    if (!token) return { ok: false, error: "Sign in again" };
    const res = await fetch(MARKING_REPORTS_RESOLVE_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, reply }),
      cache: "no-store",
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean; extraCheckGranted?: boolean; error?: string } | null;
    return res.ok && json && json.ok ? { ok: true, extraCheckGranted: json.extraCheckGranted === true } : { ok: false, error: (json && json.error) || "Could not save" };
  } catch {
    return { ok: false, error: "Could not save" };
  }
}

/** "Board Pass · FM-M1 (Full Mock)" for a report. PURE. */
export function reportPaperLabel(it: Pick<MarkingReportItem, "product" | "paperCode" | "kind" | "worksheetId">): string {
  const product = it.product === "board_pass" ? "Board Pass" : it.product === "test_series" ? "Test Series" : "Paper";
  const kind = it.kind === "full-mock" ? "Full Mock" : "Chapter Test";
  return `${product} · ${it.paperCode || it.worksheetId} (${kind})`;
}

/** N7 - the stored marks next to the reported questions, with where they came from. */
export const STORED_CHECK_NOTE = "Check the stored result before granting a free re-mark.";
function StoredMarks({ it }: { it: MarkingReportItem }) {
  const st = it.stored;
  const label =
    st?.source === "server"
      ? "Stored marks (our server's grading record)"
      : st?.source === "saved"
        ? "Stored marks (saved result in the student's account)"
        : null;
  return (
    <div data-testid={`mr-stored-${it.id}`}>
      <p className="sa-muted">{STORED_CHECK_NOTE}</p>
      {st && label ? (
        <>
          <p>
            <strong>{label}</strong>
            {st.atMs ? <span className="sa-muted"> · {formatIstDateTime(st.atMs)}</span> : null}
          </p>
          <ul>
            {st.rows.map((r) => {
              const sent = it.rows.find((x) => x.q === r.q);
              const differs = sent && (sent.awarded !== r.awarded || sent.total !== r.total);
              return (
                <li key={r.q} data-testid={`mr-stored-${it.id}-q${r.q}`}>
                  Q{r.q}: {r.awarded ?? "not marked"}
                  {r.total !== null ? `/${r.total}` : ""}
                  {r.note ? ` - ${r.note}` : ""}
                  {differs ? <strong className="sa-warn"> · differs from what the browser sent ({sent!.awarded ?? "?"}/{sent!.total ?? "?"})</strong> : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="sa-warn">The stored result could not be read. Open the student&apos;s results before deciding.</p>
      )}
    </div>
  );
}

function ReportRow({ it, getToken, onDone }: { it: MarkingReportItem; getToken: () => Promise<string | null>; onDone: (next: MarkingReportItem) => void }) {
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const act = async (action: "free_remark" | "no_change") => {
    setBusy(true);
    setError(null);
    const r = await postResolveReport(it.id, action, reply.trim(), getToken);
    setBusy(false);
    if (!r.ok) {
      setError(r.error || "Could not save");
      return;
    }
    onDone({ ...it, status: "resolved", resolution: action, reply: reply.trim() || null, resolvedAtMs: null });
  };
  return (
    <li data-testid={`mr-item-${it.id}`}>
      <p>
        <strong>{reportPaperLabel(it)}</strong>
        {it.paperTitle ? (
          <>
            {" · "}
            {it.paperTitle}
            {it.paperTitleSource === "student" ? <span className="sa-muted"> (title as sent by the student)</span> : null}
          </>
        ) : null}{" "}
        · Q{it.questions.join(", Q")}
      </p>
      <p className="sa-muted">
        {it.student || it.uid} · {formatIstDateTime(it.createdAtMs)} · <code>{it.worksheetId}</code>
        {it.paperKey ? <> · key <code>{it.paperKey}</code></> : " · no per-paper limit (a free re-mark grants nothing)"}
      </p>
      <p data-testid={`mr-reason-${it.id}`}>&ldquo;{it.reason}&rdquo;</p>
      {it.status === "open" && <StoredMarks it={it} />}
      {it.rows.length > 0 && (
        <details>
          <summary>Marks the student&apos;s browser sent (not verified)</summary>
          <ul>
            {it.rows.map((r) => (
              <li key={r.q}>
                Q{r.q}: {r.awarded ?? "?"}/{r.total ?? "?"}
                {r.note ? ` - ${r.note}` : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
      {it.status === "open" ? (
        <div className="mr-actions">
          <input
            className="mr-reply"
            value={reply}
            maxLength={300}
            placeholder="Short reply to the student (needed for No change)"
            onChange={(e) => setReply(e.target.value)}
            data-testid={`mr-reply-${it.id}`}
            aria-label="Reply to the student"
          />
          <button type="button" className="sa-btn sa-btn-small" disabled={busy} onClick={() => void act("free_remark")} data-testid={`mr-free-${it.id}`}>
            Free re-mark
          </button>
          <button type="button" className="sa-btn sa-btn-small" disabled={busy || reply.trim().length < 2} onClick={() => void act("no_change")} data-testid={`mr-nochange-${it.id}`}>
            No change
          </button>
          {error && <span className="sa-warn" role="alert">{error}</span>}
        </div>
      ) : (
        <p className="sa-muted" data-testid={`mr-resolved-${it.id}`}>
          {it.resolution === "free_remark" ? "Free re-mark given" : "No change"}
          {it.reply ? ` - "${it.reply}"` : ""} · {formatIstDateTime(it.resolvedAtMs)}
        </p>
      )}
    </li>
  );
}

export default function MarkingReportsCard({ getToken }: { getToken: () => Promise<string | null> }) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [showResolved, setShowResolved] = useState(false);
  const load = () => {
    setState({ status: "loading" });
    void fetchAdmin<MarkingReportsResponse>(MARKING_REPORTS_URL, getToken).then((r) => {
      setState(r.ok ? { status: "ok", items: r.data.items || [], open: r.data.open || 0 } : { status: "failed" });
    });
  };
  const replace = (next: MarkingReportItem) =>
    setState((s) => (s.status === "ok" ? { ...s, items: s.items.map((x) => (x.id === next.id ? next : x)), open: Math.max(0, s.open - 1) } : s));

  return (
    <section id="marking-reports" className="gh-card" aria-labelledby="mr-title" data-testid="marking-reports">
      <h2 id="mr-title" className="gh-title">
        Marking reports
      </h2>
      <p className="sa-muted gh-note">
        Students&apos; &ldquo;Report a marking issue&rdquo; on Test Series and Board Pass papers. Free re-mark adds one check to that paper
        (not counted against the student); No change sends your reply to their scorecard. Nothing is emailed.
      </p>
      {state.status === "idle" && (
        <button type="button" className="sa-btn" data-testid="mr-load" onClick={load}>
          Load marking reports
        </button>
      )}
      {state.status === "loading" && <p className="sa-muted">Loading marking reports…</p>}
      {state.status === "failed" && (
        <p className="sa-note sa-warn" role="alert" data-testid="mr-failed">
          The marking reports could not be loaded.{" "}
          <button type="button" className="sa-btn sa-btn-small" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {state.status === "ok" && (
        <>
          <p data-testid="mr-open-count">
            <strong>{state.open}</strong> open
          </p>
          <label className="sa-muted sa-check">
            <input type="checkbox" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} /> Show answered
          </label>
          {(() => {
            const rows = state.items.filter((i) => showResolved || i.status === "open");
            if (rows.length === 0) {
              return (
                <p className="sa-empty" data-testid="mr-empty">
                  No open marking reports.
                </p>
              );
            }
            return (
              <ul className="sa-list" data-testid="mr-list">
                {rows.map((it) => (
                  <ReportRow key={it.id} it={it} getToken={getToken} onDone={replace} />
                ))}
              </ul>
            );
          })()}
        </>
      )}
    </section>
  );
}
