/**
 * C12-TS-UI-REVAMP-1 - the Class 12 Maths pre-boards calendar on the Test Series page: a RECOMMENDED plan (every test is open today),
 * ending at the board date. Pre-boards themselves are set by schools; this only suggests an order for the 80 papers.
 *
 * The board date is ONE constant: CBSE's 2027 date sheet (released 6 Nov 2026) puts Mathematics (041) and Applied Mathematics (241)
 * on Tue 9 March 2027, 10:30 am - 1:30 pm (Class 12 theory exams run 16 Feb - 9 Apr 2027). Both papers, same day, same plan.
 * PURE: rows are derived from the constant and the full-paper count; no clock is read here (the page marks "Now" after mount).
 */
import { c12FullPapers, type C12Product } from "./c12Catalogue";

/** CBSE date sheet of 6 Nov 2026: Class 12 Mathematics (041) and Applied Mathematics (241), Tue 9 Mar 2027. */
export const C12_MATHS_BOARD_DATE = "2027-03-09";
/** CHEM-PRODUCT-1: the same date sheet puts Chemistry (043) on Sat 27 Feb 2027, 10:30 am - 1:30 pm (careers360 / adda247 copies of it). */
export const C12_CHEM_BOARD_DATE = "2027-02-27";
/** PHYS-PRODUCT-1: the same date sheet puts Physics (042) on Tue 16 Feb 2027, 10:30 am - 1:30 pm, the first day of the Class 12 theory
 *  exams (careers360 / adda247 copies of it, read 21 Dec 2026). */
export const C12_PHYS_BOARD_DATE = "2027-02-16";
/** BIO-PRODUCT-1: the same date sheet puts Biology (044) on Thu 25 Mar 2027, 10:30 am - 1:30 pm (careers360, adda247 and Oswaal copies of it,
 *  read 26 Dec 2026). */
export const C12_BIO_BOARD_DATE = "2027-03-25";
/** A product's board date. */
export function c12BoardDate(product: C12Product): string {
  return product === "chemistry" ? C12_CHEM_BOARD_DATE : product === "physics" ? C12_PHYS_BOARD_DATE : product === "biology" ? C12_BIO_BOARD_DATE : C12_MATHS_BOARD_DATE;
}

export interface C12ScheduleRow {
  id: "chapters" | "round1" | "round2" | "final";
  when: string;
  title: string;
  body: string;
  /** Inclusive IST "YYYY-MM-DD" window that marks the row "Now" (from null = from today). */
  from: string | null;
  to: string;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2027-03-09" -> "9 Mar 2027". */
export function c12LongDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** The day before an ISO date ("2027-03-09" -> "2027-03-08"). */
function dayBefore(iso: string): string {
  const t = Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) - 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

/**
 * Four rows: chapter tests (any time), pre-board round 1 (December), round 2 (January), final revision (1 Feb to the day before the
 * board). The 50 full-length papers are split into thirds (17 / 17 / 16), the last third in the final-revision row.
 */
export function c12Schedule(product: C12Product, boardIso: string = c12BoardDate(product)): C12ScheduleRow[] | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(boardIso)) return null;
  const boardYear = Number(boardIso.slice(0, 4));
  const prev = boardYear - 1;
  const n = c12FullPapers(product).length;
  const a = Math.ceil(n / 3);
  const b = Math.min(n, a * 2);
  const lastDay = dayBefore(boardIso);
  // Physics (042): the repo holds no official source for 16 Feb 2027 (only careers360 / adda247 copies of the date sheet), so the
  // line calls it the expected date. Maths and Chemistry print theirs as before. BIO-PRODUCT-1: Biology's 25 Mar 2027 likewise.
  const boardLine = product === "physics" || product === "biology" ? `Board exam expected on ${c12LongDate(boardIso)}, until CBSE's final date sheet confirms it.` : `Board exam on ${c12LongDate(boardIso)}.`;
  const [, lm, ld] = lastDay.split("-").map(Number);
  return [
    {
      id: "chapters",
      when: "Any time till the boards",
      title: "Chapter tests",
      body: "Start with your weakest chapters.",
      from: null,
      to: `${prev}-11-30`,
    },
    {
      id: "round1",
      when: `December ${prev}`,
      title: "Pre-board round 1",
      body: `Full-length papers 1–${a}.`,
      from: `${prev}-12-01`,
      to: `${prev}-12-31`,
    },
    {
      id: "round2",
      when: `January ${boardYear}`,
      title: "Pre-board round 2",
      body: `Full-length papers ${a + 1}–${b}.`,
      from: `${boardYear}-01-01`,
      to: `${boardYear}-01-31`,
    },
    {
      id: "final",
      when: `1 Feb – ${ld} ${LONG_MONTHS[lm - 1].slice(0, 3)} ${boardYear}`,
      title: "Final revision",
      body: `Full-length papers ${b + 1}–${n}, then re-attempt your two lowest. ${boardLine}`,
      from: `${boardYear}-02-01`,
      to: lastDay,
    },
  ];
}

/** The row that covers `todayIso`, or null (after the last row). */
export function c12CurrentRow(rows: readonly C12ScheduleRow[], todayIso: string): C12ScheduleRow["id"] | null {
  for (const r of rows) if ((r.from === null || todayIso >= r.from) && todayIso <= r.to) return r.id;
  return null;
}
