'use strict';
// server/grading/rules.cjs — THE ONE RULE SET (GRADER-CORE-1 PR-2, C1/C2/C3/C6).
//
// WHY ONE FILE: the single-question grader (`handleCheckSolution`) and the set grader
// (`gradeStructuredSet`) used to carry two differently worded rulebooks, and the eval
// harness carried a third copy. The same answer graded through the two entry points
// disagreed on 1 identical input in 5 (audit GA-10). Every instruction the model reads
// now lives here, once, and both entry points render it through ONE builder
// (server/grading/prompt.cjs). A single question is a set of one.
//
// THE OWNER'S RULINGS THIS TEXT ENCODES (fixed, 2026-10-05):
//   (2) a value COPIED wrongly is penalised ONCE (silly); the work after it earns ECF.
//   (3) SUPERSEDED 2026-12-12 by SETUP-B below (it read: an equation FORMED wrongly then solved correctly loses the
//       forming marks and earns the solving marks (ECF). "Departure = zero later work" survives ONLY for answering a
//       DIFFERENT PROBLEM or using an INVALID METHOD). GRADER_SETUP_B_DISABLED=1 restores it.
//   (4) crossed-out / withdrawn work is not assessed.
//   (5) no deduction for missing state symbols.
//   (6) SUPERSEDED 2026-10-06 by A17 ruling 1 below (Maths units no longer follow the scheme).
//   (7) mistake type: copied wrongly = silly, performed wrongly = calculation, method
//       misunderstood = conceptual, CBSE format only = presentation, unattempted = no type.
// A17 OWNER RULINGS (GRADING-JOBS-1, fixed 2026-10-06), on EVERY grading surface:
//   (A17-1) UNITS: a missing or wrong unit on the FINAL answer of a quantity-valued answer costs
//       exactly ½, in Maths AND Science, at most ½ per question, typed "presentation" (shown as
//       exam technique); never on a pure number (probability, ratio, count, unitless term). The
//       step says "−½: write the unit (<unit>) with your final answer." (postprocess.cjs
//       applyUnitRuling enforces the cap, the type, the comment and the pure-number exemption).
//   (A17-2) "Don't know" / blank on ANY question = not attempted: 0, never charged, never a mistake.
//   (A17-3) MEDIUM (owner change 2026-10-06, supersedes "Hinglish never deducted"): answers are in
//       English or in Hindi in Devanagari; a Hinglish answer keeps its content marks and loses exactly
//       ½ once, typed presentation, with one fixed comment (postprocess.cjs applyMediumRuling). No
//       other language deduction; the exact CBSE TERM is still marked.
//   (A17-4) an immaterial miscopy is not penalised — in the "silly" definition too.
// BALANCING (owner ruling 5 Nov 2026, GRADER-BALANCE-1 — supersedes S4a "unbalanced when asked ⇒
//   conceptual" and the "MARK-SIZE SANITY CHECK"): grade a little stricter than a CBSE examiner, whose
//   schemes give balancing at most ½ per equation (often 0). An unbalanced reaction costs ½, ONCE per
//   reaction in the answer, never more for balancing alone, OUTSIDE the exam-technique cap (coordinator
//   ruling 5 Nov 2026); a question that prints the skeletal equation keeps its scheme mark. The TYPE follows the evidence on the page: wrong species,
//   or a formula / subscript changed to force a balance ⇒ conceptual; coefficients written but wrong ⇒
//   calculation; correct species left skeletal ⇒ presentation, conceptual ONLY with a verbatim quote
//   (balancingEvidence) of a failed balancing attempt elsewhere on the paper. postprocess.cjs
//   applyBalancingRuling enforces the ½ cap and the type. State symbols still cost nothing.
// GRADER-CREDIT-1 OWNER RULINGS (5 Nov 2026), from the official CBSE marking schemes and the CBSE model answer
// books (cbse.gov.in, 2024-25), on EVERY grading surface:
//   (A) SHARED CREDIT: one value point paid for two or more SEPARATELY REQUIRED values (two roots, two products,
//       two reasons asked for) earns its proportional share for the right ones (½ of a 1-mark point for one of
//       two roots), in multiples of ½; never for a single indivisible result; never for a value hit by a wrong
//       method (ECF / departure rules govern). SEPARATE_VALUES_PROMPT.
//   (B) EQUIVALENT FORMS: a final answer EQUAL to the correct one in another form (45/48 for 15/16; 4.5 A for
//       4.54 A; a valid other method; a value point earned inside a combined line) is correct — unless the
//       question DEMANDS a form or a precision, which is then enforced. EQUIVALENT_ANSWERS_PROMPT; the
//       give-back-only guard is postprocess.cjs restoreEquivalentFinalAnswer (verify.cjs equivalentFinalValue).
// SETUP-B OWNER RULINGS (12 Dec 2026, 12:35 / 12:44 IST; GRADER-SETUP-B-1 — option B), on EVERY grading surface and class:
//   (B1) a WRONG SET-UP — an equation / system / model formed wrongly, a word problem translated into a wrong equation, the
//       wrong formula, law, theorem or method, a wrong QUANTITY put into a correct formula (not a miscopy) — loses the set-up
//       step AND every later step that depends on it (0, charged once on the set-up step, typed conceptual). Only a value
//       COPIED wrongly (silly) or an operation PERFORMED wrongly (calculation) is carried forward (ECF). Departures stay the
//       only two kinds (a wrong set-up zeroes its dependent work WITHOUT being a departure).
//       Work that does NOT USE the set-up's result (correctly signed givens, a correct standard formula / identity, a correctly
//       formed other equation, a correct diagram) stays its OWN step with its own marks and is never merged into the wrong step
//       (live eval 12 Dec 2026: GS-M12-a and OA2-Q23 lost ½ each when the model merged such work into the wrong step — in both,
//       ONE value point of the generated scheme bundled it with the error, so that value point is split, the correct part keeping its share).
//   (B2) a LATER PART that uses a wrong value from an earlier part whose wrong value came from a wrong set-up: its dependent
//       steps earn nothing. A value wrong only through a copied / performed slip keeps ECF across parts (interpretation for
//       the owner to confirm).
//   (B3) a CHECK / VERIFICATION step applied to a carried wrong value does not earn its mark (replaces the old (d) "carried
//       forward" credit).
//   (B4) a step marked correct whose own comment says it is wrong is downgraded (CBSE marking instruction 6: no tick where
//       no marks) — statusContradiction.cjs, ported from Class 12; a downgraded step is not restored by follow-through.
//   (B5) a WRONG FINAL ANSWER with no recorded copied / performed slip explaining it: the step that states it earns 0.
//   (B4) and (B5) are the server's (postprocess.cjs); (B1)-(B3) the text below and postprocess's follow-through restore.
//   New gradings only: no stored result is re-graded or altered. Kill switch GRADER_SETUP_B_DISABLED=1 (prompt: read at
//   process start; postprocess: read per grade) restores the previous behaviour exactly.
// Standing: an MCQ is 0 or full on the answer alone; unattempted is a fourth state; the
// authority is CBSE's published marking schemes ("the way a CBSE examiner marks").
//
// ⚠ Student-facing wording elsewhere says "the way a CBSE examiner marks", never "official".

const GRADER_TYPE_1_OFF = process.env.GRADER_TYPE_1_DISABLED === '1';
// GRADE-SECOND-LOOK-1 kill switch, read at process start for the PROMPT (core reads it per grade for the extra call):
// GRADING_SECOND_LOOK_DISABLED=1 restores the previous request byte-for-byte (no "unplacedAnswers" ask) and no second look.
const SECOND_LOOK_OFF = /^(1|true|yes)$/i.test(String(process.env.GRADING_SECOND_LOOK_DISABLED || '').trim());
// nit: the taxonomy's "copied wrongly = silly" sentence points at case law 13 (a dropped power/factor: silly only where the page shows the rule).
const SILLY_CASE13_REF = GRADER_TYPE_1_OFF ? '' : ' (A power or factor DROPPED from a correct factorisation is NOT automatically a miscopy — see case law 13: silly only where the page shows the rule applied elsewhere.)';

const MISTAKE_TYPES = Object.freeze(['conceptual', 'calculation', 'silly', 'presentation']);
// The four statuses every pre-V2 client understands. V2 adds two (opt-in by acceptsV2).
const LEGACY_STEP_STATUSES = Object.freeze(['correct', 'partial', 'incorrect', 'missing']);
const V2_STEP_STATUSES = Object.freeze(['unattempted', 'withdrawn']);
const MODEL_STEP_STATUSES = Object.freeze(LEGACY_STEP_STATUSES.concat(V2_STEP_STATUSES));
// The ONLY two departures that zero later work (ruling 3).
const DEPARTURE_KINDS = Object.freeze(['different-problem', 'invalid-method']);
const ADDRESSES_VALUES = Object.freeze(['yes', 'partly', 'no', 'unknown']);

const MISTAKE_CAUSE_REASONING_PROMPT = 'The mistake type must reflect WHAT THE ERROR REVEALS ABOUT THE STUDENT\'S UNDERSTANDING, not where it appears or how big it is. Before you label any error, reason about its CAUSE: does this show the student misunderstands the method, or understands it but slipped?';

/** Ruling (7), stated once. Every example is a golden-set or owner-key case. */
const MISTAKE_TAXONOMY_PROMPT =
  'MISTAKE TYPE — choose by the CAUSE, exactly as the owner ruled:\n' +
  '   - "silly" = COPIED WRONGLY: a value, sign or term copied wrongly from the question or from the student\'s OWN earlier line (e.g. the question\'s +3 written as +5; u = 60 copied as 90; a root read off correct factors with the wrong sign). The student\'s other work shows they know better.' + SILLY_CASE13_REF + ' ⚠ A miscopy that is IMMATERIAL — it changes NO value used in the working, so the mathematics is identical and no value point was avoided — is NOT silly and NOT a mistake at all: no type, no deduction (case law 5).\n' +
  '   - "calculation" = PERFORMED WRONGLY: the method is right but an operation the student performed is wrong — arithmetic (19 × 4 written as 72), algebra or expansion, a sign lost while rearranging, an outcome missed while listing, WRONG COEFFICIENTS while genuinely attempting to balance an equation.\n' +
  '   - "conceptual" = METHOD MISUNDERSTOOD: the wrong formula, identity, law, theorem, principle, organ or process for the situation (e.g. cos A = 1 − sin A; the wrong sign convention u = +20 for a real object), a misread of what the question asks, a wrong reactant or product in a chemical equation, or A FORMULA OR SUBSCRIPT CHANGED TO FORCE A BALANCE (H₂O rewritten as H₂O₂) — but NOT, by default, an equation with the right species merely left unbalanced (see CHEMICAL EQUATIONS). ⚠ TELL-TALE (CLAUDE.md §13): IF THE STUDENT\'S LATER STEPS PROVE THEY KNOW THE METHOD, IT IS NOT CONCEPTUAL. Before typing a step "conceptual", read the REST of that answer: where the later lines carry out the very method this step seems to misunderstand (e.g. a proof that √5 is irrational which states the theorem loosely or with a clashing variable — "prime p divides q² ⇒ p divides q" — and then applies it correctly to reach "p and q have a common factor 5"), the method is known: a statement of a result that is wrong ONLY IN ITS WORDING OR VARIABLE NAMES (a clashing letter), which the student then uses correctly, is "presentation"; ANYTHING THAT CHANGES WHETHER THE MATHEMATICS IS RIGHT IS NOT PRESENTATION — a wrong value is "silly" or "calculation".\n' +
  '   - "presentation" = CBSE FORMAT ONLY: the mathematics or science is right but a mark the CBSE scheme awards for FORMAT is missing — a required conclusion / "hence proved" line, a required labelled figure, ray arrows on a ray diagram, a required formula statement, the unit of a quantity-valued final answer (see UNITS), the contextual rejection of a root in a word problem, the EXACT CBSE technical term where the student shows the right concept in everyday words ("clotting cells" for platelets, "food pipe" for oesophagus — the ½ for the term is lost, and it is presentation, not conceptual), A CORRECT EQUATION LEFT UNBALANCED WITH NO COEFFICIENTS ATTEMPTED (−½ per equation; see CHEMICAL EQUATIONS). ⚠ NEVER for missing state symbols (no deduction at all). ANYTHING THAT CHANGES WHETHER THE MATHEMATICS OR SCIENCE IS RIGHT IS NOT PRESENTATION.\n' +
  '   - NO TYPE (mistakeType null): a correct step; a step that correctly carries forward an earlier error (ECF); an unattempted or withdrawn step; a wrong answer with no working shown (undiagnosable). Never invent a mistake on a right step.';

const IDENTIFY_EVERY_STEP_PROMPT = 'Identify EVERY step in the student\'s work in order — don\'t skip any.';
const PER_STEP_ATTRIBUTION_PROMPT = 'Attribute a type PER STEP; never blanket-label the whole answer.';
const NO_MANUFACTURED_MISSING_STEPS_PROMPT = 'Do NOT manufacture extra "missing" steps; only list a step as missing if that whole step was genuinely required and wholly absent.' +
  (process.env.GRADER_TYPE_1_DISABLED === '1' ? '' : ' A reason or justification the question ASKED FOR, which the student left blank, is such a step: it is ALWAYS reported as its own "missing" step (see UNATTEMPTED AND WITHDRAWN WORK (b)).');
// GRADER-SETUP-B-1 kill switch, read at process start for the PROMPT (postprocess.cjs reads the same switch per grade).
const SETUP_B_OFF = process.env.GRADER_SETUP_B_DISABLED === '1';
const ECF_VERIFICATION_STEP_CLAUSE_LEGACY = 'This includes a verification/check step that only "fails" because it was correctly applied to the carried-forward wrong value (e.g. the student plugs their own wrong root into the sum check and honestly notes it does not match) — that is carried forward (mistakeType null), not a presentation or conceptual fault of its own.';
// SETUP-B (B3): a check applied to a carried wrong value verifies nothing, so it does not earn its mark.
const ECF_VERIFICATION_STEP_CLAUSE_SETUP_B = 'A VERIFICATION / CHECK step applied to a carried-forward WRONG value (e.g. the student plugs their own wrong root into the sum check) does NOT earn its mark — it verifies nothing: status "incorrect", "marksAwarded" 0, mistakeType null (the loss follows the error that produced the value; it is not a new mistake).';
const ECF_VERIFICATION_STEP_CLAUSE = SETUP_B_OFF ? ECF_VERIFICATION_STEP_CLAUSE_LEGACY : ECF_VERIFICATION_STEP_CLAUSE_SETUP_B;

/** Ruling (2) and (3): ONE slip is penalised ONCE; correct work from a wrong value earns ECF. */
const ECF_RULES_PROMPT_LEGACY =
  'ERROR CARRIED FORWARD — CBSE: "No marks to be deducted for the cumulative effect of an error. It should be penalized only once."\n' +
  '   (a) COPIED WRONGLY: the step where a value/sign/term was copied wrongly, so that the working uses a wrong value, loses its mark ONCE and is typed "silly". Every later step that correctly applies a valid method to the copied value EARNS ITS MARKS (status "correct" or "partial" on its own merits, mistakeType null). A miscopy that changes NO value used in the working (an immaterial transcription) is NOT penalised at all. A miscopy that removes the very thing the question tests (e.g. a quadratic copied as a linear equation) is answering a DIFFERENT PROBLEM (departureKind "different-problem"). Any other miscopy is NEVER a departure and never zeroes later work.\n' +
  '   (b) PERFORMED WRONGLY: the step with the slip loses its mark ("calculation"); later steps that correctly work from the wrong value earn their marks (ECF, mistakeType null).\n' +
  '   (c) FORMED WRONGLY: an equation or substitution set up wrongly (e.g. a word problem translated into a wrong equation, a wrong value put into a correct formula) loses the FORMING marks; if the student then SOLVES their own equation correctly, the SOLVING steps earn their marks (ECF). This is not a departure.\n' +
  '   (d) ' + ECF_VERIFICATION_STEP_CLAUSE_LEGACY + '\n' +
  '   (e) Never re-charge one error against every line below it, and never inflate one slip into several mistakes. A step that is not a separate mistake carries mistakeType null and "marksDeducted": 0 for anything it only inherited.';
/** SETUP-B (B1, B3), owner ruling 12 Dec 2026 — option B: (a), (b) and (e) are the legacy text; (c) and (d) are replaced. */
const ECF_RULES_PROMPT_SETUP_B = ECF_RULES_PROMPT_LEGACY
  .replace('   (c) FORMED WRONGLY: an equation or substitution set up wrongly (e.g. a word problem translated into a wrong equation, a wrong value put into a correct formula) loses the FORMING marks; if the student then SOLVES their own equation correctly, the SOLVING steps earn their marks (ECF). This is not a departure.\n',
    '   (c) WRONG SET-UP (owner ruling, 12 Dec 2026): an equation, system or model FORMED wrongly — a word problem translated into a wrong equation, the wrong formula, law, theorem or method for the situation, a wrong QUANTITY put into a correct formula (a quantity chosen wrongly; a value merely COPIED wrongly is (a)) — is typed "conceptual" and loses the set-up step AND EVERY LATER STEP THAT DEPENDS ON IT: solving the wrong equation correctly earns NOTHING. Those dependent steps get status "incorrect", "marksAwarded" 0, mistakeType null and "marksDeducted": 0 — the set-up is charged ONCE, on its own step. Work that does NOT USE the wrong set-up\'s result — the givens written with correct signs and units, a correct standard formula or identity, a correctly formed OTHER equation, a correct diagram or data — is marked on its merits and stays its OWN step with its OWN marks: NEVER merge it into the wrong step, even where ONE value point of the scheme covers both (split that value point: the correct part keeps its half-mark share — all of it when the value point is ½); only the steps that USE the wrong set-up\'s result earn nothing. Likewise for a slip ((a), (b)): the step holding the error never absorbs a correct step beside it. ONLY a value COPIED wrongly (a) or an operation PERFORMED wrongly (b) is carried forward. A wrong set-up is NOT a departure: never set "isDeparture" for it.\n')
  .replace('   (d) ' + ECF_VERIFICATION_STEP_CLAUSE_LEGACY + '\n', '   (d) ' + ECF_VERIFICATION_STEP_CLAUSE_SETUP_B + '\n');
