'use strict';
// server/grading/statusContradiction.cjs — GRADER-SETUP-B-1 (owner ruling 12 Dec 2026, CBSE marking instruction 6: "no tick
// where no marks"). PORTED VERBATIM from C12-GRADER-RULES-1's server/grading/c12Format.cjs (branch lane/c12-grader-rules-1,
// statusContradiction and its patterns), where it applied to Class 12 results only. Here it serves EVERY class: postprocess.cjs
// runs it on every non-objective question unless GRADER_SETUP_B_DISABLED=1. When the Class 12 branch reaches this trunk,
// c12Format.cjs should re-export this module rather than keep its own copy (one definition, one behaviour).
// ONE ADDITION to the Class 12 patterns (NEGATED, last two alternatives): the replay of the stored golden replies found three
// ticks that DESCRIBE the student catching their own error — "✓ Correctly identified the conceptual error and substituted …",
// "✓ Recognized error and applied correct formula", "✓ Initial arithmetic error correctly struck out and resolved" — which the
// Class 12 verdict read as "wrong". An error word that is the OBJECT of identified / recognised / corrected / fixed / caught …, or
// that was struck out / corrected / resolved, is not a verdict on the step.

/* (2) A step marked "correct" whose OWN comment gives the verdict that it is wrong. Live (df719ebb, Q4 step 5, 1.5/1.5):
   "✓ Incorrect final values due to solving AX = B instead of \(A^T X = B\), along with an arithmetic slip in y".
   - VERDICT: a word that judges THIS step wrong (incorrect, wrong, error, mistake, slip, miscalculated, not correct) once negated
     phrases are taken out ("no error", "avoided the common mistake", "error-free", "not wrong").
   - ECF: the comment explains a carried-forward value ("correct working from your earlier value", "carried forward", "ECF",
     "step 2", "previous step") — a genuine ECF tick keeps its marks: the error it names belongs to another step.
   - WEAK: "should be", "instead of", "does not match" without a verdict word — wrongness only implied. */
const VERDICT = /\b(incorrect(?:ly)?|wrong(?:ly)?|erroneous|errors?|mistakes?|mistaken|slips?|miscalculat\w*|not correct)\b/i;
const WEAK = /\b(should (?:be|have been)|instead of|does not (?:match|follow|equal))\b/i;
const NEGATED = /\b(?:no|not an?|without(?: any)?|free of|avoid(?:s|ed|ing)?|avoiding)\s+(?:the\s+|any\s+|a\s+)?(?:common\s+|usual\s+|typical\s+)?(?:errors?|mistakes?|slips?)\b|\bnot (?:incorrect|wrong)\b|\berror-free\b|\bcommon (?:errors?|mistakes?|slips?)\b|\b(?:identif\w*|recogni[sz]\w*|realis\w*|realiz\w*|spott\w*|notic\w*|caught|catch\w*|correct(?:s|ed|ing)?|fix\w*|resolv\w*)\s+(?:(?:the|an?|their|your|his|her|own|this|that|its|initial|earlier|previous|first)\s+)*(?:[a-z]+\s+)?(?:errors?|mistakes?|slips?)\b|\b(?:errors?|mistakes?|slips?)\s+(?:(?:was|were|is|are|has been|have been)\s+)?(?:correctly\s+|then\s+|later\s+)?(?:struck(?: out| through)?|crossed(?: out)?|corrected|resolved|fixed|withdrawn|caught)\b/gi;
const ECF = /\b(ECF|carr(?:y|ies|ied|ying)\b[^.;]{0,20}\bforward|carried-forward|follows? (?:correctly )?from|(?:from|using|with|on|of) (?:your|the) (?:own )?(?:earlier|previous|wrong|incorrect|carried)\b|(?:earlier|previous) (?:step|part|line|value|result|answer|error|slip|mistake)s?|consistent with your|step \d+|part \(?[ivx\d]+\)?)/i;
const SAYS_WRONG = VERDICT;

/** For a step with status "correct" and marks: which contradictions it carries (null = none). */
function statusContradiction(step) {
  if (!step || step.status !== 'correct' || !(Number(step.marksAwarded) > 0)) return null;
  const ann = String(step.teacherAnnotation || '');
  const live = ann.replace(NEGATED, ' ');
  const verdict = VERDICT.test(live);
  const weak = !verdict && WEAK.test(live);
  const ecf = ECF.test(ann);
  const corrected = typeof step.correctedWorking === 'string' && step.correctedWorking.trim().length > 0;
  if (!verdict && !weak && !corrected) return null;
  return { verdict, weak, ecf, corrected, saysWrong: verdict || weak };
}

module.exports = { statusContradiction, SAYS_WRONG, VERDICT, WEAK, NEGATED, ECF };
