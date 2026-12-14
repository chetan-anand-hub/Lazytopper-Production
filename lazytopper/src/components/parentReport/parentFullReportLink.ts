/**
 * PARENT-REPORT-LINK-1 - the browser half of the FULL-report link (server/routes/parentFullReport.cjs).
 *
 * The student's "Share full report with parents" also creates a private READ-ONLY link
 * (`/r/<token>`) that a parent opens WITHOUT signing in. The browser sends the report the image
 * already shows (the server whitelists and caps it again), and gets back an opaque token. It never
 * reads or writes Firestore for this: every call goes through the server.
 *
 * Nothing about the student is in the URL but the opaque token.
 */
import type { ParentFullReport } from "./parentReportModel";

export const PARENT_FULL_REPORT_ENDPOINT = "/api/parent-report";
export const PARENT_FULL_REPORT_VIEW_ENDPOINT = "/api/parent-report/full/view";
/** Mirror of server/routes/parentFullReport.cjs TOKEN_PATTERN: 32 random bytes, base64url. */
export const PARENT_FULL_REPORT_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
export const PARENT_FULL_REPORT_SEGMENT = "r";
/** How long the student's create may take before the share goes without the link. */
export const PARENT_FULL_REPORT_TIMEOUT_MS = 5000;

export type ParentFullReportErrorReason = "invalid" | "failed";
export class ParentFullReportError extends Error {
  readonly reason: ParentFullReportErrorReason;
  constructor(reason: ParentFullReportErrorReason) {
    super(reason);
    this.name = "ParentFullReportError";
    this.reason = reason;
  }
}

/** The fragment key the parent's link carries. */
export const PARENT_FULL_REPORT_HASH_KEY = "t";

/**
 * `<origin><base>r#t=<token>` - the link a parent opens. The token rides in the URL FRAGMENT (like /u/report):
 * a fragment never reaches a server log, a Referer or an analytics vendor.
 */
export function parentFullReportUrl(token: string, origin: string, base = "/"): string {
  const b = base.endsWith("/") ? base : `${base}/`;
  return `${origin}${b}${PARENT_FULL_REPORT_SEGMENT}#${PARENT_FULL_REPORT_HASH_KEY}=${token}`;
}

/** The token in a location hash (`#t=<token>`, nothing else), or null. */
export function readParentFullReportToken(hash: string | null | undefined): string | null {
  const m = /^#t=([A-Za-z0-9_-]{43})$/.exec(String(hash || ""));
  return m ? m[1] : null;
}

/** "<Name|My> LazyTopper progress report - <Subject> · <window>: <link>" (owner wording, 14 Dec 2026). */
export function parentFullReportShareText(firstName: string | null, title: string, url: string): string {
  const who = firstName ? `${firstName}'s` : "My";
  return `${who} LazyTopper progress report — ${title}: ${url}`;
}

async function authHeaders(): Promise<Record<string, string>> {
  const { authClient } = await import("../../services/firebaseClient");
  const current = authClient?.currentUser ?? null;
  if (!current) throw new ParentFullReportError("failed");
  const token = await current.getIdToken().catch(() => null);
  if (!token) throw new ParentFullReportError("failed");
  return { Authorization: `Bearer ${token}` };
}

async function send(
  method: "GET" | "POST",
  url: string,
  body: unknown,
  headers: Record<string, string>,
  timeoutMs?: number,
): Promise<Record<string, unknown>> {
  let controller: AbortController | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  if (timeoutMs && typeof AbortController !== "undefined") {
    controller = new AbortController();
    timer = setTimeout(() => controller?.abort(), timeoutMs);
  }
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      cache: "no-store",
      headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...(controller ? { signal: controller.signal } : {}),
    });
  } catch {
    if (timer) clearTimeout(timer);
    throw new ParentFullReportError("failed");
  }
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = (await res.json()) as Record<string, unknown>;
  } catch {
    parsed = null;
  } finally {
    if (timer) clearTimeout(timer);
  }
  if (res.ok && parsed && parsed.ok === true) return parsed;
  throw new ParentFullReportError(res.status === 404 ? "invalid" : "failed");
}

export interface CreatedParentFullReportLink {
  token: string;
  id: string;
  expiresAt: string;
}

/** The signed-in student creates a link to the report they are sharing. */
export async function createParentFullReportLink(
  report: ParentFullReport,
  firstName: string | null,
): Promise<CreatedParentFullReportLink> {
  const json = await send(
    "POST",
    PARENT_FULL_REPORT_ENDPOINT,
    { report, ...(firstName ? { firstName } : {}) },
    await authHeaders(),
    PARENT_FULL_REPORT_TIMEOUT_MS,
  );
  if (
    typeof json.token !== "string" ||
    !PARENT_FULL_REPORT_TOKEN_PATTERN.test(json.token) ||
    typeof json.id !== "string" ||
    typeof json.expiresAt !== "string"
  ) {
    throw new ParentFullReportError("failed");
  }
  return { token: json.token, id: json.id, expiresAt: json.expiresAt };
}

export interface ParentFullReportListItem {
  id: string;
  title: string;
  createdAt: string;
  expiresAt: string;
}

