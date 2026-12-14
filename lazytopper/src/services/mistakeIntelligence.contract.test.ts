// src/services/mistakeIntelligence.contract.test.ts
//
// ★★ THE REPLACEMENT PROTECTION FOR THE LIFTED `mistakeIntelligence.ts` BLANKET BAN
// (owner decision, Wave ME-A lane OPS-LIFT-1). Precedent and shape:
// `SolutionChecker.contract.test.tsx` (FORBID-1) and
// `ResultsScorecard.contract.test.tsx` (FORBID-6) —
// THE PROTECTION CHANGES FORM, IT DOES NOT DISAPPEAR.
//
// ══════════════════════════════════════════════════════════════════════════════
// WHAT THIS FILE PINS, AND WHAT IT DELIBERATELY DOES NOT
// ══════════════════════════════════════════════════════════════════════════════
//
// ⛔ THE MISTAKE THIS FILE EXISTS TO AVOID. FORBID-1's first replacement asserted
// that a CTA was ENABLED. That was true on the day it was written, was unrelated to
// anything the ban was buying, and it BLOCKED A LATER LANE FOUR DAYS ON for a reason
// nobody could act on. A replacement that pins an incidental present-day fact is
// WORSE than no replacement: it reads as protection and points at the wrong thing.
//
// ★ THEREFORE EVERY ASSERTION BELOW PINS THE MI *CONTRACT* — the invariants the
// blanket ban was actually buying — and NOT the current field list, the current
// builder shape, or anything a legitimate additive change to this module would move.
// Concretely, this suite NEVER asserts:
//   · the key set of a `MistakeLogEntry` (an additive field is exactly the change a
//     ban must not forbid — see the MI-CONCEPT-1 arc, whose new `concept`/`questionId`
//     keys must stay legal);
//   · the `RecordMistakeContext` field list;
//   · the dedup storage key's version suffix, or the shape of a dedup signature;
//   · which surfaces call the front door.
// Its `taxonomy identity` and `additive-shape openness` blocks are the positive proof
// of that openness.
//
// THE FIVE THINGS THE BAN WAS BUYING (owner-specified), each mutation-verified:
//   T1  `recordMistake` is the SINGLE WRITER into the mistake log. A second writer is
//       a DOUBLE-WRITE HAZARD into the store the tutor and /me read, and it is the one
//       failure a behavioural test can never catch — you cannot prove a negative
//       existential by calling a function. So T1 scans the tree.
//   T2  The mistake taxonomy is EXACTLY the four types — asserted by IDENTITY, in both
//       directions, never by a count. A count passes while the set is wrong.
//   T3  `marksLost` accounting: the deficit, clamped at zero, coerced from junk.
//   T4  ONE log entry per graded question — never one per mistake, never N.
//   T5  CARELESS MISTAKES NEVER SURFACE AS A TOPIC WEAKNESS. This is the moat: silly
//       and presentation must not reach the weak-area bridge, or a tidy student gets
//       told they do not understand a topic they understand fine.

import { describe, it, expect, vi, beforeEach } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/* ══════════════════════════════════════════════════════════════════════════
   MOCKS — the collaborators, so the front door's own policy is what is measured.
   `vi.mock` is a COMPLETE replacement: every value the module under test imports
   from these paths must be provided here.
   ══════════════════════════════════════════════════════════════════════════ */
const logMistakesMock = vi.fn();
const recordWrongAnswerMock = vi.fn();

vi.mock("./mistakeLogService", () => ({
  logMistakes: (...a: unknown[]) => logMistakesMock(...a),
  // SCORECARD-MI-1 W1 (ME-ENGINE-1 PR-1: RESOLVE, not remove): a clean re-grade asks the store
  // to resolve a stable entry. This suite never asserts on it; the store answers "nothing resolved".
  resolveStableMistakeLog: async () => false,
  isJoinableQuestionId: (id: unknown) => !!id && !String(id).includes(":"),
  resolveEarlierMistakesForQuestion: async () => 0,
}));
vi.mock("./mistakeInsightsService", () => ({
  // The real predicate only checks `timestamp` is a string and `mistakeCounts` is an
  // object. Held permissive on purpose so the safety gate cannot silently swallow an
  // entry and make a T3/T4 assertion vacuous.
  isSafeEntry: () => true,
}));
vi.mock("./adaptivePracticeEngine", () => ({
  recordWrongAnswer: (...a: unknown[]) => recordWrongAnswerMock(...a),
}));
vi.mock("../data/syllabus/canonicalTopicSlug", () => ({
  // Identity-ish: the bridge only needs a non-empty key. Slug policy is NOT this
  // ban's subject and pinning it here would be the FORBID-1 mistake.
  resolveCanonicalSlug: (t: string) => (t ? String(t).toLowerCase().replace(/\s+/g, "-") : ""),
}));

import { recordMistake, isSavedOutcome } from "./mistakeIntelligence";

/* ══════════════════════════════════════════════════════════════════════════
   FIXTURES
   ══════════════════════════════════════════════════════════════════════════ */
const USER = { uid: "u-contract", isLocalSession: false } as never;

type StepInput = { n: number; type: string | null; deducted: number };

/** Build a graded response. Only the fields the front door reads are populated;
 *  everything else is filled with inert defaults so the shape typechecks. */
