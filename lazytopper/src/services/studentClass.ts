// src/services/studentClass.ts
//
// C12-SIGNUP-FLOW-1 — which CBSE class a student is preparing for ("10" | "12"), and what follows from it.
//
// Owner rulings: one account for Class 10 and Class 12 (13 Dec 2026); Class 12 never gets Class 10 products and vice
// versa; 19 Dec 2026 12:13 — a Class 12 sign-up gets NO trial (there is no Class 12 trial: the Class 12 product is not
// ready) and no trial emails, and after sign-up / login a Class 12 student goes to the Class 12 Exam Trends and Test
// Series pages: back to the specific Class 12 page they came from, else the Class 12 subject they came from, else the
// /class-12 subject picker.
//
// ── THE CLASS ────────────────────────────────────────────────────────────────────────
// Set ONCE, at first sign-up, from where the sign-up happened (`signupClassFromContext`): a /class-12 page, a
// `?redirect=` (or a Google-redirect sign-in intent) into /class-12, the Class 12 /login framing, or a tab whose first
// landing was a /class-12 page (a Class 12 ad). Stored by OUR server (POST /api/student-class, create-only, account
// <= 15 minutes old) in studentClasses/{uid}, which no browser can write; a later login never rewrites it. The class
// switcher changes it explicitly (`switchStudentClass`). No record = Class 10 (every account from before).
//
// ── ON THE DEVICE ────────────────────────────────────────────────────────────────────
// localStorage `lazytopper.studentClass` = { u: uid, c: "10" | "12" } — the LAST signed-in student's class on this
// device, a routing hint only (which home "/" opens, the /login framing). It is NOT an entitlement and never decides
// premium or trial state; the server copy is the record. Never sent anywhere; no PII.
//
// This module is in the entry chunk (AuthContext / App read it): keep it small and free of heavy imports.

import { useEffect, useState } from "react";
import { isClass12Route } from "../lib/nav/class12Route";

export type StudentClass = "10" | "12";

export const STUDENT_CLASS_ENDPOINT = "/api/student-class";
export const SIGNUP_LANDING_ENDPOINT = "/api/signup-landing";
export const DEVICE_CLASS_KEY = "lazytopper.studentClass";
/** Same key visitSource.ts writes (GUIDE_INTENT_KEY): the tab's first landing path, kept past sign-up. */
const TAB_LANDING_KEY = "lazytopper.guideIntent";
const RETRY_DELAY_MS = 2500;
/** "/" waits at most this long for the class of a student this device has never seen, then opens the Class 10 home. */
export const CLASS_LOOKUP_WAIT_MS = 1200;

export const CLASS12_HOME = "/class-12";
/** The Class 12 subject slugs (classes/registry.ts CLASS_SUBJECTS["12"]; a parity test pins them). Not imported from the
 *  registry: this module is in the entry chunk (PERF-3 budget) and the registry is not. */
export const CLASS12_SUBJECT_SLUGS = /^(maths|physics|chemistry|biology)$/;

