// DOWNLOAD-ROBUST-1 — the answer key for the paper the student SAT (incident 20 Dec 2026: a re-pinned Class 12 Chemistry paper's
// page printed the CURRENT version's key). One case per Test Series family.
//
//   pnpm exec vitest run --maxWorkers=1 src/lib/satPaperVersion.test.ts
import { describe, expect, it } from "vitest";
import { paperPrefixOf, satEarlierVersion, satKeyLabel } from "./satPaperVersion";

const paper = (worksheetId: string, ids: string[]) => ({ worksheetId, questions: ids.map((id) => ({ id })) });
const rec = (id: string, worksheetId: string, ids: string[], gradedAt: number, surface = "full-mock") => ({ id, surface, worksheetId, questionIds: ids, gradedAt });

describe("satEarlierVersion — every Test Series family", () => {
  const families: Array<[string, string, string]> = [
    ["Class 10 Maths", "fm-ts1-m1--", "FM-M-01"],
    ["Class 10 Science", "fm-ts1-s1--", "FM-S-01"],
    ["Class 12 Maths Standard (041)", "fm-c12s-02--", "FM-C12S-02-S1"],
    ["Class 12 Maths Applied (241)", "ct-c12a-07--", "CT-C12A-07-S1"],
    ["Class 12 Chemistry (043)", "fm-c12c-02--", "FM-C12C-02-S1"],
  ];
  for (const [label, prefix, code] of families) {
    it(`${label}: a sitting of an EARLIER version is found; the same version is not`, () => {
      const current = paper(`${prefix}new-tail`, ["q1", "q2", "q3b"]);
      const old = rec(code, `${prefix}old-tail`, ["q1", "q2", "q3a"], 100, prefix.startsWith("ct") ? "chapter-test" : "full-mock");
      expect(satEarlierVersion([old], current)?.id).toBe(code);
      const sameVersion = rec(code, `${prefix}old-tail`, ["q3b", "q1", "q2"], 100, prefix.startsWith("ct") ? "chapter-test" : "full-mock");
      expect(satEarlierVersion([sameVersion], current)).toBeNull();
    });
  }

  it("another paper, another surface, a record without ids, or the paper on the page itself never counts", () => {
    const current = paper("fm-c12c-02--t", ["a", "b"]);
    expect(satEarlierVersion([rec("X", "fm-c12c-03--t", ["z"], 1)], current)).toBeNull();
    expect(satEarlierVersion([rec("X", "fm-c12c-02--u", ["z"], 1, "worksheet")], current)).toBeNull();
    expect(satEarlierVersion([rec("X", "fm-c12c-02--u", [], 1)], current)).toBeNull();
    expect(satEarlierVersion([rec("X", "fm-c12c-02--t", ["z"], 1)], current)).toBeNull();
    expect(satEarlierVersion([], null)).toBeNull();
  });

  it("the LATEST earlier sitting wins", () => {
    const current = paper("fm-c12c-02--t", ["a"]);
    const out = satEarlierVersion([rec("FM-C12C-02-S1", "fm-c12c-02--1", ["x"], 100), rec("FM-C12C-02-S2", "fm-c12c-02--2", ["y"], 200)], current);
    expect(out?.id).toBe("FM-C12C-02-S2");
  });

  it("prefix + label", () => {
    expect(paperPrefixOf("fm-c12c-02--abc--d")).toBe("fm-c12c-02--");
    expect(paperPrefixOf("nope")).toBeNull();
    expect(satKeyLabel("FM-C12C-02-S1")).toBe("⤓ Answer key for the paper you sat (FM-C12C-02-S1)");
  });
});