function graded(opts: {
  total: number;
  awarded: number;
  steps?: StepInput[];
  summary?: Partial<Record<string, number>>;
  ok?: boolean;
}) {
  const steps = (opts.steps ?? []).map((s) => ({
    stepNumber: s.n,
    description: `step ${s.n}`,
    studentWork: "",
    status: "incorrect",
    marksAwarded: 0,
    marksDeducted: s.deducted,
    teacherAnnotation: "",
    mistakeType: s.type,
    correctedWorking: null,
  }));
  return {
    ok: opts.ok ?? true,
    totalMarks: opts.total,
    marksAwarded: opts.awarded,
    percentage: 0,
    annotatedSteps: steps,
    mistakeSummary: {
      conceptual: 0,
      calculation: 0,
      silly: 0,
      presentation: 0,
      ...(opts.summary ?? {}),
    },
    teacherNote: "",
  } as never;
}

/** A fresh context each call — `question` is part of the dedup signature, so a
 *  unique question is how a test asks for a genuinely new graded item. */
let ctxSeq = 0;
function ctx(over: Record<string, unknown> = {}) {
  ctxSeq += 1;
  return {
    subject: "Maths",
    topic: "Real Numbers",
    question: `Q-${ctxSeq}-${Math.random().toString(36).slice(2)}`,
    ...over,
  } as never;
}

/** The single entry handed to the log store on the Nth `logMistakes` call. */
function loggedEntry(call = 0): Record<string, unknown> {
  return logMistakesMock.mock.calls[call]?.[1] as Record<string, unknown>;
}

beforeEach(() => {
  logMistakesMock.mockReset();
  logMistakesMock.mockResolvedValue(undefined);
  recordWrongAnswerMock.mockReset();
  window.localStorage.clear();
});

/* ══════════════════════════════════════════════════════════════════════════
   T1 · SINGLE WRITER — the double-write hazard the blanket ban really bought.
   ══════════════════════════════════════════════════════════════════════════

   WHY A TREE SCAN AND NOT A BEHAVIOURAL TEST. "Nothing else writes the log" is a
   NEGATIVE EXISTENTIAL over the whole app. Calling `recordMistake` can never
   establish it — the hazard is a module that never goes near the front door. The
   controller model records the exact near-miss this guards: a spec proposed a NEW
   `quickPracticeGradeService.ts` while `quickPracticeSessionService.ts` already
   wrote through the record path, and the corruption would have surfaced as
   duplicated attempts in Mistake Intelligence — the store the tutor reads.

   ★ THE SCANNER IS A PURE FUNCTION AND IT IS FIXTURE-TESTED BELOW. A parser only
   ever run over the real tree can be shown to ACCEPT and never to REJECT, so its
   green is worthless on its own. The fixtures prove it REJECTS each of the four
   ways a second writer could reach `logMistakes`.

   ★ IT IS DELIBERATELY CONSERVATIVE — it does not strip comments, so an import
   statement quoted inside a comment WOULD be counted. That over-detection is the
   FAIL-SAFE direction: it can only ever report more writers than exist (red, and a
   human looks), never fewer (green, and the hazard ships). A comment stripper is
   the opposite trade — one in this repo once silently ate twelve route entries. */

interface SourceFile {
  path: string;
  source: string;
}

interface WriterScan {
  /** Modules declaring `logMistakes` — the store itself. */
  declarations: string[];
  /** Modules binding the `logMistakes` VALUE export by name. These are the writers. */
  namedImporters: string[];
  /** `import * as x from ".../mistakeLogService"` — reaches every export, so it
   *  bypasses a named-specifier scan. */
  namespaceImporters: string[];
  /** `await import(".../mistakeLogService")` / `require(...)` — same bypass, later. */
  dynamicImporters: string[];
  /** `export { logMistakes } from ".../mistakeLogService"` — an ALIAS module, which
   *  would let a writer import the store under a different path entirely. */
  reExporters: string[];
}

const MODULE_TAIL = "[^'\"]*mistakeLogService";

/** True when a `{ a, b as c }` specifier list binds `logMistakes` as a VALUE.
 *  A `type`-only specifier is erased at build time and can write nothing. */
function bindsLogMistakesValue(specifierList: string, wholeClauseIsTypeOnly: boolean): boolean {
  if (wholeClauseIsTypeOnly) return false;
  return specifierList
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .some((spec) => {
      if (/^type\s+/.test(spec)) return false;
      const imported = spec.split(/\s+as\s+/)[0].trim();
      return imported === "logMistakes";
    });
}

