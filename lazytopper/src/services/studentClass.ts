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
// Set ONCE, at first sign-up, ONLY from the sign-up's own entry (`signupClassFromContext`): a /class-12 page, or the
// explicit Class 12 /login framing — a `?redirect=` (or a Google-redirect sign-in intent) into /class-12. NEVER from the
// device (coordinator ruling on #2177: a shared device must not make a new account Class 12). Stored by OUR server (POST /api/student-class, create-only, account
// <= 15 minutes old) in studentClasses/{uid}, which no browser can write; a later login never rewrites it. The class
// switcher changes it explicitly (`switchStudentClass`). No record = Class 10 (every account from before).
//
// ── ON THE DEVICE ────────────────────────────────────────────────────────────────────
// localStorage `lazytopper.studentClass` = { u: uid, c: "10" | "12" } — the LAST signed-in student's class on this
// device, a routing hint only (which home "/" opens for THAT uid; it may pre-select the /login framing, but is never
// written to a new account). It is NOT an entitlement and never decides
// premium or trial state; the server copy is the record. Never sent anywhere; no PII.
//
// This module is in the entry chunk (AuthContext / App read it): keep it small and free of heavy imports; the network
// calls live in studentClassNet.ts, loaded on demand.

import { useEffect, useState } from "react";
import { isClass12Route } from "../lib/nav/class12Route";

/** The server half (network calls) is a separate, lazily imported module: services/studentClassNet.ts. */
const loadNet = () => import("./studentClassNet");

export type StudentClass = "10" | "12";

export const DEVICE_CLASS_KEY = "lazytopper.studentClass";
/** Same key visitSource.ts writes (GUIDE_INTENT_KEY): the tab's first landing path, kept past sign-up. */
const TAB_LANDING_KEY = "lazytopper.guideIntent";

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
  /** A Google-redirect sign-in intent's target, if any (the `?redirect=` that the Google round-trip carried). */
  intentTarget?: string | null;
}

/**
 * PURE. The class a NEW account records: "12" only when the sign-up's own entry is Class 12 — it happens on a /class-12
 * page, or the sign-in page was opened for a /class-12 target (redirect / intent). Everything else -> "10", exactly as
 * before this lane. The device's last class is NEVER used here (a shared device must not make a new account Class 12).
 */
export function signupClassFromContext(ctx: SignupContext): StudentClass {
  if (isClass12Route(pathOnly(ctx.pathname))) return "12";
  for (const t of [ctx.redirect, ctx.intentTarget]) if (t && isClass12Route(pathOnly(t))) return "12";
  return "10";
}

/**
 * PURE. The /login FRAMING (copy only, never saved): the sign-up's own class, or — when nothing points at a specific
 * page — this device's last class, so a returning Class 12 student opening plain /login sees Class 12 copy.
 */
export function loginFramingClass(ctx: SignupContext & { deviceClass?: StudentClass | null }): StudentClass {
  if (signupClassFromContext(ctx) === "12") return "12";
  for (const t of [ctx.redirect, ctx.intentTarget]) if (t && !isGeneralTarget(t)) return "10";
  return ctx.deviceClass === "12" ? "12" : "10";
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

function liveContext(intentTarget?: string | null): SignupContext {
  return { pathname: window.location.pathname, redirect: safeRedirect(window.location.search), intentTarget: intentTarget ?? null };
}

/** The class of a sign-up happening NOW on this page (synchronous: AuthContext calls it before any await). */
export function currentSignupClass(intentTarget?: string | null): StudentClass {
  try {
    return signupClassFromContext(liveContext(intentTarget));
  } catch {
    return "10";
  }
}

/** The /login framing on this page (copy only). */
export function currentLoginFraming(intentTarget?: string | null): StudentClass {
  try {
    return loginFramingClass({ ...liveContext(intentTarget), deviceClass: readDeviceClass() });
  } catch {
    return "10";
  }
}

/**
 * At sign-up (AuthContext, synchronous): cache the class for this uid on the device at once (Login's redirect reads it),
 * then record it on our server through the lazily loaded network module. Never throws, never blocks.
 */
export function recordSignupClassLater(uid: string, studentClass: StudentClass, getIdToken: () => Promise<string>): void {
  try {
    cacheClass(uid, studentClass);
    void loadNet().then((m) => m.recordSignupClass(uid, studentClass, getIdToken), () => undefined);
  } catch {
    /* a class is never worth a failed sign-up */
  }
}

/** The first page after sign-up -> our server (lazy). Never throws. */
export function recordPostSignupLandingLater(path: string): void {
  try {
    void loadNet().then((m) => m.recordPostSignupLanding(path), () => undefined);
  } catch {
    /* analytics never blocks */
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

/**
 * "/" for a signed-in student (App.tsx RootEntry): the Class 12 home when THIS uid's class is known to be 12, else null.
 * NEVER delays anyone (coordinator ruling on #2177: bounce rate): a class cached on this device answers at once; a
 * student this device has never seen gets today's home immediately, while the server is asked in the background (lazy
 * module) — only if it answers "12" does the page then move to the Class 12 home.
 */
export function useClass12Home(uid: string | null | undefined): string | null {
  const [cls, setCls] = useState<StudentClass | null>(() => readCachedClass(uid));
  useEffect(() => {
    if (!uid) return;
    setCls(readCachedClass(uid));
    let live = true;
    const off = subscribeStudentClass(() => {
      if (live) setCls(readCachedClass(uid));
    });
    void loadNet().then((m) => m.lookupStudentClass(uid, m.currentIdToken), () => null);
    return () => {
      live = false;
      off();
    };
  }, [uid]);
  return uid && cls === "12" ? class12HomeFor(...class12HomeHints()) : null;
}
