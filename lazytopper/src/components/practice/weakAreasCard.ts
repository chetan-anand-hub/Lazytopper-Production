// src/components/practice/weakAreasCard.ts
//
// MI-HOME-SYNC (B) — the Quick Practice "My weak areas" card's pure state + copy. Kept in a .ts
// module (not QuickPracticePresets.tsx) so the component file exports components only
// (react-refresh/only-export-components).

import {
  conceptSetChapterSlug,
  conceptSetPath,
  type ConceptSetContext,
  type ConceptSetRef,
} from "../../lib/desktop/conceptSetPath";
import type { DesktopSubject } from "../../lib/desktop/navigation";
import { desktopTopicBySlug } from "../../lib/desktop/topics";

/** The honest locked line ("Soon" is gone: the card is real, just not yet). True for both locked
 *  cases: no graded answers yet, and graded answers still below Me's weakness-naming gate. */
export const WEAK_AREAS_LOCKED_COPY = "Unlocks once a few answers are graded";

/** QP-CARDS-1 — the visible reason on the card when the student's weak concepts all sit in OTHER
 *  chapters than the one this page practises. */
export const WEAK_AREAS_ELSEWHERE_COPY = "Not in this chapter yet";

/** What the card's click resolves to the concept's EXACT set (conceptSetClick). */
export interface WeakAreasOpen {
  paper: DesktopSubject;
  concept: ConceptSetRef;
  ctx: ConceptSetContext;
}

/**
 * The "My weak areas" card's state, decided by PracticePage from Me's concept rows for this
 * subject (services/meHomeSummary, Me's window and Me's weakness-naming gate):
 *   - hidden:    signed out / local session — no saved graded work to target;
 *   - locked:    signed in, no concept row Me would name yet (none with marks lost, or the paper
 *                is below Me's gate) — visible, not clickable;
 *   - live:      tapping opens Me's own concept-row Practise href for the TOP concept (the
 *                practice path's `focus` param carries ONE concept; the card says so). On a
 *                one-chapter page it is the top concept OF THAT CHAPTER;
 *   - elsewhere: QP-CARDS-1 — a one-chapter page where every named concept is in ANOTHER chapter.
 *                The card does not start here (it would silently leave the chapter the student
 *                chose); it says why and offers the top concept's own set, in its own chapter.
 * Absent → "locked" (honest default; never "Soon").
 */
export type WeakAreasCard =
  | { kind: "hidden" }
  | { kind: "locked" }
  | {
      kind: "live";
      /** The render-time href (the honest whole-paper fallback when `open` is set). */
      href: string;
      concepts: Array<{ label: string; lost: number }>;
      /** WEAK-AREA-DIRECT: what the click resolves to the concept's EXACT set (conceptSetClick). */
      open?: WeakAreasOpen;
    }
  | {
      kind: "elsewhere";
      /** The top concept (paper-wide) — the one the switch link opens. */
      concept: { label: string; lost: number };
      /** Its chapter's display name, or null when Me's row names no chapter of this paper. */
      chapterName: string | null;
      href: string;
      open?: WeakAreasOpen;
    };

/** WEAK-AREA-DIRECT — where the card is: its paper and the practice page to come Back to. */
export interface WeakAreasCardHere {
  paper: DesktopSubject;
  returnTo: string;
  /** QP-CARDS-1 — the ONE chapter this page practises (any spelling the topic registry resolves),
   *  or null/absent for a multi-chapter or whole-paper page (then any chapter's concept is fine). */
  chapter?: string | null;
}

type ConceptRow = { label: string; lost: number; chapter?: string; practisePath: string };

/** The card state from the auth state and Me's concept rows (worst first) for this subject.
 *  With `here`, the href is Me's concept builder (`conceptSetPath`, the one Me's rows use) with
 *  Back returning to this practice page; without it, the row's own Me href. */
export function weakAreasCardFrom(
  signedIn: boolean,
  rows: ReadonlyArray<ConceptRow>,
  here?: WeakAreasCardHere,
): WeakAreasCard {
  if (!signedIn) return { kind: "hidden" };
  if (!rows[0]) return { kind: "locked" };
  if (!here) {
    return {
      kind: "live",
      href: rows[0].practisePath,
      concepts: rows.slice(0, 3).map((r) => ({ label: r.label, lost: r.lost })),
    };
  }
  const ctx: ConceptSetContext = { returnTo: here.returnTo };
  const openFor = (r: ConceptRow) => {
    const concept: ConceptSetRef = { label: r.label, chapter: r.chapter };
    return { href: conceptSetPath(here.paper, concept, ctx), open: { paper: here.paper, concept, ctx } };
  };

  // QP-CARDS-1 — on a one-chapter page, only that chapter's concepts may start here.
  const pageSlug = here.chapter ? conceptSetChapterSlug(here.paper, { label: "", chapter: here.chapter }) : null;
  const pool = pageSlug
    ? rows.filter((r) => conceptSetChapterSlug(here.paper, { label: r.label, chapter: r.chapter }) === pageSlug)
    : rows;
  const top = pool[0];
  if (!top) {
    const first = rows[0];
    const slug = conceptSetChapterSlug(here.paper, { label: first.label, chapter: first.chapter });
    return {
      kind: "elsewhere",
      concept: { label: first.label, lost: first.lost },
      chapterName: slug ? desktopTopicBySlug(slug)?.name ?? null : null,
      ...openFor(first),
    };
  }
  return {
    kind: "live",
    concepts: pool.slice(0, 3).map((r) => ({ label: r.label, lost: r.lost })),
    ...openFor(top),
  };
}
