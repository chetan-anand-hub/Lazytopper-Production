/**
 * C12-TS-RUNNER-1 - which CLASS a Chapter Test / Full Mock page is running. The Class 10 runner pages (ChapterTestPage, FullMockPage)
 * read it; with NO provider (every Class 10 route) the value is null and every branch keeps today's Class 10 behaviour exactly.
 * Class 12 routes (inside Class12App) provide a C12 paper: its product, kind and number, the series page to go back to, and the
 * record namespace (`sessionRecordsC12`). Pure context + types; no bank, no Firestore.
 */
import { createContext, useContext } from "react";
import type { C12Product } from "../../lib/testSeriesC12/c12Catalogue";

export interface C12PaperClass {
  classLevel: "12";
  product: C12Product;
  /** "S" (Standard 041) / "A" (Applied 241) / "C" (Chemistry 043) - the record-code tag. */
  tag: "S" | "A" | "C" | "P" | "B"; // PHYS-PRODUCT-1: + P (Physics 042); BIO-PRODUCT-1: + B (Biology 044)
  kind: "chapter" | "mock";
  /** 1-based paper number in its product's catalogue. */
  number: number;
  /** "TS12S-FM-01". */
  paperKey: string;
  /** "Mathematics (041) Full-Length Paper 1". */
  title: string;
  /** The paper's worksheet-id prefix ("fm-c12s-01--"). */
  worksheetIdPrefix: string;
  /** The product's Test Series page (Back / every "see the series" link). */
  seriesPath: string;
  /** "Standard (041)". */
  productLabel: string;
  /** The page's own URL (sign-in return). */
  paperPath: string;
  /** CHEM-PRODUCT-1: the product's full-paper marks (Maths 80, Chemistry 70) and its subject name ("Maths" | "Chemistry") and its
   *  series name in copy ("Class 12 Maths Test Series · Standard (041)" / "Class 12 Chemistry Test Series (043)"). */
  fullMarks: number;
  subjectLabel: "Maths" | "Chemistry" | "Physics" | "Biology";
  seriesName: string;
}

export const PaperClassContext = createContext<C12PaperClass | null>(null);

/** The Class 12 paper this page runs, or null on every Class 10 route. */
export function usePaperClass(): C12PaperClass | null {
  return useContext(PaperClassContext);
}
