// src/services/miLossLedger.ts
//
// MI-FIX-1 (owner rulings 13 Dec 2026, R1-R5) — the per-question LOSS LEDGER the progress rungs
// carry, so every surface that names a weak area reads ONE rule (`weakMarksOf`, services/meSplit):
//
//   R1  calculation / silly marks are CARELESS, never a weakness;
//   R2  presentation marks are EXAM TECHNIQUE — their own group, never a weakness;
//   R3  ONLY knowledge-gap (conceptual) marks make a chapter / concept weak;
//   R4  not-attempted / blank / revealed / unreadable / interrupted marks are no mistake at all
//       (a not-graded question never reaches a rung; a not-attempted loss is cut here);
//   R5  a knowledge gap SHRINKS when the student later wins the marks back on that concept.
//
// Pure, no I/O. progressStore calls it at READ time over what the streams already store — no
// stored record is rewritten and nothing new is written.

import {
  entryMarksLost,
  groupMarks,
  mistakeGroupOf,
  type MarksLostByType,
} from "../lib/mistakeDisplay";
import type { MistakeLogEntry } from "./mistakeLogService";
import type { BankLookup, ConceptRowOf, GradedPoint, RungTrend, WindowedProgress } from "./progressStore";
import { conceptEvidenceKey, normalizeSection } from "./progressBankShape";

const r2 = (n: number): number => Math.round(n * 100) / 100;

// THE ONE WEAK-AREA RULE (`weakMarksOf`) lives in the leaf ./weakMarks (eager readers import it
// without pulling this ledger into the entry chunk — PERF-3); re-exported here.
export { weakMarksOf, isWeakRung } from "./weakMarks";

/** One graded question's ATTEMPTED loss, by owner group. They sum to the attempted loss
 *  (loss minus not-attempted marks). `unrecorded` = lost with no mistake type on record (a wrong
 *  tap, a grade that gave no reason, a legacy answer whose type is unknown) — never a weakness. */
export interface PointLoss {
  knowledge: number;
  technique: number;
  careless: number;
  unrecorded: number;
}

/** The groups a legacy (count-only) mistake entry names, from the step deductions it stores — as
 *  stored, never converted (the same reading as progressReadModel.mistakeLossByGroup). */
function legacyEntryGroups(entry: MistakeLogEntry): { knowledge: number; technique: number; careless: number } {
  const out = { knowledge: 0, technique: 0, careless: 0 };
  for (const step of entry.stepDetails ?? []) {
    const marks = Number(step?.marksDeducted);
    if (!Number.isFinite(marks) || marks <= 0) continue;
    const g = mistakeGroupOf(String(step?.mistakeType ?? "").trim().toLowerCase())?.key;
    if (g) out[g] += marks;
  }
  return out;
}

/**
 * Classify one graded question's loss. Sources, in order (never invented):
 *   1. the grade's own GRADER-CORE-1 v2 `marksLostByType` (attempt or record row);
 *   2. FALLBACK for an older grade without it: the synced mistake-log entry written for the same
 *      question (`entry`) — its v2 marks, else its step deductions as stored;
 *   3. neither → the whole attempted loss is `unrecorded` (type unknown: never a weakness).
 * Each group is capped so the four never exceed the attempted loss.
 */