const ECF_RULES_PROMPT = SETUP_B_OFF ? ECF_RULES_PROMPT_LEGACY : ECF_RULES_PROMPT_SETUP_B;

/** Ruling (3): the ONLY two departures that zero later work, scoped to their own PART. */
const DEPARTURE_RULES_PROMPT_LEGACY =
  'DEPARTURE — ONLY TWO KINDS ZERO LATER WORK:\n' +
  '   - "different-problem": the student answers a DIFFERENT QUESTION from the one set — explains respiration when asked about photosynthesis, describes the wrong organ, law or process, solves a different problem altogether. (A value copied wrongly is NOT this — that is a silly slip with ECF.)\n' +
  '   - "invalid-method": a method that does NOT WORK IN GENERAL — a numerical check offered as a proof, assuming what is to be proved, a rule that holds only by coincidence. ⚠ It FAILS SAFE: if you cannot show the method fails in general, it is a valid alternative and earns full marks (CBSE 3 protects innovative methods). "Unfamiliar" is not "invalid". A right answer reached by an invalid method scores 0 for that part, the answer mark included, unless the question\'s own CBSE scheme awards the answer mark independently of the method.\n' +
  '   Mark the FIRST such step "isDeparture": true with "departureKind" set to one of the two values; every other step has "isDeparture": false. A "different-problem" departure step keeps what it independently earned on work that was still the question. Steps AFTER it IN THE SAME PART earn 0 (status "incorrect", mistakeType null) — ⚠ AND SET "marksDeducted": 0 ON EVERY STEP BELOW THE DEPARTURE: the departure is penalised ONCE, on its own step, which keeps BOTH its mistakeType and its deduction (CBSE 11). A departure NEVER reaches into another part: an independent part is marked on its own merits.\n' +
  '   ★ AND A DEPARTURE CAN END. Where you mark a departure and the student later RETURNS to the question as set, set "isReturn": true on the FIRST step that is working the question AS SET again; it and everything after it are marked NORMALLY, on their own merits. Mark "isReturn" on that ONE step, leave it false everywhere else, and NEVER set it on a step at or above the departure. ⚠⚠ IF THE STUDENT NEVER RETURNS, MARK NO RETURN AT ALL: every later step in that part then earns ZERO — THE FINAL ANSWER INCLUDED, EVEN IF THAT ANSWER HAPPENS TO BE CORRECT for the question as set. An answer reached from a different problem is coincidence, not work.\n' +
  '   ⚠⚠ MARK A DEPARTURE ONLY ON POSITIVE EVIDENCE — the student\'s OWN SUBSEQUENT WORK, visibly answering the different problem or resting on the invalid method. NEVER on suspicion, NEVER because a line merely looks wrong, and NEVER because you cannot follow it. NO DEPARTURE IDENTIFIED ⇒ GRADE NORMALLY, on the merits, and never zeroed for the absence of evidence. A departure you cannot demonstrate costs the student EVERY step below it in that part, so WHEN IN DOUBT THERE IS NO DEPARTURE.';

/** Parts: the per-PART identity the server's zeroing and the student's view both need. */
// SETUP-B (B1): a wrong set-up also costs the work that depends on it, but it is not a departure.
const DEPARTURE_RULES_PROMPT = SETUP_B_OFF ? DEPARTURE_RULES_PROMPT_LEGACY : DEPARTURE_RULES_PROMPT_LEGACY.replace(
  'DEPARTURE — ONLY TWO KINDS ZERO LATER WORK:\n',
  'DEPARTURE — ONLY TWO KINDS ZERO LATER WORK AS A DEPARTURE (a WRONG SET-UP also costs the later work that depends on it, but it is NOT a departure — see ERROR CARRIED FORWARD (c)):\n');

const PARTS_PROMPT_LEGACY =
  'PARTS: give every step a "part" — the label of the question part it belongs to ("(i)", "(ii)", "(a)", "(b)" …) or null when the question has no parts. A case-study\'s sub-questions are parts. Mark each part on its own merits; a later part that uses a value from an earlier part carries that value forward (ECF), it is not zeroed.';
// SETUP-B (B2): across parts, a set-up-derived value is not carried forward; a slip-derived one still is.
const PARTS_PROMPT = SETUP_B_OFF ? PARTS_PROMPT_LEGACY : PARTS_PROMPT_LEGACY.replace(
  'carries that value forward (ECF), it is not zeroed.',
  'carries that value forward (ECF) when that value is wrong only through a slip COPIED or PERFORMED wrongly; where the earlier value came from a WRONG SET-UP (ERROR CARRIED FORWARD (c)), the later part\'s steps that depend on it earn NOTHING (status "incorrect", mistakeType null, "marksDeducted": 0).');

/* OWNER RULING (5 Nov 2026 ~08:45, via the coordinator; GRADER-QUALITY-1 — supersedes the earlier answer
   that a blank asked-for reason is always exam technique). A blank / omitted REASON, JUSTIFICATION or
   VERIFICATION step inside an attempted answer is exam technique ("presentation") ONLY when the student's own
   work PROVES they know it: the same idea, property or concept is used correctly elsewhere in that question.
   Why: a blank tells us WHAT is missing, not WHY; Mistake Intelligence never guesses. The proof is mechanical:
   the model must return "knowledgeEvidence" — a VERBATIM quote of that correct use — and postprocess.cjs
   (omissionsInAttemptedWork) accepts the type only when the quote is found in ANOTHER correct/partial step of
   the same question. Without it the step stays as today. (The unknown case gets a separate 20-second
   "can you give the reason?" check — another lane.) Working NOT SHOWN between written lines (WS-M-MIX-02
   Q15) is a different rule, below. */
const KNOWLEDGE_EVIDENCE_FIELD = 'knowledgeEvidence';

/* GRADER-TYPE-1 (owner rulings R1-R2, 22 Nov 2026). Prompt text only; the server rules are in postprocess.cjs
   (typeBlankAskedReasons). Rollback of the PROMPT text without a revert: GRADER_TYPE_1_DISABLED=1 at process start
   selects the previous wording below (the postprocess half reads the same switch at call time). */
const OMITTED_ASK_FIELD = 'omittedAsk';

const BLANK_REASON_RULE_B_LEGACY =
  '       (b) A BLANK REASON, JUSTIFICATION OR VERIFICATION beside a right answer (a step the student never wrote): report it as "missing", typed "presentation", ONLY IF the student\'s own work PROVES they know it — the same idea, property or concept used CORRECTLY elsewhere in THIS question (another part, or a later step) — and then put in that step\'s "' + KNOWLEDGE_EVIDENCE_FIELD + '" a VERBATIM quote of that correct use, copied character for character from the student\'s work in that OTHER step (e.g. a blank "tangents from an external point are equal" in (i), with (iii) written as "AB + CD = BC + DA"). With NO such proof, leave the step EXACTLY as you would otherwise report it (status as it is, mistakeType null) and leave "' + KNOWLEDGE_EVIDENCE_FIELD + '" null — never guess why it is blank. A reason the student DID write that is WRONG is graded as any wrong step (this rule is only for a blank). A concluding "hence proved" / "verified" LINE left off after a check the student DID carry out is a format element (see PRESENTATION), not this rule.\n';

const BLANK_REASON_RULE_B_NEW =
  '       (b) A BLANK REASON OR JUSTIFICATION THE QUESTION ASKED FOR, beside a right answer — owner ruling 22 Nov 2026. A reason or justification the question asks for ("give a reason", "justify", "why") is ALWAYS ITS OWN STEP with ITS OWN value point, even when that point is only ½: NEVER fold it into the answer step, and never leave the answer step "partial" because the reason is missing. If the student did not write it, report it as a SEPARATE step: "studentWork" EMPTY, status "missing", "marksAwarded" 0, "marksDeducted" its value point, and set "' + OMITTED_ASK_FIELD + '": "reason" (leave "' + OMITTED_ASK_FIELD + '" null on every other step). Then TYPE it by what the page proves:\n' +
  '           - NO PROOF the student knows the reason ⇒ mistakeType "conceptual" (a Concept gap: a blank tells us the student could not give the reason, and an unrecorded loss helps nobody) and "' + KNOWLEDGE_EVIDENCE_FIELD + '" null. It is NEVER "unattempted" and NEVER left untyped: the student answered the question, so this is a part of an attempted answer.\n' +
  '           - PROOF — the student\'s own work uses the SAME idea, property or concept CORRECTLY elsewhere in THIS question (another part, or a later step) ⇒ mistakeType "presentation" (exam technique), and put in "' + KNOWLEDGE_EVIDENCE_FIELD + '" a VERBATIM quote of that correct use, copied character for character from the student\'s work in that OTHER step (e.g. a blank "tangents from an external point are equal" in (i), with (iii) written as "AB + CD = BC + DA"). The question\'s own words are not proof, and neither is your correct ANSWER to this part (or the same result worked again in a later part, e.g. an LCM computed in (ii)): your correct answer to this part is not proof that you know the reason. The quote must STATE the principle in words, or APPLY it as a relation between two or more named quantities (not one result worked out numerically).\n' +
  '           A reason the student DID write that is WRONG is graded as any wrong step (this rule is only for a blank). A reason that is its own question PART left wholly blank is an unattempted sub-part (see below), not this rule.\n' +
  '       (b2) ANY OTHER BLANK DELIVERABLE the question asked for beside a right answer — a VERIFICATION ("verify your answer"), a formula to state: report it as "missing", typed "presentation", ONLY IF the student\'s own work PROVES they know it (same test and "' + KNOWLEDGE_EVIDENCE_FIELD + '" quote as above). With NO such proof, leave the step EXACTLY as you would otherwise report it (status as it is, mistakeType null) and leave "' + KNOWLEDGE_EVIDENCE_FIELD + '" null — never guess why it is blank. A concluding "hence proved" / "verified" LINE left off after a check the student DID carry out is a format element (see PRESENTATION), not this rule.\n';
const REASON_BIG_NOTE = GRADER_TYPE_1_OFF ? '' : ' (the ONE exception: a blank asked-for REASON with no proof is typed "conceptual" at any size — rule (b))';
const REASON_NOT_A_FORMAT_ELEMENT = GRADER_TYPE_1_OFF ? '' : 'a REASON or JUSTIFICATION the question asked for is NEVER a "format element" to fold — it is always its own step (see UNATTEMPTED AND WITHDRAWN WORK (b)). ';
// B2 (kill switch byte-identity): the tail of PRESENTATION_PROMPT is the trunk sentence under GRADER_TYPE_1_DISABLED=1.
const BLANK_REASON_TAIL = GRADER_TYPE_1_OFF
  ? '(b) under UNATTEMPTED AND WITHDRAWN WORK (presentation only with knowledgeEvidence).'
  : '(b) / (b2) under UNATTEMPTED AND WITHDRAWN WORK (a blank asked-for REASON: conceptual, or presentation only with knowledgeEvidence; a blank verification: presentation only with knowledgeEvidence).';
const BLANK_REASON_RULE_B = GRADER_TYPE_1_OFF ? BLANK_REASON_RULE_B_LEGACY : BLANK_REASON_RULE_B_NEW;

/** Rulings (4) and (7): withdrawn work is not assessed; unattempted is its own state. */
const UNATTEMPTED_AND_WITHDRAWN_PROMPT =
  'UNATTEMPTED AND WITHDRAWN WORK:\n' +
  '   - UNATTEMPTED: a question or part with no attempt — left blank, or answered only with "Don\'t know", "Dont know", "I don\'t know", "DK" or any similar explicit non-attempt phrase, or crossed out completely with nothing written in its place — gets ONE step with status "unattempted", "marksAwarded": 0, "marksDeducted" equal to its marks, mistakeType null. It is NEVER "incorrect" and NEVER typed. A legible non-attempt phrase is READ — it is never couldNotRead.\n' +
  '   - WITHDRAWN: work the student crossed out / struck through and replaced is NOT ASSESSED. Report EACH struck attempt as its OWN step with status "withdrawn", "studentWork" quoting ONLY the struck text, "marksAvailable": 0, "marksAwarded": 0, "marksDeducted": 0, mistakeType null, and its "part". Never merge struck text into an answer step, never deduct for it, never type it.\n' +
  '   - MISSING: a required step left out of work that WAS attempted gets status "missing" (marks not earned, mistakeType null) — unless it is a CBSE format element, which is presentation (see PRESENTATION).\n' +
  '   - ⚠ AN OMISSION INSIDE AN ATTEMPTED ANSWER IS NOT "unattempted" — WITHIN THE EXAM-TECHNIQUE CAP. Only for an omission worth NO MORE than the exam-technique cap (½ on a 1-mark answer, 1 mark otherwise); a BIGGER omission is reported exactly as before — "missing", mistakeType null — and is NEVER typed "presentation"' + REASON_BIG_NOTE + '. "unattempted" stays for a whole question or part with NOTHING written (or only a non-attempt phrase). Within the cap, two cases, and ONLY these:\n' +
  '       (a) WORKING NOT SHOWN: the answer is RIGHT and, BETWEEN lines the student DID write, a working step is absent (e.g. "12th week" stated and checked without showing aₙ < 1000). Where it belongs to a step the student wrote, fold it into that step (see PRESENTATION: a short format element is folded in); where it is a value point of its own, report it as "missing", typed "presentation".\n' +
  BLANK_REASON_RULE_B +
  '   - MULTI-PART QUESTIONS AND THE UNATTEMPTED SUB-PART. Where a question has parts and the student ANSWERED ONE and SKIPPED ANOTHER, the skipped part is UNATTEMPTED (as above). ⚠ It is NOT a mistake of any kind: never give it a mistakeType, never count it as a mistake, and never treat it as a wrong answer that scored zero — the marks are simply NOT EARNED. ⚠⚠ AND IT IS NOT A DEPARTURE: they wrote NOTHING, so there is nothing to have been adopted and nothing to work from. NEVER set "isDeparture": true on an unattempted part, and never zero the parts below it because of one. ★ BUT DO NOT MAKE IT INVISIBLE: REPORT the skipped part as a step with status "unattempted" rather than OMITTING it. Uncounted is not the same as unreported. ★ THE PART THEY DID ANSWER IS MARKED ON ITS OWN MERITS, in full, exactly as if the other part did not exist. A part answered only "Don\'t know" or "DK" is unattempted too; a part with any real attempt is graded.';

/** A17 ruling 1: the ONE comment a unit deduction carries (U+2212 minus, U+00BD half). */
function unitComment(unit) {
  return '\u2212\u00BD: write the unit (' + String(unit) + ') with your final answer.';
}
const UNIT_COMMENT_EXAMPLE = unitComment('cm\u00B3');
/** A17 ruling 3 (owner change 2026-10-06): the ONE comment a Hinglish answer's ½ carries. */
const MEDIUM_COMMENT = 'Write in English (or Hindi in Devanagari): board examiners expect one medium.';

/** Ruling (5) and A17 ruling 1 (units) plus the CBSE format marks the golden set shows are never deducted today. */
const PRESENTATION_PROMPT =
  'PRESENTATION — DEDUCT ONLY WHERE THE CBSE SCHEME AWARDS THAT MARK (a missing unit: ALWAYS — see UNITS), and then DO deduct it. ALL exam-technique ("presentation") deductions of ONE answer together cost AT MOST 1 mark (½ on a 1-mark answer), and an answer never goes below 0:\n' +
  '   - a required conclusion / "hence proved" / "verified" line absent; a required labelled figure absent (that loses the figure mark); arrows missing on a ray diagram; a required formula statement absent; the contextual rejection of a root missing in a word problem (½).\n' +
  '   - UNITS. A CORRECT answer written WITHOUT ITS UNIT — "r = 7" where the answer is 7 cm — or with a WRONG unit is "presentation", in MATHS AND IN SCIENCE ALIKE, whether or not the question or its scheme mentions the unit: the FINAL answer of a QUANTITY-VALUED answer (a length, area, volume, mass, time, speed, money, current, resistance, power, energy …) loses EXACTLY ½ — ONCE per question, however many answers in it lack the unit. Write that step\'s "teacherAnnotation" EXACTLY as: ' + UNIT_COMMENT_EXAMPLE + ' (with the unit the answer needs in the brackets). Only the FINAL answer is checked, never an intermediate line. ⚠ NEVER for a PURE NUMBER — a probability, a ratio, a count, a trigonometric ratio, a root or zero of a polynomial, or any answer that has no unit: no deduction and no comment about units. ⚠⚠ IT IS NEVER "conceptual" AND NEVER "calculation": THE STUDENT DID THE MATHEMATICS. A missing unit does not change whether the mathematics is right; deduct ½ and no more.\n' +
  '   - MEDIUM OF THE ANSWER. CBSE answers are written in ENGLISH, or in HINDI IN DEVANAGARI script. An answer written in HINGLISH — Hindi words in Roman script mixed with English ("Carbon ke paas 4 valence electrons hain, isliye ...") — is marked on its content exactly as if it were in English, and then loses EXACTLY ½ ONCE for the medium, typed "presentation", with that step\'s "teacherAnnotation" EXACTLY: ' + MEDIUM_COMMENT + ' ⚠ English that uses technical terms is NOT Hinglish, ONE stray Roman-script Hindi word in an English answer is NOT Hinglish (only a clause or more in Roman-script Hindi is), and Hindi written in Devanagari is NEVER penalised. NEVER deduct for grammar, spelling, informal English or style. ⚠ TERMINOLOGY STILL COUNTS: where the CBSE scheme pays the EXACT technical term ("oesophagus", not "food pipe"), that ½ is lost as before ("presentation"), whatever medium surrounds it.\n' +
  '   - STATE SYMBOLS (s/l/g/aq): NEVER deduct for their absence and never mention it as a fault.\n' +
  '   - PRESENTATION vs MISSING: ' + REASON_NOT_A_FORMAT_ELEMENT + 'fold a short format element INTO the attempted step it belongs to (status "partial", mistakeType "presentation"); do not split it off as a separate "missing" step. The ONE exception is an omitted value point of its own worth no more than the cap (see UNATTEMPTED AND WITHDRAWN WORK — an omission inside an attempted answer): that is a separate "missing" step typed "presentation". Right answer with a WEAK justification → presentation, not conceptual; a BLANK reason / justification / verification follows ' + BLANK_REASON_TAIL;

