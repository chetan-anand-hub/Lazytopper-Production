// src/pages/tutor/tutorArrival.ts
// TUTOR-REARRIVE-1 - is this page load a new visit about a question, or a reload of the one already handled?
// The mark lives on the browser history ENTRY: it survives a reload and a restored tab, and every new navigation
// (a tap on "Ask the tutor", a typed link) starts an entry without it.
import type { TutorTurn } from "../../ai/tutorClient";

const MARK = "ltTutorVisit";

export function visitClaimed(key: string): boolean {
  try {
    return (window.history.state as Record<string, unknown> | null)?.[MARK] === key;
  } catch {
    return false;
  }
}

/** True the first time this history entry handles `key`; marks it. The router's own state on the entry is kept. */
export function claimVisit(key: string): boolean {
  if (visitClaimed(key)) return false;
  try {
    window.history.replaceState({ ...(window.history.state as object | null), [MARK]: key }, "");
  } catch {
    /* no mark: the next load counts as a new visit */
  }
  return true;
}

/** Is `turn` the thread's NEWEST return opener already: same words, same paper, same question? */
function isNewestArrival(messages: readonly TutorTurn[], turn: TutorTurn): boolean {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (m.kind !== "return-result") continue;
    if (m.content !== turn.content) return false;
    return !m.meta || (m.meta.q === turn.meta?.q && m.meta.from === turn.meta?.from); // an old thread's opener has no meta
  }
  return false;
}

/** The thread with this arrival's opener. A new visit adds it unless it is the newest opener already; a reload adds it
 *  only when the thread does not hold it at all. */
export function withArrival(messages: TutorTurn[], turn: TutorTurn, fresh: boolean): TutorTurn[] {
  const held = fresh
    ? isNewestArrival(messages, turn)
    : messages.some((m) => m.kind === "return-result" && m.content === turn.content);
  return held ? messages : [...messages, turn];
}

/** Does the thread hold this opener, with a later arrival (a practice set, another question) after it? */
export function movedOnFrom(messages: readonly TutorTurn[], turn: TutorTurn): boolean {
  const openers = messages.filter((m) => m.kind === "return-result");
  return openers.some((m) => m.content === turn.content) && !isNewestArrival(messages, turn);
}