export function scanMistakeLogWriters(files: SourceFile[]): WriterScan {
  const scan: WriterScan = {
    declarations: [],
    namedImporters: [],
    namespaceImporters: [],
    dynamicImporters: [],
    reExporters: [],
  };
  for (const file of files) {
    const src = file.source;

    if (/export\s+(?:async\s+)?function\s+logMistakes\b/.test(src) ||
        /export\s+(?:const|let|var)\s+logMistakes\b/.test(src)) {
      scan.declarations.push(file.path);
    }

    const named = new RegExp(
      `import\\s+(type\\s+)?\\{([^}]*)\\}\\s*from\\s*['"](${MODULE_TAIL})['"]`,
      "g",
    );
    for (const m of src.matchAll(named)) {
      if (bindsLogMistakesValue(m[2], !!m[1])) {
        scan.namedImporters.push(file.path);
        break;
      }
    }

    if (new RegExp(`import\\s+\\*\\s*as\\s+\\w+\\s*from\\s*['"](${MODULE_TAIL})['"]`).test(src)) {
      scan.namespaceImporters.push(file.path);
    }
    if (new RegExp(`\\bimport\\s*\\(\\s*['"](${MODULE_TAIL})['"]`).test(src) ||
        new RegExp(`\\brequire\\s*\\(\\s*['"](${MODULE_TAIL})['"]`).test(src)) {
      scan.dynamicImporters.push(file.path);
    }
    if (new RegExp(`export\\s*\\{[^}]*\\}\\s*from\\s*['"](${MODULE_TAIL})['"]`).test(src)) {
      scan.reExporters.push(file.path);
    }
  }
  return scan;
}

const SRC_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Every shipped module under `src/` — tests excluded, because a test that mocks or
 *  names the writer is not a writer, and #637-era suites do exactly that. */
function collectShippedSources(dir: string, out: SourceFile[] = []): SourceFile[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectShippedSources(full, out);
      continue;
    }
    if (!/\.tsx?$/.test(entry.name)) continue;
    if (/\.test\.tsx?$/.test(entry.name)) continue;
    out.push({
      path: path.relative(SRC_ROOT, full).split(path.sep).join("/"),
      source: readFileSync(full, "utf8"),
    });
  }
  return out;
}

describe("T1 · recordMistake is the SINGLE writer into the mistake log", () => {
  const files = collectShippedSources(SRC_ROOT);
  const scan = scanMistakeLogWriters(files);

  it("the scan actually inspected a real tree (non-vacuous)", () => {
    // A scanner pointed at an empty list reports a perfectly clean result.
    expect(files.length).toBeGreaterThan(200);
    expect(files.some((f) => f.path === "services/mistakeIntelligence.ts")).toBe(true);
    expect(files.some((f) => f.path === "services/mistakeLogService.ts")).toBe(true);
  });

  it("exactly ONE module writes the log, and it is the MI front door", () => {
    // IDENTITY, not a count — a count of 1 passes while the one is the wrong one.
    expect(scan.namedImporters).toEqual(["services/mistakeIntelligence.ts"]);
  });

  it("the log store is declared in exactly one place", () => {
    expect(scan.declarations).toEqual(["services/mistakeLogService.ts"]);
  });

  it("no module reaches the store by a route that bypasses the named-import scan", () => {
    // Namespace, dynamic and re-export are the three ways to hold `logMistakes`
    // without a named specifier. All three must stay empty or the assertion above
    // is measuring a subset of reality.
    expect(scan.namespaceImporters).toEqual([]);
    expect(scan.dynamicImporters).toEqual([]);
    expect(scan.reExporters).toEqual([]);
  });

  describe("the scanner REJECTS, not merely accepts (fixtures — it is a pure function)", () => {
    it("catches a second writer added as a named import", () => {
      const s = scanMistakeLogWriters([
        { path: "services/newGradeService.ts", source: 'import { logMistakes } from "./mistakeLogService";\nlogMistakes(uid, e);' },
      ]);
      expect(s.namedImporters).toEqual(["services/newGradeService.ts"]);
    });

    it("catches a second writer added under an alias", () => {
      const s = scanMistakeLogWriters([
        { path: "services/x.ts", source: 'import { logMistakes as write } from "../services/mistakeLogService";' },
      ]);
      expect(s.namedImporters).toEqual(["services/x.ts"]);
    });

    it("catches a namespace import, a dynamic import and a re-export", () => {
      expect(scanMistakeLogWriters([
        { path: "a.ts", source: 'import * as log from "./mistakeLogService";' },
      ]).namespaceImporters).toEqual(["a.ts"]);
      expect(scanMistakeLogWriters([
        { path: "b.ts", source: 'const m = await import("../../services/mistakeLogService");' },
      ]).dynamicImporters).toEqual(["b.ts"]);
      expect(scanMistakeLogWriters([
        { path: "c.ts", source: 'export { logMistakes } from "./mistakeLogService";' },
      ]).reExporters).toEqual(["c.ts"]);
    });

    it("does NOT count a reader, a type-only import, or prose that names the writer", () => {
      // The distinction that makes the real-tree assertion meaningful: several
      // modules legitimately import mistakeLogService to READ. AuthContext takes
      // `hydrateMistakeLogsFromCloud`; MeProgressPage and progressStore take
      // `getMistakeLogs`. None of them may be flagged as writers.
      const s = scanMistakeLogWriters([
        { path: "reader.ts", source: 'import { getMistakeLogs, hydrateMistakeLogsFromCloud } from "./mistakeLogService";' },
        { path: "typeonly.ts", source: 'import type { logMistakes } from "./mistakeLogService";' },
        { path: "typespec.ts", source: 'import { type logMistakes, getMistakeLogs } from "./mistakeLogService";' },
        { path: "prose.tsx", source: "// the old `logMistakes` bypass is removed; see logMistakes(user.uid, entry)" },
      ]);
      expect(s.namedImporters).toEqual([]);
      expect(s.declarations).toEqual([]);
    });
  });
});

