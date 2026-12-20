// C12-PAPER-VERSION-1 - a Class 12 paper RE-PINNED after a student sat it: the reopened graded sheet and the answer key still show
// every question the student sat (text, figure fields, model solution) in the record's order, read from the SAME product's bank.
// The re-pin is simulated in memory: one written row of a Chemistry and of a Maths full paper is swapped in the pinned spec.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const exp = vi.hoisted(() => ({ run: vi.fn(async () => "x.pdf") }));
vi.mock("../components/worksheet/worksheetPdfExport", () => ({ exportGradedWorksheetPdf: exp.run }));

import pinnedMaths from "../lib/testSeriesC12/c12PaperIds.json";
import pinnedChem from "../lib/testSeriesC12/c12ChemPaperIds.json";
import { c12RowSection } from "../lib/testSeriesC12/c12Eligibility";
import { loadC12Bank } from "../lib/testSeriesC12/c12Paper";
import type { C12Product } from "../lib/testSeriesC12/c12Catalogue";
import type { CanonicalQuestion } from "../data/predictionTypes";
import { downloadStoredPaperGradedSheet, storedPaperForSolutionKey } from "./storedPaperGradedSheet";
import type { SessionRecord } from "./sessionRecords";

type Spec = { ids: string[]; sections: string };
const PINS = { ...(pinnedMaths as unknown as Record<string, Spec>), ...(pinnedChem as unknown as Record<string, Spec>) };
type SentQ = { id: string; questionText: string; section: string; solutionSteps?: string[]; finalAnswer?: string; options?: string[] };
const sent = () => (exp.run.mock.calls.at(-1) as unknown as [{ ws: { grade: string; questions: SentQ[] } }])[0].ws;

const CASES: Array<{ label: string; product: C12Product; key: string; id: string; ws: string; kind?: "chapter"; slot?: string }> = [
  { label: "Chemistry (043) chapter test, D-slot long answer", product: "chemistry", key: "TS12C-CT-02", id: "CT-C12C-02-S1", ws: "ct-c12c-02--abc", kind: "chapter", slot: "D" },
  { label: "Chemistry (043) full paper", product: "chemistry", key: "TS12C-FM-02", id: "FM-C12C-02-S1", ws: "fm-c12c-02--abc" },
  { label: "Maths (041) full paper", product: "standard", key: "TS12S-FM-02", id: "FM-C12S-02-S1", ws: "fm-c12s-02--abc" },
];

describe("C12-PAPER-VERSION-1 - a re-pinned Class 12 paper still reopens the version the student sat", () => {
  const restore: Array<() => void> = [];
  const swapped = new Map<string, { at: number; old: string; row: CanonicalQuestion; oldIds: string[] }>();
  beforeAll(async () => {
    for (const c of CASES) {
      const spec = PINS[c.key];
      const bank = await loadC12Bank(c.product);
      const byId = new Map(bank.map((q) => [String(q.id), q]));
      // A chapter test's D slot: the pinned row whose own printed section is E (a 5-mark long answer filed in slot D).
      const at = c.slot
        ? [...spec.sections].findIndex((s, i) => s === c.slot && c12RowSection(byId.get(spec.ids[i])!, c.product) === "E")
        : [...spec.sections].findIndex((s) => s !== "A");
      expect(at, c.key).toBeGreaterThanOrEqual(0);
      const old = spec.ids[at];
      // The re-pin: a different row of the same printed section takes the slot (the old row stays in the bank).
      const want = c12RowSection(byId.get(old)!, c.product);
      const repl = bank.find((q) => !spec.ids.includes(String(q.id)) && c12RowSection(q, c.product) === want)!;
      expect(repl, c.key).toBeTruthy();
      const oldIds = [...spec.ids];
      spec.ids[at] = String(repl.id);
      restore.push(() => {
        spec.ids[at] = old;
      });
      swapped.set(c.key, { at, old, row: byId.get(old)!, oldIds });
    }
  }, 60_000); // CI: three Class 12 banks load here (~6 s alone locally); the 10 s default hook timeout tripped under a loaded shard
  afterAll(() => restore.forEach((f) => f()));
  beforeEach(() => exp.run.mockClear());

  const recordOf = (c: (typeof CASES)[number], ids: string[]) =>
    ({ id: c.id, worksheetId: c.ws, surface: c.kind === "chapter" ? "chapter-test" : "full-mock", title: "Paper", subject: "maths", questionIds: ids, marksTotal: 0, gradedAt: Date.UTC(2026, 11, 19) }) as unknown as SessionRecord;

  for (const c of CASES) {
    it(`${c.label}: the reopened sheet shows every OLD question, in order, the swapped one with its own text, section and solution`, async () => {
      const s = swapped.get(c.key)!;
      expect(PINS[c.key].ids).not.toContain(s.old);
      const results = s.oldIds.map((_, i) => ({ qNumber: i + 1, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: 1, percentage: 100 }));
      await downloadStoredPaperGradedSheet(recordOf(c, s.oldIds), { ok: true, results, gradedMarksAwarded: 1, gradedMarksTotal: 1, gradedCount: results.length, totalQuestions: results.length, pendingCount: 0 } as never);
      const ws = sent();
      expect(ws.grade).toBe("12");
      expect(ws.questions.map((q) => q.id)).toEqual(s.oldIds);
      for (const q of ws.questions) expect(q.questionText.trim().length, q.id).toBeGreaterThan(0);
      const q = ws.questions[s.at];
      expect(q.questionText).toBe(s.row.questionText);
      expect(q.section).toBe(PINS[c.key].sections[s.at]);
      expect(q.solutionSteps).toEqual(s.row.solutionSteps);
      expect(q.finalAnswer).toEqual(s.row.finalAnswer);
      expect((q.solutionSteps?.length ?? 0) > 0 || !!q.finalAnswer).toBe(true);
    });

    it(`${c.label}: the answer key is the old paper, not null`, async () => {
      const s = swapped.get(c.key)!;
      const paper = await storedPaperForSolutionKey(recordOf(c, s.oldIds), null);
      expect(paper).not.toBeNull();
      expect(paper!.questions.map((q) => q.id)).toEqual(s.oldIds);
      expect(paper!.questions[s.at].questionText).toBe(s.row.questionText);
    });

    it(`${c.label}: an id on no version and in no ${c.product} bank still prints no key (honest-or-absent)`, async () => {
      const s = swapped.get(c.key)!;
      const ids = [...s.oldIds];
      ids[s.at] = "NOT-A-ROW-OF-THIS-BANK";
      expect(await storedPaperForSolutionKey(recordOf(c, ids), null)).toBeNull();
    });
  }

  it("never resolves from another product: a Maths id on a Chemistry record prints no key", async () => {
    const chem = CASES[1];
    const ids = [...swapped.get(chem.key)!.oldIds];
    ids[swapped.get(chem.key)!.at] = swapped.get("TS12S-FM-02")!.old;
    expect(await storedPaperForSolutionKey(recordOf(chem, ids), null)).toBeNull();
  });

  it("access unchanged: both reopen hosts refuse before the key is built (no access -> no key)", () => {
    for (const page of ["FullMockPage.tsx", "ChapterTestPage.tsx"]) {
      const src = readFileSync(resolve(__dirname, "../pages", page), "utf8");
      const body = src.slice(src.indexOf("const downloadReopenSolution"), src.indexOf("storedPaperForSolutionKey(reopen.record)"));
      expect(body, page).toMatch(/if \(!reopen \|\| reopenDownloading \|\| !reopenDownloadAccess\) return;/);
      expect(body.length, page).toBeLessThan(600);
    }
  });
});