export function classifyPointLoss(args: {
  available: number;
  scored: number;
  /** Marks this question lost ONLY to work not attempted (H11). */
  notAttempted?: number;
  v2?: MarksLostByType | null;
  entry?: MistakeLogEntry | null;
}): PointLoss {
  const available = Math.max(0, Number(args.available) || 0);
  const loss = Math.max(0, available - (Number(args.scored) || 0));
  const entryV2 = args.v2 ? null : args.entry ? entryMarksLost(args.entry) : null;
  const v2 = args.v2 ?? entryV2;
  const na = Math.max(Number(args.notAttempted) || 0, v2 ? Number(v2.unattempted) || 0 : 0);
  const attempted = Math.max(0, loss - na);
  let groups: { knowledge: number; technique: number; careless: number } | null = null;
  if (v2) groups = groupMarks(v2);
  else if (args.entry) groups = legacyEntryGroups(args.entry);
  if (!groups) return { knowledge: 0, technique: 0, careless: 0, unrecorded: r2(attempted) };
  const knowledge = Math.min(Math.max(0, groups.knowledge), attempted);
  const technique = Math.min(Math.max(0, groups.technique), attempted - knowledge);
  const careless = Math.min(Math.max(0, groups.careless), attempted - knowledge - technique);
  return {
    knowledge: r2(knowledge),
    technique: r2(technique),
    careless: r2(careless),
    unrecorded: r2(Math.max(0, attempted - knowledge - technique - careless)),
  };
}

/**
 * The FALLBACK mistake entry for a graded question with no v2 marks of its own: the live entry
 * that carries the SAME question id. A paper slot id (`ws:/ct:/fm:/ci:{id}:q{n}`) names one
 * question of one paper, so its entry is taken as is; a bank id can be answered many times, so
 * only an entry logged within a day of the answer is taken (the nearest one). Otherwise null.
 */
export function entryForPoint(
  index: ReadonlyMap<string, readonly MistakeLogEntry[]>,
  qid: string,
  ts: number,
): MistakeLogEntry | null {
  const list = qid ? index.get(qid) : undefined;
  if (!list || list.length === 0) return null;
  if (qid.includes(":")) return list[0];
  let best: MistakeLogEntry | null = null;
  let bestGap = Infinity;
  for (const e of list) {
    const at = Date.parse(e.timestamp);
    if (!Number.isFinite(at)) continue;
    const gap = Math.abs(at - ts);
    if (gap < bestGap) {
      best = e;
      bestGap = gap;
    }
  }
  return bestGap <= 24 * 60 * 60 * 1000 ? best : null;
}

/** Index mistake entries by question id. No filtering here: the caller passes live entries
 *  (progressStore passes `getMistakeLogs`, which leaves out habits and re-grade-resolved entries). */
export function indexEntriesByQid(entries: readonly MistakeLogEntry[]): Map<string, MistakeLogEntry[]> {
  const out = new Map<string, MistakeLogEntry[]>();
  for (const e of entries) {
    const qid = String(e?.questionId ?? "").trim();
    if (!qid) continue;
    const arr = out.get(qid) ?? [];
    arr.push(e);
    out.set(qid, arr);
  }
  return out;
}

/** One graded question as the won-back drain sees it. */
export interface WonBackPoint {
  /** Identity of the graded question (unique per answer). */
  pid: string;
  ts: number;
  available: number;
  scored: number;
  /** Knowledge-gap marks this answer lost (`PointLoss.knowledge`). */
  knowledge: number;
  /** The concept's evidence key (progressBankShape.conceptEvidenceKey), or null when unknowable. */
  conceptKey: string | null;
  /** Board chapter key, ALREADY canonical (progressStore's `canonicalKey`); "" when unresolvable. */
  chapterKey: string;
  /** The attempt it was answered in (`qp:{id}` for one answer, `{ws|ct|fm}:{paperId}` for a paper). */
  attemptRef: string;
}

/**
 * R5 — KNOWLEDGE MARKS WON BACK, per losing answer. Walking the answers in time order, a LATER
 * FULLY-CORRECT answer, in a SEPARATE attempt, wins back up to its own marks of earlier, still-open
 * knowledge-gap marks, oldest first:
 *   - on the SAME concept (any question of it — a paper question answered right later counts too);
 *   - then, with what is left, a gap whose concept is unknowable (a free-typed Answer Checker
 *     answer) in the SAME chapter.
 * A gap on a DIFFERENT known concept is never drained (practising one concept never clears
 * another), a re-grade is never a new attempt, and a partial answer wins nothing back. Mark for
 * mark: a 1-mark answer cannot clear a 5-mark gap. Adding answers can only ADD won-back marks, so
 * practising more never increases a weakness.
 */
