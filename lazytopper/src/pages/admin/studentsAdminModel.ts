/**
 * studentsAdminModel — types, fetch and formatting for the admin "Students" page
 * (STUDENT-ACTIVITY-1 PR-2). Pure helpers; the page and its detail panel import them.
 *
 * ★ Every date and time on the page is shown in IST (Asia/Kolkata), whatever the
 * viewer's own time zone is.
 * ★ The page holds NO student data of its own. Everything comes from the admin-gated
 * `/api/admin/students*` endpoints (server/routes/adminStudents.cjs), which answer a
 * non-admin with 401/403 and nothing else.
 */

export type Period = "all" | "1" | "7" | "30";
export type PlanFilter = "all" | "trial" | "premium" | "basic";
export type Coverage = "full" | "partial";

export type Plan =
  | { kind: "trial"; trialEndsAtMs: number | null; daysLeft: number | null }
  | { kind: "premium"; premiumUntilMs: number | null }
  | { kind: "basic" }
  | { kind: "unknown" };

export interface SourceInfo {
  since: string;
  pr: number;
}
export type Sources = Record<"activityLog" | "usageLedger" | "sessionRecords" | "practiceAttempts" | "mockEntries", SourceInfo>;

export interface StudentRow {
  uid: string;
  email: string | null;
  phone: string | null;
  emailVerified: boolean;
  disabled: boolean;
  signInMethods: string[];
  createdMs: number | null;
  lastSignInMs: number | null;
  plan: Plan;
  activity: { source: string; coverage: Coverage; daysActive: number | null; lastActiveMs: number | null };
  answerChecks: { source: string; coverage: Coverage; count: number | null };
  testsTaken: { source: string; coverage: Coverage; count: number | null };
  /** GUIDE-QP-1 — Quick Practice answers (practiceAttempts); optional so older payloads still parse. */
  quickPractice?: { source: string; coverage: Coverage; count: number | null };
  /**
   * COST-1 — AI cost over the last 30 IST days from the usage ledger (the meter at list
   * prices). `costInr` null = no ledger day in the window (not recorded) or a failed read
   * (`readFailed`); never 0 for either. Absent from a server before COST-1.
   */
  aiCost?: RowAiCost;
  /** BUYER-SCORE-1: source + landing + sign-up hour only (no behaviour). null = no source recorded; absent = switched off on the server. */
  buyerScore?: { points: number; tier: "hot" | "warm" | "cold" } | null;
  /** VISITOR-GEO-1: approximate city (first + latest seen), admin-only. null = none recorded / unreadable; absent = older server. */
  approxCity?: ApproxCity | null;
  /** C12-SIGNUP-FLOW-1: the class set at sign-up (or by an explicit switch). null = none recorded (an account from before: Class 10) or unreadable; absent = older server. */
  studentClass?: "10" | "12" | null;
  /** ADMIN-SET-CLASS-1: came from a Class 12 ad / page but has no class saved (so is treated as Class 10). Absent = older server. */
  c12SourceNoClass?: boolean;
  /** ADMIN-SET-CLASS-1: the class record already carries a (permanent) sign-up class. Absent = older server. */
  signupClassSaved?: boolean;
}

/** ADMIN-SET-CLASS-1 — the "Class 12 source, no class saved" list filter. */
export type ClassCheck = "all" | "c12-no-class";
export const CLASS_CHECK_OPTIONS: { value: ClassCheck; label: string }[] = [
  { value: "all", label: "All" },
  { value: "c12-no-class", label: "Class 12 source, no class saved" },
];

/** C12-SIGNUP-FLOW-1 — the Class cell: "12" / "10", "10 (default)" when no class was recorded (every account from before), "—" on an older server. */
export function studentClassText(c: "10" | "12" | null | undefined): string {
  if (c === "12" || c === "10") return c;
  return c === null ? "10 (default)" : "—";
}

/** VISITOR-GEO-1 — one approximate place from the hosting provider's connection geo (never the IP, never GPS). */
export interface ApproxPlace {
  city: string | null;
  region: string | null;
  country: string;
  atMs: number | null;
}
export interface ApproxCity {
  first: ApproxPlace | null;
  last: ApproxPlace | null;
}

