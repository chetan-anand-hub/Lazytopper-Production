/**
 * TS-FREE-SIGNEDOUT (owner ruling 26 Nov 2026, 19:23 IST) - a signed-out visitor may OPEN and SIT a Test Series paper (a chapter
 * test, a full-length test or a focus set reached from /test-series) without signing in. The account is asked for only when they
 * want their answers MARKED: the attempt is kept in THIS TAB (sessionStorage) while they sign in, and the same paper then opens with
 * their answers back on it. From there the EXISTING signed-in flow runs unchanged (the one-free-test rule, the fair-use walls, the
 * server's free-test pin, the 2 checks): nothing here grants, pins or decides anything.
 *
 * Signed out, nothing is marked, nothing is written to the server, no record or progress is made, and no Mistake Intelligence is
 * shown. The attempt is matched back to the paper by its QUESTION IDS (a series paper is fixed - the same ids for every student), so
 * answers can never land on another paper's rows.
 *
 * The sitting is LATCHED at Start: if an account appears mid-sitting (a sign-in in another tab), the page goes back to its start screen
 * with the answers kept, so the signed-in start rules run before anything is marked.
 *
 * Kill switch: VITE_TS_FREE_SIGNEDOUT_DISABLED=1 restores today's sign-in-first redirect on Start.
 */

export const SIGNED_OUT_ATTEMPT_KEY = "lazytopper.ts.signedOutAttempt.v1";
/** An attempt older than this is not restored (a stale tab). */
export const SIGNED_OUT_ATTEMPT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export const SIGN_IN_TO_MARK_TITLE = "Sign in to get your answers marked";
export const SIGN_IN_TO_MARK_LINE =
  "Your answers are kept in this tab. Sign in (free) and this paper opens again with your answers on it — then submit to get them marked.";
export const SIGN_IN_TO_MARK_BUTTON = "Sign in to get my answers marked";
export const BACK_TO_PAPER_BUTTON = "Back to my paper";
/** Signed out, back on the paper after a reload: the kept answers are still here. */
export const SIGNED_OUT_ATTEMPT_KEPT_LINE = "Your answers on this paper are still here. Start to carry on.";
export const SIGNED_OUT_ATTEMPT_RESTORED_LINE = "Your answers from before you signed in are back on this paper. Start, check them, then submit to get them marked.";
/** Review nit 1: back after sign-in with the kept attempt's time already run out - the answers are locked; the student submits. */
export const TIME_UP_TITLE = "Time is up on this paper";
export const TIME_UP_LINE = "Your answers are kept as they were and can no longer be changed. Submit them to get them marked.";
export const TIME_UP_BUTTON = "Submit my answers";
/** Shown on the taking screen while signed out: honest about what happens at submit. */
export const SIGNED_OUT_TAKING_NOTE = "You're not signed in — you can sit this paper now. To get it marked, you'll sign in when you submit.";

export function tsFreeSignedOutDisabled(): boolean {
  return import.meta.env?.VITE_TS_FREE_SIGNEDOUT_DISABLED === "1";
}

/**
 * Owner decision (26 Nov 2026, ~20:10 IST): signed out, ONLY this fixed sample set opens - 1 chapter test + 1 full-length test PER
 * SUBJECT (4 papers). Every other Test Series paper and every focus set keeps today's sign-in-first path. Keyed by the stable series
 * paper codes (lib/testSeries/testSeries.ts): the first chapter test and the first full-length test of each subject.
 *   CT-M01  Maths   · Real Numbers                     /chapter-test/10/Maths/real-numbers?series=1
 *   CT-S01  Science · Chemical Reactions & Equations   /chapter-test/10/Science/chemical-reactions-and-equations?series=1
 *   FM-M1   Maths   · Full-Length Test 1               /full-mock/10/Maths?paper=1
 *   FM-S1   Science · Full-Length Test 1               /full-mock/10/Science?paper=1
 */
export const SIGNED_OUT_SAMPLE_CODES = ["CT-M01", "CT-S01", "FM-M1", "FM-S1"] as const;