export function wonBackByPoint(points: readonly WonBackPoint[]): Map<string, number> {
  const ordered = points
    .map((p, i) => ({ p, i }))
    .sort((a, b) => a.p.ts - b.p.ts || a.i - b.i)
    .map((x) => x.p);
  const open: Array<{ pid: string; ts: number; remaining: number; conceptKey: string | null; chapterKey: string; attemptRef: string }> = [];
  const won = new Map<string, number>();
  const drain = (cap: number, p: WonBackPoint, match: (o: (typeof open)[number]) => boolean): number => {
    for (const o of open) {
      if (cap <= 0) break;
      if (o.remaining <= 0 || !(o.ts < p.ts) || o.attemptRef === p.attemptRef || !match(o)) continue;
      const take = Math.min(cap, o.remaining);
      o.remaining -= take;
      cap -= take;
      won.set(o.pid, r2((won.get(o.pid) ?? 0) + take));
    }
    return cap;
  };
  for (const p of ordered) {
    const available = Number(p.available) || 0;
    if (available > 0 && (Number(p.scored) || 0) >= available) {
      let cap = available;
      if (p.conceptKey) cap = drain(cap, p, (o) => o.conceptKey === p.conceptKey);
      if (cap > 0 && p.chapterKey) drain(cap, p, (o) => o.conceptKey === null && o.chapterKey === p.chapterKey);
      continue;
    }
    if ((Number(p.knowledge) || 0) > 0) {
      open.push({
        pid: p.pid,
        ts: p.ts,
        remaining: Number(p.knowledge),
        conceptKey: p.conceptKey,
        chapterKey: p.chapterKey,
        attemptRef: p.attemptRef,
      });
    }
  }
  return won;
}