/** VISITOR-GEO-1 — "Pune, MH, IN"; "—" when nothing is recorded. Never a guess. */
export function placeText(p: { city?: string | null; region?: string | null; country?: string | null } | null | undefined): string {
  if (!p || !p.country) return "—";
  return [p.city, p.region, p.country].filter((x) => typeof x === "string" && x.length > 0).join(", ");
}

/** VISITOR-GEO-1 — the list cell: the latest city, plus the first one when it differs. */
export function approxCityText(a: ApproxCity | null | undefined): string {
  if (!a) return "—";
  const last = placeText(a.last ?? a.first);
  const first = placeText(a.first);
  return a.first && a.last && first !== last ? `${last} (first: ${first})` : last;
}

export interface RowAiCost {
  source: string;
  days: number;
  coverage: Coverage;
  costInr: number | null;
  readFailed: boolean;
}

/** COST-1 — the student detail's 30-day total (from the ledger days the detail already read). */
export interface DetailAiCost {
  source: string;
  days: number;
  from: string;
  to: string;
  coverage: Coverage;
  costInr: number | null;
  gradingFullCostInr: number | null;
  calls: number | null;
  readFailed: boolean;
  /** "not-recorded": the ledger keeps no per-feature cost. */
  breakdown: "not-recorded";
}

export type CostPlan = "trial" | "premium" | "basic" | "unknown";

/** COST-1 — GET /api/admin/students/ai-cost. */
export interface AiCostResponse {
  ok: true;
  generatedAtMs: number;
  period: Period;
  window: { from: string; to: string; capped: boolean; maxDays: number };
  /** null = no ledger day could be read in the window (every read failed, or none recorded) — shown "—", never ₹0.00. */
  totalInr: number | null;
  studentsWithCost: number;
  averageInr: number | null;
  medianInr: number | null;
  top: { uid: string; email: string | null; phone: string | null; plan: Plan; costInr: number }[];
  /** `costInr` null under the same rule as `totalInr`. */
  byPlan: Record<CostPlan, { costInr: number | null; studentsWithCost: number }>;
  signedOut: { ledgered: boolean };
  studentsScanned: number;
  studentsUnknown: number;
  studentsPartialCoverage: number;
  reads: { subscriptions: number; ledgerDays: number; total: number };
  readErrors: Record<string, string>;
  limits: { authUsersScanned: number; authTruncated: boolean; studentsTruncated: boolean; maxStudents: number; maxDays: number };
}

/**
 * COST-1 — the honest note shown wherever AI cost appears. The first three sentences are the
 * owner's wording; the rest says what the ledger does not hold.
 */
export const AI_COST_NOTE =
  "Cost is our own meter at list prices (modelPrices.cjs). The Gemini bill may differ slightly. Content-generation and owner scripts are not included.";
export const AI_COST_SCOPE_NOTE =
  "Grading calls count only the graded share of each paper (questions not attempted or unreadable add nothing), signed-out free checks are not in this ledger, and the ledger does not record cost per feature.";

/** COST-1 — rupees at 2 decimals for a cost cell; null/absent -> "—" (not recorded), never "₹0.00". */
export function formatCostInr(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value) ? `₹${value.toFixed(2)}` : "—";
}

/** COST-1 — the list cell for a row's 30-day AI cost, with its hover note. */
export function rowCostCell(cost: RowAiCost | undefined, since: string | undefined): { text: string; note: string | null } {
  if (!cost) return { text: "—", note: "Not recorded" };
  if (cost.readFailed) return { text: "—", note: "Could not be read" };
  if (cost.costInr === null) return { text: "—", note: "Not recorded" };
  const text = formatCostInr(cost.costInr);
  if (cost.coverage === "partial") return { text, note: `since ${since ? formatDayKey(since) : "the ledger began"}` };
  return { text, note: null };
}