/* ══════════════════════════════════════════════════════════════════════════
   T2 · THE TAXONOMY IS EXACTLY FOUR — asserted by IDENTITY, both directions.
   ══════════════════════════════════════════════════════════════════════════ */
describe("T2 · the mistake taxonomy is exactly the four types", () => {
  const FOUR = ["calculation", "conceptual", "presentation", "silly"];

  it("the persisted breakdown carries those four keys and no others", async () => {
    await recordMistake(USER, graded({ total: 5, awarded: 2, summary: { conceptual: 1 } }), ctx());
    const counts = loggedEntry().mistakeCounts as Record<string, number>;
    // IDENTITY. `Object.keys(...).length === 4` passes while one of them is
    // "carelessness" — an honest-looking green over a wrong set.
    expect(Object.keys(counts).sort()).toEqual(FOUR);
  });

  it.each(["conceptual", "calculation", "silly", "presentation"])(
    "a step typed %s is counted under exactly that key (the set is not SMALLER)",
    async (type) => {
      await recordMistake(USER, graded({ total: 5, awarded: 4, steps: [{ n: 1, type, deducted: 1 }] }), ctx());
      const counts = loggedEntry().mistakeCounts as Record<string, number>;
      expect(counts[type]).toBe(1);
      for (const other of FOUR.filter((t) => t !== type)) expect(counts[other]).toBe(0);
    },
  );

  it("a FIFTH type is admitted nowhere (the set is not LARGER)", async () => {
    await recordMistake(
      USER,
      graded({ total: 5, awarded: 3, steps: [{ n: 1, type: "guesswork", deducted: 2 }] }),
      ctx(),
    );
    const entry = loggedEntry();
    const counts = entry.mistakeCounts as Record<string, number>;
    expect(Object.keys(counts).sort()).toEqual(FOUR);
    expect(Object.values(counts)).toEqual([0, 0, 0, 0]);
    // ...and it does not sneak in through the weak-area bridge either.
    expect(recordWrongAnswerMock).not.toHaveBeenCalled();
  });
});

/* ══════════════════════════════════════════════════════════════════════════
   T3 · `marksLost` ACCOUNTING.
   ══════════════════════════════════════════════════════════════════════════ */
describe("T3 · marksLost accounting", () => {
  it("is the deficit between the total and what was awarded", async () => {
    await recordMistake(USER, graded({ total: 5, awarded: 2 }), ctx());
    expect(loggedEntry().marksLost).toBe(3);
    expect(loggedEntry().totalMarks).toBe(5);
  });

  it("is CLAMPED AT ZERO — an over-award never becomes negative marks lost", async () => {
    // A negative would propagate into every /me and hotspot aggregate as a CREDIT,
    // silently cancelling real mark loss on another entry. SCORECARD-MI-1: an over-award
    // lost nothing, so it is not logged at all — no entry can carry a negative.
    const r = await recordMistake(
      USER,
      graded({ total: 3, awarded: 5, steps: [{ n: 1, type: "silly", deducted: 1 }] }),
      ctx(),
    );
    expect(r.outcome).toBe("skipped-clean");
    expect(logMistakesMock).not.toHaveBeenCalled();
  });

  it("coerces a junk score to zero rather than persisting NaN", async () => {
    // A junk TOTAL loses nothing measurable — nothing is logged, so no NaN can be written.
    const junk = graded({ total: 4, awarded: 1, steps: [{ n: 1, type: "conceptual", deducted: 1 }] }) as unknown as Record<string, unknown>;
    junk.totalMarks = "not-a-number";
    junk.marksAwarded = null;
    const r = await recordMistake(USER, junk as never, ctx());
    expect(r.outcome).toBe("skipped-clean");
    // …and a junk AWARD against a real total is coerced to 0 (all marks lost), never NaN.
    const junk2 = graded({ total: 4, awarded: 1, steps: [{ n: 1, type: "conceptual", deducted: 1 }] }) as unknown as Record<string, unknown>;
    junk2.marksAwarded = null;
    await recordMistake(USER, junk2 as never, ctx());
    expect(loggedEntry().marksLost).toBe(4);
    expect(loggedEntry().totalMarks).toBe(4);
    expect(Number.isNaN(loggedEntry().marksLost)).toBe(false);
  });

  it("★ SCORECARD-MI-1 — a full-marks answer is NOT logged even when a step carries a type (owner ruling: no type on full marks)", async () => {
    const r = await recordMistake(
      USER,
      graded({ total: 4, awarded: 4, steps: [{ n: 1, type: "presentation", deducted: 0 }] }),
      ctx(),
    );
    expect(r.outcome).toBe("skipped-clean");
    expect(logMistakesMock).not.toHaveBeenCalled();
  });

  it("a clean full-marks answer with no typed step is not logged at all", async () => {
    const r = await recordMistake(USER, graded({ total: 4, awarded: 4 }), ctx());
    expect(r.outcome).toBe("skipped-clean");
    expect(logMistakesMock).not.toHaveBeenCalled();
  });
});

/* ══════════════════════════════════════════════════════════════════════════
   T4 · ONE ENTRY PER GRADED QUESTION — never one per mistake, never N.
   ══════════════════════════════════════════════════════════════════════════ */