const PAPER_SLOT = /^(ws|ct|fm|ci):(.+):q\d+(?:#\d+)?$/;
type Sums = { knowledge: number; technique: number; careless: number; unrecorded: number; wonBack: number; na: number };
const zeroSums = (): Sums => ({ knowledge: 0, technique: 0, careless: 0, unrecorded: 0, wonBack: 0, na: 0 });

/**
 * MI-FIX-1 — the ledger over the cloud read's unified graded points, attached to the read: each
 * answer is classified (`classifyPointLoss`; the fallback is the live mistake entry of the same
 * question), knowledge marks won back are drained (`wonBackByPoint`), and the sums land on the
 * subject / topic / concept / section rungs that exist (`marksKnowledge` … `marksKnowledgeWonBack`),
 * on the concept evidence (`gradedByGroup`, and `gradedLost` as ATTEMPTED marks only — R4). Pure:
 * returns a new read; the input is not mutated.
 */
export function attachLossLedger(
  progress: WindowedProgress,
  points: readonly GradedPoint[],
  ctx: { mistakes: readonly MistakeLogEntry[]; lookup: BankLookup; rowOf: ConceptRowOf },
): WindowedProgress {
  const byQid = indexEntriesByQid(ctx.mistakes);
  const bankIds = progress.conceptEvidence?.bankIdBySessionQid ?? {};
  const rows = points
    .filter((p) => (Number(p.available) || 0) > 0)
    .map((p, i) => {
      const slot = PAPER_SLOT.test(p.qid);
      const bankId = slot ? bankIds[p.qid] ?? null : p.qid || null;
      const bank = bankId ? ctx.lookup(bankId) : null;
      const ref = bank ? ctx.rowOf(bank) : null;
      const loss = classifyPointLoss({
        available: p.available,
        scored: p.scored,
        notAttempted: p.notAttempted,
        v2: p.v2 ?? null,
        entry: entryForPoint(byQid, p.qid, p.ts),
      });
      return { p, pid: slot ? p.qid : `pt:${i}`, bank, ref, loss };
    });
  const won = wonBackByPoint(
    rows.map((r) => ({
      pid: r.pid,
      ts: r.p.ts,
      available: r.p.available,
      scored: r.p.scored,
      knowledge: r.loss.knowledge,
      conceptKey: r.ref ? conceptEvidenceKey(r.ref) : null,
      chapterKey: r.p.topicKey,
      attemptRef: r.p.ref ?? r.pid,
    })),
  );
  const subj = new Map<string, Sums>();
  const topic = new Map<string, Sums>();
  const concept = new Map<string, Sums>();
  const section = new Map<string, Sums>();
  const evidence = new Map<string, Sums & { lost: number }>();
  const add = <S extends Sums>(m: Map<string, S>, key: string, l: PointLoss, w: number, na = 0): void => {
    if (!key) return;
    const s = m.get(key) ?? (zeroSums() as S);
    s.knowledge += l.knowledge;
    s.technique += l.technique;
    s.careless += l.careless;
    s.unrecorded += l.unrecorded;
    s.wonBack += w;
    s.na += na;
    m.set(key, s);
  };
  for (const r of rows) {
    const w = Math.min(won.get(r.pid) ?? 0, r.loss.knowledge);
    add(subj, r.p.subject, r.loss, w);
    add(topic, r.p.topicKey, r.loss, w);
    if (r.ref) {
      add(concept, r.ref.key, r.loss, w, Number(r.p.notAttempted) || 0);
      const ek = conceptEvidenceKey(r.ref);
      if (!evidence.has(ek)) evidence.set(ek, { ...zeroSums(), lost: 0 });
      add(evidence, ek, r.loss, w);
      evidence.get(ek)!.lost += r.loss.knowledge + r.loss.technique + r.loss.careless + r.loss.unrecorded;
    }
    const sec = r.bank ? normalizeSection(r.bank.section) : null;
    if (sec) add(section, sec, r.loss, w, Number(r.p.notAttempted) || 0);
  }
  const fields = (m: Map<string, Sums>, key: string): Partial<RungTrend> => {
    const s = m.get(key);
    if (!s) return {};
    return {
      marksKnowledge: r2(s.knowledge),
      marksTechnique: r2(s.technique),
      marksCareless: r2(s.careless),
      marksUnrecorded: r2(s.unrecorded),
      marksKnowledgeWonBack: r2(s.wonBack),
      // The concept / section builders carry no not-attempted figure; the ledger supplies it (R4).
      ...(s.na > 0 ? { marksNotAttempted: r2(s.na) } : {}),
    };
  };
  const on = <R extends RungTrend>(list: readonly R[] | undefined, m: Map<string, Sums>, keyOf: (r: R) => string = (r) => r.key): R[] =>
    // A rung that already carries its own not-attempted figure (subject / topic) keeps it.
    (list ?? []).map((r) => ({ ...r, ...fields(m, keyOf(r)), ...(r.marksNotAttempted !== undefined ? { marksNotAttempted: r.marksNotAttempted } : {}) }));
  const ev = progress.conceptEvidence;
  return {
    ...progress,
    subjects: on(progress.subjects, subj, (r) => r.key.toLowerCase()),
    topics: on(progress.topics, topic),
    concepts: on(progress.concepts, concept),
    sections: on(progress.sections, section),
    ...(ev
      ? {
          conceptEvidence: {
            ...ev,
            gradedLost: Object.fromEntries(Object.keys(ev.gradedLost ?? {}).map((k) => [k, r2(evidence.get(k)?.lost ?? 0)])),
            gradedByGroup: Object.fromEntries(
              [...evidence].map(([k, s]) => [k, { knowledge: r2(s.knowledge), careless: r2(s.careless), technique: r2(s.technique), wonBack: r2(s.wonBack) }]),
            ),
          },
        }
      : {}),
  };
}
