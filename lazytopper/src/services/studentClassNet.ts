// src/services/studentClassNet.ts
//
// C12-SIGNUP-FLOW-1 — the server half of services/studentClass.ts, LOADED ON DEMAND (dynamic import) so none of it sits
// in the entry chunk (PERF-3 budget): recording the class at sign-up, the class switcher, the "/" lookup, and the first
// page after sign-up. Every call is fire-and-forget and never blocks or fails a sign-in.

import { cacheClass, readCachedClass, type StudentClass } from "./studentClass";

/** Sign-up class writes still in flight, by uid: the "/" lookup waits for them so it never reads before the write lands. */
const pendingSignupWrites = new Map<string, Promise<void>>();

export const STUDENT_CLASS_ENDPOINT = "/api/student-class";
export const SIGNUP_LANDING_ENDPOINT = "/api/signup-landing";
const RETRY_DELAY_MS = 2500;

function pathOnly(target: string | null | undefined): string {
  return String(target ?? "").trim().split(/[?#]/)[0];
}

type FetchImpl = (url: string, init: RequestInit) => Promise<{ status: number; ok?: boolean; json?: () => Promise<unknown> }>;
const defaultFetch: FetchImpl = (url, init) => fetch(url, init);

async function postOnce(url: string, token: string, body: unknown, fetchImpl: FetchImpl): Promise<number> {
  try {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      keepalive: true,
    });
    return res.status;
  } catch {
    return 0;
  }
}

/**
 * At sign-up: cache the class on the device and record it once on our server (create-only there). One retry on a
 * network failure / 5xx. Never throws, never blocks.
 */
export function recordSignupClass(
  uid: string,
  studentClass: StudentClass,
  getIdToken: () => Promise<string>,
  fetchImpl: FetchImpl = defaultFetch,
  retryDelayMs: number = RETRY_DELAY_MS,
): Promise<void> {
  try {
    cacheClass(uid, studentClass);
  } catch {
    /* ditto */
  }
  const run = (async () => {
    try {
      const token = await getIdToken();
      if (!token) return;
      const body = { studentClass, mode: "signup" };
      const status = await postOnce(STUDENT_CLASS_ENDPOINT, token, body, fetchImpl);
      if (status !== 0 && status < 500) return;
      await new Promise((r) => setTimeout(r, retryDelayMs));
      await postOnce(STUDENT_CLASS_ENDPOINT, token, body, fetchImpl);
    } catch {
      /* a class is never worth a failed sign-up */
    }
  })();
  pendingSignupWrites.set(uid, run);
  void run.finally(() => {
    if (pendingSignupWrites.get(uid) === run) pendingSignupWrites.delete(uid);
  });
  return run;
}

/** The class switcher: an EXPLICIT change by the student. Resolves true when the server took it. */
export async function switchStudentClass(uid: string, studentClass: StudentClass, getIdToken: () => Promise<string>, fetchImpl: FetchImpl = defaultFetch): Promise<boolean> {
  try {
    const token = await getIdToken();
    if (!token) return false;
    const status = await postOnce(STUDENT_CLASS_ENDPOINT, token, { studentClass, mode: "switch" }, fetchImpl);
    if (status !== 204) return false;
    cacheClass(uid, studentClass);
    return true;
  } catch {
    return false;
  }
}

const lookups = new Map<string, Promise<StudentClass | null>>();

/**
 * The server's class for this uid (once per page session per uid), cached on the device. No record -> "10" (an account
 * from before). null = could not tell (signed out, network); the cache is left as it was.
 */
export function lookupStudentClass(uid: string, getIdToken: () => Promise<string>, fetchImpl: FetchImpl = defaultFetch): Promise<StudentClass | null> {
  const running = lookups.get(uid);
  if (running) return running;
  const run = (async (): Promise<StudentClass | null> => {
    try {
      // A sign-up write for this uid still in flight: wait for it, so the read cannot answer "no record" (-> "10") over a
      // "12" that is still being posted.
      const pending = pendingSignupWrites.get(uid);
      if (pending) await pending.catch(() => undefined);
      const token = await getIdToken();
      if (!token) return null;
      const res = await fetchImpl(STUDENT_CLASS_ENDPOINT, { method: "GET", headers: { Authorization: `Bearer ${token}` } });
      if (res.status !== 200 || typeof res.json !== "function") return null;
      const body = (await res.json()) as { studentClass?: unknown } | null;
      const stored = body && (body.studentClass === "12" || body.studentClass === "10") ? (body.studentClass as StudentClass) : null;
      // No record on the server: a class this device cached for THIS uid (its sign-up, whose write may have failed) is
      // kept; only a uid this device knows nothing about defaults to "10" (an account from before).
      const c: StudentClass = stored ?? readCachedClass(uid) ?? "10";
      cacheClass(uid, c);
      return c;
    } catch {
      return null;
    }
  })();
  lookups.set(uid, run);
  return run;
}

/** Test seam. */
export function resetStudentClassLookupsForTests(): void {
  lookups.clear();
}

/** The signed-in Firebase user's token (lazy: firebaseClient is already loaded once anyone is signed in). */
export async function currentIdToken(): Promise<string> {
  const { authClient } = await import("./firebaseClient");
  const current = authClient?.currentUser ?? null;
  return current ? current.getIdToken() : "";
}

/**
 * The first page a NEW account was sent to after sign-up: added once to its signupSources doc on our server (a path
 * only — no query, no hash). A 404 (the sign-up source POST is still in flight) is retried once.
 */
export function recordPostSignupLanding(
  path: string,
  getIdToken: () => Promise<string> = currentIdToken,
  fetchImpl: FetchImpl = defaultFetch,
  retryDelayMs: number = RETRY_DELAY_MS,
): Promise<void> {
  const clean = pathOnly(path);
  return (async () => {
    try {
      if (!/^\/[A-Za-z0-9_\-./:]*$/.test(clean) || clean.length > 200) return;
      const token = await getIdToken();
      if (!token) return;
      const status = await postOnce(SIGNUP_LANDING_ENDPOINT, token, { path: clean }, fetchImpl);
      if (status !== 404 && status !== 0 && status < 500) return;
      await new Promise((r) => setTimeout(r, retryDelayMs));
      await postOnce(SIGNUP_LANDING_ENDPOINT, token, { path: clean }, fetchImpl);
    } catch {
      /* analytics never blocks */
    }
  })();
}
