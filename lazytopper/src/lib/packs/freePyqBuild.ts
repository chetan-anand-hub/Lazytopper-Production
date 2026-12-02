/**
 * freePyqBuild - builds ONE chapter's free PYQ PDF pieces (FREE-PYQ-1). HEAVY and LAZY-ONLY (bank, html2canvas, jsPDF): imported only
 * by `scripts/freePyq/genEntry.ts`, never by the app.
 *
 * The paid pipeline, not a copy of it: the rows come from `chapterPackRows` (the pack's own printable rows: syllabus exclusions and
 * missing-figure rows already left out), converted by `toWorksheetQuestion`, rendered by the paid files' own components (PrintCover, WorksheetPrintDoc) and printed as text by Chrome. Only WHICH rows and
 * their order come from the pinned ranking (freePyqRank.json). A question asked in two or more board years carries those years as
 * its source line ("Asked in CBSE Board 2019, 2020, 2023"); any other keeps its own year and set. No buyer, no paper code, no QR.
 */
import { chapterName, chapterPackRows, loadChapter, toWorksheetQuestion, bankSubjectOf } from "./packContent";
import { FREE_PYQ_RANK, FREE_PYQ_YEARS, yearsLabel } from "./freePyq";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import extra from "./freePyqExtra.json";

/**
 * FREE-PYQ-3 (owner 2 Dec 2026 19:03 "start from 2018-2026"; 19:07 "go"): the 2018-2022 board questions that fill a chapter's file
 * up to 30. They are NOT bank rows (the bank holds 2023-26): each was read from the official CBSE paper (scanned papers re-read
 * from the page image and checked against the OCR text), and its step-marked solution was written to the official marking scheme
 * where CBSE published one, then solved again independently and kept only when both agree and the step marks add up. Questions
 * needing a figure, 4-mark questions of the old pattern, and topics outside the 2026-27 syllabus are left out.
 */
export const FREE_PYQ_EXTRA: readonly CanonicalQuestion[] = extra as unknown as CanonicalQuestion[];

export async function freePyqWorksheet(slug: string, nowIso: string): Promise<PersistedWorksheet> {
  await loadChapter(slug);
  const ranked = FREE_PYQ_RANK[slug] ?? [];
  const byId = new Map([...chapterPackRows(slug), ...FREE_PYQ_EXTRA.filter((q) => q.topicKey === slug)].map((q) => [q.id, q]));
  const name = chapterName(slug);
  const questions = ranked.map((r, i) => {
    const row = byId.get(r.id);
    if (!row) throw new Error(`free PYQ ${slug}: ${r.id} is not a printable row of the chapter`);
    if (!row.pyqYear) throw new Error(`free PYQ ${slug}: ${r.id} has no board year`);
    const q = toWorksheetQuestion(row, i + 1, name);
    return r.years.length >= 2 ? { ...q, pyqYear: yearsLabel(r.years), pyqSet: undefined } : q;
  });
  const title = `${name} · Board PYQs ${FREE_PYQ_YEARS}`;
  return {
    worksheetId: `free-pyq-${slug}`,
    createdAt: nowIso,
    title,
    name: title,
    subject: bankSubjectOf(slug),
    grade: "10",
    sectionFilter: "A-E",
    totalMarks: questions.reduce((s, q) => s + (Number(q.marks) || 0), 0),
    questions,
  };
}

/** The chapter PDF's cover (the paid files' own PrintCover): what it is, how many questions, the marks. */
export function freePyqCover(ws: PersistedWorksheet) {
  const n = ws.questions.length;
  return {
    kicker: `PREVIOUS YEAR QUESTIONS \u00b7 ${ws.subject.toUpperCase()} \u00b7 FREE`,
    title: ws.title,
    subtitle: `${n} real CBSE board questions, most-asked first, with step-by-step worked solutions and the marks for each step.`,
    stats: [
      { value: String(n), label: n === 1 ? "question" : "questions" },
      { value: String(ws.totalMarks), label: "marks" },
    ],
  };
}