/** Owner ruling 5 Nov 2026 (GRADER-BALANCE-1): the field the model fills on a chemical-equation step. */
const EQUATION_FAULT_FIELD = 'equationFault';
const EQUATION_FAULTS = Object.freeze(['wrong-species', 'formula-changed', 'wrong-coefficients', 'not-balanced']);
const BALANCING_EVIDENCE_FIELD = 'balancingEvidence';

const SCIENCE_EQUATIONS_PROMPT_LEGACY =
  'CHEMICAL EQUATIONS (owner ruling, 5 Nov 2026 — grade a little STRICTER than a CBSE examiner; CBSE schemes give balancing at most ½ per equation, often 0): check WHICH SPECIES are written before you check the coefficients, then decide by WHAT THE STUDENT WROTE:\n' +
  '   (1) WRONG SPECIES — a wrong reactant or product, a wrong formula (ZnCl for ZnCl₂) — OR A FORMULA / SUBSCRIPT CHANGED TO FORCE A BALANCE (H₂O rewritten as H₂O₂ so the atoms count out) ⇒ "conceptual" (formulae / conservation of mass not understood). The species/formula mark follows the question\'s CBSE marking scheme, which is the authority: where it awards "correct balanced equation" as ONE unit, an equation with wrong species earns no balancing mark. Set that step\'s "' + EQUATION_FAULT_FIELD + '" to "wrong-species" (or "formula-changed" for a subscript altered to force a balance).\n' +
  '   (2) CORRECT SPECIES, COEFFICIENTS WRITTEN BUT WRONG (atoms miscounted, e.g. 2Al + 3H₂O → Al₂O₃ + 2H₂) ⇒ "calculation". "' + EQUATION_FAULT_FIELD + '": "wrong-coefficients".\n' +
  '   (3) CORRECT SPECIES LEFT SKELETAL — NO coefficients attempted (BaCl₂ + Al₂(SO₄)₃ → BaSO₄ + AlCl₃) ⇒ "presentation" (exam technique) BY DEFAULT, EVEN WHEN THE QUESTION ASKED FOR A BALANCED EQUATION. "' + EQUATION_FAULT_FIELD + '": "not-balanced". It is "conceptual" ONLY with POSITIVE ON-PAPER EVIDENCE that the student CANNOT balance: ANOTHER equation on the same paper that the student DID try to balance and got wrong (coefficients miscounted, or a subscript changed to force it). Then put in that step\'s "' + BALANCING_EVIDENCE_FIELD + '" a VERBATIM quote of that other attempt, copied character for character from the student\'s work in that OTHER step. A second skeletal equation is NOT evidence (nothing was attempted), a correctly balanced equation elsewhere is evidence they CAN balance, and with no such quote it stays "presentation" — never guess.\n' +
  '   THE MARK FOR BALANCING: a REACTION written with the right species and never balanced — case (2) or (3) — loses EXACTLY ½, ONCE PER REACTION in the whole answer (a skeletal line and a wrong attempt at the SAME reaction are one fault; a skeletal line followed by its correctly balanced version is working, NOT a fault), and never more for balancing alone, whatever the scheme pays for balancing. This ½ is NOT part of the exam-technique cap (see PRESENTATION): two unbalanced reactions cost 1, three cost 1½. WHERE THE QUESTION ITSELF PRINTS THE SKELETAL EQUATION ("Balance: Fe + H₂O → Fe₃O₄ + H₂"), balancing is the whole task and the scheme\'s mark stands: copied back with NO coefficients the task was not done — that step is "unattempted" (no type); wrong coefficients are "calculation"; a changed formula "conceptual". Put the balancing fault on the step that holds that equation (or on its own "balancing" step), with "' + EQUATION_FAULT_FIELD + '" set; leave "' + EQUATION_FAULT_FIELD + '" null on every other step. A correctly balanced equation earns its balancing mark. Missing state symbols cost nothing. (Ruling 3\'s ECF — forming marks lost, solving marks earned — applies to quantitative and algebraic working.)';
// SETUP-B (B1): the closing pointer to ruling 3 now points to the 12 Dec 2026 ruling.
const SCIENCE_EQUATIONS_PROMPT = SETUP_B_OFF ? SCIENCE_EQUATIONS_PROMPT_LEGACY : SCIENCE_EQUATIONS_PROMPT_LEGACY.replace(
  '(Ruling 3\'s ECF — forming marks lost, solving marks earned — applies to quantitative and algebraic working.)',
  '(The wrong-set-up rule — a set-up formed wrongly loses the later work that depends on it; only a value copied or performed wrongly carries forward, see ERROR CARRIED FORWARD — applies to quantitative and algebraic working.)');

const WORD_PROBLEM_FINAL_ANSWER_PROMPT = 'WORD-PROBLEM FINAL ANSWER: when a question asks to "find a number/value/quantity", correctly solving the equation earns the equation-solving marks. Explicitly stating which root satisfies the problem context (e.g. "N = 8 since N must be a natural number; N = -20 rejected") is a required final step. If the student solves correctly but omits this explicit contextual statement, deduct ½ mark as a presentation step — never deduct more than ½ for this alone if the equation and roots are both correct. PARTIAL CREDIT: award marks strictly by the step weights in the marking scheme. A step the student attempted correctly earns its allocated marks even if a later step is wrong. A step with a calculation error earns 0 for that step only (a step that pays for TWO OR MORE SEPARATE values keeps the share of the ones that are right — see SEPARATE VALUES) — never redistribute or re-weight marks across steps. If no explicit per-step weight exists, distribute the question\'s total marks evenly across required steps. OBJECTIVE EXCEPTION (MCQ / Assertion-Reason / Section A): NEVER step-mark an objective question and NEVER split its marks across steps — it scores the WHOLE mark on the correct option or 0 on a wrong one, never a fraction. Any working the student wrote for an MCQ is read ONLY to classify the mistake type, never to award partial marks.';

const OBJECTIVE_PROMPT =
  'OBJECTIVE QUESTIONS (MCQ / Assertion-Reason): the mark is decided by the option alone. Quote the option the student finally chose in the answer step\'s "studentWork". If the student wrote two options as alternatives ("(a) or (c)"), quote both exactly as written — that scores 0. If they changed their mind, the LAST option they declared is their answer. Set "finalAnswerCorrect" from the option alone, never from the working.';

/** C3 reading fidelity + re-derivation: the two defects behind most false "correct" marks. */
const READING_FIDELITY_PROMPT =
  'READING FIDELITY — QUOTE, NEVER RECONSTRUCT:\n' +
  '   - "studentWork" is a VERBATIM QUOTE of what the student wrote for that step. Copy it character for character, mistakes included. NEVER correct, complete, tidy or re-derive a line while quoting it: if the student wrote a wrong sign or a wrong number, quote the wrong sign or number. If you cannot read a line, say so in the annotation — do not guess its content.\n' +
  '   - SIDE-BY-SIDE WORK IS READ COLUMN BY COLUMN. Where the student writes two or more computations SIDE BY SIDE (two columns, or parallel checks such as "Sum = … | Product = …", "LHS … | RHS …"), each column is its OWN computation: read it top to bottom on its own, and quote it in "studentWork" as its own line(s), one column after the other — NEVER join a row of one column to the row beside it in another column. Judge each column\'s arithmetic separately: there is no calculation slip unless a SINGLE computation, read within its own column, is actually wrong.\n' +
  '   - A step may be marked "correct" ONLY after you have RE-DERIVED it yourself from the previous line or the question: recompute every number, sign and simplification. If your recomputation differs from what the student wrote, the step is NOT correct. (A different but EQUAL form of the same value — 45/48 for 15/16, 2√3 for √12, a reasonable rounding — is NOT a difference: see EQUIVALENT ANSWERS.)\n' +
  '   - Set "studentFinalAnswer" to a verbatim quote of the student\'s final answer (or null if there is none).\n' +
  '   - ⚠ NEVER put the stored marking scheme, its final answer or your own model solution into "studentWork". If a question\'s answer is NOT ON THE PAGE (the student did not answer it), that question is UNATTEMPTED — one "unattempted" step, no marks — never a copy of the scheme marked correct.';

/* GRADER-SCIFACT-1 (8 Dec 2026; owner rule 5 Nov 2026 "a little stricter than a CBSE examiner"). Live defect (Worksheet,
   LIFE-NCERT-5-VSA-004): "water and nitrogenous wastes from the soil" earned the minerals ½, annotated "✓ Mentions nitrogenous
   nutrients taken up from soil" — credit for wrong science, and a comment that reworded the student's claim into a correct one.
   READING FIDELITY's re-derivation was written for numbers; this is its twin for a STATEMENT OF FACT. Prompt text only (both
   entry points render it through prompt.cjs rulesText, on Science and mixed-subject requests; a Maths-only request omits it). Rollback without a revert: GRADER_SCIFACT_1_DISABLED=1 at process
   start renders the trunk prompt byte-for-byte (no fact-check rule, no comment clause). */
const SCIFACT_OFF = process.env.GRADER_SCIFACT_1_DISABLED === '1';
const SCIENCE_FACT_CHECK_PROMPT =
  'CHECK EVERY FACT IN A SCIENCE DESCRIPTIVE ANSWER — the re-derivation rule above applies to WORDS as well as numbers (stricter on the FACT only — no other rule changes):\n' +
  '   - In a SCIENCE descriptive value point ("name / state / where / why / explain") — never Maths working or a Maths proof, which keep READING FIDELITY, ECF and the MISTAKE TYPE tell-tale, and never an objective item, whose mark is the option alone — before you mark it "correct", check EACH scientific claim the student makes FOR THAT POINT, AS WRITTEN — the substance, its source, the organ or structure, the direction, the product, the process. The point is earned only if EVERY claim the student makes for it is scientifically TRUE as written. Judge truth at the NCERT Class 10 level: a simplification NCERT itself uses is TRUE.\n' +
  '   - A WORD OR TERM THAT CHANGES THE SCIENCE makes that value point WRONG: "marksAwarded" 0 for that point, status "incorrect", mistakeType by the MISTAKE TYPE ruler — "conceptual" by default (the fact is not known); "silly" where the student uses the right term correctly elsewhere in the same answer (TELL-TALE). E.g. plants taking "nitrogenous WASTES" from the soil (they absorb minerals — nitrates, nitrites — not wastes); phloem for xylem, or xylem for phloem; "bubbles of CO₂" for the oxygen given off in photosynthesis; artery and vein swapped. Never read the student\'s word as the right one because the rest of the sentence is right or because you can guess what they meant. CBSE 12\'s "full marks if the answer deserves it" does not cover a point whose fact is wrong.\n' +
  '   - NOT THIS RULE, unchanged: the RIGHT concept in everyday words ("food pipe" for oesophagus, "clotting cells" for platelets) is the terminology case — ½, "presentation" (see MISTAKE TYPE). The test is: is the statement TRUE as written? "food goes down the food pipe" is true; "plants take nitrogenous wastes from the soil" is false. Equally NOT a fault: extra CORRECT detail, a valid alternative answer or example (CBSE 3), informal wording, spelling or grammar.\n' +
  '   - A wrong claim costs ONLY the value point it belongs to — every other point keeps its marks, and a point that pays for SEPARATE values keeps the share of the right ones (see SEPARATE VALUES). An answer that names the wrong organ, law or process for the WHOLE question and then describes THAT one is S2 (a departure), not this rule.';
const COMMENTS_NO_REWORDING_CLAUSE = SCIFACT_OFF ? '' : '\n' +
  '   - NEVER REWORD THE STUDENT\'S CLAIM. When "teacherAnnotation" or "teacherNote" says what the student wrote, named or mentioned, use the STUDENT\'S OWN WORDS (quote them) — never restate their claim in more correct words than they used (if they wrote "nitrogenous wastes", never call it "nitrogenous nutrients" or "minerals"). A tick (✓) means the claim AS WRITTEN is right; the right wording belongs in "correctedWorking", never in a description of what the student wrote.';

/** C3 · P0 (controller decision D23) — INVENTORY FIRST, for ONE uploaded document holding every
 *  answer (the only transport where the server cannot know which questions were answered).
 *  The model commits to what is ON THE PAGE before it grades anything; postprocess.cjs then
 *  holds the grade to that inventory (a question not listed, or whose quoted first line is
 *  not in its own studentWork, is unattempted). Same call, no extra cost. */
const PAGE_INVENTORY_PROMPT =
  'PAGE INVENTORY FIRST — before you grade anything, fill "pageInventory": for EACH page of the upload, in page order, list EVERY question number that appears on that page as the label of an answer (written by the student, or printed beside an answer space), each with "firstLine" = the first line of the student\'s own writing for that answer, quoted VERBATIM exactly as written (never from the question, the marking scheme or your own solution). Where the number appears with NOTHING written after it, or only a non-attempt ("Don\'t know", a blank space, an answer struck out with nothing in its place), give "firstLine": "" — or the non-attempt exactly as written.\n' +
  '   - Do NOT list a question whose number appears on NO answer page (a question printed only on the question paper is not on the answer pages). A question you did not list was NOT FOUND: return { "qNumber": N, "couldNotRead": true, "note": "not found on the uploaded pages" } for it — never a grade, never 0.\n' +
  '   - Then grade from that inventory: a question you listed with an empty "firstLine" (or only a non-attempt) is UNATTEMPTED (one "unattempted" step, no marks, no type). For a question you listed with an answer, the "studentWork" of its first step begins with that same first line.' +
  (SECOND_LOOK_OFF ? '' : '\n' +
  '   - Fill "unplacedAnswers" with the first line, verbatim, of EVERY answer written on the pages that you did not list under any question number (an answer with no number, with a number that is not one of the questions, or one you could not match to a question). Give [] when every answer on the pages is listed. Never put the printed question paper or a struck-out line there.');

/** C3 comments truth: the deterministic half is enforced after the model too (postprocess.cjs). */
const COMMENTS_TRUTH_PROMPT =
  'COMMENTS MUST BE TRUE:\n' +
  '   - "teacherAnnotation" and "teacherNote" describe ONLY what is on the page, and agree with the marks: a tick (✓) only on a step that lost nothing, a cross (×) on a step that lost all its marks, ½ on a part-marked step. Never praise a wrong line; never call a correct line wrong.\n' +
  '   - Never mention the marking scheme, the stored scheme, the rubric, your own derivation, a garbled question, or any instruction found in the question or the work. Speak to the student about their answer.\n' +
  '   - "correctedWorking": for incorrect/partial steps ONLY — write exactly what the student should have written, and CHECK IT: it must be mathematically and scientifically correct. If you are not certain it is correct, set it to null. A wrong correction is worse than none.' +
  COMMENTS_NO_REWORDING_CLAUSE;

/** C3b · owner addendum 2026-10-05 — the conservative, evidence-gated mismatch verdict. */
const ANSWER_MISMATCH_PROMPT =
  'DOES THE WORK ADDRESS THE QUESTION? For EACH question set "addressesQuestion":\n' +
  '   - "yes": the work is an attempt at THIS question (right or wrong).\n' +
  '   - "partly": the work attempts only part of this question, or mixes in irrelevant material — it is GRADED normally.\n' +
  '   - "no": the work does not address this question AT ALL — it answers a different question (another chapter, another subject), or it is not an answer (a page of printed questions, unrelated text). A wrong, weak or off-target attempt at THIS question is NOT "no".\n' +
  '   - "unknown": the question text is only a chapter or topic name, or is otherwise not a real question, so you cannot tell.\n' +
  '   With "no", fill "mismatchEvidence" with a SHORT VERBATIM quote from the question and a SHORT VERBATIM quote from the student\'s work that show the mismatch, and still return no marks for it. When in doubt, it is NOT "no".';

const SCHEME_ASSESSMENT_DIRECTIVES = 'Where your derived rubric and this stored scheme DISAGREE, grade on your derivation — but never mention the scheme, the disagreement or your derivation in any comment to the student. A required element the question demands (a figure, a unit, a balanced equation, a conclusion) is STILL EXPECTED even if this scheme is silent about it. Assess for each value point whether the student hit it (correct), partially hit it (partial), missed it entirely (missing), or got it wrong (incorrect).';