describe("T4 · one entry per graded question", () => {
  const MANY = graded({
    total: 10,
    awarded: 1,
    summary: { conceptual: 2, calculation: 3, silly: 1, presentation: 1 },
    steps: [
      { n: 1, type: "conceptual", deducted: 2 },
      { n: 2, type: "calculation", deducted: 3 },
      { n: 3, type: "silly", deducted: 1 },
      { n: 4, type: "presentation", deducted: 1 },
    ],
  });

  it("seven mistakes across four steps still produce exactly ONE log write", async () => {
    await recordMistake(USER, MANY, ctx({ questionId: "bank-q-1" }));
    expect(logMistakesMock).toHaveBeenCalledTimes(1);
    // ...and ONE entry object, not an array of per-mistake entries.
    expect(Array.isArray(logMistakesMock.mock.calls[0][1])).toBe(false);
    const counts = loggedEntry().mistakeCounts as Record<string, number>;
    expect(counts.conceptual + counts.calculation + counts.silly + counts.presentation).toBe(7);
    // The per-step breakdown rides INSIDE the one entry — that is where N lives.
    expect((loggedEntry().stepDetails as unknown[]).length).toBe(4);
  });

  it("the weak-area bridge fires ONCE per graded check, not once per mistake", async () => {
    await recordMistake(USER, MANY, ctx({ questionId: "bank-q-2" }));
    expect(recordWrongAnswerMock).toHaveBeenCalledTimes(1);
  });

  it("re-recording the SAME graded result adds nothing (cache-restore dedup)", async () => {
    const c = ctx({ questionId: "bank-q-3" });
    const first = await recordMistake(USER, MANY, c);
    const second = await recordMistake(USER, MANY, c);
    expect(first.outcome).toBe("logged");
    expect(second.outcome).toBe("duplicate");
    expect(logMistakesMock).toHaveBeenCalledTimes(1);
    expect(recordWrongAnswerMock).toHaveBeenCalledTimes(1);
    // Both are "saved" to the student — a duplicate is not an error state.
    expect(isSavedOutcome(first.outcome)).toBe(true);
    expect(isSavedOutcome(second.outcome)).toBe(true);
  });

  it("a genuinely DIFFERENT outcome on the same question logs again (dedup is not a lock)", async () => {
    // CONTROL for the test above — without this, dedup could be a permanent
    // one-entry-ever block and the assertion above would still be green.
    const c = ctx({ questionId: "bank-q-4" });
    await recordMistake(USER, MANY, c);
    await recordMistake(
      USER,
      graded({ total: 10, awarded: 7, summary: { calculation: 1 }, steps: [{ n: 1, type: "calculation", deducted: 3 }] }),
      c,
    );
    expect(logMistakesMock).toHaveBeenCalledTimes(2);
  });

  it("a failed log write is NOT marked seen — the retry can still land", async () => {
    const c = ctx({ questionId: "bank-q-5" });
    logMistakesMock.mockRejectedValueOnce(new Error("offline"));
    expect((await recordMistake(USER, MANY, c)).outcome).toBe("error");
    expect((await recordMistake(USER, MANY, c)).outcome).toBe("logged");
    expect(logMistakesMock).toHaveBeenCalledTimes(2);
  });

  it("writes nothing at all for a signed-out or local/browse session", async () => {
    expect((await recordMistake(null, MANY, ctx())).outcome).toBe("skipped-no-user");
    expect((await recordMistake({ uid: "u", isLocalSession: true } as never, MANY, ctx())).outcome)
      .toBe("skipped-local");
    expect(logMistakesMock).not.toHaveBeenCalled();
    expect(recordWrongAnswerMock).not.toHaveBeenCalled();
  });
});

/* ══════════════════════════════════════════════════════════════════════════
   T5 · CARELESS MISTAKES NEVER SURFACE AS A TOPIC WEAKNESS — THE MOAT.
   ══════════════════════════════════════════════════════════════════════════
   silly + presentation are mark loss on a topic the student UNDERSTANDS. Bridging
   them into the weak-area stream would rank that topic as a knowledge gap and send
   the student back to re-learn something they already know. They are surfaced
   separately, as a careless-mark-loss insight. */
