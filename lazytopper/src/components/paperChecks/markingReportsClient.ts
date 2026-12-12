/**
 * markingReportsClient - CHECKS-POLICY-1 (owner ruling 4): send a "Report a marking issue" and read the student's own reports and the
 * owner's replies. The SERVER keys the paper, caps open reports (3) and decides everything; this only carries words.
 */
import { authHeaders } from "../../services/checkout";

export const MARKING_REPORTS_ENDPOINT = "/api/marking-reports";
export const MARKING_REPORTS_MINE_ENDPOINT = "/api/marking-reports/mine";
export const REPORT_REASON_MAX = 300;
export const REPORT_QUESTIONS_MAX = 10;

export interface MarkingReportRow {
  q: number;
  awarded: number | null;
  total: number | null;
  note: string;
}

export interface MyMarkingReport {
  id: string;
  worksheetId: string;
  paperCode: string | null;
  questions: number[];
  status: "open" | "resolved";
  resolution: "free_remark" | "no_change" | null;
  reply: string | null;
  createdAtMs: number | null;
}

export type SendReportResult = { ok: true } | { ok: false; message: string };

/** POST the report. Never throws. */
export async function sendMarkingReport(input: {
  worksheetId: string;
  paperCode?: string | null;
  /** The paper's title as the page shows it (display only: the owner's notification and the admin card). */
  paperTitle?: string | null;
  questions: number[];
  reason: string;
  rows?: MarkingReportRow[];
}): Promise<SendReportResult> {
  try {
    const res = await fetch(MARKING_REPORTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeaders()) },
      body: JSON.stringify({
        worksheetId: input.worksheetId,
        ...(input.paperCode ? { paperCode: input.paperCode } : {}),
        ...(input.paperTitle ? { paperTitle: input.paperTitle.slice(0, 80) } : {}),
        questions: input.questions,
        reason: input.reason.slice(0, REPORT_REASON_MAX),
        rows: (input.rows ?? []).slice(0, REPORT_QUESTIONS_MAX),
      }),
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (res.ok && json && json.ok === true) return { ok: true };
    return { ok: false, message: (json && typeof json.error === "string" && json.error) || "We couldn't send that right now - please try again." };
  } catch {
    return { ok: false, message: "We couldn't send that right now - please try again." };
  }
}

/** GET the student's own reports (newest first). An empty list on any failure (the page shows nothing rather than an error). */
export async function fetchMyMarkingReports(): Promise<MyMarkingReport[]> {
  try {
    const res = await fetch(MARKING_REPORTS_MINE_ENDPOINT, { headers: { ...(await authHeaders()) } });
    if (!res.ok) return [];
    const json = (await res.json()) as { items?: unknown };
    return Array.isArray(json.items) ? (json.items as MyMarkingReport[]).filter((r) => r && typeof r.id === "string" && typeof r.worksheetId === "string") : [];
  } catch {
    return [];
  }
}

/** The student-facing status line for one report. PURE. */
export function reportStatusLine(r: Pick<MyMarkingReport, "status" | "resolution" | "reply" | "questions">): string {
  const qs = `Q${r.questions.join(", Q")}`;
  if (r.status === "open") return `Your report on ${qs} is with us. We'll reply here.`;
  if (r.resolution === "free_remark") return `${qs}: ${r.reply || "We've added a free check to this paper. Upload your answers again to have them re-marked."}`;
  return `${qs}: ${r.reply || "We looked at it and the marking stands."}`;
}