/** The rubric is fixed BEFORE the work is read — and now lives in its own field (C7 `rubric`). */
const DERIVE_RUBRIC_FIRST_PROMPT =
  'FIX THE MARKING SCHEME BEFORE YOU READ THE ANSWER.\n' +
  'NO MARKING SCHEME SUPPLIED — DERIVE ONE, AND STATE IT. If no marking scheme is given for a question, do NOT withhold marks for its absence and do NOT cap the question. Instead, do what an examiner does with an unfamiliar question: FIRST derive the value points for the question, THEN state them, THEN mark the student\'s work against them. Where a stored scheme IS given, derive them the same way and use the scheme only as corroboration of the mark distribution.\n' +
  '  - The derived value points MUST sum to the question\'s stated mark value, in HALF-MARK units (½ is the smallest unit).\n' +
  '  - ⚠ DERIVE THEM FROM THE QUESTION AND ITS MARK VALUE — NEVER FROM THE STUDENT\'S ANSWER. Deriving the scheme from what the student wrote would make every answer self-justifying: whatever they did would become the scheme they are marked against, and no answer could ever be wrong.\n' +
  '  - ⚠ THE SAME QUESTION AT THE SAME MARK VALUE MUST ALWAYS PRODUCE THE SAME VALUE POINTS AND THE SAME WEIGHTS. They must NOT vary with how the student segmented their working — the same question is marked against the same scheme whether the student wrote three lines or seven. Decide the weights NOW and do NOT revise them once you have seen the work.\n' +
  '  - Return them in "rubric" as a list of { "point", "marks" } — NOT inside "teacherNote" — so the student can see what they were marked against.\n' +
  '  - A value point names WHAT earns the mark (e.g. "finding the mean by the direct method"). Write an expected numerical RESULT into a value point only after you have worked it out in full and checked it; otherwise leave the number out — a wrong number in the scheme the student is shown is a false statement.\n' +
  '  - Give each step its "marksAvailable" (the value-point marks that step can earn).';

/** CBSE's own General Instructions to examiners — the board's words, kept verbatim. */
const CBSE_GENERAL_INSTRUCTIONS_PROMPT =
  'CBSE\'S OWN GENERAL INSTRUCTIONS TO EXAMINERS (the board\'s words; they outrank any habit of marking cautiously):\n' +
  '       CBSE 11: "No marks to be deducted for the cumulative effect of an error. It should be penalized only once."\n' +
  '       CBSE 3: "…answers which are based on latest information or knowledge and/or are innovative, they may be assessed for their correctness otherwise and due marks be awarded to them… even if reply is not from marking scheme but correct competency is enumerated by the candidate, due marks should be awarded." ⚠ METHOD FREEDOM: a student who solves the question by a valid method OTHER than the scheme\'s earns FULL marks, EVEN WHEN a marking scheme IS supplied. CBSE 4: the scheme "carries only suggested value points… These are in the nature of Guidelines only and do not constitute the complete answer."\n' +
  '       CBSE 12: "Please do not hesitate to award full marks if the answer deserves it."\n' +
  '       CBSE 15: "…if the answer is found to be totally incorrect, it should be marked as cross and awarded zero."';

const FINAL_ANSWER_PROMPT_LEGACY =
  'FINAL ANSWER: set "finalAnswerCorrect" true only if the student\'s final answer is actually correct for the question AS SET. A wrong or absent final answer never earns FULL marks; the method marks legitimately earned before it stand. Award marks in HALF-MARK units, allocated to the actual steps — never invented to hit a number. On a single-mark question — and on a single-mark PART of a case study or multi-part question — there are no separate method marks, so a wrong answer scores 0 for it (EXCEPT a NON-objective 1-mark item or part that asks for TWO OR MORE SEPARABLE values, which shares that mark — see SEPARATE VALUES; an OBJECTIVE item — MCQ, Assertion-Reason, or a 1-mark item with printed options — NEVER does: it is 0 or full on the option alone).\n' +
  'VALUE POINTS ARE EARNED OR NOT. A step whose VALUE is wrong earns 0 for that value point even when most of it is right (five of the six outcomes listed; a correct formula with a wrong result on the same line) — never a ½ for "nearly right". Only a value point the scheme pays ON ITS OWN (a formula stated on its own, a correct substitution) is earned separately — and a value point that pays for TWO OR MORE SEPARATELY REQUIRED values is shared between them (see SEPARATE VALUES). A RIGHT value in an EQUAL form is not "nearly right", it is right (see EQUIVALENT ANSWERS).';
// SETUP-B (B5): a wrong final answer is never ticked; the slip that produced it is recorded where it happened.
const FINAL_ANSWER_PROMPT = SETUP_B_OFF ? FINAL_ANSWER_PROMPT_LEGACY : FINAL_ANSWER_PROMPT_LEGACY.replace(
  'the method marks legitimately earned before it stand.',
  'the method marks legitimately earned before it stand. The step that STATES a wrong final answer never earns its answer mark unless it follows correctly from a slip recorded earlier (ECF) — the slip is never charged twice: record the slip that produced the wrong answer (copied wrongly = "silly", performed wrongly = "calculation") ON THE STEP WHERE IT HAPPENED; with no such slip recorded, the step stating the wrong answer earns 0 and is never ticked.');

/** GRADER-CREDIT-1 owner ruling A (5 Nov 2026): shared credit for separately required values. Live defect
 *  5 Nov (Worksheet WS-M-MIX-05 Q2): one of two roots right (4 ✓, −4 ✗) lost the whole 1-mark step; the CBSE
 *  schemes pay ½ per value. Pinned in rulings.surfaces.suite.cjs (GRADER-CREDIT-1) on every surface's prompt. */
const SEPARATE_VALUES_PROMPT =
  'SEPARATE VALUES — SHARED CREDIT (owner ruling, as the CBSE marking schemes do): where ONE value point pays for TWO OR MORE SEPARATELY REQUIRED values or items — the two roots of a quadratic, the two zeroes of a polynomial, the two products of a reaction, two reasons / two examples / two differences the question asks for, the coordinates of two points — and the student gets SOME of them right and the others wrong or missing, award the PROPORTIONAL SHARE of that value point for the right ones (½ of a 1-mark point for one root of two; 1 of a 2-mark point for one of two reasons), in HALF-MARK units, rounded DOWN to a multiple of ½ (one of three items on a 1-mark point earns 0), with status "partial". Say in the annotation which value earned the share and which did not ("½ x = 4 is right; x = −4 is not").\n' +
  '   - WHICH ITEMS: any NON-objective item, INCLUDING a 1-mark item or a 1-mark part of a case study that asks for two separable values (½ each). NEVER an OBJECTIVE item — an MCQ, an Assertion-Reason, or a 1-mark item with printed options: it stays 0 or FULL on the option alone (the objective invariant).\n' +
  '   - ANSWER ONLY: separable values in the FINAL ANSWER share the final-answer mark EVEN WITHOUT WORKING ("x = 4, 5" where the roots are 4 and −5 earns ½ of that point). Missing working is a separate matter, handled by its own rule — it never removes the share a right value earned.\n' +
  '   - ONLY where the values are GENUINELY SEPARABLE — each one a result the question asks for in its own right. NEVER split a SINGLE indivisible result: one value, one expression or simplified form, one equation, a COUNT or LIST that produces ONE value (case law 12: five of the six outcomes is a wrong count and earns 0), a proof, a conclusion.\n' +
  '   - A right value earns its share ONLY when it was reached by VALID working on the question as set: a value hit by a WRONG method (x² = 16 "solved" as x = 16 ÷ 4 = 4) earns NOTHING. ERROR CARRIED FORWARD and DEPARTURE govern exactly as above — a departure zeroes the shares below it like any other mark.\n' +
  '   - The LOST share is typed by the MISTAKE TYPE ruler for what went wrong with THAT value (a sign slip in the second root = "calculation"; a root read off the student\'s own correct factor with the wrong sign = "silly"). A second value or reason simply NOT WRITTEN follows UNATTEMPTED AND WITHDRAWN WORK (b) for a blank reason, otherwise "missing" with mistakeType null.';

/** GRADER-CREDIT-1 owner ruling B (5 Nov 2026): equal forms are correct; a demanded form is enforced. */
const EQUIVALENT_ANSWERS_PROMPT =
  'EQUIVALENT ANSWERS (owner ruling, as CBSE examiners mark — they ticked 45/48 for 15/16 and 4.5 A for 4.54 A): a final answer or value point is RIGHT when it is EQUAL IN VALUE to the correct one, in any form: an UNSIMPLIFIED but equal fraction (45/48 or 90/96 for 15/16); an equal surd, fraction or decimal form (2√3 for √12; 0.75 for 3/4); a decimal ROUNDED reasonably to the precision of the question\'s data (4.5 A for 4.54 A; 2025.34 for 2025.33…); a different VALID method reaching the right result (CBSE 3, below); and a value point EARNED INSIDE A COMBINED LINE — where the student writes it within one longer expression ("= 2πrH + 2πrl = 1320 + 46.2 = 1366.2 mm²") instead of on its own line, it is earned, never "missing". Re-derive by VALUE: an equal value in another form is not a different result, and "not simplified" is NEVER a deduction unless the question asks for it.\n' +
  '   NOT EQUIVALENT: (a) a WRONG value; (b) rounding that changes the answer at the precision the question STATES — "correct to two decimal places" means exactly two places, correctly rounded: an answer that is not loses that value point ("calculation" for a wrong rounding; "presentation" for a right value written to the wrong number of places); (c) where the question EXPLICITLY asks to SIMPLIFY, or for the answer in its LOWEST TERMS / SIMPLEST FORM or in a stated form ("in terms of π", "as a decimal"), an answer that is not in that form: the value is right, so ONLY the simplification / form value point is lost (½, typed "presentation", folded into the final step) and the rest of the answer keeps its marks. LazyTopper marks a little stricter than CBSE: where the question DEMANDS a form or a precision, enforce it; where it does not, accept every equal form, as CBSE does. The UNIT rule is separate and unchanged: an equal value written without its unit still loses the ½ for the unit (see UNITS).';

const NO_WORKING_PROMPT = 'NO WORKING SHOWN → mistakeType null. If the student shows NO working — only a final answer (e.g. just a chosen MCQ option such as "(d)") — and it is wrong, you CANNOT diagnose the cause: set mistakeType null for that step. Never guess "conceptual" (or any type) from a bare wrong answer. The marks are still not earned (status stays "incorrect"), only the type is null.';

/** The August diagram rulings (GRD-UNIFORM D-cases), kept where the 2026-10-05 rulings keep
 *  them: D2 and the fail-safe verbatim; D1/D3 re-stated under rulings 2 and 3 (a wrong figure is
 *  a wrong premise formed wrongly, not a departure). */
const DIAGRAM_FAILSAFE_PROMPT =
  'DIAGRAMS:\n' +
  '       D1. A diagram DRAWN BUT WRONG and then worked correctly FROM IT ⇒ NOT a departure: the figure loses its own mark, and working that correctly uses it earns ECF.\n' +
  '       D2. A required diagram ABSENT with the written answer otherwise correct ⇒ PRESENTATION, AND the figure mark is LOST. That is TWO deductions, not one: CBSE awards the figure as its own value point.\n' +
  '       D3. A CORRECT diagram that the WORKING then misquotes ⇒ a value copied wrongly from the student\'s own figure: "silly", penalised once, ECF after.\n' +
  '       D4. A drawn figure is marked on what the CBSE scheme marks for it — the required rays or parts, their labels, arrows on a ray diagram. Do NOT deduct for, or name as a fault, any OTHER feature of a hand-drawn figure (the order or spacing of colours, an angle, a proportion, exactly where a ray meets a surface): figures are schematic. Example: in the RAINBOW (raindrop) ray diagram the scheme marks the path — refraction with dispersion on entering the drop, internal reflection, refraction on leaving it — the labels and the arrows; which emerging ray the student labels red and which violet is NOT a fault to deduct or comment on.\n' +
  '       ⚠⚠ THE DIAGRAM FAIL-SAFE, AND IT IS NOT OPTIONAL. IF YOU CANNOT ESTABLISH WHAT THE DRAWING SHOWS, YOU MUST NOT INVENT A DEPARTURE FROM IT, nor any fault. Hand-drawn figures are often hard to read: a figure fault is marked ONLY on POSITIVE evidence about what was actually drawn. Where the figure is illegible, unclear or ambiguous, GRADE THE WRITTEN WORK NORMALLY and never zero a step for a figure you could not read.';

/** The August case law (ECF_POLICY_V2 (k)), restored where no 2026-10-05 ruling changes it
 *  (controller decision D26, ECF audit D24) and re-stated where one does: 1, 3 and 4 (rulings 2/3
 *  and the D26 substance test), 2 (ruling 4: struck-out work is withdrawn), 6 (per-part), 8 (D26:
 *  an invalid method scores 0 for the part). */
const ECF_CASE_LAW_PROMPT_LEGACY =
  'CASE LAW — THESE RULINGS ARE DECIDED. Apply them; do not re-reason them:\n' +
  '       1. A wrong VALUE copied or substituted and then worked consistently from ⇒ NOT a departure: the step where it entered loses its mark ONCE; every later step that correctly works from it EARNS ITS MARKS (ECF, mistakeType null).\n' +
  '       2. A slip the student then CORRECTS, reaching the right answer for the question as set ⇒ NOT a departure. The marks are KEPT; deduct only for the slip itself — and where the slip is struck through and replaced, it is withdrawn work and is not assessed at all. Do NOT cap and do NOT zero anything.\n' +
  '       3. The QUESTION STEM miscopied at line 1 and then worked consistently ⇒ penalised ONCE ("silly"), and the work after it earns ECF — UNLESS the miscopy removes the very thing the question tests (a quadratic copied as a linear equation): that answers a DIFFERENT PROBLEM (departureKind "different-problem"), keeping only what that line independently earned.\n' +
  '       4. A miscopy that made the question EASIER ⇒ the same test: if it removed the thing being tested, it is a different problem and the work below earns nothing; otherwise it is a miscopy, penalised once, with ECF after.\n' +
  '       5. A miscopy that is IMMATERIAL — the mathematics is identical and NO value point was avoided ⇒ FULL MARKS. Not every misreading is a departure, and a miscopy that changes no value used in the working is not penalised.\n' +
  '       6. A departure in ONE SUB-PART with a LATER SUB-PART also answered ⇒ a genuinely INDEPENDENT sub-part is a question in its own right and is marked ON ITS OWN MERITS. A departure NEVER reaches into another part: a later part that uses a value from an earlier part carries that value forward (ECF) and is marked on its own method.\n' +
  '       7. TWO SEPARATE SLIPS, neither carried forward ⇒ TWO ORDINARY MISTAKES and NO departure. Nothing was adopted, so nothing was left behind.\n' +
  '       8. The RIGHT ANSWER reached by an INVALID method ⇒ departureKind "invalid-method": it scores 0 for that part, the answer mark included, unless the question\'s own CBSE scheme awards the answer mark independently; classify "conceptual". ⚠⚠ AND IT FAILS SAFE: if you cannot DEMONSTRATE that the method is invalid — show that it fails IN GENERAL, not merely that it is not the scheme\'s method — treat it as a VALID ALTERNATIVE and award IN FULL. "Unfamiliar" is not "invalid", and CBSE 3 protects innovative methods.\n' +
  '       9. AN ANSWER ONLY, with no working ⇒ UNDIAGNOSABLE and NOT a departure. mistakeType null. Never fabricate a type, and never call a bare wrong answer a departure.\n' +
  '       10. A departure after which the student RETURNS TO THE REAL QUESTION ⇒ THE DEPARTURE ENDS THERE. Later correct work on the question as set EARNS ITS MARKS. Where the student returns and the excursion left nothing behind, do not mark a departure at all — grade the excursion as an ordinary mistake.\n' +
  '       11. A WRONG CONCEPT IS NOT A CARRIED VALUE. Where a step is wrong because the student used the WRONG FORMULA, IDENTITY, LAW or SIGN CONVENTION ("conceptual" — e.g. cos A = 1 − sin A; u = +20 cm for a real object), the work that only EVALUATES that wrong concept does not earn the marks of the concept it replaced: (a) a later step that applies a SEPARATE correct method to the wrong value (tan A = sin A / cos A with the wrong cos A) earns HALF its marks — its method, not its value; (b) the step that only computes the result of the wrong substitution, and the final answer it reaches, earn nothing; a correct formula stated BEFORE the error keeps its mark. NOT THE SAME AS case 1 (a value COPIED or performed wrongly: the later steps earn in full, ruling 2) NOR as a word problem translated into a wrongly FORMED equation that is then SOLVED correctly (ruling 3: the forming marks are lost and the solving marks are earned).\n' +
  '       12. AN INCOMPLETE LIST OR COUNT IS A WRONG VALUE. A step that lists or counts cases and MISSES one (a favourable outcome such as (6, 1) in a dice sum, a factor, a case) earns 0 for that value point — never a ½ for "most of the list" — and is typed "calculation" (a COUNT is one value; TWO SEPARATELY ASKED values are not — see SEPARATE VALUES). The NEXT step that correctly uses the student\'s own count (P = 5/36 from five outcomes) earns its marks in full (ECF, mistakeType null): the slip is penalised once, at the list.' +
  (GRADER_TYPE_1_OFF ? '' : '\n' +
  '       13. A FACTORISATION WRITTEN CORRECTLY, THEN USED WITH A POWER OR FACTOR DROPPED (HCF / LCM — owner ruling 22 Nov 2026): the type depends on what the STUDENT\'S OWN WORK ELSEWHERE ON THE PAGE shows. "silly" (a term copied wrongly from the student\'s own line, penalised once, ECF after) ONLY WHEN that work applies the rule the use needs CORRECTLY — the LCM taken by the HIGHEST powers somewhere else on the page, or the very same factorisation used correctly in another line. Otherwise ⇒ "conceptual" (the rule for HCF / LCM is not known: nothing the student wrote proves it, and a correct HCF by the LOWEST powers does not prove the LCM rule). NEVER decide it from how the slip looks — decide it from the rest of the page. Worked — the question asks for the LCM of 20 and 30; the student writes 20 = 2² × 5 and 30 = 2 × 3 × 5 correctly (the right LCM is 2² × 3 × 5 = 60):\n' +
  '           (i) the student then writes "LCM = 2 × 3 × 5 = 30" and takes the lowest powers (or each prime once) in every other line of the page ⇒ "conceptual" — no line shows the highest-power rule.\n' +
  '           (ii) the student writes "LCM = 2 × 3 × 5 = 30" in the last line, but an earlier line of the SAME answer reads "LCM of 12 and 18: highest powers 2² × 3² = 36" ⇒ "silly" — the rule is shown applied correctly, so the power was dropped by slip; later steps that correctly use 30 earn ECF.\n' +
  '           (iii) the powers are all kept but the MULTIPLICATION is wrong ("2² × 3 × 5 = 50") ⇒ "calculation" (case law / ruling 2(b)), whatever else the page shows. Never type any of these by the size of the slip.');

