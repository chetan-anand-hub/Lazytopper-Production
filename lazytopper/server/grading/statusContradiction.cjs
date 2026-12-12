'use strict';
// server/grading/statusContradiction.cjs — GRADER-SETUP-B-1 (owner ruling 12 Dec 2026, CBSE marking instruction 6: "no tick
// where no marks"). THE SINGLE SOURCE of the "✓ but the comment says wrong" detector for EVERY class. It replaces the detector
// C12-GRADER-RULES-1 wrote in server/grading/c12Format.cjs (branch lane/c12-grader-rules-1): when that branch reaches this trunk,
// c12Format.cjs MUST re-export statusContradiction from here (one definition, one behaviour). postprocess.cjs runs it on every
// non-objective question unless GRADER_SETUP_B_DISABLED=1.
//
// WHY NOT THE CLASS 12 PATTERN (independent review of #2089, 12 Dec 2026): it read ANY fault word in a tick as a verdict on the
// step, so 9 of 10 genuine ticks were zeroed — "✓ Correctly concludes that Rahim is wrong", "✓ Percentage error correctly
// calculated", "✓ Correct. Students often make the error of adding the radii here", "✓ Correct substitution; avoided an
// incorrect sign". The fault word is a VERDICT ON THE STUDENT'S OWN STEP only when:
//   (1) it LEADS the comment — "✓ Incorrect …", "✓ Wrong …", "✓ Not correct …", "✓ Erroneous …", "✓ Did not …" (live
//       df719ebb Q4: "✓ Incorrect final values due to solving AX = B instead of …"; r7 Q4: "✓ Did not write A⁻¹ explicitly, and
//       used incorrect adj A"); or
//   (2) it judges the student's own work — "your … is / are / was / were wrong / incorrect / not correct".
// Never when it is the OBJECT of correctly / rightly / concludes / states / explains / identifies / shows / proves (it then
// describes the mathematics, not the step), inside "percentage error", after "avoided", or in generic advice ("students often …").
//   - ECF: the comment explains a carried-forward value ("correct working from your earlier value", "carried forward", "ECF",
//     "step 2", "previous step") — a genuine ECF tick keeps its marks: the error it names belongs to another step.
//   - WEAK: "should be", "instead of", "does not match" with no verdict — wrongness only implied (acted on only beside a
//     correctedWorking, postprocess.cjs).

const LEAD_TICK = /^[\s✓✔√.…,;:–—-]*/;
const VERDICT_FIRST = /^(?:incorrect(?:ly)?|wrong(?:ly)?|not\s+correct|erroneous|did\s+not|didn['’]t)\b/i;
const YOUR_VERDICT = /\byour\s+(?:[\w⁻¹ᵀ()'’-]+\s+){0,4}?(?:is|are|was|were)\s+(?:wrong|incorrect|not\s+correct|erroneous)\b/i;
const WEAK = /\b(should (?:be|have been)|instead of|does not (?:match|follow|equal))\b/i;
const ECF = /\b(ECF|carr(?:y|ies|ied|ying)\b[^.;]{0,20}\bforward|carried-forward|follows? (?:correctly )?from|(?:from|using|with|on|of) (?:your|the) (?:own )?(?:earlier|previous|wrong|incorrect|carried)\b|(?:earlier|previous) (?:step|part|line|value|result|answer|error|slip|mistake)s?|consistent with your|step \d+|part \(?[ivx\d]+\)?)/i;
// kept for callers that only ask "does it say wrong at all?" (a flag, never a mark)
const VERDICT = /\b(incorrect(?:ly)?|wrong(?:ly)?|erroneous|errors?|mistakes?|mistaken|slips?|miscalculat\w*|not correct)\b/i;
const SAYS_WRONG = VERDICT;

/** The verdict test alone: does this comment judge the student's OWN step wrong? */
function verdictOnStep(annotation) {
  const text = String(annotation || '').replace(LEAD_TICK, '');
  return VERDICT_FIRST.test(text) || YOUR_VERDICT.test(text);
}

/** For a step with status "correct" and marks: which contradictions it carries (null = none). */
function statusContradiction(step) {
  if (!step || step.status !== 'correct' || !(Number(step.marksAwarded) > 0)) return null;
  const ann = String(step.teacherAnnotation || '');
  const verdict = verdictOnStep(ann);
  const weak = !verdict && WEAK.test(ann);
  const ecf = ECF.test(ann);
  const corrected = typeof step.correctedWorking === 'string' && step.correctedWorking.trim().length > 0;
  if (!verdict && !weak && !corrected) return null;
  return { verdict, weak, ecf, corrected, saysWrong: verdict || weak };
}

module.exports = { statusContradiction, verdictOnStep, SAYS_WRONG, VERDICT, VERDICT_FIRST, YOUR_VERDICT, WEAK, ECF };