describe("T5 · careless mistakes never become a topic weakness", () => {
  // SCORECARD-MI-1 — owner ruling 5 Oct: careless = calculation + silly, exam technique =
  // presentation. None of them is a knowledge gap; only `conceptual` bridges (GA-21).
  it.each([
    ["silly", { silly: 2 }],
    ["calculation", { calculation: 2 }],
    ["presentation", { presentation: 2 }],
  ])("a %s-only mistake is LOGGED but never bridged to weak areas", async (type, summary) => {
    const r = await recordMistake(
      USER,
      graded({ total: 5, awarded: 3, summary, steps: [{ n: 1, type, deducted: 2 }] }),
      ctx({ questionId: `careless-${type}` }),
    );
    expect(r.outcome).toBe("logged");
    expect(r.bridged).toBe(false);
    expect(logMistakesMock).toHaveBeenCalledTimes(1);
    expect(recordWrongAnswerMock).not.toHaveBeenCalled();
  });

  it("silly AND presentation together still do not reach the weak-area stream", async () => {
    const r = await recordMistake(
      USER,
      graded({
        total: 8,
        awarded: 1,
        summary: { silly: 3, presentation: 4 },
        steps: [{ n: 1, type: "silly", deducted: 4 }, { n: 2, type: "presentation", deducted: 3 }],
      }),
      ctx({ questionId: "careless-both" }),
    );
    expect(r.bridged).toBe(false);
    expect(recordWrongAnswerMock).not.toHaveBeenCalled();
  });

  it.each(["conceptual"])(
    "CONTROL — a %s mistake DOES bridge (without this the moat could be a dead bridge)",
    async (type) => {
      const r = await recordMistake(
        USER,
        graded({ total: 5, awarded: 2, steps: [{ n: 1, type, deducted: 3 }] }),
        ctx({ topic: "Polynomials", questionId: `gap-${type}` }),
      );
      expect(r.bridged).toBe(true);
      expect(recordWrongAnswerMock).toHaveBeenCalledTimes(1);
    },
  );

  it("a MIXED answer bridges on the knowledge gap, and bridges exactly once", async () => {
    const r = await recordMistake(
      USER,
      graded({
        total: 9,
        awarded: 2,
        summary: { conceptual: 1, silly: 2 },
        steps: [{ n: 1, type: "conceptual", deducted: 4 }, { n: 2, type: "silly", deducted: 3 }],
      }),
      ctx({ questionId: "mixed-1" }),
    );
    expect(r.bridged).toBe(true);
    expect(recordWrongAnswerMock).toHaveBeenCalledTimes(1);
  });
});

/* ══════════════════════════════════════════════════════════════════════════
   ADDITIVE-SHAPE OPENNESS — the positive proof that this suite is a CONTRACT
   guard and not a freeze in disguise.
   ══════════════════════════════════════════════════════════════════════════
   ★ This block exists because the lifted ban must not be re-imposed by the back
   door. Lanes are queued that ADD to the persisted entry and to the context (the
   MI-CONCEPT-1 arc adds `concept` and `questionId`; retry/arrival lanes will add
   more). A replacement suite that pinned today's key set would forbid exactly the
   changes this lift exists to permit — the FORBID-1 failure, repeated. */
describe("additive-shape openness — this suite must NOT freeze the entry shape", () => {
  it("asserts named invariants on the entry, never its full key set", async () => {
    await recordMistake(USER, graded({ total: 4, awarded: 1, summary: { conceptual: 1 } }), ctx());
    const entry = loggedEntry();
    for (const required of ["timestamp", "questionText", "topic", "subject", "totalMarks", "marksLost", "mistakeCounts", "stepDetails"]) {
      expect(entry).toHaveProperty(required);
    }
    // An added key is LEGAL. This is the assertion that stays true when a future
    // lane extends the entry, and it is the reason this file cannot become a freeze.
    const extended = { ...entry, someFutureField: "x" };
    for (const required of ["timestamp", "marksLost", "mistakeCounts"]) {
      expect(extended).toHaveProperty(required);
    }
    expect(Object.keys(entry).length).toBeGreaterThanOrEqual(8);
  });

  it("accepts an unknown extra context field without changing any pinned invariant", async () => {
    await recordMistake(
      USER,
      graded({ total: 6, awarded: 2, summary: { calculation: 1 } }),
      ctx({ questionId: "open-1", someFutureContextField: "ignored", difficulty: "Hard" }),
    );
    expect(logMistakesMock).toHaveBeenCalledTimes(1);
    expect(loggedEntry().marksLost).toBe(4);
    expect(Object.keys(loggedEntry().mistakeCounts as object).sort())
      .toEqual(["calculation", "conceptual", "presentation", "silly"]);
  });
});

/* ══════════════════════════════════════════════════════════════════════════
   T6 · INTAKE PREDICATE — a diagnosis enters MI on its TYPE, not on whether it
   cost marks. (Lane MI-INTAKE-FILTER.)
   ══════════════════════════════════════════════════════════════════════════

   WHY THIS IS FULL DISCIPLINE AND NOT A THIN TEST. It pins a DECISION with two
   opposite failure modes, and the product breaks differently in each direction:

     · drop the TYPE test  -> MI fabricates a diagnosis for an undiagnosed step,
                             which is the honesty doctrine breaking outright;
     · restore the DEDUCTION test -> every diagnosis on an OBJECTIVE question is
                             silently discarded again, because the grader sets
                             `marksDeducted = 0` on EVERY step of an MCQ /
                             1-mark item by design
                             (`server/routes/objectiveScoring.cjs`,
                             `clampObjectiveResult`), while
                             `applyObjectiveMistakeGuard` deliberately KEEPS the
                             mistakeType whenever there is real working to
                             classify. That is precisely the case
                             solution-upload-on-a-1-mark-question exists for.

   Both directions are mutation-verified. */
