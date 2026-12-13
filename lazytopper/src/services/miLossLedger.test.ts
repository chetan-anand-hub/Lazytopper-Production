/**
 * MI-FIX-1 — the loss ledger's two pure rules, table-driven: how one graded answer's loss is
 * classified (R1-R4), and how later correct answers win knowledge marks back (R5).
 */
import { describe, it, expect } from "vitest";
import { classifyPointLoss, entryForPoint, indexEntriesByQid, weakMarksOf, wonBackByPoint, type WonBackPoint } from "./miLossLedger";
import { lostAs } from "../test/miLossFixture";
import type { MistakeLogEntry } from "./mistakeLogService";
import type { RungTrend } from "./progressStore";

const legacy = (steps: Array<[string, number]>): MistakeLogEntry =>
  ({ id: "l", questionId: "b1", timestamp: "2026-12-01T00:00:00.000Z", stepDetails: steps.map(([t, d], i) => ({ stepNumber: i + 1, mistakeType: t, marksDeducted: d })) }) as unknown as MistakeLogEntry;

describe("classifyPointLoss — one answer's ATTEMPTED loss by owner group", () => {
  it.each([
    ["v2 conceptual → knowledge", { available: 4, scored: 1, v2: lostAs(3) }, { knowledge: 3, technique: 0, careless: 0, unrecorded: 0 }],
    ["v2 calculation → careless (R1)", { available: 4, scored: 1, v2: lostAs(3, "calculation") }, { knowledge: 0, technique: 0, careless: 3, unrecorded: 0 }],
    ["v2 silly → careless (R1)", { available: 4, scored: 2, v2: lostAs(2, "silly") }, { knowledge: 0, technique: 0, careless: 2, unrecorded: 0 }],
    ["v2 presentation → technique (R2)", { available: 4, scored: 3, v2: lostAs(1, "presentation") }, { knowledge: 0, technique: 1, careless: 0, unrecorded: 0 }],
    ["not attempted → nothing at all (R4)", { available: 4, scored: 0, notAttempted: 4, v2: lostAs(4, "unattempted") }, { knowledge: 0, technique: 0, careless: 0, unrecorded: 0 }],
    ["v2 untyped → unrecorded, never a weakness", { available: 4, scored: 2, v2: lostAs(2, "untyped") }, { knowledge: 0, technique: 0, careless: 0, unrecorded: 2 }],
    ["no v2 and no entry → unrecorded (never invented)", { available: 4, scored: 1 }, { knowledge: 0, technique: 0, careless: 0, unrecorded: 3 }],
    ["FALLBACK: a legacy entry's step deductions, as stored", { available: 4, scored: 1, entry: legacy([["conceptual", 2], ["silly", 1]]) }, { knowledge: 2, technique: 0, careless: 1, unrecorded: 0 }],
    ["over-attribution is capped at the attempted loss", { available: 4, scored: 3, v2: lostAs(3) }, { knowledge: 1, technique: 0, careless: 0, unrecorded: 0 }],
  ] as const)("%s", (_n, args, out) => {
    expect(classifyPointLoss(args as Parameters<typeof classifyPointLoss>[0])).toEqual(out);
  });

  it("entryForPoint: a paper slot id joins as is; a bank id only within a day of the answer", () => {
    const e = (id: string, qid: string, iso: string) => ({ id, questionId: qid, timestamp: iso }) as unknown as MistakeLogEntry;
    const idx = indexEntriesByQid([e("x", "ws:W1:q2", "2026-11-01T00:00:00.000Z"), e("y", "b1", "2026-12-01T00:00:00.000Z")]);
    expect(entryForPoint(idx, "ws:W1:q2", Date.parse("2026-12-10T00:00:00.000Z"))?.id).toBe("x");
    expect(entryForPoint(idx, "b1", Date.parse("2026-12-01T05:00:00.000Z"))?.id).toBe("y");
    expect(entryForPoint(idx, "b1", Date.parse("2026-12-05T00:00:00.000Z"))).toBeNull();
  });
});

describe("wonBackByPoint — R5, mark for mark", () => {
  const p = (pid: string, ts: number, o: Partial<WonBackPoint>): WonBackPoint => ({
    pid, ts, available: 4, scored: 1, knowledge: 3, conceptKey: "C1", chapterKey: "rn", attemptRef: `qp:${pid}`, ...o,
  });
  const full = (pid: string, ts: number, o: Partial<WonBackPoint> = {}) => p(pid, ts, { scored: 4, knowledge: 0, ...o });

  it.each([
    ["later correct, same concept → won back up to its marks", [p("a", 1, {}), full("b", 2)], { a: 3 }],
    ["two gaps, one 4-mark answer → oldest first, 4 marks", [p("a", 1, {}), p("c", 2, {}), full("b", 3)], { a: 3, c: 1 }],
    ["a 1-mark answer cannot clear a 3-mark gap", [p("a", 1, {}), full("b", 2, { available: 1, scored: 1 })], { a: 1 }],
    ["later correct, DIFFERENT concept → nothing", [p("a", 1, {}), full("b", 2, { conceptKey: "C2" })], {}],
    ["EARLIER correct → nothing", [full("b", 1), p("a", 2, {})], {}],
    ["same attempt (a re-grade / one paper) → nothing", [p("a", 1, { attemptRef: "ws:W" }), full("b", 2, { attemptRef: "ws:W" })], {}],
    ["partial answer → nothing", [p("a", 1, {}), p("b", 2, { scored: 3, knowledge: 0 })], {}],
    ["unknowable-concept gap → any later correct answer in the SAME chapter", [p("a", 1, { conceptKey: null }), full("b", 2, { conceptKey: "C9" })], { a: 3 }],
    ["unknowable-concept gap → never from another chapter", [p("a", 1, { conceptKey: null }), full("b", 2, { conceptKey: "C9", chapterKey: "po" })], {}],
  ] as const)("%s", (_n, pts, out) => {
    expect(Object.fromEntries(wonBackByPoint(pts as unknown as WonBackPoint[]))).toEqual(out);
  });
});

describe("weakMarksOf — THE one rule", () => {
  const r = (o: Partial<RungTrend>): RungTrend => ({ key: "k", label: "k", before: 0, now: 0, delta: 0, sampleBefore: 3, sampleNow: 3, spanDays: 1, marksAvailable: 20, marksScored: 10, ...o });
  it.each([
    ["knowledge − won back", { marksKnowledge: 6, marksKnowledgeWonBack: 2, marksCareless: 4 }, 4],
    ["careless only → 0", { marksKnowledge: 0, marksCareless: 10 }, 0],
    ["fully won back → 0", { marksKnowledge: 6, marksKnowledgeWonBack: 6 }, 0],
    ["no by-group figure → null (names nothing)", {}, null],
    ["no marks base → null", { marksAvailable: undefined, marksKnowledge: 3 }, null],
  ] as const)("%s", (_n, o, out) => {
    expect(weakMarksOf(r(o as Partial<RungTrend>))).toBe(out);
  });
});