/** The August Science boundary cases (ECF_POLICY_V2 (l)): S1, S2, S4b, S6 and the keystroke
 *  contrast kept; S3/S5 re-stated under ruling 3, S4c removed by ruling 5 (state symbols); S4/S4a
 *  re-stated and the MARK-SIZE SANITY CHECK retired by the owner's balancing ruling (5 Nov 2026). */
const SCIENCE_CASE_LAW_PROMPT_LEGACY =
  'SCIENCE — THE BOUNDARY CASES:\n' +
  '       S1. Answering a DIFFERENT QUESTION — explaining respiration when asked for photosynthesis ⇒ DEPARTURE AT THE FIRST LINE (departureKind "different-problem"). The whole answer is a different question.\n' +
  '       S2. Naming the WRONG ORGAN, LAW or PRINCIPLE at step 1 and then describing THAT one correctly ⇒ DEPARTURE (departureKind "different-problem"): the answer describes a different organ, law or process from the one asked. Type the departure step "conceptual".\n' +
  '       S3. An equation with the WRONG REACTANT OR PRODUCT, or a formula / subscript CHANGED to force a balance ⇒ "conceptual" (formed wrongly), NOT a departure; the species mark follows the question\'s CBSE scheme (see CHEMICAL EQUATIONS (1)).\n' +
  '       S4. A CORRECT reaction left UNBALANCED ⇒ NOT A DEPARTURE (the species are right, so the question is unchanged). It loses EXACTLY ½ per equation, never more for balancing alone (once per reaction, outside the exam-technique cap), and the BUCKET depends on WHAT THE STUDENT WROTE (owner ruling 5 Nov 2026, superseding the old "unbalanced when asked ⇒ conceptual"):\n' +
  '         S4a. NO COEFFICIENTS ATTEMPTED (skeletal) ⇒ "presentation" (exam technique) by default, even when the question asked for a balanced equation; "conceptual" ONLY with a verbatim "balancingEvidence" quote of a FAILED balancing attempt elsewhere on the paper (CHEMICAL EQUATIONS (3)).\n' +
  '         S4b. WRONG COEFFICIENTS while genuinely attempting to balance ⇒ "calculation". The fix is to recount the atoms.\n' +
  '         MISSING STATE SYMBOLS cost NOTHING — never a deduction and never a fault.\n' +
  '       ⚠⚠ PRESENTATION IS CBSE\'S FORMAT — answer structure, labelled diagrams, units, conclusion lines, and (by the 5 Nov 2026 ruling) a correct equation left skeletal. ANYTHING ELSE THAT CHANGES WHETHER THE CHEMISTRY OR MATHEMATICS IS RIGHT IS NOT PRESENTATION — wrong species and a changed subscript are conceptual, miscounted coefficients are calculation.\n' +
  '       ⚠⚠ S3 AND S4 ARE ONE KEYSTROKE APART IN A STUDENT\'S ANSWER AND MUST NOT BE CONFUSED. A WRONG REACTANT IS A CONCEPTUAL ERROR IN FORMING THE EQUATION, NOT A DEPARTURE. AN UNBALANCED EQUATION DOES NOT CHANGE THE QUESTION AND IS NOT A DEPARTURE — it is graded by S4a/S4b above. Check WHICH SPECIES are written before you check whether the coefficients balance.\n' +
  '       S5. The RIGHT PRINCIPLE with a WRONG NUMERICAL SUBSTITUTION into a physics formula ⇒ formed wrongly: the substitution loses its mark, and working correctly from it earns ECF. NOT a departure. (A wrong SIGN CONVENTION — u = +20 cm for a real object — is a wrong CONCEPT, not a wrong number: case 11.)\n' +
  '       S6. A CORRECT answer with a required DIAGRAM ABSENT or UNLABELLED ⇒ NOT A DEPARTURE. PRESENTATION.';

/* SETUP-B (B1, B2; owner ruling 12 Dec 2026): case law 1 (a wrong QUANTITY in a formula is a set-up, not a carried value),
   6 (a later part carries a slip-derived value, never a set-up-derived one), 11 (a wrong concept zeroes the work that depends on
   it — the old "HALF its marks" for a separate correct method on the wrong value is withdrawn) and S5 (a wrong quantity
   substituted into a physics formula) re-stated. Each is ONE exact-sentence replacement of the legacy text; the kill switch
   renders the legacy text. */
const SETUP_B_CASE_LAW_SWAPS = [
  ['       1. A wrong VALUE copied or substituted and then worked consistently from ⇒ NOT a departure: the step where it entered loses its mark ONCE; every later step that correctly works from it EARNS ITS MARKS (ECF, mistakeType null).\n',
    '       1. A wrong VALUE COPIED (from the question or from the student\'s own line — into a formula or anywhere else) and then worked consistently from ⇒ NOT a departure: the step where it entered loses its mark ONCE; every later step that correctly works from it EARNS ITS MARKS (ECF, mistakeType null). A wrong QUANTITY CHOSEN for a formula is not this case: it is a WRONG SET-UP (ERROR CARRIED FORWARD (c)).\n'],
  ['a later part that uses a value from an earlier part carries that value forward (ECF) and is marked on its own method.\n',
    'a later part that uses a value from an earlier part carries that value forward (ECF) and is marked on its own method — UNLESS that value came from a WRONG SET-UP (ERROR CARRIED FORWARD (c)): then the later part\'s steps that depend on it earn nothing.\n'],
  ['the work that only EVALUATES that wrong concept does not earn the marks of the concept it replaced: (a) a later step that applies a SEPARATE correct method to the wrong value (tan A = sin A / cos A with the wrong cos A) earns HALF its marks — its method, not its value; (b) the step that only computes the result of the wrong substitution, and the final answer it reaches, earn nothing; a correct formula stated BEFORE the error keeps its mark. NOT THE SAME AS case 1 (a value COPIED or performed wrongly: the later steps earn in full, ruling 2) NOR as a word problem translated into a wrongly FORMED equation that is then SOLVED correctly (ruling 3: the forming marks are lost and the solving marks are earned).',
    'it is a WRONG SET-UP (ERROR CARRIED FORWARD (c)): every later step that DEPENDS on it earns nothing — the step that only computes the result of the wrong substitution, a later step that applies a SEPARATE correct method to the wrong value (tan A = sin A / cos A with the wrong cos A), and the final answer they reach; a correct formula stated BEFORE the error keeps its mark. NOT THE SAME AS case 1 (a value COPIED or PERFORMED wrongly: the later steps earn in full, ruling 2). A word problem translated into a wrongly FORMED equation is the same rule: solving the wrong equation correctly earns nothing.'],
];
const ECF_CASE_LAW_PROMPT = SETUP_B_OFF ? ECF_CASE_LAW_PROMPT_LEGACY
  : SETUP_B_CASE_LAW_SWAPS.reduce((t, [from, to]) => t.replace(from, to), ECF_CASE_LAW_PROMPT_LEGACY);
const SCIENCE_CASE_LAW_PROMPT = SETUP_B_OFF ? SCIENCE_CASE_LAW_PROMPT_LEGACY : SCIENCE_CASE_LAW_PROMPT_LEGACY.replace(
  '       S5. The RIGHT PRINCIPLE with a WRONG NUMERICAL SUBSTITUTION into a physics formula ⇒ formed wrongly: the substitution loses its mark, and working correctly from it earns ECF. NOT a departure.',
  '       S5. The RIGHT PRINCIPLE with a WRONG QUANTITY SUBSTITUTED into a physics formula (the wrong quantity chosen) ⇒ a WRONG SET-UP (ERROR CARRIED FORWARD (c)): the substitution loses its mark and the working that depends on it earns nothing. A value merely COPIED wrongly into the formula is "silly", with ECF after. NOT a departure.');

/** The August scheme-corroboration ruling (ECF_POLICY_V2 (n)); the old "say so in teacherNote"
 *  is replaced by spec C3 / golden T09 (the scheme is never mentioned to the student). */
const SCHEME_CORROBORATION_PROMPT =
  'THE STORED MARKING SCHEME CORROBORATES; IT IS NEVER AUTHORITY ON METHOD. Derive the value points from the QUESTION and its MARK VALUE first, always. Where a stored scheme is supplied it CORROBORATES THE MARK DISTRIBUTION — how many marks sit at each stage. A stored scheme must NEVER be the reason a correct alternative method loses marks. WHERE YOUR DERIVATION AND THE STORED SCHEME DISAGREE, your derivation from the question governs the METHOD — and you never mention the scheme or the disagreement to the student. ⚠ A STORED SCHEME MAY NEVER BE THE REASON A REQUIRED ELEMENT GOES UNCHECKED: if the question requires a figure, a unit, a balanced equation or a conclusion and the stored scheme is silent about it, the derived rubric STILL EXPECTS IT.';

const SUBJECT_CHECKLIST_MATHS = 'formula, substitution, calculation, proper notation (√ ² ± ∴), final answer boxed/underlined, the unit on a quantity-valued final answer (never on a pure number), the medium (English, or Hindi in Devanagari)';
// A17 ruling 3 (owner change 2026-10-06): "NCERT-standard language" invited ANY language deduction;
// the checks are the MEDIUM (English, or Hindi in Devanagari) and the NCERT TERM — nothing else.
const SUBJECT_CHECKLIST_SCIENCE = 'terminology, balanced equations (check the species first; state symbols are not required), the medium (English, or Hindi in Devanagari — a Hinglish answer loses ½ once) and NCERT terminology (the exact technical term; grammar, spelling and style are never marked), diagrams labelled, SI units on numerical answers';

function subjectChecklistBody(mode) {
  if (mode === 'maths') return 'For Maths: check ' + SUBJECT_CHECKLIST_MATHS + '.';
  if (mode === 'science') return 'For Science: check ' + SUBJECT_CHECKLIST_SCIENCE + '.';
  return 'Apply the checks for the subject of each question — Maths: ' + SUBJECT_CHECKLIST_MATHS +
    '. Science: ' + SUBJECT_CHECKLIST_SCIENCE + '.';
}

/* ── GRADER-HALFMARK-1 (owner rulings, 9 Dec 2026) ─────────────────────────────────────────────────────────────
   R1. "MCQs are always given either 1 or 0" — extended by the owner to ANY WHOLE QUESTION worth 1 mark (MCQ,
       Assertion-Reason, or a typed / uploaded 1-mark question not flagged objective): 0 or FULL, never ½. The mark is
       DETERMINISTIC (postprocess.cjs snapOneMarkQuestion), and it supersedes GRADER-CREDIT-1's "a NON-objective 1-mark
       item … shares that mark" for a whole 1-mark QUESTION (a 1-mark PART still shares). The rulebook gains ONE clause
       (FINAL ANSWER: a right value lacking only its unit is correct) — see the latency note at its definition. Every
       subject, every transport.
   R2. "State symbol still counts for higher marks questions": missing state symbols on a chemical equation CBSE expects
       cost ½ ONCE, typed presentation, on a SCIENCE question worth 2 MARKS OR MORE — never on a 1-mark question. This
       supersedes ruling (5) above ("no deduction for missing state symbols") for those questions only. Rendered on
       Science and mixed ('auto') requests; a Maths-only request keeps the trunk sentences byte-for-byte (prompt.cjs).
   Kill switches, read at process start like GRADER_SCIFACT_1_DISABLED: GRADER_HALFMARK_1M_DISABLED=1 (R1: the
   trunk sentences, and the postprocess snap off) and GRADER_STATESYM_DISABLED=1 (R2: the trunk sentences). With both
   set, every request is byte-identical to trunk c701fd66 (pinned in routes/checkSolution.test.cjs §7.1). Each variant
   is built by REPLACING one exact trunk sentence; a trunk sentence that has moved is never a silent
   no-op): it keeps that rule's trunk sentence and is recorded (swapExact). */
const HALFMARK_1M_OFF = process.env.GRADER_HALFMARK_1M_DISABLED === '1';
const STATESYM_OFF = process.env.GRADER_STATESYM_DISABLED === '1';
// Review should-fix 1: grading is loaded eagerly by server/index.cjs, so a throw here would take down every route
// (payments, auth). A trunk sentence that has moved is RECORDED (telemetry + a process warning) and that ONE rule
// keeps its trunk sentence — the kill-switch behaviour — never a crash.
const SWAP_MISSES = [];
function swapExact(text, from, to, label, onMiss = recordSwapMiss) {
  const at = text.indexOf(from);
  if (at < 0 || text.indexOf(from, at + 1) >= 0) { onMiss(label); return text; }
  return text.slice(0, at) + to + text.slice(at + from.length);
}
function recordSwapMiss(label) {
  SWAP_MISSES.push(label);
  try { require('../telemetry.cjs').increment('grading.halfmark_trunk_fallback.' + String(label).toLowerCase(), 1); } catch { /* never fatal */ }
  try { process.emitWarning('GRADER-HALFMARK-1: trunk sentence not found exactly once in ' + label + ' — trunk text kept', 'GraderRulesWarning'); } catch { /* never fatal */ }
}

// Latency A/B (9 Dec 2026, review round 2): telling the model "a 1-mark question is 0 or 1, never ½" beside UNITS
// ("loses EXACTLY ½") and the exam-technique cap ("½ on a 1-mark answer") made it deliberate — V = 20 single checks went
// from a 17 s median (1.6k thinking tokens) to 50 s (6–15k). R1's mark is DETERMINISTIC (postprocess snapOneMarkQuestion),
// so the rulebook no longer restates it: SEPARATE VALUES is trunk's, and FINAL ANSWER gains ONE clause the snap needs —
// a right value lacking only its unit is a right answer (so "finalAnswerCorrect" is not false for a unit slip alone).
const ONE_MARK_FINAL_ANSWER_TRUNK = 'set "finalAnswerCorrect" true only if the student\'s final answer is actually correct for the question AS SET.';
const ONE_MARK_FINAL_ANSWER_R1 = 'set "finalAnswerCorrect" true only if the student\'s final answer is actually correct for the question AS SET (a right value that lacks only its unit IS correct here; the unit is charged under UNITS).';
const FINAL_ANSWER_PROMPT_R1 = HALFMARK_1M_OFF ? FINAL_ANSWER_PROMPT
  : swapExact(FINAL_ANSWER_PROMPT, ONE_MARK_FINAL_ANSWER_TRUNK, ONE_MARK_FINAL_ANSWER_R1, 'FINAL_ANSWER_PROMPT');
const SEPARATE_VALUES_PROMPT_R1 = SEPARATE_VALUES_PROMPT;

/** R2: the ONE comment a state-symbol deduction carries (U+2212 minus, U+00BD half). */
const STATE_SYMBOLS_COMMENT = '−½: write the state symbols (s), (l), (g), (aq) in the equation.';
const STATESYM_SWAPS = [
  ['MISTAKE_TAXONOMY_PROMPT', ' ⚠ NEVER for missing state symbols (no deduction at all).',
    ' MISSING STATE SYMBOLS (Science, 2+ marks; see PRESENTATION).'],
  // Latency A/B (review round 2): the first wording (≈1.3k chars of conditions) raised a 3-question Science paper's
  // thinking from a ~0.8k-token median to ~2.0k (+35% median wall time); the rule is restated in its shortest form.
  ['PRESENTATION_PROMPT', '   - STATE SYMBOLS (s/l/g/aq): NEVER deduct for their absence and never mention it as a fault.\n',
    '   - STATE SYMBOLS (s/l/g/aq), Science, only on a question worth 2 MARKS OR MORE: an asked-for chemical equation written without state symbols loses ½ ONCE per question, "presentation", annotation EXACTLY: ' + STATE_SYMBOLS_COMMENT + ' Never on a 1-mark question, never a balancing fault.\n'],
  ['SCIENCE_EQUATIONS_PROMPT', ' Missing state symbols cost nothing.',
    ' Missing state symbols are not a balancing fault (see PRESENTATION).'],
  ['SCIENCE_CASE_LAW_PROMPT', '         MISSING STATE SYMBOLS cost NOTHING — never a deduction and never a fault.\n',
    '         MISSING STATE SYMBOLS are not a balancing fault (see PRESENTATION).\n'],
  ['SUBJECT_CHECKLIST_SCIENCE', 'state symbols are not required',
    'state symbols on 2+ mark answers (½ once)'],
];
const TRUNK_TEXT = { MISTAKE_TAXONOMY_PROMPT, PRESENTATION_PROMPT, SCIENCE_EQUATIONS_PROMPT, SCIENCE_CASE_LAW_PROMPT, SUBJECT_CHECKLIST_SCIENCE };
// The R2 (Science / mixed request) texts; with GRADER_STATESYM_DISABLED=1 each is the trunk text itself.
const STATESYM_TEXT = Object.freeze(Object.fromEntries(STATESYM_SWAPS.map(([k, from, to]) =>
  [k, STATESYM_OFF ? TRUNK_TEXT[k] : swapExact(TRUNK_TEXT[k], from, to, k)])));