/** Is this series paper code one of the signed-out samples? (A focus set's code, a paper 2..5's "CT-M01-2", null: no.) */
export function isSignedOutSample(code: string | null | undefined): boolean {
  return !!code && (SIGNED_OUT_SAMPLE_CODES as readonly string[]).includes(code);
}

/**
 * C12-FREE-SIGNEDOUT-1 (owner ruling 26 Dec 2026: "Class 12 free test without sign-in: yes") - the Class 12 samples, by Class 10's rule:
 * chapter test 1 + full paper 1 of each product. Every other Class 12 paper keeps the sign-in-first path. Everything else about the
 * sitting is Class 10's: nothing marked, written or recorded signed out. Kill switch VITE_C12_FREE_SIGNEDOUT_DISABLED=1 (Class 12 only).
 */
export function isC12SignedOutSample(paper: { classLevel: "12"; number: number } | null | undefined): boolean {
  return !!paper && paper.number === 1 && import.meta.env?.VITE_C12_FREE_SIGNEDOUT_DISABLED !== "1" && !tsFreeSignedOutDisabled();
}

/** The four samples with their links, for a "Take 1 test free" picker shown to signed-out visitors (e.g. on /test-series). */
export const SIGNED_OUT_SAMPLES: ReadonlyArray<{ code: (typeof SIGNED_OUT_SAMPLE_CODES)[number]; subject: "Maths" | "Science"; kind: "chapter" | "mock"; label: string; href: string }> = [
  { code: "CT-M01", subject: "Maths", kind: "chapter", label: "Maths · Chapter Test · Real Numbers", href: "/chapter-test/10/Maths/real-numbers?series=1" },
  { code: "FM-M1", subject: "Maths", kind: "mock", label: "Maths · Full-Length Test 1", href: "/full-mock/10/Maths?paper=1" },
  { code: "CT-S01", subject: "Science", kind: "chapter", label: "Science · Chapter Test · Chemical Reactions & Equations", href: "/chapter-test/10/Science/chemical-reactions-and-equations?series=1" },
  { code: "FM-S1", subject: "Science", kind: "mock", label: "Science · Full-Length Test 1", href: "/full-mock/10/Science?paper=1" },
];

/**
 * TS-SAMPLE-OPEN (owner ruling 26 Nov 2026, 22:08 IST) - signed out, OPENING one of the four samples (its start screen: counts,
 * sections and timing, no question text) does not spend the day's free paper; pressing Start does (the pages' signed-out Start calls
 * `claimNewPaperView`). Kill switch VITE_TS_SAMPLE_OPEN_FREE_DISABLED=1 (only "1"): opening counts again, as before.
 */
export function tsSampleOpenFreeDisabled(): boolean {
  return import.meta.env?.VITE_TS_SAMPLE_OPEN_FREE_DISABLED === "1";
}

/**
 * The sample code a paper route opens (pathname + search, as the pages read them), else null. Strict on purpose: only the exact
 * sample URL shapes the pages treat as a signed-out sample (chapter: `?series=1` with no / an empty / a "1" `paper`; full-length:
 * `?paper=1`). Anything else - another paper, a focus set, an odd spelling - is not a sample here and is counted at open as before.
 */
export function signedOutSampleForRoute(pathname: string, search = ""): (typeof SIGNED_OUT_SAMPLE_CODES)[number] | null {
  const path = String(pathname || "").trim().toLowerCase().replace(/\/+$/, "");
  let sp: URLSearchParams;
  try {
    sp = new URLSearchParams(String(search || ""));
  } catch {
    return null;
  }
  for (const s of SIGNED_OUT_SAMPLES) {
    if (s.href.split("?")[0].toLowerCase() !== path) continue;
    if (s.kind === "chapter") {
      const paper = sp.get("paper");
      if (sp.get("series") === "1" && (paper === null || paper === "" || paper === "1")) return s.code;
    } else if (sp.get("paper") === "1") {
      return s.code;
    }
  }
  return null;
}

