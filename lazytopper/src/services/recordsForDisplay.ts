// src/services/recordsForDisplay.ts
//
// STORED-NOT-FOUND-1 (DURABLE-CI-1) — result cards: each stored "partial" record whose payload is on this device shows the status and
// graded marks its payload gives under today's not-found ruling (lib/storedNotFoundDisplay.ts). Display only (nothing is written);
// a record whose payload is not on this device is shown as saved. The uid is the record's own (`dedupKey` "uid::code").
// Its own module (not sessionRecords.ts, which is in the entry chunk — PERF-3).

import { readLocalSessionPerQuestionMap, type SessionPerQuestionPayload, type SessionRecord } from "./sessionRecords";
import { storedRecordForDisplay } from "../lib/storedNotFoundDisplay";

export function recordsForDisplay(records: readonly SessionRecord[]): SessionRecord[] {
  const maps = new Map<string, Readonly<Record<string, SessionPerQuestionPayload>>>();
  return records.map((r) => {
    if (r.status !== "partial") return r;
    const key = String(r.dedupKey || "");
    const at = key.indexOf("::");
    const uid = at > 0 ? key.slice(0, at) : "";
    if (!uid || uid === "anonymous") return r;
    if (!maps.has(uid)) maps.set(uid, readLocalSessionPerQuestionMap(uid));
    const p = maps.get(uid)![r.perQuestionRef];
    return p && p.response ? storedRecordForDisplay(r, p.response) : r;
  });
}
