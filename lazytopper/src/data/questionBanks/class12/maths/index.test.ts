// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getCurriculum } from "../../../../curriculum";
import { canonicalQuestionBank } from "../../../canonicalQuestionBank";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { class12MathsBank } from "./index";

const C12 = getCurriculum({ classLevel: "12", subject: "maths", session: "2026-27" });
const CHAPTER_KEYS = new Set(C12.chapters.map((c) => c.key));
const BANNED = new Set(C12.bannedSubtopics);
const SECTION_MARKS: Record<string, number> = { A: 1, B: 2, C: 3, D: 5, E: 4 };
// No shared step-mark SUM parser exists in the repo (lib/marks/objectiveSteps.ts only strips the prefix), so the
// leading "[N mark]" prefix is parsed here.
const STEP = /^\s*\[(\d+(?:\.\d+)?)\s*marks?\]/i;

/** Every Class 12 bank rule, as a pure function so the self-test below can prove each one bites. */
export function checkC12Rows(rows: readonly CanonicalQuestion[]): string[] {
  const errs: string[] = [];
  const seen = new Set<string>();
  for (const q of rows) {
    const at = q.id;
    if (q.classLevel !== "12") errs.push(`${at}: classLevel must be "12"`);
    if (!CHAPTER_KEYS.has(q.topicKey)) errs.push(`${at}: topicKey ${q.topicKey} not a Class 12 chapter key`);
    if (BANNED.has(q.subtopic)) errs.push(`${at}: banned subtopic "${q.subtopic}"`);
    if (!q.id.startsWith("C12M-")) errs.push(`${at}: id must be prefixed C12M-`);
    if (seen.has(q.id)) errs.push(`${at}: duplicate id`);
    seen.add(q.id);
    const want = SECTION_MARKS[q.section];
    if (want === undefined) errs.push(`${at}: section ${q.section} not A-E`);
    else if (q.marks !== want) errs.push(`${at}: section ${q.section} expects ${want} mark(s), has ${q.marks}`);
    if (q.section === "A" && !(q.format === "MCQ" || q.format === "Assertion-Reasoning")) errs.push(`${at}: section A must be MCQ/AR`);
    if (q.section === "E" && q.format !== "Case-Based") errs.push(`${at}: section E must be Case-Based`);
    if (q.solutionSteps) {
      let sum = 0;
      for (const s of q.solutionSteps) {
        const m = STEP.exec(s);
        if (!m) errs.push(`${at}: step without [N mark] prefix`);
        else sum += Number(m[1]);
      }
      if (sum !== q.marks) errs.push(`${at}: step marks sum ${sum} != marks ${q.marks}`);
    }
  }
  return errs;
}

const good = (o: Partial<CanonicalQuestion> = {}): CanonicalQuestion => ({
  id: "C12M-REL-001", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions",
  section: "B", marks: 2, format: "VSA", difficulty: "Easy", bloomSkill: "Applying", questionText: "q", classLevel: "12",
  solutionSteps: ["[1 mark] a", "[1 mark] b"], ...o,
});

describe("Class 12 Maths bank guards", () => {
  it("the bank passes every guard", () => {
    expect(checkC12Rows(class12MathsBank)).toEqual([]);
  });
  it("PYQ rows carry year + set and MCQ/AR rows have 4 options with the answer among them", () => {
    for (const q of class12MathsBank) {
      if (q.id.startsWith("C12M-PYQ-")) {
        expect(q.pyqYear, q.id).toMatch(/^20\d\d$/);
        expect(q.pyqSet, q.id).toMatch(/^65\/(?:(?:[1-7]|S|C)\/[1-3]|[1-3])$/);
      } else {
        expect(q.pyqYear, q.id).toBeUndefined(); // non-board rows (EXEMP/NCERT/...) carry no board year/set
      }
      expect(q.ncertRef, q.id).toBeUndefined();
      if (q.section === "A") {
        const isTrueFalse = q.options?.length === 2 && q.options[0] === "True" && q.options[1] === "False";
        expect(q.options, q.id).toHaveLength(isTrueFalse ? 2 : 4);
        expect(q.options, q.id).toContain(q.answer);
      }
    }
  });
  it("every id is a clean C12M- token (letters, digits, hyphens, NCERT exercise dots)", () => {
    const bad = class12MathsBank.filter((q) => !/^C12M-[A-Za-z0-9.-]+$/.test(q.id)).map((q) => q.id);
    expect(bad).toEqual([]);
  });
  it("canonicalQuestionBank has ZERO rows with classLevel set (isolation)", () => {
    expect(canonicalQuestionBank.filter((q) => q.classLevel !== undefined).map((q) => q.id)).toEqual([]);
    expect(canonicalQuestionBank.some((q) => q.id.startsWith("C12M-"))).toBe(false);
  });
  it("self-test: a valid row passes and each rule rejects its violation", () => {
    expect(checkC12Rows([good()])).toEqual([]);
    expect(checkC12Rows([good({ classLevel: undefined })])).toHaveLength(1);
    expect(checkC12Rows([good({ topicKey: "real-numbers" })])).toHaveLength(1);
    expect(checkC12Rows([good({ subtopic: "Area between two curves" })])).toHaveLength(1);
    expect(checkC12Rows([good({ id: "X-1" })])).toHaveLength(1);
    expect(checkC12Rows([good(), good()])).toHaveLength(1);
    expect(checkC12Rows([good({ section: "C" })])).toHaveLength(1);
    expect(checkC12Rows([good({ solutionSteps: ["[1 mark] a"] })])).toHaveLength(1);
  });
});
