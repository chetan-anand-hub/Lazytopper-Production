/**
 * SOLUTION-DIAGRAMS-1 — every bank row a solution figure may be bound to, by id, for the GUARD TESTS only (never imported by
 * the app: it pulls in every bank). Class 10 (raw bank incl. Test Series revisions, predicted / important questions, the
 * embedded retired series rows) and EVERY Class 12 subject bank found under data/questionBanks/class12/<subject>/index.ts —
 * a new subject's bank (Physics, ...) is picked up without editing this file.
 */
import { RAW_CANONICAL_QUESTION_BANK } from "../../data/canonicalQuestionBank";
import { predictedQuestions } from "../../data/predictedQuestions";
import { sciencePredictedQuestions } from "../../data/predictedQuestionsScience";
import { embeddedRetiredRows } from "../../lib/testSeries/rawBankRows";

export interface GuardRow {
  id: string;
  questionText?: string;
  solutionSteps?: string[];
}

const class12Indexes = import.meta.glob("../../data/questionBanks/class12/*/index.ts", { eager: true }) as Record<string, Record<string, unknown>>;

function isRowArray(v: unknown): v is GuardRow[] {
  return Array.isArray(v) && v.length > 0 && v.every((r) => r && typeof r === "object" && typeof (r as GuardRow).id === "string");
}

/** The Class 12 subject folder names whose index.ts exports a bank (e.g. ["applied-maths", "chemistry", "maths"]). */
export const CLASS12_BANK_SUBJECTS: readonly string[] = Object.keys(class12Indexes)
  .map((p) => /class12\/([^/]+)\/index\.ts$/.exec(p)?.[1] ?? "")
  .filter(Boolean)
  .sort();

let cache: Map<string, GuardRow> | null = null;

/** Every row by id. A Class 12 id never collides with a Class 10 id (different prefixes); the first source wins. */
export function guardRowsById(): Map<string, GuardRow> {
  if (cache) return cache;
  const out = new Map<string, GuardRow>();
  const add = (rows: readonly unknown[]) => {
    for (const r of rows as GuardRow[]) if (r && typeof r.id === "string" && !out.has(r.id)) out.set(r.id, r);
  };
  add(RAW_CANONICAL_QUESTION_BANK);
  add(predictedQuestions);
  add(sciencePredictedQuestions);
  add(Object.values(embeddedRetiredRows()));
  for (const mod of Object.values(class12Indexes)) for (const v of Object.values(mod)) if (isRowArray(v)) add(v);
  cache = out;
  return out;
}

/** A step that is (or contains) a marked "Diagram:" step — the CBSE "draw" step (CLAUDE.md §13). */
export function isDiagramStep(step: unknown): boolean {
  return /\bDiagram:/.test(String(step ?? ""));
}