function pathOnly(target: string | null | undefined): string {
  return String(target ?? "").trim().split(/[?#]/)[0];
}

/**
 * PURE. The Class 12 subject a path is about ("/class-12/chemistry/test-series" -> "chemistry"), or null
 * ("/class-12", "/class-12/pricing", a Class 10 path, an unknown subject).
 */
export function class12SubjectOf(path: string | null | undefined): string | null {
  const p = pathOnly(path);
  if (!isClass12Route(p)) return null;
  const seg = p.split("/")[2];
  return seg && CLASS12_SUBJECT_SLUGS.test(seg) ? seg : null;
}

/** PURE. Where a Class 12 student's "home" is: the subject they came from (its page shows Test Series and Exam Trends), else the picker. */
export function class12HomeFor(...hints: Array<string | null | undefined>): string {
  for (const h of hints) {
    const subject = class12SubjectOf(h);
    if (subject) return `${CLASS12_HOME}/${subject}`;
  }
  return CLASS12_HOME;
}

/** Targets that mean "just take me home / somewhere general" (never a specific page): Class 10's home, Me, pricing. */
const GENERAL_TARGETS: ReadonlySet<string> = new Set(["", "/", "/browse", "/me", "/profile", "/pricing", "/login", "/sign-up"]);
export function isGeneralTarget(target: string | null | undefined): boolean {
  return GENERAL_TARGETS.has(pathOnly(target).replace(/\/+$/, "").toLowerCase() || "");
}

export interface SignupContext {
  /** The page the sign-up happens on. */
  pathname: string;
  /** The safe `?redirect=` target, if any (the caller has already rejected unsafe ones). */
  redirect?: string | null;
  /** A Google-redirect sign-in intent's target, if any. */
  intentTarget?: string | null;
  /** This tab's first landing path (a Class 12 ad lands on /class-12/...). */
  tabLanding?: string | null;
  /** The last class seen on this device (the /login framing for a signed-out visitor). */
  deviceClass?: StudentClass | null;
}

/**
 * PURE. The class of a sign-up (and the /login framing), from where it happens:
 *   1. on a /class-12 page, or heading into one (redirect / intent)          -> "12"
 *   2. heading to a SPECIFIC non-Class-12 page (a Class 10 chapter, a paper)   -> "10"
 *   3. the tab landed on /class-12 (a Class 12 ad), or this device's last class is 12 -> "12"
 *   4. otherwise                                                                -> "10"
 */
export function signupClassFromContext(ctx: SignupContext): StudentClass {
  if (isClass12Route(pathOnly(ctx.pathname))) return "12";
  for (const t of [ctx.redirect, ctx.intentTarget]) if (t && isClass12Route(pathOnly(t))) return "12";
  for (const t of [ctx.redirect, ctx.intentTarget]) if (t && !isGeneralTarget(t)) return "10";
  if (!isClass12Route(pathOnly(ctx.pathname)) && !isGeneralTarget(ctx.pathname)) return "10";
  if (ctx.tabLanding && isClass12Route(pathOnly(ctx.tabLanding))) return "12";
  if (ctx.deviceClass === "12") return "12";
  return "10";
}

/**
 * PURE. Where a signed-in student goes after sign-up / login. A Class 10 student: `target`, unchanged. A Class 12
 * student: a specific page stays (a /class-12 page, a paper, anything they asked for); a GENERAL target ("/", /browse,
 * /me, /pricing) becomes the Class 12 home - the subject they came from, else the picker.
 */
export function postAuthTargetFor(target: string, studentClass: StudentClass | null, ...hints: Array<string | null | undefined>): string {
  if (studentClass !== "12" || !isGeneralTarget(target)) return target;
  return class12HomeFor(...hints);
}

// ── Device copy (a routing hint, never an entitlement) ─────────────────────────────────

function readDeviceRecord(): { u: string; c: StudentClass } | null {
  try {
    const raw = window.localStorage.getItem(DEVICE_CLASS_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { u?: unknown; c?: unknown } | null;
    if (!v || typeof v.u !== "string" || (v.c !== "10" && v.c !== "12")) return null;
    return { u: v.u, c: v.c };
  } catch {
    return null;
  }
}

/** The cached class of THIS uid on this device, or null (never seen here). */
export function readCachedClass(uid: string | null | undefined): StudentClass | null {
  if (!uid) return null;
  const r = readDeviceRecord();
  return r && r.u === uid ? r.c : null;
}

/** The last class seen on this device, whoever it was (the signed-out /login framing). */
export function readDeviceClass(): StudentClass | null {
  return readDeviceRecord()?.c ?? null;
}

const listeners = new Set<() => void>();
export function subscribeStudentClass(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function cacheClass(uid: string, studentClass: StudentClass): void {
  try {
    window.localStorage.setItem(DEVICE_CLASS_KEY, JSON.stringify({ u: uid, c: studentClass }));
  } catch {
    /* blocked storage: the server copy still decides on the next lookup */
  }
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      /* a listener never breaks a sign-in */
    }
  }
}

// ── The sign-up context of the live page ───────────────────────────────────────────────

function readTabLanding(): string | null {
  try {
    const raw = window.sessionStorage.getItem(TAB_LANDING_KEY);
    const v = raw ? (JSON.parse(raw) as { landing?: unknown }) : null;
    return v && typeof v.landing === "string" ? v.landing : null;
  } catch {
    return null;
  }
}

/** A same-origin path from a `?redirect=` value, else null (an external or malformed value is ignored). */
function safeRedirect(search: string): string | null {
  try {
    const r = new URLSearchParams(search).get("redirect");
    return r && r.startsWith("/") && !r.startsWith("//") && !r.includes("\\") ? r : null;
  } catch {
    return null;
  }
}

/** The class of a sign-up happening NOW on this page (synchronous: AuthContext calls it before any await). */
export function currentSignupClass(intentTarget?: string | null): StudentClass {
  try {
    return signupClassFromContext({
      pathname: window.location.pathname,
      redirect: safeRedirect(window.location.search),
      intentTarget: intentTarget ?? null,
      tabLanding: readTabLanding(),
      deviceClass: readDeviceClass(),
    });
  } catch {
    return "10";
  }
}

/** Hints for the Class 12 home: the page, the redirect, the tab's first landing. */
export function class12HomeHints(): string[] {
  try {
    return [window.location.pathname, safeRedirect(window.location.search) ?? "", readTabLanding() ?? ""];
  } catch {
    return [];
  }
}

// ── Server round-trips (fire-and-forget; never block or fail a sign-in) ────────────────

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
  return (async () => {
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
      const token = await getIdToken();
      if (!token) return null;
      const res = await fetchImpl(STUDENT_CLASS_ENDPOINT, { method: "GET", headers: { Authorization: `Bearer ${token}` } });
      if (res.status !== 200 || typeof res.json !== "function") return null;
      const body = (await res.json()) as { studentClass?: unknown } | null;
      const c: StudentClass = body && body.studentClass === "12" ? "12" : "10";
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

/**
 * "/" for a signed-in student (App.tsx RootEntry): where a Class 12 student's home is, or null for Class 10.
 *   - class cached for this uid -> answered at once (and refreshed from the server once per page session);
 *   - never seen on this device -> `pending` while the server is asked, for at most CLASS_LOOKUP_WAIT_MS; then Class 10.
 * Never an entitlement: it only picks which home page opens.
 */
export function useClass12Home(
  uid: string | null | undefined,
  getIdToken: () => Promise<string> = currentIdToken,
): { pending: boolean; home: string | null } {
  const [cls, setCls] = useState<StudentClass | null>(() => readCachedClass(uid));
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    if (!uid) return;
    setCls(readCachedClass(uid));
    setWaited(false);
    let live = true;
    const off = subscribeStudentClass(() => {
      if (live) setCls(readCachedClass(uid));
    });
    const timer = setTimeout(() => {
      if (live) setWaited(true);
    }, CLASS_LOOKUP_WAIT_MS);
    void lookupStudentClass(uid, getIdToken).then(() => {
      if (live) setCls(readCachedClass(uid));
    });
    return () => {
      live = false;
      off();
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);
  if (!uid) return { pending: false, home: null };
  if (cls === "12") return { pending: false, home: class12HomeFor(...class12HomeHints()) };
  return { pending: cls === null && !waited, home: null };
}