/** The IST calendar day key (yyyy-mm-dd) of an instant. */
export function istDayKeyOf(ms: number): string {
  return new Date(ms + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
/** IST day key `n` days after `key`. */
export function addDayKeys(key: string, n: number): string {
  return new Date(Date.parse(`${key}T00:00:00.000Z`) + n * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export interface ListResponse {
  ok: true;
  generatedAtMs: number;
  period: Period;
  plan: PlanFilter;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  rows: StudentRow[];
  sources: Sources;
  limits: { authUsersScanned: number; authTruncated: boolean; planScanTruncated: boolean; maxPlanScan: number };
}

export interface SummaryResponse {
  ok: true;
  generatedAtMs: number;
  period: Period;
  signUps: number;
  studentsMeasured: number;
  trialStarts: { count: number; unknown: number; source: string };
  activeStudents: { count: number; unknown: number; source: string; since: string };
  /** GUIDE-QP-1 — students (signed up inside practiceAttempts coverage) with >= 1 Quick Practice answer. */
  triedQuickPractice?: { tried: number; eligible: number; unknown: number; source: string; since: string };
  returnedDay2: { returned: number; eligible: number; unknown: number; source: string; since: string };
  returnedWithin7Days: { returned: number; eligible: number; unknown: number; source: string; since: string };
  sources: Sources;
  limits: { authUsersScanned: number; authTruncated: boolean; summaryTruncated: boolean; maxSummaryStudents: number };
}

export interface PlanEvent {
  kind: "signed-up" | "trial-started" | "trial-ended" | "premium-since" | "pass-started" | "pass-ended" | "payment";
  atMs: number;
  passType?: string | null;
  pricePaidInr?: number | null;
}

/** One feed entry as the admin API returns it: time (ms), kind, allowlisted name. */
export interface ActivityFeedItem {
  t: number;
  k: "page" | "event";
  n: string;
}

export interface TimelineDay {
  day: string;
  dayNumber: number | null;
  activity: {
    firstSeenMs: number | null;
    lastSeenMs: number | null;
    sections: Record<string, number>;
    events: Record<string, number>;
    /**
     * ACTIVITY-DETAIL-1. Page key ("~"-encoded, allowlisted) -> visits. null or absent =
     * not recorded that day (a day from before the change, or a server not yet rolled out).
     */
    pages?: Record<string, number> | null;
    /** The day's ordered feed; null or absent = not recorded that day. */
    feed?: ActivityFeedItem[] | null;
    feedTruncated?: boolean;
  } | null;
  /**
   * `costInr` = the USAGE METER (graded share; what counts against the premium cap).
   * `providerSpendInr` = the ACTUAL AI SPEND the provider billed; null (or absent, from a
   * server before HARDEN-1 PR-2) = not recorded (a day before #957) — never 0, never the meter.
   */
  ai: {
    calls: number;
    costInr: number;
    providerSpendInr?: number | null;
    /** TUTOR-FIX-2 T8: trial-tier tutor messages that day; null/absent = not recorded (never 0). */
    tutorMessages?: number | null;
    checks: number;
    chapterTests: number;
    mocks: number;
    worksheets: number;
  } | null;
  sessions: { surface: string; subject: string | null; topics: string[]; marksAwarded: number | null; marksTotal: number | null; status: string | null; atMs: number | null }[];
  practice: { attempts: number; correct: number; marksScored: number; marksAvailable: number } | null;
  mocks: { subject: string | null; totalMarks: number | null; maxMarks: number | null; percent: number | null; atMs: number | null }[];
  plan: PlanEvent[];
}

export type ReadState = "complete" | "truncated" | "unavailable";

export interface DetailResponse {
  ok: true;
  generatedAtMs: number;
  student: Omit<StudentRow, "activity" | "answerChecks" | "testsTaken" | "quickPractice">;
  timeline: TimelineDay[];
  sources: Sources;
  reads: Record<"activityLog" | "usageLedger" | "sessionRecords" | "practiceAttempts" | "mockEntries" | "payments" | "subscription", ReadState>;
  limits: Record<string, number>;
  /** COST-1 (absent from a server before COST-1). */
  aiCost30d?: DetailAiCost;
  /** COST-1: a failed source's Firestore error CODE (e.g. "permission-denied"), never a message. */
  readErrors?: Record<string, string>;
}

/** What the page shows instead of data when the API refuses. */
export type Refusal = "not-authorised" | "unconfigured" | "error";

export type FetchResult<T> = { ok: true; data: T } | { ok: false; refusal: Refusal; status: number | null };

export const STUDENTS_API = "/api/admin/students";

/** GET an admin endpoint with the signed-in user's ID token. */
export async function fetchAdmin<T>(url: string, getToken: () => Promise<string | null>): Promise<FetchResult<T>> {
  let token: string | null = null;
  try {
    token = await getToken();
  } catch {
    token = null;
  }
  if (!token) return { ok: false, refusal: "not-authorised", status: null };
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (res.status === 401 || res.status === 403) return { ok: false, refusal: "not-authorised", status: res.status };
    if (res.status === 503) return { ok: false, refusal: "unconfigured", status: 503 };
    if (!res.ok) return { ok: false, refusal: "error", status: res.status };
    const json = (await res.json()) as T & { ok?: boolean };
    if (!json || json.ok !== true) return { ok: false, refusal: "error", status: res.status };
    return { ok: true, data: json };
  } catch {
    return { ok: false, refusal: "error", status: null };
  }
}

export function listUrl(period: Period, plan: PlanFilter, page: number, classCheck: ClassCheck = "all"): string {
  const q = new URLSearchParams({ period, plan, page: String(page) });
  if (classCheck !== "all") q.set("classCheck", classCheck); // ADMIN-SET-CLASS-1
  return `${STUDENTS_API}?${q.toString()}`;
}
export function summaryUrl(period: Period): string {
  return `${STUDENTS_API}/summary?${new URLSearchParams({ period }).toString()}`;
}
/** COST-1 — the AI-cost summary for a spend window (the page's period choice). */
export function aiCostUrl(period: Period): string {
  return `${STUDENTS_API}/ai-cost?${new URLSearchParams({ period }).toString()}`;
}
export function detailUrl(uid: string): string {
  return `${STUDENTS_API}/${encodeURIComponent(uid)}`;
}

/* ── IST formatting ─────────────────────────────────────────────────────── */

const IST_DATE_TIME = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});
const IST_DATE = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
const IST_TIME = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true });

