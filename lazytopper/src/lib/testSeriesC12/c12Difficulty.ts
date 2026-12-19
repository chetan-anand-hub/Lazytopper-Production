/**
 * C12-TS-UI-1 - the "Easier / Standard / Harder" label of every Class 12 Test Series paper, by the SAME rule the Class 10 papers use
 * (lib/testSeries/paperDifficulty.ts computePaperDifficulty: full papers by tertiles of Hard% of marks within the product, chapter
 * tests by thirds of their chapter's range). Each product is labelled on its own (Standard and Applied are never compared).
 * The values live in c12PaperDifficulty.json (generated and pinned by c12Difficulty.guard.test.ts), so the Test Series page shows the
 * labels without loading a question bank.
 */
import type { CanonicalQuestion } from "../../data/predictionTypes";
import { computePaperDifficulty, type DifficultyQuestion, type PaperDifficultyMap } from "../testSeries/paperDifficulty";
import { C12_PRODUCTS, c12ChapterTests, c12FullPapers, type C12Product } from "./c12Catalogue";
import type { C12PaperIds } from "./c12Manifest";
import labels from "./c12PaperDifficulty.json";

export const C12_PAPER_DIFFICULTY = labels as unknown as PaperDifficultyMap;

export function computeC12Difficulty(ids: C12PaperIds, banks: Partial<Record<C12Product, readonly CanonicalQuestion[]>>): PaperDifficultyMap {
  const out: PaperDifficultyMap = {};
  // CHEM-PRODUCT-1: every product whose bank is given (Chemistry once its bank and pins land); each labelled within itself.
  for (const product of C12_PRODUCTS) {
    const bank = banks[product];
    if (!bank) continue;
    const byId = new Map(bank.map((q) => [String(q.id), q]));
    const qs = (key: string): DifficultyQuestion[] =>
      (ids[key]?.ids ?? []).flatMap((id) => {
        const q = byId.get(id);
        return q ? [{ marks: Number(q.marks) || 0, difficulty: q.difficulty as DifficultyQuestion["difficulty"] }] : [];
      });
    Object.assign(
      out,
      computePaperDifficulty([
        // Only PINNED papers are labelled (a Chemistry paper with no pins yet gets no label - never an invented one). `subject` is
        // computePaperDifficulty's internal grouping key only; each product is labelled on its own.
        ...c12ChapterTests(product).filter((d) => ids[d.key]).map((d) => ({ key: d.key, kind: "chapter" as const, subject: "Maths" as const, topicKey: d.topicKeys.join("+"), number: d.number, questions: qs(d.key) })),
        ...c12FullPapers(product).filter((d) => ids[d.key]).map((d) => ({ key: d.key, kind: "mock" as const, subject: "Maths" as const, topicKey: null, number: d.number, questions: qs(d.key) })),
      ]),
    );
  }
  return out;
}