/**
 * MockViewGate: may a SIGNED-OUT visitor open this route's start screen without it counting as the day's paper? Only for a sample,
 * and only while the pages run the signed-out sample flow (Test Series on, signed-out sitting on) - that flow is what counts at Start.
 */
export function sampleOpensUncounted(pathname: string, search = ""): boolean {
  if (tsSampleOpenFreeDisabled() || tsFreeSignedOutDisabled() || import.meta.env?.VITE_TEST_SERIES_DISABLED === "1") return false;
  return signedOutSampleForRoute(pathname, search) !== null;
}

export type SignedOutSurface = "chapter-test" | "full-mock";

export interface SignedOutAttempt {
  v: 1;
  surface: SignedOutSurface;
  /** The paper's URL (pathname + search) the visitor sat it on - where sign-in returns. */
  path: string;
  /** The paper's question ids, in order: the attempt is restored only onto exactly this paper. */
  ids: string[];
  answers: Record<number, string>;
  flags: number[];
  currentQNumber: number;
  /** Time already spent on the paper (ms). */
  elapsedMs: number;
  timerEnabled?: boolean;
  savedAt: number;
}

export function paperQuestionIds(paper: { questions: ReadonlyArray<{ id?: unknown }> } | null | undefined): string[] {
  return paper ? paper.questions.map((q) => String(q.id ?? "")) : [];
}

function sameIds(a: ReadonlyArray<string>, b: ReadonlyArray<string>): boolean {
  return a.length > 0 && a.length === b.length && a.every((id, i) => id !== "" && id === b[i]);
}

export function saveSignedOutAttempt(attempt: Omit<SignedOutAttempt, "v" | "savedAt">, now: number = Date.now()): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.sessionStorage.setItem(SIGNED_OUT_ATTEMPT_KEY, JSON.stringify({ ...attempt, v: 1, savedAt: now }));
    return true;
  } catch {
    return false;
  }
}

/** The kept attempt for THIS paper (same surface, same question ids, not stale), else null. Never throws. */
export function readSignedOutAttempt(surface: SignedOutSurface, ids: ReadonlyArray<string>, now: number = Date.now()): SignedOutAttempt | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SIGNED_OUT_ATTEMPT_KEY);
    if (!raw) return null;
    const a = JSON.parse(raw) as Partial<SignedOutAttempt> | null;
    if (!a || a.v !== 1 || a.surface !== surface || !Array.isArray(a.ids) || typeof a.savedAt !== "number") return null;
    if (now - a.savedAt > SIGNED_OUT_ATTEMPT_MAX_AGE_MS || a.savedAt > now + 60_000) return null;
    if (!sameIds(a.ids.map(String), ids)) return null;
    const answers: Record<number, string> = {};
    if (a.answers && typeof a.answers === "object") {
      for (const [k, v] of Object.entries(a.answers)) {
        const n = Number(k);
        if (Number.isInteger(n) && n > 0 && typeof v === "string") answers[n] = v;
      }
    }
    return {
      v: 1,
      surface,
      path: typeof a.path === "string" ? a.path : "",
      ids: a.ids.map(String),
      answers,
      flags: Array.isArray(a.flags) ? a.flags.filter((n): n is number => Number.isInteger(n)) : [],
      currentQNumber: Number.isInteger(a.currentQNumber) ? (a.currentQNumber as number) : 1,
      elapsedMs: typeof a.elapsedMs === "number" && a.elapsedMs >= 0 ? a.elapsedMs : 0,
      ...(typeof a.timerEnabled === "boolean" ? { timerEnabled: a.timerEnabled } : {}),
      savedAt: a.savedAt,
    };
  } catch {
    return null;
  }
}

export function clearSignedOutAttempt(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SIGNED_OUT_ATTEMPT_KEY);
  } catch {
    /* best-effort */
  }
}

/** /login with a safe, same-site return path to this paper (the login page's own redirect handling validates it again). */
export function signInToMarkPath(pathname: string, search: string): string {
  const path = `${pathname}${search}`;
  const safe = path.startsWith("/") && !path.startsWith("//") ? path : "/test-series";
  return `/login?redirect=${encodeURIComponent(safe)}`;
}