export function formatIstDateTime(ms: number | null | undefined): string {
  return typeof ms === "number" && Number.isFinite(ms) ? `${IST_DATE_TIME.format(ms)} IST` : "—";
}
export function formatIstDate(ms: number | null | undefined): string {
  return typeof ms === "number" && Number.isFinite(ms) ? IST_DATE.format(ms) : "—";
}
export function formatIstTime(ms: number | null | undefined): string {
  return typeof ms === "number" && Number.isFinite(ms) ? IST_TIME.format(ms) : "—";
}
/** An IST day key (yyyy-mm-dd) as "2 Oct 2026". The key is already an IST calendar day. */
export function formatDayKey(key: string): string {
  const ms = Date.parse(`${key}T12:00:00.000+05:30`);
  return Number.isFinite(ms) ? IST_DATE.format(ms) : key;
}

/** Rupees with 2 decimals ("₹1.23"); null/absent/non-finite -> "not recorded", never "₹0.00". */
export function formatInr(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value) ? `₹${value.toFixed(2)}` : "not recorded";
}

/* ── Masking ────────────────────────────────────────────────────────────── */

export function maskEmail(email: string | null): string {
  if (!email) return "—";
  const at = email.lastIndexOf("@");
  if (at <= 0) return "•••";
  const local = email.slice(0, at);
  const keep = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${keep}${"•".repeat(Math.max(3, Math.min(8, local.length - keep.length)))}${email.slice(at)}`;
}
export function maskPhone(phone: string | null): string {
  if (!phone) return "—";
  if (phone.length <= 6) return "•••";
  return `${phone.slice(0, 3)}${"•".repeat(phone.length - 6)}${phone.slice(-3)}`;
}

/* ── Labels ─────────────────────────────────────────────────────────────── */

const METHOD_LABELS: Record<string, string> = { google: "Google", email: "Email", phone: "Phone", anonymous: "Anonymous", other: "Other" };
export function methodLabel(methods: string[]): string {
  return methods.map((m) => METHOD_LABELS[m] || "Other").join(" + ");
}

export function planLabel(plan: Plan): string {
  switch (plan.kind) {
    case "trial":
      return plan.daysLeft === null ? "Trial" : `Trial · ${plan.daysLeft} ${plan.daysLeft === 1 ? "day" : "days"} left`;
    case "premium":
      return plan.premiumUntilMs === null ? "Premium (no end date)" : `Premium until ${formatIstDate(plan.premiumUntilMs)}`;
    case "basic":
      return "Basic";
    default:
      return "Unknown";
  }
}

const SURFACE_LABELS: Record<string, string> = {
  worksheet: "Worksheet",
  "chapter-test": "Chapter test",
  "full-mock": "Full mock",
  "check-improve": "Answer Checker",
  "quick-practice": "Quick practice",
  other: "Session",
};
export function surfaceLabel(surface: string): string {
  return SURFACE_LABELS[surface] || "Session";
}

const PLAN_EVENT_LABELS: Record<PlanEvent["kind"], string> = {
  "signed-up": "Signed up",
  "trial-started": "Trial started",
  "trial-ended": "Trial ended",
  "premium-since": "Premium since",
  "pass-started": "Pass started",
  "pass-ended": "Pass ended",
  payment: "Payment",
};
export function planEventLabel(ev: PlanEvent): string {
  const base = PLAN_EVENT_LABELS[ev.kind] || ev.kind;
  const parts = [base];
  if (ev.passType) parts.push(ev.passType === "till_boards" ? "till-boards pass" : `${ev.passType} pass`);
  if (typeof ev.pricePaidInr === "number") parts.push(`₹${ev.pricePaidInr}`);
  return parts.join(" · ");
}

/**
 * ★ HONEST DATA. A count is shown as a number only when its source could have seen it.
 * A student who signed up before the source existed shows "—" when nothing was
 * recorded (not 0), and "N since <date>" when something was.
 */
export function coveredCount(
  count: number | null,
  coverage: Coverage,
  since: string | undefined
): { text: string; note: string | null } {
  const sinceText = since ? formatDayKey(since) : "its start";
  if (count === null) return { text: "—", note: "Could not be read" };
  if (coverage === "partial") {
    if (count === 0) return { text: "—", note: `No data before ${sinceText}` };
    return { text: String(count), note: `since ${sinceText}` };
  }
  return { text: String(count), note: null };
}

export const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "1", label: "Last 24 hours" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];
export const PLAN_OPTIONS: { value: PlanFilter; label: string }[] = [
  { value: "all", label: "All plans" },
  { value: "trial", label: "Trial" },
  { value: "premium", label: "Premium" },
  { value: "basic", label: "Basic" },
];

/**
 * TUTOR-POLISH-1 — what the ledger can honestly say about one student's tutor use, from the day
 * documents the detail already returned. `messages` counts only days that carry the trial tutor
 * counter (a Premium student's tutor calls are inside `ai.calls` and are not separable), so this is
 * "recorded tutor messages", not total use. Chats STARTED is not stored anywhere and is not derived.
 * `lastDay` is the newest IST day key with at least one recorded tutor message, else null.
 */
export function tutorUseSummary(timeline: TimelineDay[]): { messages: number; daysUsed: number; lastDay: string | null } {
  let messages = 0;
  let daysUsed = 0;
  let lastDay: string | null = null;
  for (const d of timeline) {
    const n = d.ai?.tutorMessages;
    if (typeof n !== "number" || !(n > 0)) continue;
    messages += n;
    daysUsed += 1;
    if (lastDay === null || d.day > lastDay) lastDay = d.day;
  }
  return { messages, daysUsed, lastDay };
}
