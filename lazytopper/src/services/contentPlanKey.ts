// src/services/contentPlanKey.ts
//
// DURABLE-CI-1 — a record-plan key derived from the grade's CONTENT (as missingPagePlan.missingPageKey does for a missing page).
// A background grade whose poll gave up is RESUMED by the job client only when the retry sends a byte-identical body (gradingJobs.ts
// N4 body fingerprint). A plan key minted fresh per tap would make every retry a NEW submit — graded and charged again. With the key
// from the content (the paper's code, its questions, the answer itself), the same answer sent again is the same request and resumes
// the kept job; a different answer is a new grade. 32 hex (durableRecordPlan KEY_RE).

export async function contentPlanKey(kind: string, parts: ReadonlyArray<string>): Promise<string> {
  const text = [kind, ...parts].join("|");
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}