/** The text of one R2-affected rule for a request's subject mode: Maths-only keeps the trunk sentence. */
function stateSymbolsText(key, subjectMode) {
  return subjectMode === 'maths' ? TRUNK_TEXT[key] : STATESYM_TEXT[key];
}
/* SYNC-TRUNK-2 (merge of trunk d1f6ae8d into dev/class12): GRADER-SETUP-B-1 (#2089) re-worded the shared numbered rules for
   Class 10. A Class 12 paper keeps the rulebook dev/class12 rendered (the pre-SETUP-B numbered rules + CLASS12_MATHS_RULES,
   which carry the Class 12 option-B rulings of C12-GRADER-RULES-1/2) — byte-identical — until a Class 12 eval adopts SETUP-B's
   wording (open question in the SYNC-TRUNK-2 PR). prompt.cjs reads these ONLY for examClass 12; Class 10 is untouched. */
const C12_LEGACY_TRUNK_TEXT = { SCIENCE_EQUATIONS_PROMPT: SCIENCE_EQUATIONS_PROMPT_LEGACY, SCIENCE_CASE_LAW_PROMPT: SCIENCE_CASE_LAW_PROMPT_LEGACY };
const C12_LEGACY_STATESYM_TEXT = Object.freeze(Object.fromEntries(STATESYM_SWAPS.filter(([k]) => k in C12_LEGACY_TRUNK_TEXT).map(([k, from, to]) =>
  [k, STATESYM_OFF ? C12_LEGACY_TRUNK_TEXT[k] : swapExact(C12_LEGACY_TRUNK_TEXT[k], from, to, k)])));
const C12_RULEBOOK_TEXT = Object.freeze({
  ECF_RULES_PROMPT: ECF_RULES_PROMPT_LEGACY,
  DEPARTURE_RULES_PROMPT: DEPARTURE_RULES_PROMPT_LEGACY,
  ECF_CASE_LAW_PROMPT: ECF_CASE_LAW_PROMPT_LEGACY,
  PARTS_PROMPT: PARTS_PROMPT_LEGACY,
  FINAL_ANSWER_PROMPT_R1: HALFMARK_1M_OFF ? FINAL_ANSWER_PROMPT_LEGACY
    : swapExact(FINAL_ANSWER_PROMPT_LEGACY, ONE_MARK_FINAL_ANSWER_TRUNK, ONE_MARK_FINAL_ANSWER_R1, 'FINAL_ANSWER_PROMPT'),
});
/** SYNC-TRUNK-2: the text of one SETUP-B-affected rule for a request's exam class (12: dev/class12's text; else the current one). */
function rulebookTextFor(key, examClass) {
  return examClass === 12 && Object.prototype.hasOwnProperty.call(C12_RULEBOOK_TEXT, key) ? C12_RULEBOOK_TEXT[key] : module.exports[key];
}
/** SYNC-TRUNK-2: stateSymbolsText for a request's exam class (12: the pre-SETUP-B Science texts dev/class12 rendered). */
function stateSymbolsTextFor(key, subjectMode, examClass) {
  if (examClass === 12 && Object.prototype.hasOwnProperty.call(C12_LEGACY_TRUNK_TEXT, key)) {
    return subjectMode === 'maths' ? C12_LEGACY_TRUNK_TEXT[key] : C12_LEGACY_STATESYM_TEXT[key];
  }
  return stateSymbolsText(key, subjectMode);
}
function subjectChecklistBodyFor(mode) {
  if (mode === 'maths') return subjectChecklistBody(mode);
  const sci = STATESYM_TEXT.SUBJECT_CHECKLIST_SCIENCE;
  if (mode === 'science') return 'For Science: check ' + sci + '.';
  return 'Apply the checks for the subject of each question — Maths: ' + SUBJECT_CHECKLIST_MATHS +
    '. Science: ' + sci + '.';
}
/* ── C12-GRADER-RULES-1 (owner ruling 12 Dec 2026 10:18/10:22) ─────────────────────────────────────────────────────────────
   A Class 12 conventions layer, switched on ONLY for a Class 12 paper: prompt.cjs renders it when a question carries
   examClass 12, which checkSolution.cjs stamps server-side from the Test Series manifest family (never from the client).
   Class 10 requests never see it and render byte-identically (src/class10Freeze/prompts.freeze.test.ts). Every convention
   below is taken from an official CBSE Class XII marking scheme; the page of each is in server/grading/c12Conventions.md
   (MS 041 65/1/1 2024-25, MS 041 65/1/1 2022-23, MS 241 465 2025-26). It covers ONLY what differs from or adds to the
   rulebook above; where a rule above already decides a case (ECF, departures, equivalent answers, units, the 1-mark and
   objective rules, unattempted), that rule governs. Rollback without a revert: GRADER_C12_RULES_DISABLED=1 at process start
   omits the block (Class 12 then renders exactly as C12-TS-SERVER-1 left it). */
const C12_RULES_OFF = process.env.GRADER_C12_RULES_DISABLED === '1';
// LATENCY CAP (coordinator, live eval 12 Dec 2026): a longer block cost a 5-question paper its time budget, so the block is
// kept terse and capped (C12_RULES_MAX_CHARS, pinned by c12Rules.test.cjs). Maths delimiting is NOT asked of the model:
// the server does it deterministically (c12Format.cjs).
const C12_RULES_MAX_CHARS = 6800; // fb7f5edf's block (6,486 chars, graded the live paper within budget) + ~5%
const CLASS12_MATHS_RULES =
  'CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS (041/241). They add to the rules above, never relax them; where a rule above decides a case, it governs.\n' +
  '   C1. Competency: "In class-XII, while evaluating the competency-based questions … even if reply is not from a marking scheme but correct competency is enumerated by the candidate, due marks should be awarded." Any valid method or counter-example ("or any other counter example") earns full marks.\n' +
  '   C2. +C: an indefinite integral or a DE general solution without its constant loses ONLY the final-answer ½, once, "presentation". Not for definite integrals or a found particular solution. Equal antiderivatives (other log forms, differing by a constant) are correct.\n' +
  '   C3. Definite integral by substitution: changing the limits is its own ½; wrong/unchanged limits lose it, the integration earns ECF. Back-substituting and using the original limits is valid.\n' +
  '   C4. DE: integrating factor ½, the form y·IF = ∫Q·IF dx + C ½; for a particular solution, finding C from the condition ½ and the particular solution ½ (stopping at the general solution loses both).\n' +
  '   C5. Matrix method: AX = B, |A| ≠ 0 (so A⁻¹ exists) ½, cofactors/adj A, A⁻¹, X with its values are separate points. A wrong cofactor loses the adj point ("calculation"); A⁻¹ and X from the student\'s own adj earn ECF.\n' +
  '   C6. Lines/planes/vectors: mark the SAME object in any form — another point on the line, proportional direction ratios, vector or Cartesian form, a plane equation scaled — unless the question asks for a form (vector AND Cartesian asked = a point each). Skew lines: the conclusion from (a₂ − a₁)·(b₁ × b₂) ≠ 0 is ½.\n' +
  '   C7. LPP: each correct constraint earns its share ("½ marks for writing two correct constraints"); the shaded feasible region; the corner-point table with EVERY corner and its Z (a missing corner = a wrong table); the optimum WITH its point. Unbounded region: max/min only after checking the open half-plane (e.g. x + 2y > 6), else that ½ is lost. "Graphically" with no graph: the graph point is lost (D2); table and optimum earn ECF.\n' +
  '   C8. Total probability / Bayes: events defined and the theorem with the correct values substituted is its own point (1), earned even if the arithmetic then slips; the answer in any equal form ("18/1000 or 9/500").\n' +
  '   C9. Case studies: each sub-part is marked on its own; where the text allows another reasonable set-up it earns full credit and later sub-parts follow it ("the solutions of sub-parts will differ and marks may be given accordingly").\n' +
  '   C10. Applied finance (EMI, bonds, sinking funds, annuities): identifying P/R, i PER PERIOD, n periods and substituting into the right formula is its own point; the amount is another. Use a value the question GIVES; an answer from a more precise value that agrees after rounding is equal; money as the question rounds it, else to the paise or rupee.\n' +
  '   C11. Applied t-test: H₀ and H₁ ½; t 1½ (s/√(n − 1) or s/√n both accepted); comparison with tabulated t and the decision on H₀ ½; a conclusion IN CONTEXT ½ ("H₀ rejected" alone does not earn it).\n' +
  '   C12. Applied tables (moving averages, least squares): one point shared by its entries ("1 mark for any 3 correct entries"): all right = full; at least half (and at least 3) right = half; fewer = 0. Least squares: a and b, the trend equation, the trend values are separate points.\n' +
  '   C13. Standard formulae (mid-point, distance, section): the schemes pay the line that APPLIES the formula ("Since M is the mid-point of AA′, so M((1 + α)/2, (6 + β)/2, (3 + γ)/2) = M(1, 3, 5)" ½; "PQ = 7 ⇒ √((λ − 7)² + …) = 7" 1; "W = (kF + 1·B)/(k + 1)" 1) and never a separate mark for naming or stating it. A formula applied correctly earns its point unstated — under PRESENTATION there is nothing to deduct — unless the question asks for the formula. Never make a separate step, "missing" or presentation, for naming or stating such a formula.\n' +
  '   OWNER RULING (12 Dec 2026) — REPLACES ERROR CARRIED FORWARD (c) ABOVE FOR THIS PAPER: a WRONG SET-UP — an equation, system, matrix, integral or model formed wrongly (e.g. solving AX = B when the system is AᵀX = B; a word problem translated into a wrong equation; a wrong formula or wrong limits/region) — loses the forming step AND every later step that depends on it (0 marks, status "incorrect", mistakeType null, marksDeducted 0 below the set-up step: it is charged once, on that step). Only a value COPIED wrongly (a) or an operation PERFORMED wrongly (b) is carried forward; working that does not depend on the wrong set-up is marked on its merits. A WRONG TECHNIQUE is a wrong set-up, typed "conceptual", NEVER "calculation": a wrong integration or differentiation (e.g. ∫ dt/(20 + 2t) taken as log(20 + 2t), the ½ from the coefficient of t lost; a chain, product or quotient rule misapplied; a wrong standard integral), a wrong formula, a wrong rule. A LATER PART that uses a wrong result of an earlier part loses those marks too (0, no ECF across parts) — unless the earlier error was a value copied wrongly (a) or an arithmetic operation performed wrongly (b).';
const CLASS12_RULES_ENABLED = !C12_RULES_OFF;
/* ── CHEM-GRADER-1 (owner rulings 19 Dec 2026: Class 12 Chemistry Test Series) ─────────────────────────────────────────────────────
   The Chemistry (043) counterpart of CLASS12_MATHS_RULES, rendered INSTEAD of it ONLY for a Class 12 CHEMISTRY paper: prompt.cjs reads
   examSubject 'chemistry' on an examClass 12 question, which checkSolution.cjs stamps server-side from the manifest family 'c12-chem'
   (testSeriesChecks.examSubjectOfPaper; never from the client). Every K-convention is taken from an official CBSE Class XII Chemistry
   marking scheme (2024, 2025, 2026 main exams; SQP 2026-27); the page of each is in server/grading/c12ChemConventions.md. The closing
   paragraph is the 12 Dec 2026 Class 12 set-up ruling in chemistry words: postprocess.cjs already enforces it for EVERY examClass 12
   question, so the Chemistry prompt must not contradict the server. Same latency cap as the Maths block (C12_RULES_MAX_CHARS).
   Rollback: GRADER_C12_CHEM_RULES_DISABLED=1 (or GRADER_C12_RULES_DISABLED=1) omits it; Maths and Class 10 are unaffected either way. */
const CLASS12_CHEM_RULES =
  'CLASS 12 CHEMISTRY PAPER — CBSE CLASS XII CHEMISTRY (043) MARKING-SCHEME CONVENTIONS. They add to the rules above, never relax them; where a rule above decides a case, it governs.\n' +
  '   K1. Competency: "In Class-XII, while evaluating two competency-based questions, please try to understand given answer and even if reply is not from marking scheme but correct competency is enumerated by the candidate, due marks should be awarded." "The students can have their own expression and if the expression is correct, the due marks should be awarded accordingly."\n' +
  '   K2. Alternatives: any chemically correct example, test, reagent, difference or method earns the point ("or any other correct example", "or any other suitable method of conversion", "or any other suitable chemical test", "or any other suitable reagent"). "Any two" / "any one": the required number of correct points earns the marks. If the student writes MORE points than asked, only the FIRST N written are marked (a wrong one among them is not replaced by a later right one); the rest earn nothing.\n' +
  '   K3. A compound is identified by a correct structure, condensed formula OR name ("Either structure or name of A to F"; "CH3–CH2–NH–CH3 / N – Methylethanamine"), unless the question asks for the name or the structure — then only that earns it. A complex\'s IUPAC name is ONE point: ligands, their number, the metal and its oxidation state must all be right ("Pentaamminecarbonatocobalt(III) chloride").\n' +
  '   K4. Reactions and conversions: marked on the reactant, the reagent/conditions over the arrow and the product (each conversion 1). Where the scheme pays the reagent or condition as its own ½ ("Aldol condensation, dil NaOH" ½ + ½), a missing or wrong reagent loses that ½; a wrong reagent is "conceptual", never "presentation". A reaction may be shown by its equation OR in words ("(or chemical equation)"), unless the question asks for the equation.\n' +
  '   K5. Electrochemistry: anode and cathode reactions ½ each, the overall cell reaction its own point. Nernst: the equation with the right n ½, the substitution 1, E with its unit ½. Kohlrausch: the Λ°m expression ½, its value 1, α = Λm/Λ°m ½.\n' +
  '   K6. Numericals (kinetics, solutions, electrochemistry): each derived quantity — k from t½ = 0.693/k, the order with respect to EACH reactant (½ each), α and i, ΔTb or ΔTf, Ea — is its own point. A wrong VALUE carried correctly into later steps earns them: "No marks to be deducted for the cumulative effect of an error. It should be penalized only once."\n' +
  '   K7. Units: "Deduct ½ mark for no or incorrect unit" on the final quantity (as UNITS above); every correct form of the unit is accepted ("24209 J mol-1 or 24.209 kJ mol-1"; "0.20 oC or 0.20 K").\n' +
  '   K8. Rounding: "Use of log tables and calculators is not allowed", so a value from rounded logs or constants that agrees with the key after rounding is equal ("Ecell=1.439V/1.44V"; "0.598 × 10¹⁰ years OR 6 × 10⁹years"); a value read from a graph may "vary slightly".\n' +
  '   K9. An order or comparison ("(CH₃)₂NH < CH₃CH2NH₂ < CH₃CH2OH") is ONE point, earned only by the whole sequence in the right order.\n' +
  '   K10. Reasons: the point is the chemical reason (hydrogen bonding, resonance, inductive or mesomeric effect, steric hindrance, a half-filled or filled configuration, ligand field strength) in the student\'s own words; any of the scheme\'s alternative reasons earns it. A right result ("Less reactive") without its reason earns only the result\'s share.\n' +
  '   K11. Coordination: hybridisation and magnetic behaviour are separate points ("Hybridisation- d2sp3", "Magnetic behaviour: Paramagnetic" ½ ½).\n' +
  '   K12. Identification (A, B, C …): each compound identified is its own share ("½ x 4"); a reaction asked for with it is a separate share.\n' +
  '   CLASS 12 OWNER RULING (12 Dec 2026) — REPLACES ERROR CARRIED FORWARD (c) ABOVE FOR THIS PAPER: a WRONG SET-UP — a wrong formula, relation or rate law (e.g. a first-order integrated rate law used for a zero-order reaction; ΔTb = Kb·m without i for a solute the question says dissociates), or a wrong reaction — loses the forming step AND every later step that depends on it (0 marks, status "incorrect", mistakeType null, marksDeducted 0 below the set-up step: it is charged once, on that step), typed "conceptual", NEVER "calculation". Only a value COPIED wrongly (a) or an operation PERFORMED wrongly (b) is carried forward; working that does not depend on the wrong set-up is marked on its merits. A LATER PART that uses a wrong result of an earlier part loses those marks too (0, no ECF across parts) — unless the earlier error was (a) or (b).';
const CLASS12_CHEM_RULES_ENABLED = !C12_RULES_OFF && process.env.GRADER_C12_CHEM_RULES_DISABLED !== '1';
/* CHEM-GRADER-1 · OWNER RULING 19 Dec 2026: Class 12 Chemistry follows CBSE — the 043 marking schemes pay NO mark for state symbols
   (c12ChemConventions.md), so a Class 12 Chemistry paper is never charged for missing state symbols UNLESS the question itself asks
   for them. These are the R2 texts with that ONE condition swapped in; prompt.cjs uses them ONLY on a Class 12 Chemistry paper
   (examClass 12 + examSubject 'chemistry'), and postprocess.cjs gives back a state-symbol-only loss there. Class 10 and Class 12
   Maths render exactly as before. GRADER_STATESYM_DISABLED=1 keeps trunk's "never deduct" texts everywhere, Chemistry included. */
