import type { ReactNode } from "react";

import { isClass12Route } from "./class12Route";

/**
 * The Maths Exam Trends page of the student's remembered paper (Standard when none is remembered yet). Reads the same
 * UI preference as classes/class12/paperPref.ts (key pinned equal in class12Chrome.test.tsx) WITHOUT importing it: a
 * module shared by the entry and the Class 12 chunk becomes an entry export, which re-letters the entry's exports and
 * changes every Class 10 chunk that imports from it.
 */
export const C12_MATHS_PAPER_KEY = "lt.c12.mathsPaper";
export function class12TrendsPath(): string {
  let paper = "standard";
  try {
    const v = window.localStorage.getItem(C12_MATHS_PAPER_KEY);
    if (v === "standard" || v === "applied") paper = v;
  } catch {
    /* no storage: Standard */
  }
  return `/class-12/maths/${paper}/exam-trends`;
}

/**
 * C12-TS-SUBJECT-TABS-1: the subject tab of the Class 12 Test Series page last opened (classes/class12/paperPref.ts TS_SUBJECT_KEY,
 * read here without importing it, as the paper key above).
 */
export const C12_TS_SUBJECT_KEY = "lt.c12.tsSubject";
/** Chemistry's build flag (c12Flag.c12ChemEnabled), as the literal expressions Vite rewrites - no import into the entry chunk. */
function chemOpen(): boolean {
  try {
    const ts: unknown = import.meta.env.VITE_TS_C12_ENABLED;
    const chem: unknown = import.meta.env.VITE_C12_CHEM;
    return typeof ts === "string" && ts.trim() === "1" && typeof chem === "string" && chem.trim() === "1";
  } catch {
    return false;
  }
}

/** PHYS-PRODUCT-1: Physics's build flag (c12Flag.c12PhysEnabled), read the same way. */
function physOpen(): boolean {
  try {
    const ts: unknown = import.meta.env.VITE_TS_C12_ENABLED;
    const phys: unknown = import.meta.env.VITE_C12_PHYS;
    return typeof ts === "string" && ts.trim() === "1" && typeof phys === "string" && phys.trim() === "1";
  } catch {
    return false;
  }
}

/** BIO-PRODUCT-1: Biology's build flag (c12Flag.c12BioEnabled), read the same way. */
function bioOpen(): boolean {
  try {
    const ts: unknown = import.meta.env.VITE_TS_C12_ENABLED;
    const bio: unknown = import.meta.env.VITE_C12_BIO;
    return typeof ts === "string" && ts.trim() === "1" && typeof bio === "string" && bio.trim() === "1";
  } catch {
    return false;
  }
}

/**
 * C12-TS-RUNNER-1: the Test Series page of the student's remembered paper (Standard when none is remembered yet).
 * C12-TS-SUBJECT-TABS-1: Chemistry's page when that was the last subject tab opened and Chemistry is open on this build.
 */
export function class12TestSeriesPath(): string {
  // C12-TS-NAV-CURRENT-1: on a Class 12 Test Series page (or one of its papers) the sidebar / tab bar "Test Series" is THAT subject's
  // page. The remembered subject is written by the page in an effect, AFTER the shell has rendered, so reading it alone sent a student
  // who had just landed on Chemistry (e.g. from an ad) to Maths, and lagged one tab switch behind.
  try {
    const here = /^\/class-12\/(chemistry\/test-series|physics\/test-series|biology\/test-series|maths\/(?:standard|applied)\/test-series)(?:\/|$)/.exec(window.location.pathname);
    // PHYS-PRODUCT-1: + Physics, open only with its flag. BIO-PRODUCT-1: + Biology, by the same rule.
    if (here && (here[1] === "chemistry/test-series" ? chemOpen() : here[1] === "physics/test-series" ? physOpen() : here[1] === "biology/test-series" ? bioOpen() : true)) return `/class-12/${here[1]}`;
  } catch {
    /* no location: fall through */
  }
  try {
    const remembered = window.localStorage.getItem(C12_TS_SUBJECT_KEY);
    if (remembered === "chemistry" && chemOpen()) return "/class-12/chemistry/test-series";
    if (remembered === "physics" && physOpen()) return "/class-12/physics/test-series"; // PHYS-PRODUCT-1
    if (remembered === "biology" && bioOpen()) return "/class-12/biology/test-series"; // BIO-PRODUCT-1
  } catch {
    /* no storage: Maths */
  }
  return class12TrendsPath().replace(/\/exam-trends$/, "/test-series");
}
const onTestSeries = (current: string) => /\/test-series(\/|$)/.test(current);

