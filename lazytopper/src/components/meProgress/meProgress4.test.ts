// ME-PROGRESS-4 - the pure rules: the timer param, recorded (never estimated) study time, one practice set across chapters, and the
// ONE back rule ("← Progress" to the section the student left).
import { describe, expect, it } from "vitest";
import { timerParamOn } from "../../pages/PracticePage";
import { MAX_SESSION_SEC, readActiveSeconds, withRecordedDuration } from "../../services/activeTime";
import { recordedStudySeconds, tickClock, noteActive } from "../../services/activeTimeTrack";
import { redoPlanFrom, type RedoGroup } from "./fixModel";
import { meBackFromSearch, meReturnTo, meSectionFromHash } from "../../lib/nav/meBack";
import { meResultHref } from "../meResults/meResultsModel";
import { isGradedPaperRecord, type SessionRecord } from "../../services/sessionRecords";

describe("Quick Practice timer param", () => {
  it("?timer=1 (or true / on) starts the timer; anything else leaves it off", () => {
    expect(timerParamOn("1")).toBe(true);
    expect(timerParamOn("true")).toBe(true);
    expect(timerParamOn(null)).toBe(false);
    expect(timerParamOn("0")).toBe(false);
    expect(timerParamOn("")).toBe(false);
  });
});

describe("active study time is recorded, idle-safe, capped - and never estimated", () => {
  it("counts the gaps between interactions, keeping at most the idle gap of a long pause", () => {
    let c = tickClock(undefined, 0);
    c = tickClock(c, 30_000);
    expect(c.sec).toBe(30);
    c = tickClock(c, 30_000 + 3_600_000); // an hour away: only the idle allowance (90 s) counts
    expect(c.sec).toBe(120);
  });
  it("caps one session", () => {
    let c = { sec: MAX_SESSION_SEC - 10, last: 0 };
    c = tickClock(c, 60_000);
    expect(c.sec).toBe(MAX_SESSION_SEC);
  });
  it("a session with nothing recorded has NO duration (never 0, never a guess)", () => {
    expect(readActiveSeconds("never-seen")).toBeNull();
    const rec = { id: "x" } as { id: string; durationSec?: number };
    expect(withRecordedDuration(rec, "never-seen")).toBe(rec);
    noteActive("seen-once", 1_000);
    expect(readActiveSeconds("seen-once")).toBeNull(); // a single touch is not time
  });
  it("sums only records that carry a duration; none -> null (so Progress keeps 'days practised')", () => {
    expect(recordedStudySeconds([{}, {}])).toBeNull();
    expect(recordedStudySeconds([{ durationSec: 600 }, {}, { durationSec: 300 }])).toBe(900);
  });
});

const group = (chapterKey: string, slug: string, ids: string[], marks: number): RedoGroup => ({
  chapterKey, chapterLabel: chapterKey, slug, marks, exactIds: ids, path: `/p/${slug}`, kind: ids.length ? "exact" : "similar",
  exactMarks: ids.length ? marks : 0, leftoverMarks: ids.length ? 0 : marks, similarPath: ids.length ? null : `/p/${slug}`,
});

describe("Re-do slips: ONE practice set across chapters", () => {
  const ctx = { source: "me" as const, returnTo: meReturnTo("me-easy-marks"), backLabel: "Back to Progress" };
  it("two chapters with exact ids -> one URL with topics + every exact id, strict, exact count", () => {
    const plan = redoPlanFrom([group("real-numbers", "real-numbers", ["a1", "a2"], 2), group("polynomials", "polynomials", ["b1"], 1)], "Maths", ctx);
    const q = new URLSearchParams((plan.path ?? "").split("?")[1]);
    expect((plan.path ?? "").startsWith("/practice/10/Maths?")).toBe(true);
    expect(q.get("topics")).toBe("real-numbers,polynomials");
    expect(q.get("focusBankIds")).toBe("a1,a2,b1");
    expect(q.get("strictFocus")).toBe("true");
    expect(q.get("count")).toBe("3");
    expect(q.get("returnTo")).toBe("/me#me-easy-marks");
    expect(plan.marks).toBe(3);
  });
  it("a chapter with no resolvable id keeps its own concept + exact numeric band link, outside the set", () => {
    const fallback: RedoGroup = { ...group("trigonometry", "trigonometry", [], 1), kind: "similar", path: "/p/trig?marksMin=2&marksMax=2", similarPath: "/p/trig?marksMin=2&marksMax=2" };
    const plan = redoPlanFrom([group("real-numbers", "real-numbers", ["a1"], 1), fallback], "Maths", ctx);
    expect(plan.path).toBe("/p/real-numbers");
    expect(plan.fallbacks.map((g) => g.chapterKey)).toEqual(["trigonometry"]);
    expect(redoPlanFrom([fallback], "Maths", ctx).path).toBe("/p/trig?marksMin=2&marksMax=2");
  });
  it("nothing resolvable at all -> no button", () => {
    expect(redoPlanFrom([], "Maths", ctx).path).toBeNull();
  });
});

describe("the ONE back rule", () => {
  it("source=me + a /me returnTo -> '← Progress' to that section; anything else -> null", () => {
    expect(meBackFromSearch("?source=me&returnTo=%2Fme%23me-easy-marks")).toEqual({ to: "/me#me-easy-marks", label: "Progress" });
    expect(meBackFromSearch("?source=me&returnTo=%2Fme")).toEqual({ to: "/me", label: "Progress" });
    expect(meBackFromSearch("?source=home&returnTo=%2Fme")).toBeNull();
    expect(meBackFromSearch("?source=me&returnTo=%2F%2Fevil.com")).toBeNull();
    expect(meBackFromSearch("?source=me&returnTo=https%3A%2F%2Fevil.com")).toBeNull();
    expect(meBackFromSearch("?source=me&returnTo=%2Fpractice-hub")).toBeNull();
    expect(meBackFromSearch("?source=me")).toBeNull();
  });
  it("the section anchor round-trips to an element id on /me", () => {
    expect(meSectionFromHash("#me-easy-marks")).toBe("me-easy-marks");
    expect(meSectionFromHash("#usage")).toBeNull();
    expect(meSectionFromHash("")).toBeNull();
  });
});

describe("Full Mock rows open the graded result", () => {
  const fm = (over: Partial<SessionRecord>): SessionRecord =>
    ({ id: "FM-M-07", worksheetId: "fm-x", surface: "full-mock", subject: "maths", topicKeys: [], status: "partial", writtenGraded: true, ...over }) as SessionRecord;
  it("a Full Mock row targets its own review= entry, with Progress as the way back", () => {
    const href = meResultHref(fm({}));
    expect(href.startsWith("/full-mock/10/Maths?review=FM-M-07")).toBe(true);
    expect(href).toContain("source=me");
  });
  it("a partial paper whose written sheet WAS graded is a graded result (so it is never routed to the upload step)", () => {
    expect(isGradedPaperRecord(fm({}))).toBe(true);
    expect(isGradedPaperRecord(fm({ writtenGraded: undefined }))).toBe(false);
  });
});