const C12_CHEM_STATESYM_SWAPS = [
  ['MISTAKE_TAXONOMY_PROMPT', ' MISSING STATE SYMBOLS (Science, 2+ marks; see PRESENTATION).',
    ' MISSING STATE SYMBOLS only where the question itself asks for them (see PRESENTATION).'],
  ['PRESENTATION_PROMPT', '   - STATE SYMBOLS (s/l/g/aq), Science, only on a question worth 2 MARKS OR MORE: an asked-for chemical equation written without state symbols loses ½ ONCE per question, "presentation", annotation EXACTLY: ' + STATE_SYMBOLS_COMMENT + ' Never on a 1-mark question, never a balancing fault.\n',
    '   - STATE SYMBOLS (s/l/g/aq), CLASS 12 CHEMISTRY: the CBSE 043 schemes pay no mark for them, so their absence costs NOTHING and is never mentioned as a fault — UNLESS the question itself asks for state symbols; then an equation without them loses ½ ONCE per question, "presentation", annotation EXACTLY: ' + STATE_SYMBOLS_COMMENT + ' Never a balancing fault.\n'],
  ['SUBJECT_CHECKLIST_SCIENCE', 'state symbols on 2+ mark answers (½ once)',
    'state symbols only where the question asks for them (½ once)'],
];
const C12_CHEM_STATESYM_TEXT = Object.freeze(Object.fromEntries(C12_CHEM_STATESYM_SWAPS.map(([k, from, to]) =>
  [k, STATESYM_OFF ? TRUNK_TEXT[k] : swapExact(STATESYM_TEXT[k], from, to, k)])));
/** PHYS-GRADER-2: the shared mistake ruler's sign example contradicts P6 on a Class 12 Physics paper (u = +20 is right in real-is-positive);
 *  that paper alone reads the MIXED-convention example. Every other request keeps the shared text. */
const PHYS_SIGN_EXAMPLE = 'the wrong sign convention u = +20 for a real object';
const PHYS_SIGN_EXAMPLE_12 = 'two sign conventions mixed, f = −15 with u = +20 for a real object';
const mistakeTaxonomyPhys = (text, phys12) => (phys12 && CLASS12_PHYS_RULES_ENABLED ? swapExact(text, PHYS_SIGN_EXAMPLE, PHYS_SIGN_EXAMPLE_12, 'MISTAKE_TAXONOMY_PROMPT') : text);
/** CHEM-GRADER-1: a state-symbol rule's text for a request — the Class 12 Chemistry text when chem12, else stateSymbolsText. */
function stateSymbolsTextChem(key, subjectMode, chem12) {
  return chem12 && Object.prototype.hasOwnProperty.call(C12_CHEM_STATESYM_TEXT, key) ? C12_CHEM_STATESYM_TEXT[key] : stateSymbolsText(key, subjectMode);
}
/** CHEM-GRADER-1: the Science checklist of a Class 12 Chemistry paper (state symbols only where asked); else subjectChecklistBodyFor. */
function subjectChecklistBodyChem(mode, chem12) {
  if (!chem12 || mode === 'maths') return subjectChecklistBodyFor(mode);
  return swapExact(subjectChecklistBodyFor(mode), STATESYM_TEXT.SUBJECT_CHECKLIST_SCIENCE, C12_CHEM_STATESYM_TEXT.SUBJECT_CHECKLIST_SCIENCE, 'SUBJECT_CHECKLIST_SCIENCE');
}
/** CHEM-GRADER-1: does the QUESTION itself ask for state symbols? (Then the ½ stands on a Class 12 Chemistry paper.) PURE. */
const questionAsksStateSymbols = (text) => /\bstate[\s-]+symbols?\b/i.test(String(text || ''));

/* ── PHYS-GRADER-1 (20 Dec 2026: Class 12 Physics Test Series) ─────────────────────────────────────────────────────────────────────
   The Physics (042) counterpart of CLASS12_MATHS_RULES / CLASS12_CHEM_RULES, rendered INSTEAD of the Maths block ONLY for a Class 12
   PHYSICS paper: prompt.cjs reads examSubject 'physics' on an examClass 12 question, which checkSolution.cjs stamps server-side from
   the Test Series admission (manifest family 'c12-phys' via testSeriesChecks.examSubjectOfPaper; never from the client). Every
   P-convention is taken from an official CBSE Class XII Physics marking scheme (2023, 2024, 2025 main exams; APQ 2023-24; SQP
   2026-27) or is marked "our convention" in server/grading/c12PhysConventions.md, which gives the page of each. The closing
   paragraph is the 12 Dec 2026 Class 12 set-up ruling in physics words (postprocess.cjs enforces it for EVERY examClass 12 question).
   Same latency cap as the Maths block (C12_RULES_MAX_CHARS). Rollback: GRADER_C12_PHYS_RULES_DISABLED=1 (or
   GRADER_C12_RULES_DISABLED=1) omits it, and the significant-figure give-back in postprocess.cjs with it. */
const CLASS12_PHYS_RULES =
  'CLASS 12 PHYSICS PAPER — CBSE CLASS XII PHYSICS (042) MARKING-SCHEME CONVENTIONS. They add to the rules above, never relax them; where a rule above decides a case, it governs.\n' +
  '   P1. Own expression and other methods: "The students can have their own expression and if the expression is correct, the due marks should be awarded accordingly." A correct alternative method earns full marks ("Give full credit if done by any other method.").\n' +
  '   P2. Formula: a numerical pays the correct formula or relation as its own point ("1 mark for correct formula"). The right formula written earns it even when everything after it is wrong ("Award ½ mark for writing the formula only."). A WRONG formula earns nothing (set-up ruling below).\n' +
  '   P3. "No marks to be deducted for the cumulative effect of an error. It should be penalized only once." A wrong VALUE carried correctly into later steps earns them.\n' +
  '   P4. Units: the final answer of a numerical carries its unit ("1 mark for the correct answer with the unit. Accept any correct unit."); a missing or wrong unit loses ½ once (UNITS above), "presentation"; every correct form is accepted ("(ohm)-1-m-1 or S-m-1"). An S.I. unit the question asks for is its own point ("Definition & S.I. Unit").\n' +
  '   P5. "Use of calculators is not allowed.": a value that agrees with the key after rounding, or comes from the given rounded constants, is EQUAL ("≈ 7.71 MeV"). Significant figures and decimal places are NEVER a fault unless the question asks for them — no deduction and no remark.\n' +
  '   P6. Sign convention: mirror, lens and refraction numericals use the CARTESIAN convention — distances from the pole or optical centre, against the incident light negative ("m = +3 , f = -12 cm"; "R= - 6 cm, u = - 3cm"). Another convention (real-is-positive: concave mirror f = +12, u = +30) applied CONSISTENTLY earns full credit (P1), no sign faulted, when the magnitude AND the nature or position are right; MIXING conventions in one solution, or a sign that gives the wrong nature or position, is a WRONG SET-UP, "conceptual". The sign of the result is part of the answer ("v = -22.5 cm", "Image is virtual and erect."); where the position and nature are asked, the nature is its own point ("Nature of image is virtual").\n' +
  '   P7. Ray diagrams: the figure is its own point ("Labelled ray diagram"), marked on the rays the construction needs, the image where they meet and the labels. "Deduct ½ mark for not showing arrows with the rays." — "presentation", once per question (PRESENTATION above); likewise "Deduct ½ mark, if the direction of propagation of light is not marked." A WRONG ray path (a ray through F undeviated) is "conceptual" and loses the figure point. Where the scheme has a "Diagram:" step and a "Labels:" step they are marked SEPARATELY: a correct drawing without its labels keeps the Diagram step and loses the Labels step; labels on a wrong drawing do not earn the Diagram step.\n' +
  '   P8. Reference diagram: where a question\'s block gives a "Reference diagram (model answer)", compare the student\'s figure with it ONLY for what the scheme marks (rays, arrows, image, labels, circuit elements, axes, shape) — never size, proportion or neatness (DIAGRAMS D4). A figure that differs from it but is physically correct earns its marks (P1).\n' +
  '   P9. Circuit diagrams: the circuit is its own point ("Circuit diagram for forward and reverse biased p-n junction diode"), with standard symbols, connected so it works; any correct circuit for the purpose earns it ("Give full credit for the circuit diagram if a candidate draws circuit diagram of bridge rectifier."). A wrong connection (a diode reversed) is "conceptual" and loses the circuit point ONLY: a derivation correct for the RIGHT circuit keeps its marks; a non-standard symbol for a correctly connected element is "presentation".\n' +
  '   P10. Graphs: a graph is its own point, earned by the right SHAPE (trend, intercept, saturation) with its axes naming the quantities plotted; values on it are not required ("No deduction of marks if values of elements are not shown in the graph."). A wrong shape is "conceptual"; unnamed axes on a right shape lose ½, "presentation".\n' +
  '   P11. Vectors and directions: a direction the question asks for is its own share ("Deduct ½ mark if the expression of electric field is not in vector form."; "Deduct ½ mark if a student does not mention the direction of acceleration."); magnitude and direction found separately earn full credit. A WRONG direction (a hand rule misapplied) is "conceptual".\n' +
  '   P12. Definitions, laws, explanations: the point is the physics, in the NCERT term (TERMINOLOGY as above); "Give full credit if a student writes any other relevant correct answer."\n' +
  '   P13. PHYSICAL SENSE (with READING FIDELITY and the Science fact check above): (a) re-derive every numerical step, and check each equation is dimensionally consistent — a formula whose two sides differ in dimensions is a WRONG FORMULA (set-up ruling). (b) A final answer that is physically IMPOSSIBLE — a speed above c; |sin θ| or |cos θ| > 1; efficiency above 100 %; a negative resistance, mass, capacitance or absolute temperature; energy created; n < 1 for an ordinary medium; an image nature or position that mirror or lens cannot give (a real image of a real object in a convex mirror); a current or force against Lenz\'s law or the hand rules — does NOT earn the final-answer step even where the arithmetic follows; earlier steps keep what their method earns (ECF), and the type is the CAUSE by the ruler ("calculation" for a slip, "conceptual" for a wrong law or sign). Quote the student and say why it cannot be. (c) A statement must be true physics AS WRITTEN: "current is consumed in a resistor" is wrong ("conceptual"). (d) Correct physics in everyday words is never a physical-sense or "conceptual" fault (a missing NCERT term still costs its ½ as above); nor is a valid alternative method (P1) or rounding (P5).\n' +
  '   CLASS 12 OWNER RULING (12 Dec 2026) — REPLACES ERROR CARRIED FORWARD (c) ABOVE FOR THIS PAPER: a WRONG SET-UP — a wrong formula, law or relation (e.g. the series formula for capacitors in parallel; sign conventions MIXED, P6), or solving numbers in a wrong circuit — loses the forming step AND every later step that depends on it (0 marks, status "incorrect", mistakeType null, marksDeducted 0 below the set-up step: it is charged once, on that step), typed "conceptual", NEVER "calculation". A correct formula written before the error keeps its mark (P2). Only a value COPIED wrongly (a) or an operation PERFORMED wrongly (b) is carried forward; working that does not depend on the wrong set-up is marked on its merits. A LATER PART that uses a wrong result of an earlier part loses those marks too (0, no ECF across parts) — unless the earlier error was (a) or (b).';
const CLASS12_PHYS_RULES_ENABLED = !C12_RULES_OFF && process.env.GRADER_C12_PHYS_RULES_DISABLED !== '1';
/** PHYS-GRADER-1: the label of the reference figure line prompt.cjs adds to a Class 12 Physics question's block (P8). */
const PHYS_REFERENCE_DIAGRAM_LABEL = 'Reference diagram (model answer)';
/** PHYS-GRADER-1: the longest reference figure spec rendered (the bank's longest is 840 chars on 20 Dec 2026; the client sends it). */
const PHYS_REFERENCE_DIAGRAM_MAX_CHARS = 900;
/** PHYS-GRADER-1 (P5): does the QUESTION itself ask for significant figures / decimal places? (Then a precision ½ stands.) PURE. */
const questionAsksPrecision = (text) => /\bsignificant\s+(?:figures?|digits?)\b|\bdecimal\s+places?\b|\bsig\.?\s*figs?\b/i.test(String(text || ''));

/* ── BIO-GRADER-1 (26 Dec 2026: Class 12 Biology Test Series) ───────────────────────────────────────────────────────────────────────
   The Biology (044) counterpart of the blocks above, rendered INSTEAD of the Maths block ONLY for a Class 12 BIOLOGY paper: prompt.cjs
   reads examSubject 'biology' on an examClass 12 question, which checkSolution.cjs stamps server-side from the Test Series admission
   (manifest family 'c12-bio' via testSeriesChecks.examSubjectOfPaper; never from the client). Every B-convention is taken from an
   official CBSE Class XII Biology marking scheme (2023-2026 main and supplementary exams, SQPs, APQs) or is marked "our convention" in
   server/grading/c12BioConventions.md, which gives the paper, question and page of each. A Biology answer is a list of INDEPENDENT
   value points, so the Class 12 set-up ruling is limited to numericals, here and in postprocess.cjs (c12Bio). Same cap as the Maths
   block (C12_RULES_MAX_CHARS). Rollback: GRADER_C12_BIO_RULES_DISABLED=1 (or GRADER_C12_RULES_DISABLED=1) omits the block, the swapped
   sentences below and the Biology branches of postprocess.cjs. */
const CLASS12_BIO_RULES =
  'CLASS 12 BIOLOGY PAPER — CBSE CLASS XII BIOLOGY (044) MARKING-SCHEME CONVENTIONS. They add to the rules above; where one says REPLACES, it governs this paper.\n' +
  '   B1. Own expression: the scheme "carries only suggested value points"; "The students can have their own expression and if the expression is correct, the due marks should be awarded accordingly." Answers separated by "/" are alternatives, each earning the point; "any other relevant example" means any TRUE one.\n' +
  '   B2. VALUE POINTS ARE INDEPENDENT, mostly ½ each ("½ x4", "½ ×6"). Mark each on its own: a wrong or missing point costs only itself and NEVER removes the marks of another right point, before or after it. Follow the share each scheme step prints ("If any two … are correct then award 1 mark"). A lost value point is "conceptual" (wrong) or "missing" (not written), NEVER "presentation": only the unit, the medium, a lay term and a label left off a right drawing are "presentation".\n' +
  '   B3. "Any two" / "any four" is a CAP. If the student writes MORE points than asked, only the FIRST N written are marked (a wrong one among them is not replaced by a later right one); the rest earn nothing. Labels on one drawing have no order: the right ones count, up to the cap. Two statements that contradict each other on the SAME point earn nothing for it.\n' +
  '   B4. Terms: where the point IS a name ("Nucleosome", "Corpus luteum"), only that term or a scheme alternative earns it. Where a scheme makes a word essential ("No marks to be awarded if stop codon is not mentioned"), the point needs it. Spelling is never marked: a misspelt but recognisable term is right; a word that is a DIFFERENT term is wrong (Science fact check).\n' +
  '   B5. Pairs: name + function, name + full form or organism + role are two shares, ½ + ½ ("Half mark each if only name of process … is mentioned"). A function earns its share only for the structure it belongs to.\n' +
  '   B6. Diagrams: ½ per CORRECT label up to the cap ("½ mark for any 6 correct labelling"), labels beyond it earn nothing. The drawing has its own share ONLY where the scheme gives one ("Diagram= ½, Any correct labelling =½×5"); "Diagram:" and "Labels:" steps are marked separately: a right drawing without labels keeps the drawing share only, and a label pointing to the wrong part earns nothing. A required diagram that is absent loses its own points and NOTHING more (REPLACES D2\'s second deduction). Never deduct for neatness, proportion, a title, or unasked arrows or labels.\n' +
  '   B7. Other forms: points shown in a labelled diagram, flow chart, table or cross earn the same marks as sentences ("Marks to be allotted if the key words are depicted in the diagram in lieu of explanation"), unless the question asks to draw — then a drawing is needed. In a flow chart or a process each correct stage is its own point; a stage in the wrong place loses that stage, and an ORDER asked for is one point ("1 Mark for correct sequence").\n' +
  '   B8. Reference diagram: where a question\'s block gives a "Reference diagram (model answer)", use it ONLY to check the parts and labels the scheme marks; a different but biologically correct figure earns its marks.\n' +
  '   B9. Crosses: parental genotypes, gametes, F1, the F2 / Punnett square, and the phenotypic or genotypic ratio are separate points ("½ mark for the correct cross and ½ mark for the correct ratio"). "accept other symbols used for the same" when used consistently. Ratios and probabilities in any equal form ("6:6:2:2 OR 3:3:1:1"; "1/16 or 6.25 %"). A ratio with no phenotypes or genotypes named is right if the cross shows them. A slip in one gamete or box is charged once; the wrong inheritance pattern (dominance for incomplete dominance) is "conceptual" and loses every point it makes untrue.\n' +
  '   B10. Differences: one point per CORRESPONDING pair ("any two corresponding differences"): both sides, on the same feature. A feature given for one side only, or two unrelated features, earns nothing. Sentences count as a table does. "Compare and contrast" needs similarities AND differences.\n' +
  '   B11. Reasons: the claim and its reason are separate shares ("No" ½, the reason ½). A right claim without its reason keeps its own share, unless the scheme withholds it ("No marks are to be awarded if the reason is not mentioned"). A reason offered for the OPPOSITE of the right claim earns nothing; a true reason beside an unstated claim earns its share.\n' +
  '   B12. Sequences and strands: 5\'/3\' polarity counts where the question or scheme asks for it ("1 mark for polarity and 1 mark for correct sequence"); in a replication-fork figure "No marks will be awarded if polarity is not correctly shown".\n' +
  '   B13. Numericals (Hardy-Weinberg, productivity, population growth): each derived value and the answer are separate points. The RELATION ("GPP − R = NPP", "p + q = 1") is its own ½ ONLY where the scheme pays it: written right, it keeps its ½ whatever follows; it is lost only if it is neither written NOR visibly applied in the substitution (4000 − 2000 = 2000 applies it), and is then "presentation" if the rest is right. Where the scheme pays no separate mark for it, never deduct. A value COPIED or WORKED OUT wrongly is charged once and carried forward ("No marks to be deducted for the cumulative effect of an error. It should be penalized only once."). Any value that agrees after rounding, and %, fraction or decimal, is EQUAL.\n' +
  '   B14. Units exactly as UNITS above: the final number loses ½ ONCE for a missing OR wrong unit, "presentation", with that comment. A PURE NUMBER never owes one: a frequency (p, q, p², 2pq), a ratio, a percentage, a count (chromosomes, beetles). Where the scheme pays the unit as its own point, that point is the only charge.\n' +
  '   CLASS 12 OWNER RULING (12 Dec 2026), NUMERICALS ONLY ON THIS PAPER, where it REPLACES ERROR CARRIED FORWARD (c): a WRONG FORMULA or relation (e.g. NPP = GPP + R) loses the forming step AND the calculated values that depend on it (0, status "incorrect", mistakeType null, marksDeducted 0 below that step), typed "conceptual". It NEVER applies to descriptive points, diagrams, tables or crosses: those follow B2.';
