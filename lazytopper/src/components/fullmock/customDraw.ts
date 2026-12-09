/**
 * FM-CUSTOM-1 - the "Choose chapters" draw and its pre-start check, behind ONE dynamic import (the Full Mock page loads this chunk
 * only in custom mode, so a full-syllabus visit never fetches it or the index).
 *
 * The written (Sections B-E) questions come ONLY from rows the server can verify (customIndex.ts `verifiedWrittenIds`), for every
 * student, so a Test Series owner's custom paper is always checkable and the draw never depends on who is signed in.
 */
import {
  buildUnionPool,
  customSectionAvailability,
  drawFullMock,
  fullMockChapterWeights,
  type DrawnFullMock,
  type FMSection,
  type FMSubject,
} from "./fullMockBlueprint";
import { loadCustomIndex, verifiedWrittenIds } from "../../lib/fullmock/customIndex";
import type { ServedAt } from "../../lib/freshSet/servedHistory";

async function writtenAllowedFor(subject: FMSubject, chapters: readonly string[]): Promise<(q: { id: string }) => boolean> {
  const index = await loadCustomIndex();
  const chosen = new Set(chapters);
  const slugs = new Set(fullMockChapterWeights(subject).map((c) => c.slug).filter((s) => chosen.has(s)));
  const ids = await verifiedWrittenIds(subject, buildUnionPool(subject, slugs), index);
  return (q) => ids.has(String(q.id));
}

/** Per section: eligible questions the chosen chapters hold vs the board count (Section A + verifiable written rows). */
export async function customAvailability(
  subject: FMSubject,
  chapters: readonly string[],
): Promise<Array<{ section: FMSection; label: string; available: number; target: number }>> {
  if (chapters.length === 0) return customSectionAvailability(subject, []);
  return customSectionAvailability(subject, chapters, await writtenAllowedFor(subject, chapters));
}

/** Draw the custom paper (deterministic for its seed + chapters). */
export async function drawCustomFullMock(args: {
  subject: FMSubject;
  grade?: string;
  chapters: readonly string[];
  worksheetId: string;
  code: string;
  name: string;
  seed: number;
  servedAt?: ServedAt;
}): Promise<DrawnFullMock> {
  const writtenAllowed = await writtenAllowedFor(args.subject, args.chapters);
  return drawFullMock({ ...args, writtenAllowed });
}