/**
 * C12 design parity (owner approval 11 Dec 2026, 18:46): the Class 10 shells (DesktopShell sidebar, mobile BottomNav)
 * serve Class 12 too. This module is the ONLY place the shells learn which class a page belongs to and what the
 * Class 12 entries are. For every path outside `/class-12`, `classForPath` returns "10" and the shells use their own
 * Class 10 lists untouched (src/class10Freeze/shell.freeze.test.tsx pins that).
 * Ships in the entry chunk (DesktopShell and App's BottomNav read it), so it stays small.
 */
export type ShellClass = "10" | "12";

export function classForPath(pathname: string): ShellClass {
  return isClass12Route(pathname) ? "12" : "10";
}

const svg = (children: ReactNode, size: number, sw: string) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const HOME = (s: number, w: string) => svg(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>, s, w);
const TRENDS = (s: number, w: string) => svg(<><path d="M3 3v18h18" /><path d="M7 16l4-4 4 4 4-4" /></>, s, w);
const SERIES = (s: number, w: string) => svg(<><path d="M9 4h6v3H9z" /><path d="M7 5H5v15h14V5h-2" /><path d="M8 12l2.5 2.5L16 9" /></>, s, w);
const SWITCH = (s: number, w: string) => svg(<><path d="M7 7h11l-3-3" /><path d="M17 17H6l3 3" /></>, s, w);

/** One Class 12 destination, in the sidebar's link shape (DesktopShell NavLinkItem). */
export interface Class12NavItem {
  to: string;
  label: string;
  end?: boolean;
  icon: ReactNode;
}

/** The Class 12 sidebar: only destinations that exist. No Tutor, NCERT, Answer Checker or Pricing until their slices. */
export const CLASS12_NAV_ITEMS: readonly Class12NavItem[] = [
  { to: "/class-12", label: "Class 12 Home", end: true, icon: HOME(18, "2") },
  {
    // A getter: the sidebar reads it on every render, so it follows the remembered paper.
    get to() {
      return class12TrendsPath();
    },
    label: "Exam Trends",
    icon: TRENDS(18, "2"),
  },
  {
    // C12-TS-RUNNER-1: the remembered paper's Test Series (a getter, like Exam Trends).
    get to() {
      return class12TestSeriesPath();
    },
    label: "Test Series",
    icon: SERIES(18, "2"),
  },
  // Class 10's own signed-out home (DesktopShell sends a signed-out "/" there too; a signed-in desktop /browse goes on
  // to "/"). The same target as the mobile tab.
  { to: "/browse", label: "Class 10", end: true, icon: SWITCH(18, "2") },
];

/** The Class 10 sidebar's way over to Class 12 (the mirror of the "Class 10" item above; same icon, same look). */
export const CLASS10_TO_12_NAV_ITEM: Class12NavItem = { to: "/class-12", label: "Class 12", end: true, icon: SWITCH(18, "2") };

/** The Class 12 mobile tab bar, in BottomNav's item shape. `go` is BottomNav's own deferred navigation. */
export function class12BottomTabs(current: string, go: (to: string) => void) {
  return [
    { label: "Class 12", icon: HOME(24, "2.5"), to: "/class-12", active: isClass12Route(current) && !current.endsWith("/exam-trends") && !onTestSeries(current), onClick: () => go("/class-12") },
    {
      label: "Exam Trends",
      icon: TRENDS(24, "2.5"),
      to: class12TrendsPath(),
      active: current.endsWith("/exam-trends"),
      onClick: () => go(class12TrendsPath()),
    },
    {
      label: "Test Series",
      icon: SERIES(24, "2.5"),
      to: class12TestSeriesPath(),
      active: isClass12Route(current) && onTestSeries(current),
      onClick: () => go(class12TestSeriesPath()),
    },
    { label: "Class 10", icon: SWITCH(24, "2.5"), to: "/browse", active: false, onClick: () => go("/browse") },
  ];
}