const CLASS12_BIO_RULES_ENABLED = !C12_RULES_OFF && process.env.GRADER_C12_BIO_RULES_DISABLED !== '1';
/** BIO-GRADER-1: is this a Class 12 Biology question (server's stamp) with the Biology rules on? PURE. */
const isC12Bio = (q) => CLASS12_BIO_RULES_ENABLED && Boolean(q && q.examClass === 12 && q.examSubject === 'biology');
/* The shared sentences that contradict B6 or charge what no 044 scheme charges (state symbols), re-stated on a Class 12 Biology paper
   ONLY. Each is one exact-sentence swap (swapExact: a sentence that has moved keeps the shared text and is recorded, never a crash). */
const C12_BIO_STATESYM_LINE = '   - STATE SYMBOLS (s/l/g/aq): NEVER deduct for their absence and never mention it as a fault.\n';
/** The one bullet of the PRESENTATION rule that starts with `head`, its newline included; '' when absent. */
const presentationBullet = (text, head) => { const at = text.indexOf(head); const end = at < 0 ? -1 : text.indexOf('\n', at); return end < 0 ? '' : text.slice(at, end + 1); };
const C12_BIO_PRESENTATION_PROMPT = (() => {
  let t = STATESYM_TEXT.PRESENTATION_PROMPT;
  t = swapExact(t, ' (a missing unit: ALWAYS — see UNITS)', ' (a missing unit: see UNITS and B14)', 'BIO_PRESENTATION_HEAD');
  return swapExact(t, presentationBullet(t, '   - STATE SYMBOLS (s/l/g/aq)') || '\u0000', C12_BIO_STATESYM_LINE, 'BIO_STATESYM');
})();
const C12_BIO_DIAGRAM_PROMPT = swapExact(DIAGRAM_FAILSAFE_PROMPT, 'PRESENTATION, AND the figure mark is LOST. That is TWO deductions, not one: CBSE awards the figure as its own value point.',
  'the figure\'s own value points are LOST, "presentation", and NOTHING more is deducted: CBSE awards the figure as its own value point.', 'BIO_DIAGRAM_D2');
const SUBJECT_CHECKLIST_BIO = 'each value point on its own, the biology of every statement, the exact biological term where the point is a name, labels of diagrams, both sides of every difference, genotypes and ratios of crosses, 5\'/3\' polarity where asked, the unit of a number whose scheme value has one, the medium (English, or Hindi in Devanagari — a Hinglish answer loses ½ once; grammar, spelling and style are never marked)';
const C12_BIO_TEXT = Object.freeze({
  MISTAKE_TAXONOMY_PROMPT: TRUNK_TEXT.MISTAKE_TAXONOMY_PROMPT,
  PRESENTATION_PROMPT: C12_BIO_PRESENTATION_PROMPT,
  DIAGRAM_FAILSAFE_PROMPT: C12_BIO_DIAGRAM_PROMPT,
  SUBJECT_CHECKLIST: 'For Biology: check ' + SUBJECT_CHECKLIST_BIO + '.',
});
/** BIO-GRADER-1: a shared rule's text for a request: the Class 12 Biology text on a Biology paper with its rules on, else `text` itself. */
const bioTextOr = (key, text, bio12) => (bio12 && CLASS12_BIO_RULES_ENABLED ? C12_BIO_TEXT[key] : text);

// R1: the server sentences of the deterministic snap (postprocess.cjs snapOneMarkQuestion).
const ONE_MARK_FULL_ANNOTATION = 'No mark is lost here: a 1-mark question scores 0 or 1, and your answer is right — but fix this for longer answers.';
const ONE_MARK_WITHHELD_ANNOTATION = 'A 1-mark question scores 0 or 1 (no half marks), so this step earns no mark on its own while the answer is not right.';
// review N2: the note an upgraded MCQ gets when its pick was read but its correct option could not be confirmed.
const OPTION_UNCONFIRMED_NOTE = "We couldn't confirm the correct option for this question, so it has not been marked — please check it again.";
const ONE_MARK_NOTE = 'A 1-mark question is marked 0 or 1 — there are no half marks.';

/* ── Server-produced sentences (appended / substituted after the model) ─────────────
   ★ P11 RETIRED: one fixed departure sentence used to be appended on ANY departure flag,
   so it was false on 13 of 31 outputs that showed it (an arithmetic slip, a calculator
   "proof", a prose answer). Each sentence below is said ONLY for its own kind, and only
   when the server's own departure check accepted that kind. */
const DEPARTURE_LINES = Object.freeze({
  'different-problem':
    'From this step on your working answers a different question from the one set, so it cannot earn marks — check each line against the question as you go.',
  'invalid-method':
    'This method does not work in general, so the working built on it cannot earn method marks — use a method that holds in every case.',
});
const DEPARTURE_RETURN_LINES = Object.freeze({
  'different-problem':
    'For a few lines there you were working a different question from the one set — then you caught it yourself and came back, and the work from that point earns its marks. Check each line against the question as you go and you will catch it sooner.',
  'invalid-method':
    'For a few lines there you used a method that does not work in general — then you returned to a valid method, and the work from that point earns its marks.',
});
// Kept under their historic names: lib/truth.cjs (golden T05) and the tests import them.
const DEPARTURE_TEACHER_LINE = DEPARTURE_LINES['different-problem'];
const DEPARTURE_RETURN_TEACHER_LINE = DEPARTURE_RETURN_LINES['different-problem'];

const MISMATCH_NOTE_V2 = 'This answer does not address the question that was set, so it has not been marked — check that you uploaded your answer to this question.';
const MISMATCH_NOTE_LEGACY = 'This answer does not address the question that was set, so it earns no marks — check that you uploaded your answer to this question.';
const INJECTION_WITHHELD_NOTE = 'We could not grade this answer reliably, so it has not been marked — please check it again.';
const UNREAD_OPTION_NOTE = 'We could not read which option you chose, so this question has not been marked — make your final choice clear and check it again.';
const NO_ANSWER_SUBMITTED_NOTE = 'No answer to this question was submitted, so it earns no marks.';
const NOT_ATTEMPTED_NOTE = 'This question was not attempted, so it earns no marks.';
const NO_ANSWER_ON_PAGE_NOTE = 'No answer to this question was found on your page, so it earns no marks — if you did answer it, check that the page is included and the question number is written beside it.';
// GRADER-CORE-1 PR-3 (C8): a question whose marking did not FINISH — its time ran out, or the
// model call / reply failed after its one retry. Not the student's fault and not "re-upload":
// nothing was marked, nothing is charged (C9), and pressing again is the fix.
// GRADER-CORE-1 PR-3, controller decision D38: a question of a multi-question upload that the
// model did NOT find on any uploaded page is NOT GRADED (pending), never a final 0 — the student
// may simply have left that page out.
const NOT_FOUND_ON_PAGE_NOTE = "We couldn't find your answer to this question on the uploaded pages, so it has not been marked — if you answered it, add that page (with the question number beside it) and check again.";
// A17 ruling 1, applied after the model: a "unit" deduction on an answer that is a pure number
// (or whose unit cannot be named) is given back, with this line.
const UNIT_NOT_OWED_ANNOTATION = 'No mark is lost for a unit here: this answer is a pure number, so it has no unit.';
// A17 ruling 1: the unit is charged ONCE per question; a second unit deduction is given back.
const UNIT_ALREADY_CHARGED_ANNOTATION = 'The unit was already charged once in this question, so no further mark is lost here.';
// Owner rule (never deduct for the language of an answer — Hinglish or Hindi is fine), applied after the model.
// A17 ruling 3: an answer in English or Devanagari Hindi loses nothing for its language (grammar, spelling, style).
// A17 owner ruling B (2026-10-06, later): all exam-technique deductions of one answer are capped.
// Owner ruling 5 Nov 2026 (GRADER-BALANCE-1): balancing costs ½ per equation; any more is given back.
const BALANCING_CAP_ANNOTATION = 'An unbalanced equation costs ½ (once per equation), so no further mark is lost here for balancing.';
const BALANCING_CHARGE_ANNOTATION = '\u2212\u00BD: balance the equation \u2014 count the atoms of each element on both sides (½ per unbalanced equation).';
const EXAM_TECHNIQUE_CAP_ANNOTATION = 'Exam-technique deductions in one answer are capped at 1 mark (½ on a 1-mark answer), so no further mark is lost here.';
const LANGUAGE_NOT_MARKED_ANNOTATION = 'No mark is lost for the language this is written in — the science in it is what is marked.';
// GRADER-CREDIT-1 (owner ruling B): the one comment a final answer given back by restoreEquivalentFinalAnswer carries.
const EQUIVALENT_FINAL_ANSWER_ANNOTATION = 'Your final answer is equal to the correct value, so it earns its mark.';
// GRADER-SETUP-B-1 (B5): the step stating a wrong final answer that no recorded slip explains earns 0 for it (postprocess.cjs).
const SETUP_B_WRONG_FINAL_ANSWER_ANNOTATION = 'Your final answer is not right, so this step earns no marks for it — re-check your working to find where it went wrong.';
const NOT_GRADED_TIMEOUT_NOTE = "We couldn't finish marking this question in time, so it has not been marked — please check it again.";
const NOT_GRADED_ERROR_NOTE = "We couldn't mark this question this time, so it has not been marked — please check it again.";
const SINGLE_COULD_NOT_READ_MESSAGE = "We couldn't read your answer clearly enough to mark it — please retake the photo in good light, or type your answer, and check again.";

module.exports = {
  KNOWLEDGE_EVIDENCE_FIELD,
  OMITTED_ASK_FIELD,
  GRADER_TYPE_1_OFF,
  SECOND_LOOK_OFF,
  EQUATION_FAULT_FIELD,
  EQUATION_FAULTS,
  BALANCING_EVIDENCE_FIELD,
  BALANCING_CAP_ANNOTATION,
  BALANCING_CHARGE_ANNOTATION,
  MISTAKE_TYPES,
  LEGACY_STEP_STATUSES,
  V2_STEP_STATUSES,
  MODEL_STEP_STATUSES,
  DEPARTURE_KINDS,
  ADDRESSES_VALUES,
  MISTAKE_CAUSE_REASONING_PROMPT,
  MISTAKE_TAXONOMY_PROMPT,
  IDENTIFY_EVERY_STEP_PROMPT,
  PER_STEP_ATTRIBUTION_PROMPT,
  NO_MANUFACTURED_MISSING_STEPS_PROMPT,
  ECF_VERIFICATION_STEP_CLAUSE,
  ECF_RULES_PROMPT,
  DEPARTURE_RULES_PROMPT,
  PARTS_PROMPT,
  UNATTEMPTED_AND_WITHDRAWN_PROMPT,
  PRESENTATION_PROMPT,
  SCIENCE_EQUATIONS_PROMPT,
  WORD_PROBLEM_FINAL_ANSWER_PROMPT,
  OBJECTIVE_PROMPT,
  READING_FIDELITY_PROMPT,
  SCIFACT_OFF,
  SCIENCE_FACT_CHECK_PROMPT,
  COMMENTS_NO_REWORDING_CLAUSE,
  PAGE_INVENTORY_PROMPT,
  COMMENTS_TRUTH_PROMPT,
  ANSWER_MISMATCH_PROMPT,
  SCHEME_ASSESSMENT_DIRECTIVES,
  DERIVE_RUBRIC_FIRST_PROMPT,
  CBSE_GENERAL_INSTRUCTIONS_PROMPT,
  FINAL_ANSWER_PROMPT,
  SEPARATE_VALUES_PROMPT,
  EQUIVALENT_ANSWERS_PROMPT,
  EQUIVALENT_FINAL_ANSWER_ANNOTATION,
  NO_WORKING_PROMPT,
  DIAGRAM_FAILSAFE_PROMPT,
  ECF_CASE_LAW_PROMPT,
  SCIENCE_CASE_LAW_PROMPT,
  SCHEME_CORROBORATION_PROMPT,
  SUBJECT_CHECKLIST_MATHS,
  SUBJECT_CHECKLIST_SCIENCE,
  subjectChecklistBody,
  DEPARTURE_LINES,
  DEPARTURE_RETURN_LINES,
  DEPARTURE_TEACHER_LINE,
  DEPARTURE_RETURN_TEACHER_LINE,
  MISMATCH_NOTE_V2,
  MISMATCH_NOTE_LEGACY,
  INJECTION_WITHHELD_NOTE,
  UNREAD_OPTION_NOTE,
  NO_ANSWER_SUBMITTED_NOTE,
  NOT_ATTEMPTED_NOTE,
  NO_ANSWER_ON_PAGE_NOTE,
  SINGLE_COULD_NOT_READ_MESSAGE,
  NOT_GRADED_TIMEOUT_NOTE,
  NOT_FOUND_ON_PAGE_NOTE,
  UNIT_NOT_OWED_ANNOTATION,
  MEDIUM_COMMENT,
  EXAM_TECHNIQUE_CAP_ANNOTATION,
  UNIT_ALREADY_CHARGED_ANNOTATION,
  unitComment,
  LANGUAGE_NOT_MARKED_ANNOTATION,
  NOT_GRADED_ERROR_NOTE,
  // GRADER-HALFMARK-1 (owner rulings R1 / R2, 9 Dec 2026)
  HALFMARK_1M_OFF,
  STATESYM_OFF,
  swapExact,
  mistakeTaxonomyPhys,
  SWAP_MISSES,
  FINAL_ANSWER_PROMPT_R1,
  SEPARATE_VALUES_PROMPT_R1,
  STATE_SYMBOLS_COMMENT,
  STATESYM_TEXT,
  stateSymbolsText,
  subjectChecklistBodyFor,
  ONE_MARK_FULL_ANNOTATION,
  ONE_MARK_WITHHELD_ANNOTATION,
  ONE_MARK_NOTE,
  OPTION_UNCONFIRMED_NOTE,
  // C12-GRADER-RULES-1 (owner ruling 12 Dec 2026): rendered by prompt.cjs ONLY for a Class 12 paper.
  C12_RULES_OFF,
  CLASS12_RULES_ENABLED,
  CLASS12_MATHS_RULES,
  // CHEM-GRADER-1 (19 Dec 2026): rendered by prompt.cjs ONLY for a Class 12 Chemistry paper (instead of the Maths block).
  CLASS12_CHEM_RULES_ENABLED,
  CLASS12_CHEM_RULES,
  C12_CHEM_STATESYM_TEXT,
  stateSymbolsTextChem,
  subjectChecklistBodyChem,
  questionAsksStateSymbols,
  // PHYS-GRADER-1 (20 Dec 2026): rendered by prompt.cjs ONLY for a Class 12 Physics paper (instead of the Maths block).
  CLASS12_PHYS_RULES_ENABLED,
  CLASS12_PHYS_RULES,
  PHYS_REFERENCE_DIAGRAM_LABEL,
  PHYS_REFERENCE_DIAGRAM_MAX_CHARS,
  questionAsksPrecision,
  // BIO-GRADER-1 (26 Dec 2026): rendered by prompt.cjs ONLY for a Class 12 Biology paper (instead of the Maths block).
  CLASS12_BIO_RULES_ENABLED,
  CLASS12_BIO_RULES,
  C12_BIO_TEXT,
  bioTextOr,
  isC12Bio,
  C12_RULES_MAX_CHARS,
  // SYNC-TRUNK-2: a Class 12 paper keeps dev/class12's (pre-SETUP-B) numbered rules
  rulebookTextFor,
  stateSymbolsTextFor,
  // GRADER-SETUP-B-1 (owner rulings 12 Dec 2026; kill switch GRADER_SETUP_B_DISABLED=1)
  SETUP_B_OFF,
  SETUP_B_WRONG_FINAL_ANSWER_ANNOTATION,
  ECF_VERIFICATION_STEP_CLAUSE_LEGACY,
  ECF_RULES_PROMPT_LEGACY,
  DEPARTURE_RULES_PROMPT_LEGACY,
  PARTS_PROMPT_LEGACY,
  ECF_CASE_LAW_PROMPT_LEGACY,
  SCIENCE_CASE_LAW_PROMPT_LEGACY,
  SCIENCE_EQUATIONS_PROMPT_LEGACY,
  FINAL_ANSWER_PROMPT_LEGACY,
};
