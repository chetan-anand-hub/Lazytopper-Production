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
  /** True when the LATEST message asks for help on this untapped card, or briefly carries on after its hint. */
  asked: boolean;
}

/** Narrower than refersToCheck: is this WHOLE message a plain ask for help on the card, or a try at it? Short only, and
 *  never a photo: "I am stuck on this question: a train travels 360 km", "what is the role of vitamin C" and "how do I
 *  write a 5 mark answer" are other doubts. */
const PLAIN_ASK =
  /\b(hint|clue|help|quick check|(this|ye|yeh) (question|sawaa?l|ques)|samajh n\w*|nahi (aata|pata|samjha)|stuck|confused)\b|\b(don'?t|do not|not) (know|get|getting|understand|understanding)( (it|this|that))?\W*$|समझ/i;
const PLAIN_ASK_MAX_WORDS = 9;
const isShort = (text: string) => text.trim().split(/\s+/).length <= PLAIN_ASK_MAX_WORDS;
export function asksHelpOnCheck(turn: Pick<TutorTurn, "content" | "image" | "hasImage">): boolean {
  if (turn.image || turn.hasImage || !isShort(turn.content)) return false;
  return PLAIN_ASK.test(turn.content) || TYPED_GUESS.test(turn.content.trim());
}
/** A reply that has already given the key away ("Option B is correct"): the card must not stay to be tapped. */
const REVEALS = /\b(is|are|hai) (absolutely |also )?(correct|right|sahi|spot on)\b|\b(correct|right|sahi) (answer|option|jawab|ratio)\b|\b(the )?answer (is|hai)\b|spot on|सही/i;

const askedUntapped = (m: TutorTurn, q: string) =>
  m.role === "user" && m.check?.q === q && typeof m.check.correct !== "boolean" && asksHelpOnCheck(m);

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

/** A short follow-up ("but why", "ok and then?", "samajh nahi aaya") that carries on with whatever came before. */
const CARRIES_ON = /^\W*(ok|okay|yes|no|but|so|and|then|still|why|how|haan|nahi|par|phir|kyu|kyun|samajh|explain|again|more|matlab)\b/i;
const carriesOn = (text: string) => text.trim().split(/\s+/).length <= 4 && CARRIES_ON.test(text);

/** The checks the next request carries, oldest first: the one on screen with the latest message, plus the one the
 *  student was ALREADY discussing in an unbroken run of messages up to now (every reply brings a new card, so "ok, so
 *  why not A?" is usually about the earlier one). One message on another topic ends that run: live, 16 Dec 2026, a
 *  hint went to a check from minutes earlier instead of the card on screen. A newer return opener ends it too. */
export function quickCheckTargets(messages: readonly TutorTurn[]): QuickCheckTarget[] {
  let start = 0;
  messages.forEach((m, i) => {
    if (m.kind === "return-result") start = i + 1;
  });
  const turns = messages
    .map((m, i) => ({ m, i }))
    .filter(({ m, i }) => i >= start && m.role === "user")
    .slice(-WINDOW_TURNS)
    .reverse();
  const target = ({ m, i }: { m: TutorTurn; i: number }, onScreen: boolean): QuickCheckTarget => {
    const c = m.check!;
    const hinted =
      typeof c.correct !== "boolean" &&
      (onScreen ? messages.slice(start, i).some((p) => askedUntapped(p, c.q)) : askedUntapped(m, c.q));
    const asked = onScreen && typeof c.correct !== "boolean" && (asksHelpOnCheck(m) || (hinted && !m.image && !m.hasImage && carriesOn(m.content)));
    return { ...c, onScreen, hinted, asked };
  };
  const latest = turns[0];
  if (!latest) return [];
  const now = latest.m.check?.q ? target(latest, true) : null;
  // The card on screen is the subject once they tapped it, or asked about it before.
  if (now && (typeof now.correct === "boolean" || now.hinted)) return [now];
  let earlier: QuickCheckTarget | null = null;
  for (const t of turns.slice(1)) {
    const about = keepsCheckInThread(t.m);
    if (about && t.m.check!.q !== now?.q) {
      const c = target(t, false);
      // In one run the TAPPED check is the subject; cards that merely sat under its follow-ups are not.
      if (!earlier || typeof c.correct === "boolean") earlier = c;
      if (typeof c.correct === "boolean") break;
    }
    if (!about && !carriesOn(t.m.content)) break;
  }
  // While a tapped check is under discussion, "I don't get it" is about that one; only a hint or a try means the new card.
  if (now && earlier && typeof earlier.correct === "boolean" && now.asked)
    now.asked = /\b(hint|clue|quick check)\b/i.test(latest.m.content) || TYPED_GUESS.test(latest.m.content.trim());
  return [earlier, now].filter((c): c is QuickCheckTarget => c !== null);
}

/** TUTOR-PRACTICE-RETURN-1 (item 5) - the bank ids the next quick check must not repeat: every card offered on
 *  this visit PLUS every card the thread itself records (a student turn carries the check it was sent with), so
 *  a restored chat never re-offers a check the student already answered in it. */
export function checkExcludeIds(offered: readonly string[], messages: readonly Pick<TutorTurn, "check">[]): string[] {
  const out = [...offered];
  for (const m of messages) {
    const q = m.check?.q;
    if (q && !out.includes(q)) out.push(q);
  }
  return out;
}
