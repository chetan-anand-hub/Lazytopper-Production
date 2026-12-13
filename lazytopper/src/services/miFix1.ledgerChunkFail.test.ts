/**
 * MI-FIX-1 (review fix 3) — if the loss-ledger chunk fails to load, the cloud read still resolves,
 * WITHOUT the ledger's fields: every other figure stands and the weak-area rule names nothing.
 */
import { describe, it, expect, vi } from "vitest";
import type { PracticeAttempt } from "./practiceInsights";

const NOW = Date.UTC(2026, 11, 13, 6, 0);
vi.mock("./miLossLedger", () => {
  throw new Error("chunk load failed");
});
vi.mock("./practiceInsights", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./practiceInsights")>()),
  getAttemptsFromCloud: async () =>
    [1, 2, 3, 4, 5, 6, 7, 8].map((d, i) => ({
      id: `a${i}`, timestamp: NOW - d * 86400000, subject: "maths", topicKey: "real-numbers", topicName: "real-numbers",
      questionId: `q${i}`, marksScored: 1, marksAvailable: 4, mode: "graded",
    })) as unknown as PracticeAttempt[],
}));
vi.mock("./sessionRecords", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./sessionRecords")>()),
  getSessionRecordsFromCloud: async () => [],
  getAllSessionPerQuestionFromCloud: async () => [],
}));
vi.mock("./mistakeLogService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./mistakeLogService")>()),
  getMistakeLogs: async () => [],
}));

import { getWindowedProgress } from "./progressStore";
import { weakMarksOf } from "./meSplit";

describe("ledger chunk fails to load", () => {
  it("★ the read resolves with its marks, no ledger fields, and names no weak area", async () => {
    const p = await getWindowedProgress("u-chunk", "month", { subject: "maths" }, NOW);
    const rn = p.topics.find((r) => r.key === "real-numbers");
    expect(rn?.marksAvailable).toBe(32);
    expect(rn?.marksScored).toBe(8);
    expect(rn?.marksKnowledge).toBeUndefined();
    expect(weakMarksOf(rn)).toBeNull();
  });
});
