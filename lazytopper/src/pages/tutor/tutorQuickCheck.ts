// src/pages/tutor/tutorQuickCheck.ts
// TUTOR-QUICKCHECK-CTX-1 - the tutor sees the one-tap "Quick check" questions shown in its own chat.
//
// The check card is picked and graded on the device, so the model never knew it existed: the card's own
// "Explain this one" sent only "Why is the answer B?" and the tutor replied that it could not see the question.
// Each student turn sent while a check is on screen now carries `check` (the bank id + the tap). This module
// reads those turns back and decides which checks ride the request. Separate from `anchorQuestion`, so a
// student who came in about a worksheet question keeps that context too. Pure helpers only.

import type { TutorTurn, TutorTurnCheck } from "../../ai/tutorClient";

/** A check stops riding the request after this many later student turns. */
const WINDOW_TURNS = 6;
const MAX_CHECKS = 2;

const REFERS = /\b(quick check|questions?|ques|options?|hint|answer|sawaa?l|jawaa?b)\b|सवाल|प्रश्न|विकल्प|उत्तर|जवाब/i;
// A bare capital letter names an option ("why not C"); "A" is left out because it is also a word.
const OPTION_LETTER = /(^|[^A-Za-z])[B-D](?![A-Za-z0-9'’])/;

/** Does this student message talk about the check on screen? (An untapped card is kept in the thread only then.) */
export function refersToCheck(text: string): boolean {
  return REFERS.test(text) || OPTION_LETTER.test(text);
}

/** Should the thread keep showing this turn's check? Tapped: always. Untapped: only when the student asked about it. */
export function keepsCheckInThread(turn: Pick<TutorTurn, "content" | "check">): boolean {
  return !!turn.check && (typeof turn.check.correct === "boolean" || refersToCheck(turn.content));
}

export interface QuickCheckTarget extends TutorTurnCheck {
  /** True when the card was on screen as the student sent the LATEST message. */
  onScreen: boolean;
}

/** The checks the next request carries, oldest first: the newest one, plus the one the student was on before it
 *  (every reply brings a new card, so "ok, so why not A?" is usually about the earlier one). A newer return
 *  opener means the thread moved to other work, so older checks are dropped. */
export function quickCheckTargets(messages: readonly TutorTurn[]): QuickCheckTarget[] {
  const out: QuickCheckTarget[] = [];
  let studentTurns = 0;
  for (let i = messages.length - 1; i >= 0 && out.length < MAX_CHECKS; i -= 1) {
    const m = messages[i];
    if (m.kind === "return-result") break;
    if (m.role !== "user") continue;
    studentTurns += 1;
    if (studentTurns > WINDOW_TURNS) break;
    const c = m.check;
    if (!c || typeof c.q !== "string" || !c.q || out.some((o) => o.q === c.q)) continue;
    if (out.length > 0 && !keepsCheckInThread(m)) continue;
    out.push({ ...c, onScreen: studentTurns === 1 });
  }
  return out.reverse();
}
