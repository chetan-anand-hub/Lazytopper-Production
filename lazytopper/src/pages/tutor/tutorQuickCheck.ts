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

// "b", "is it a?", "I think A": a typed guess.
const TYPED_GUESS = /(?:^|\b(?:is|it|think|be|hai|option|answer)\s+)\(?[a-d]\)?\s*[.?!]*$/i;

/** Does this student message talk about the check on screen? (An untapped card is kept in the thread only then.) */
export function refersToCheck(text: string): boolean {
  return REFERS.test(text) || OPTION_LETTER.test(text) || TYPED_GUESS.test(text.trim());
}

/** Should the thread keep showing this turn's check? Tapped: always. Untapped: only when the student asked about it. */
export function keepsCheckInThread(turn: Pick<TutorTurn, "content" | "check">): boolean {
  return !!turn.check && (typeof turn.check.correct === "boolean" || refersToCheck(turn.content));
}

export interface QuickCheckTarget extends TutorTurnCheck {
  /** True when the card was on screen as the student sent the LATEST message. */
  onScreen: boolean;
  /** True when the student already asked about it once, untapped: one hint is enough, so now they get the answer. */
  hinted: boolean;
}

/** Narrower than refersToCheck: is this message really the student's one ask for help on the check? "How do I write a
 *  5 mark answer" talks about answers, not about the card, and must not use up the hint. */
const ASKS_HELP =
  /\b(hint|clue|quick check|options?|(this|the|ye|yeh|is|your) (question|sawaa?l|ques)|samajh n|nahi (aata|pata|samjha)|(don'?t|do not|not) (know|get|getting|understand|understanding)(?=( (it|this|that))?[\s.?!]*$)|stuck|confused|the answer)\b|सवाल|प्रश्न|समझ/i;
export function asksHelpOnCheck(text: string): boolean {
  return ASKS_HELP.test(text) || OPTION_LETTER.test(text) || TYPED_GUESS.test(text.trim());
}
/** A reply that has already given the key away ("Option B is correct"): the card must not stay to be tapped. */
const REVEALS = /\b(is|are|hai) (absolutely |also )?(correct|right|sahi|spot on)\b|\b(correct|right|sahi) (answer|option|jawab|ratio)\b|\b(the )?answer (is|hai)\b|spot on|सही/i;

const askedUntapped = (m: TutorTurn, q: string) =>
  m.role === "user" && m.check?.q === q && typeof m.check.correct !== "boolean" && asksHelpOnCheck(m.content);

/** The untapped check to keep on screen under the latest reply: the student has asked about it ONCE, so the card
 *  stays for them to try after the hint. After the second ask the answer has been given, and a new check comes. */
export function checkToKeep(messages: readonly TutorTurn[]): string | null {
  let i = messages.length - 1;
  while (i >= 0 && messages[i].role !== "user") i -= 1;
  const q = i >= 0 ? messages[i].check?.q : undefined;
  if (!q || !askedUntapped(messages[i], q)) return null;
  if (messages.slice(i + 1).some((m) => m.role === "tutor" && REVEALS.test(m.content))) return null;
  return messages.slice(0, i).some((m) => askedUntapped(m, q)) ? null : q;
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
    const hinted =
      typeof c.correct !== "boolean" &&
      (studentTurns === 1 ? messages.slice(0, i).some((p) => askedUntapped(p, c.q)) : askedUntapped(m, c.q));
    out.push({ ...c, onScreen: studentTurns === 1, hinted });
  }
  return out.reverse();
}
