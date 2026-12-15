// src/pages/tutor/tutorNcert.ts
//
// TUTOR-VISUAL-1 V1 / V4 — the tutor's permanent "NCERT Ch N" button(s). Pure.
//   - The chapters come from the NCERT Hub's own source (config/ncertBooks: the 2026-27 numbering, file
//     codes jemh1NN / jesc1NN) matched to the tutor's chapter through the canonical slug — never hard-coded.
//     Trigonometry is two NCERT chapters (8 and 9), so it gets two buttons.
//   - The link opens the Hub reader (`/ncert-class-10?subject=&read=<code>`) with `returnTo` = this tutor
//     thread, so closing the reader comes straight back to the same conversation.
//   - V4: when the panel shows a concept whose catalogue row carries a real NCERT page, the button of THAT
//     chapter opens the reader AT that page: the printed textbook page is translated into the page within the
//     chapter file by the per-chapter offsets verified against the books (notes/ncertPdfOffsets). A page of
//     another chapter never moves this chapter's reader.
import { NCERT_CLASS10_CHAPTERS, ncertCode, ncertReadPath, type NcertBookChapter } from "../../config/ncertBooks";
import { resolveCanonicalSlug } from "../../data/syllabus/canonicalTopicSlug";
import { ncertPdfPage } from "../../components/notes/ncertPdfOffsets";
import type { NcertPageRefData } from "./conceptVisualCatalogue";

export interface TutorNcertLink {
  code: string;
  label: string;
  to: string;
  /** The page within the chapter file the reader opens at (V4), when known. */
  page?: number;
}

const canon = (slug: string): string => resolveCanonicalSlug(slug) || slug;

/** The NCERT Hub rows of a tutor chapter, in book order (empty when the chapter has no NCERT row). */
export function ncertRowsForTutorChapter(topicKey: string): NcertBookChapter[] {
  const want = canon(String(topicKey || ""));
  if (!want) return [];
  return NCERT_CLASS10_CHAPTERS.filter((r) => canon(r.slug) === want);
}

export function tutorNcertLinks(topicKey: string, selfHref: string, figurePage: NcertPageRefData | null): TutorNcertLink[] {
  return ncertRowsForTutorChapter(topicKey).map((row) => {
    let page: number | undefined;
    if (figurePage && figurePage.subject === row.storageSubject && figurePage.chapter === row.chapter && figurePage.page > 0) {
      const p = ncertPdfPage(figurePage.subject, figurePage.chapter, figurePage.page);
      if (Number.isInteger(p) && p >= 1) page = p;
    }
    const base = ncertReadPath(row, selfHref, "Back to tutor");
    return {
      code: ncertCode(row),
      label: `NCERT Ch ${row.chapter}`,
      to: page ? `${base}&page=${page}` : base,
      ...(page ? { page } : {}),
    };
  });
}

/**
 * TUTOR-AUTO-FIG-1 - the one-tap "See Fig. on NCERT p.N" link of a reply whose concept has a curated NCERT page:
 * the Hub reader of the PAGE's own chapter (a Human-Eye concept can cite a page of the Light chapter), opened AT that
 * page (printed page -> page within the chapter file, notes/ncertPdfOffsets), returning to this tutor thread. Never
 * the chapter's first page in place of a known page: no matching chapter row, or an unusable page -> null.
 */
export function ncertFigurePageLink(ref: NcertPageRefData | null | undefined, selfHref: string): TutorNcertLink | null {
  if (!ref || !(ref.page > 0)) return null;
  const row = NCERT_CLASS10_CHAPTERS.find((r) => r.storageSubject === ref.subject && r.chapter === ref.chapter);
  if (!row || !row.stored) return null;
  const page = ncertPdfPage(ref.subject, ref.chapter, ref.page);
  if (!Number.isInteger(page) || page < 1) return null;
  return {
    code: ncertCode(row),
    label: `See Fig. on NCERT p.${ref.page}`,
    to: `${ncertReadPath(row, selfHref, "Back to tutor")}&page=${page}`,
    page,
  };
}
