// MI-FIX-1 — the worksheet's weak topics from the SHARED weak-area rule (Weak Area Practice's own
// list, per paper, at Me's gate). Loaded on demand by WorksheetGenerator: the read model never enters
// the worksheet's chunk or the entry (PERF-3).
import { ME_DEFAULT_WINDOW, boardChapterKey, readStudyModel } from "../../services/progressReadModel";
import { weakAreasFromModel } from "../../services/weakAreas";
import type { WorksheetTopic } from "./worksheetModel";

/** Worksheet topic key → its OPEN knowledge-gap marks, for the topics the shared rule names weak. */
export async function loadWorksheetWeakMarks(uid: string, topics: readonly WorksheetTopic[]): Promise<Map<string, number>> {
  const model = await readStudyModel(uid, { window: ME_DEFAULT_WINDOW, tutor: false });
  const weak = new Map<string, number>();
  for (const tab of ["Maths", "Science"] as const) for (const a of weakAreasFromModel(model, tab)) weak.set(a.topicKey, a.marksLost);
  const out = new Map<string, number>();
  for (const t of topics) {
    const marks = weak.get(boardChapterKey(t.key) || boardChapterKey(t.label));
    if (marks && marks > 0) out.set(t.key, marks);
  }
  return out;
}
