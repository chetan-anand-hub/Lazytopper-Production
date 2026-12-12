// @vitest-environment node
// C12-AMATH-AUTHORED-2 round 2 (12 Dec 2026, coordinator ruling 2): generator template wording must never reach a student.
// Examiner reviews A/B (batch 2) found family stems filled with a fixed tail phrase instead of the row's own noun or unit
// ("in a given period", "such items" with no referent, "1 minutes"), compound fractions pasted into 1/T ("1/5/2"), duplicated
// equalities ("= 24 = 24"), "×10/1", machine-style "dy ÷ y", template filler ("A number N =", "with stops", "many products") and
// steps that award a mark for restating the previous line ("So the required probability ="). Every string field of every
// authored row in this folder is checked against LEAKS (case-insensitive). Calibrated below: each pattern catches a planted leak
// and passes the board-style rewrite.
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";

const FILES = import.meta.glob<Record<string, unknown>>(["./*.authored*.ts"], { eager: true });
export const LEAKS: ReadonlyArray<[string, RegExp]> = [
  ["unit-less 'in a given period'", /in a given period/i],
  ["'such items' with no referent", /\bsuch items\b/i],
  ["singular count with a plural noun", /(?<![\d.,/])\b1 (?:minutes|hours|seconds|days|weeks|stoles|items|units|pages|metres)\b/i],
  ["duplicated equality '= x = x'", /=\s*(-?[\d.,]+(?:\s?(?:km\/h|m\/s|km|m|hours?|minutes?|%))?)\s*=\s*\1(?![\w.,/])/i],
  ["unbracketed compound fraction 'a/b/c'", /(?<![\w)\].])\d+\/\d+\/\d+(?![\w(])/],
  ["'× n/1' artefact", /×\s*\d+(?:\.\d+)?\/1(?![\d.])/],
  ["machine-style division of a differential ('÷ y')", /÷\s*[a-z]\b/i],
  ["template filler 'A number N ='", /\bA number N\s*=/],
  ["template filler 'with stops'", /\bwith stops\b/i],
  ["template filler 'many products'", /\bmany products\b/i],
  ["'faulty item(s)' instead of the stem's own noun", /\bfaulty items?\b/i],
  ["empty mark step 'So the required probability ='", /So the required probability =/],
];
const rowsOf = (mod: Record<string, unknown>) =>
  Object.values(mod).filter(Array.isArray).flat().filter((q): q is CanonicalQuestion => typeof q === "object" && q !== null && "id" in q);
const strings = (q: CanonicalQuestion): Array<[string, string]> => {
  const out: Array<[string, string]> = [];
  for (const [k, v] of Object.entries(q)) {
    if (typeof v === "string") out.push([k, v]);
    else if (Array.isArray(v)) v.forEach((s, i) => typeof s === "string" && out.push([`${k}[${i}]`, s]));
  }
  return out;
};
export function leakHits(rows: readonly CanonicalQuestion[]): string[] {
  const bad: string[] = [];
  for (const q of rows) for (const [f, s] of strings(q)) for (const [name, re] of LEAKS) if (re.test(s)) bad.push(`${q.id} ${f}: ${name}`);
  return bad;
}

describe("Class 12 Applied Maths (241) authored template-leak guard", () => {
  const rows = Object.values(FILES).flatMap(rowsOf).filter((q) => q.questionProvenance === "authored");
  it("finds the authored rows", () => { expect(rows.length).toBeGreaterThan(1000); });
  it("no authored row carries generator template wording", () => {
    const bad = leakHits(rows);
    expect(bad, bad.join("\n")).toEqual([]);
  });
  it("calibration: every pattern catches a planted leak and passes the rewrite", () => {
    const row = (questionText: string, solutionSteps: string[] = ["[1 mark] x"]) =>
      ({ id: "C12A-LT-X-001", questionText, solutionSteps, questionProvenance: "authored" }) as unknown as CanonicalQuestion;
    const planted: Array<[string, string]> = [
      ["A clinic sees 2.8 patients an hour. Find the probability of at most 1 in a given period.", "… at most one walk-in patient in an hour."],
      ["On average 1.5% of such items are defective.", "A machine makes bolts, of which 1.5% are defective."],
      ["Find the probability of none in 1 minutes.", "Find the probability of none in 1 minute."],
      ["Average speed = 24 = 24 km/h.", "Average speed = 2d ÷ (d/12) = 24 km/h."],
      ["Part per hour = 1/5/2 + 1/15/4.", "Part per hour = 2/5 + 4/15."],
      ["m = 0.25 × 10/1 = 2.5", "m = 0.25 × 10 = 2.5"],
      ["Separating, dy ÷ y = 2 dx ÷ x.", "Separating, dy/y = 2 dx/x."],
      ["A number N = 4⁶¹ is divided by 15.", "Find the remainder when 4⁶¹ is divided by 15."],
      ["The journey lasts 75 hours in all, with stops.", "The journey takes 75 hours."],
      ["for example the matrices in many products give AB ≠ BA", "for A = … and B = …, AB = B but BA = O"],
      ["(i) no faulty item in a batch", "(i) no bounced cheque in a batch"],
      ["So the required probability = 0.6227.", "= 0.1108 × 5.62 = 0.6227."],
    ];
    for (const [leak, fixed] of planted) {
      expect(leakHits([row(leak)]).length, leak).toBeGreaterThan(0);
      expect(leakHits([row(fixed)]), fixed).toEqual([]);
    }
    expect(LEAKS.length).toBe(planted.length);
  });
});
