/**
 * REVEAL-ANSWER-1 — the reveal's one network call: record it on the server (POST /api/reveal-answer), which from then on refuses
 * to mark that question of that paper (server/services/revealedAnswers.cjs). Kept apart from lib/revealAnswer.ts (pure) so the
 * scorecard's builders pull no network code.
 */
import { paidJsonHeaders } from "../ai/paidCallHeaders";
import { REVEAL_ANSWER_ENDPOINT, REVEAL_FAILED_COPY, REVEAL_SIGNED_OUT_COPY } from "../lib/revealAnswerCopy";

/** A reveal's server outcome. */
export type RevealRecordOutcome = { ok: true } | { ok: false; message: string };

/**
 * Record the reveal on the server (signed-in only). The page changes NOTHING unless this says ok — a reveal the server did
 * not record would show the answer while the paper could still be re-uploaded.
 */
export async function recordRevealOnServer(args: {
  worksheetId: string;
  questions: ReadonlyArray<{ qNumber: number; questionText?: string | null }>;
  fetchImpl?: typeof fetch;
}): Promise<RevealRecordOutcome> {
  let headers: Record<string, string>;
  try {
    headers = await paidJsonHeaders();
  } catch {
    return { ok: false, message: REVEAL_SIGNED_OUT_COPY };
  }
  if (!headers.Authorization) return { ok: false, message: REVEAL_SIGNED_OUT_COPY };
  try {
    const res = await (args.fetchImpl ?? fetch)(REVEAL_ANSWER_ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify({
        worksheetId: args.worksheetId,
        questions: args.questions.map((q) => ({ qNumber: q.qNumber, questionText: String(q.questionText ?? "") })),
      }),
    });
    if (res.ok) return { ok: true };
    if (res.status === 401) return { ok: false, message: REVEAL_SIGNED_OUT_COPY };
    return { ok: false, message: REVEAL_FAILED_COPY };
  } catch {
    return { ok: false, message: REVEAL_FAILED_COPY };
  }
}