describe("T6 · intake predicate — type admits, deduction does not gate", () => {
  it("★ SCORECARD-MI-1 — a full-mark answer that is NOT objective is NOT recorded, even with a stray type (no type on full marks)", async () => {
    const r = await recordMistake(
      USER,
      graded({ total: 1, awarded: 1, steps: [{ n: 1, type: "conceptual", deducted: 0 }] }),
      ctx({ questionId: "subjective-full-marks-stray-type" }),
    );
    expect(r.outcome).toBe("skipped-clean");
    expect(logMistakesMock).not.toHaveBeenCalled();
  });

  // MCQ-TYPE-2 (owner ruling 23 Oct 2026, ~20:45 IST) SUPERSEDES SCORECARD-MI-1's "no type on a
  // right-option MCQ": a RIGHT MCQ with flawed working is saved as a mistake with 0 marks lost.
  it("★ MCQ-TYPE-2 — a RIGHT MCQ with flawed working is logged as a 0-mark HABIT: typed, marksLost 0, habitOnly, never bridged", async () => {
    const result = { ...(graded({ total: 1, awarded: 1, steps: [{ n: 1, type: "conceptual", deducted: 0 }], summary: { conceptual: 1 } }) as object), objective: true, marksLostByType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0 } } as never;
    const c = ctx({ questionId: "objective-correct-but-flawed" });
    const r = await recordMistake(USER, result, c);
    expect(r).toMatchObject({ outcome: "logged", bridged: false, habit: true });
    expect(logMistakesMock).toHaveBeenCalledTimes(1);
    const entry = logMistakesMock.mock.calls[0][1];
    expect(entry).toMatchObject({ marksLost: 0, habitOnly: true, mistakeCounts: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 } });
    expect(entry.stepDetails).toEqual([{ stepNumber: 1, mistakeType: "conceptual", marksDeducted: 0 }]);
    expect(entry.marksLostByType).toEqual({ conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0 });
    // a conceptual habit is NOT a knowledge gap: no wrong-answer entry, no weak-area signal
    expect(recordWrongAnswerMock).not.toHaveBeenCalled();
    // CONTROL: the same grade restored again is a duplicate, never a second entry
    expect((await recordMistake(USER, result, c)).outcome).toBe("duplicate");
    expect(logMistakesMock).toHaveBeenCalledTimes(1);
  });

  it("MCQ-TYPE-2 CONTROL — a RIGHT MCQ with NO type (a bare pick) is still clean: nothing logged", async () => {
    const result = { ...(graded({ total: 1, awarded: 1, steps: [{ n: 1, type: null, deducted: 0 }] }) as object), objective: true } as never;
    const r = await recordMistake(USER, result, ctx({ questionId: "objective-correct-bare" }));
    expect(r.outcome).toBe("skipped-clean");
    expect(logMistakesMock).not.toHaveBeenCalled();
  });

  it("★ records a step carrying a mistakeType with marksDeducted 0 when the answer LOST its mark (a wrong MCQ with working)", async () => {
    await recordMistake(
      USER,
      graded({ total: 1, awarded: 0, steps: [{ n: 1, type: "conceptual", deducted: 0 }] }),
      ctx({ questionId: "objective-wrong-with-working" }),
    );
    expect(logMistakesMock).toHaveBeenCalledTimes(1);
    const details = loggedEntry().stepDetails as Array<Record<string, unknown>>;
    expect(details).toHaveLength(1);
    expect(details[0].mistakeType).toBe("conceptual");
    expect(details[0].marksDeducted).toBe(0);
    expect(details[0].stepNumber).toBe(1);
  });

  it("★ ANTI-FABRICATION: a step with NO mistakeType is still NOT recorded, however it scored", async () => {
    await recordMistake(
      USER,
      graded({ total: 4, awarded: 2, steps: [{ n: 1, type: null, deducted: 2 }] }),
      ctx({ questionId: "untyped-but-costly" }),
    );
    // The entry itself is logged (marks were lost), but the untyped step must not
    // appear in the per-step detail: inventing a type would be fabrication.
    expect(logMistakesMock).toHaveBeenCalledTimes(1);
    expect(loggedEntry().stepDetails).toEqual([]);
  });

  it("a typed step WITH a deduction is recorded exactly as before (regression guard)", async () => {
    await recordMistake(
      USER,
      graded({ total: 5, awarded: 2, steps: [{ n: 2, type: "calculation", deducted: 3 }] }),
      ctx({ questionId: "typed-and-costly" }),
    );
    expect(loggedEntry().stepDetails).toEqual([
      { stepNumber: 2, mistakeType: "calculation", marksDeducted: 3 },
    ]);
  });

  it("mixes: only the typed steps ride, untyped ones never do, deduction irrelevant", async () => {
    await recordMistake(
      USER,
      graded({
        total: 5,
        awarded: 4,
        steps: [
          { n: 1, type: "presentation", deducted: 0 },
          { n: 2, type: null, deducted: 1 },
          { n: 3, type: "silly", deducted: 1 },
        ],
      }),
      ctx({ questionId: "mixed-steps" }),
    );
    const details = loggedEntry().stepDetails as Array<Record<string, unknown>>;
    expect(details.map((d) => d.stepNumber)).toEqual([1, 3]);
  });

  it("coerces a junk marksDeducted to 0 rather than persisting NaN/undefined", async () => {
    const junk = graded({ total: 2, awarded: 1, steps: [{ n: 1, type: "silly", deducted: 0 }] }) as unknown as {
      annotatedSteps: Array<Record<string, unknown>>;
    };
    delete junk.annotatedSteps[0].marksDeducted;
    await recordMistake(USER, junk as never, ctx({ questionId: "junk-deduction" }));
    const details = loggedEntry().stepDetails as Array<Record<string, unknown>>;
    expect(details).toHaveLength(1);
    expect(details[0].marksDeducted).toBe(0);
    expect(Number.isNaN(details[0].marksDeducted)).toBe(false);
  });

  /* ★★ CASE 4 — THE SAFETY GUARD. This lane must add a DIAGNOSIS without adding a
     LOST MARK. `marksLost` is computed from the QUESTION TOTALS
     (`totalMarks - marksAwarded`), never by summing the per-step list, so the
     figure has to be identical no matter what the step list contains. */
  it("★★ marksLost is UNCHANGED by what enters the per-step list", async () => {
    const variants: Array<{ label: string; steps: Array<{ n: number; type: string | null; deducted: number }> }> = [
      { label: "no steps", steps: [] },
      { label: "typed, zero deduction", steps: [{ n: 1, type: "conceptual", deducted: 0 }] },
      { label: "untyped, with deduction", steps: [{ n: 1, type: null, deducted: 3 }] },
      { label: "typed, with deduction", steps: [{ n: 1, type: "conceptual", deducted: 3 }] },
      {
        label: "many typed, zero deduction",
        steps: [
          { n: 1, type: "conceptual", deducted: 0 },
          { n: 2, type: "silly", deducted: 0 },
          { n: 3, type: "presentation", deducted: 0 },
        ],
      },
    ];
    const seen: number[] = [];
    for (const v of variants) {
      logMistakesMock.mockReset();
      logMistakesMock.mockResolvedValue(undefined);
      window.localStorage.clear();
      await recordMistake(
        USER,
        graded({ total: 6, awarded: 2, steps: v.steps }),
        ctx({ questionId: `marks-invariance-${v.label}` }),
      );
      seen.push(loggedEntry().marksLost as number);
    }
    // 6 - 2 = 4, for every single variant.
    expect(seen).toEqual([4, 4, 4, 4, 4]);
  });

  /* ★ CASE 5 — CONSUMER SAFETY. Four shipped modules read `stepDetails`, and each
     one that SUMS `marksDeducted` into a student-visible number re-filters to a
     POSITIVE value first, so a zero-deduction entry contributes exactly nothing:

       · (pages/desktop/DesktopPracticePage.tsx `marksLostForBucket` — REMOVED in MI-CARELESS-2;
           the Practice hub MI line now reads `mistakeLossByType`, services/meHomeSummary.ts)
       · pages/MeProgressPage.tsx  (the chapter gap type)
           `if (!Number.isFinite(marks) || marks <= 0) continue;`
       · services/progressReadModel.ts  `mistakeLossByGroup` (ME-ENGINE-1 PR-1 — Me's paper
           split, moved verbatim so the MI widget reads the same split)
           `if (!Number.isFinite(marks) || marks <= 0) continue;`
       · services/mistakeInsightsService.ts  `summarizeCareless`
           `marksLost += Number(s.marksDeducted) || 0;`  — no guard needed: adding
           zero is an arithmetic no-op.

     A behavioural test cannot reach three of those (they are module-private), so
     what this pins instead is the hazard a future change actually creates: a NEW,
     unreviewed consumer appearing. Same shape and same reasoning as T1's
     single-writer scan — you cannot prove a negative existential by calling a
     function. If this goes red, a human re-runs the zero-deduction analysis above
     for the file that appeared. */
  it("★ the set of shipped modules reading `stepDetails` is the reviewed set", () => {
    const readers = collectShippedSources(SRC_ROOT)
      .filter((f) => f.source.includes("stepDetails"))
      .map((f) => f.path)
      .sort();
    expect(readers).toEqual(
      [
        // doc comment only — describes the intake rule, reads nothing
        "pages/desktop/DesktopCheckImprovePage.tsx",
        // (pages/desktop/DesktopPracticePage.tsx left this set in MI-CARELESS-2: its MI line reads
        // Me's per-type marks, `mistakeLossByType`, and no longer touches `stepDetails`.)
        // (pages/MeProgressPage.tsx left this set in ME-PROGRESS-3: the rebuilt page reads the chapter gap type
        // and the paper split through the read model's rows and no longer touches `stepDetails`.)
        // consumer — ME-ENGINE-1 PR-1 `mistakeLossByGroup` (the ONE group split Me's hero and the
        // MI widget read): Me's paper-split loop MOVED here verbatim, guarded `marks <= 0 continue`
        "services/progressReadModel.ts",
        // consumer — sums, `|| 0` no-op on zero
        "services/mistakeInsightsService.ts",
        // consumer - MI-HOME-SYNC: Me's buildChapters + the per-type tile split MOVED here so Home
        // and the sidebar read Me's numbers; both loops guarded `!Number.isFinite(marks) || marks <= 0 continue`
        "services/meHomeSummary.ts",
        // MI-FIX-1 — the loss ledger's FALLBACK type source for an answer with no v2 marks: a legacy
        // entry's typed step deductions, as stored, guarded `!Number.isFinite(marks) || marks <= 0 continue`
        "services/miLossLedger.ts",
        // the producer this lane changed
        "services/mistakeIntelligence.ts",
        // the type declaration
        "services/mistakeLogService.ts",
        // MI-MODE-MARKS-1 — a TEST FIXTURE (src/test, imported only by tests, never bundled): it
        // WRITES `stepDetails: []` onto synthetic entries so they have the real entry shape; it reads
        // and sums nothing
        "test/miFixture.ts",
      ].sort(),
    );
  });
});