/** The student's own active links. */
export async function listParentFullReportLinks(): Promise<ParentFullReportListItem[]> {
  const json = await send("GET", PARENT_FULL_REPORT_ENDPOINT, undefined, await authHeaders());
  const raw = Array.isArray(json.links) ? json.links : [];
  const out: ParentFullReportListItem[] = [];
  for (const l of raw) {
    const o = l && typeof l === "object" ? (l as Record<string, unknown>) : {};
    if (typeof o.id === "string" && typeof o.expiresAt === "string") {
      out.push({
        id: o.id,
        title: typeof o.title === "string" ? o.title : "",
        createdAt: typeof o.createdAt === "string" ? o.createdAt : "",
        expiresAt: o.expiresAt,
      });
    }
  }
  return out;
}

/** "Stop sharing": the owner revokes one link, by the list's id only (the server deletes it). */
export async function revokeParentFullReportLink(id: string): Promise<void> {
  await send("POST", `${PARENT_FULL_REPORT_ENDPOINT}/${encodeURIComponent(id)}/revoke`, {}, await authHeaders());
}

/** What the parent's page may show: the stored snapshot, field by field. */
export interface ParentFullReportView {
  report: ParentFullReport;
  sharedBy: string;
  expiresAt: string;
}

const finite = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
const str = (v: unknown, max = 200): string => (typeof v === "string" ? v.slice(0, max) : "");

/** Read the view response defensively: anything unexpected is dropped, never rendered. */
export function readParentFullReportView(json: Record<string, unknown>): ParentFullReportView | null {
  const r = json.report && typeof json.report === "object" ? (json.report as Record<string, unknown>) : null;
  if (!r) return null;
  const title = str(r.title, 60);
  const w = r.week && typeof r.week === "object" ? (r.week as Record<string, unknown>) : null;
  if (!title || !w) return null;
  const est = r.estimate && typeof r.estimate === "object" ? (r.estimate as Record<string, unknown>) : null;
  const low = est ? finite(est.low) : null;
  const high = est ? finite(est.high) : null;
  const easy = r.easyMarks && typeof r.easyMarks === "object" ? (r.easyMarks as Record<string, unknown>) : null;
  const easyMarks = easy && finite(easy.marks) !== null ? { marks: finite(easy.marks) as number, calculation: finite(easy.calculation) ?? 0, silly: finite(easy.silly) ?? 0 } : null;
  const cov = r.coverage && typeof r.coverage === "object" ? (r.coverage as Record<string, unknown>) : null;
  const coverage =
    cov && finite(cov.total) !== null
      ? { practised: finite(cov.practised) ?? 0, total: finite(cov.total) as number, strong: finite(cov.strong) ?? 0, needsWork: finite(cov.needsWork) ?? 0 }
      : null;
  const list = (v: unknown): Record<string, unknown>[] =>
    (Array.isArray(v) ? v : []).filter((x): x is Record<string, unknown> => !!x && typeof x === "object");
  const report: ParentFullReport = {
    title,
    windowLabel: str(r.windowLabel, 30) || undefined,
    estimateLockedLine: str(r.estimateLockedLine, 120) || undefined,
    estimate: low !== null && high !== null ? { low, high } : null,
    lastMock: finite(r.lastMock),
    tests: list(r.tests)
      .slice(0, 6)
      .map((t) => ({ name: str(t.name, 80), score: str(t.score, 24) }))
      .filter((t) => t.name && t.score),
    fix: list(r.fix)
      .slice(0, 3)
      .map((f) => ({ concept: str(f.concept, 100), chapter: str(f.chapter, 80), marks: finite(f.marks) ?? 0 }))
      .filter((f) => f.concept),
    easyMarks,
    leftBlank: finite(r.leftBlank),
    coverage,
    week: {
      questions: finite(w.questions) ?? 0,
      tests: finite(w.tests) ?? 0,
      days: finite(w.days) ?? 0,
      noStudyDays: finite(w.noStudyDays) ?? 0,
      bars: list(w.bars)
        .slice(0, 7)
        .map((b) => ({ label: str(b.label, 8), questions: finite(b.questions) ?? 0, tone: (b.tone === "active" || b.tone === "light" ? b.tone : "none") as "none" | "light" | "active" })),
    },
  };
  const sharedBy = typeof json.sharedBy === "string" && /^[\p{L}][\p{L}\p{M}]{0,23}$/u.test(json.sharedBy) ? json.sharedBy : "";
  return { report, sharedBy, expiresAt: str(json.expiresAt, 40) };
}

/** The parent's page: the snapshot the token names, or a typed refusal (404 -> "invalid"). */
export async function viewParentFullReport(token: string): Promise<ParentFullReportView> {
  if (!PARENT_FULL_REPORT_TOKEN_PATTERN.test(token)) throw new ParentFullReportError("invalid");
  const json = await send("POST", PARENT_FULL_REPORT_VIEW_ENDPOINT, { token }, {});
  const view = readParentFullReportView(json);
  if (!view) throw new ParentFullReportError("failed");
  return view;
}
