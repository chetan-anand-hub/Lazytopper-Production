import type { ReactNode } from "react";

import { isClass12Route } from "./class12Route";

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
  { to: "/class-12/maths/standard/exam-trends", label: "Exam Trends", icon: TRENDS(18, "2") },
  { to: "/", label: "Class 10", end: true, icon: SWITCH(18, "2") },
];

/** The Class 12 mobile tab bar, in BottomNav's item shape. `go` is BottomNav's own deferred navigation. */
export function class12BottomTabs(current: string, go: (to: string) => void) {
  return [
    { label: "Class 12", icon: HOME(24, "2.5"), to: "/class-12", active: isClass12Route(current) && !current.endsWith("/exam-trends"), onClick: () => go("/class-12") },
    {
      label: "Exam Trends",
      icon: TRENDS(24, "2.5"),
      to: "/class-12/maths/standard/exam-trends",
      active: current.endsWith("/exam-trends"),
      onClick: () => go("/class-12/maths/standard/exam-trends"),
    },
    { label: "Class 10", icon: SWITCH(24, "2.5"), to: "/browse", active: false, onClick: () => go("/browse") },
  ];
}
