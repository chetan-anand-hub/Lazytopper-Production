# Class 12 Chemistry grading conventions — evidence (CHEM-GRADER-1, 19 Dec 2026)

The prompt text is `CLASS12_CHEM_RULES` in `server/grading/rules.cjs`. `prompt.cjs` renders it only for a Class 12 Chemistry paper,
meaning one whose questions carry `examClass: 12` and `examSubject: 'chemistry'`. `routes/checkSolution.cjs` sets both flags
server-side from the Test Series manifest family (`c12-chem`, keys `TS12C-…`, codes `C12C-CT-NN` / `C12C-FM-NN`) through
`testSeriesChecks.examSubjectOfPaper`; the client cannot set them. A Class 12 Maths paper keeps `CLASS12_MATHS_RULES` byte for
byte, and a Class 10 request never contains either block.

The marking schemes were read with pymupdf (text layer plus rendered pages; most structures and many equations are images):

| Key | Official CBSE marking scheme (staged copy) |
|---|---|
| **K26** | `043_56_1_1_English.pdf`: Senior Secondary School Examination 2026 (XIIth), Chemistry (043), Q.P. 56/1/1 |
| **K26c** | `043_56_3_1_English.pdf`: Senior Secondary School Examination 2026, Chemistry (043), Q.P. 56/3/1 |
| **K25** | `XII_043_Chemistry_MS_56_1- 1.pdf`: Marking Scheme 2024-25, Chemistry (Theory) 043, Q.P. 56/1/1 |
| **K25d** | `XII_043_Chemistry_MS_56_4_1.pdf`: Marking Scheme 2024-25, Chemistry 043, Q.P. 56/4/1 |
| **K25e** | `XII_043_Chemistry_MS_56_5_1.pdf`: Marking Scheme 2024-25, Chemistry 043, Q.P. 56/5/1 |
| **K24** | `56_1_2.pdf`: Marking Scheme 2023-24, Chemistry 043, Q.P. 56/1/2 |
| **Q27** | `2026-27/Chemistry-MS.pdf`: CBSE Sample Question Paper Marking Scheme, Chemistry (043), Class XII 2026-27 |

"p." is the PDF page number. The "Deduct ½ mark for no or incorrect unit" note was also checked across all 48 English
main-exam schemes of 2024, 2025 and 2026 staged under `5-cbse-board-papers-class-12/Chemistry/`: it is printed under the
final value of a numerical in every year (e.g. 2024 56/4/1 p.8, 2025 56/6/1 p.6, 2026 56/2/1 p.4).

| # | Convention (prompt) | Source: what the scheme shows |
|---|---|---|
| K1 | Class XII competency clause; the student's own correct expression earns the marks | K26 p.1 General Instruction 4: "In Class-XII, while evaluating two competency-based questions, please try to understand given answer and even if reply is not from marking scheme but correct competency is enumerated by the candidate, due marks should be awarded." K26 p.1 General Instruction 5: "The students can have their own expression and if the expression is correct, the due marks should be awarded accordingly." |
| K2 | "Or any other" alternatives earn the point; "any two" pays the required number of points; with more points than asked, only the first N written are marked (**our convention**, see below) | K26 p.3 Q19(b): "For example: [Co(en)3]3+ (or any other correct example)". K25 p.5 Q26: "(or any other suitable method of conversion)". K25d p.5: "(or any other suitable chemical test)". K26c p.4 Q20(b)(ii): "(Or any other )". K26c p.7: "Acidified KMnO4 (or any other suitable reagent)". K26 p.3 Q18: four reasons listed, "(Any two)", marked 1 + 1. K24 p.4 Q21: three differences listed, "(Any two)", 1 x2. K26c p.4 Q20(b)(i): "Ex. CN-1, SCN-1,NO2- (any one)" ½. |
| K3 | Name OR structure identifies a compound, unless the question asks for one of them; a complex's IUPAC name is one point | K24 p.4 Q22: products A to F, "½ x6", "(Either structure or name of A to F)". K26 p.5 Q29(b): "CH3–CH2–NH–CH3 / N – Methylethanamine" 1. K25 p.8 Q33(A)(b): "A = (CH3)2CH=CHCH3 / 2-Methylbut-2-ene" 1. K25 p.7 Q32(A)(e): "Pentaamminecarbonatocobalt(III) chloride" 1 (no split). K26 p.3 Q19(a): "(i) Diamminesilver(I) dicyanidoargentate(I)" 1. |
| K4 | A named reaction / conversion is marked on reactant, reagent or conditions, and product; where the scheme pays the reagent as its own ½, that ½ is lost if it is missing or wrong; words or an equation, unless the equation is asked for | K26 p.5 Q27(a): Reimer–Tiemann with "(i) CHCl3 + aq NaOH (ii) H+" over the arrow, 1 (rendered page; the equation is an image). Q27 p.5 Q24: "Aldol condensation, dil NaOH", "Etard Reaction, CrO2Cl2", marked "½ + ½" each. Q27 p.6 Q26(I): each conversion with its reagents over the arrows, 1. K26c p.4 Q21: "Glucose on reaction with HI forms n-hexane which confirms the presence of a straight chain (or chemical equation)." 1. |
| K5 | Electrode reactions ½ each and the overall reaction its own point; Nernst: equation ½, substitution 1, E ½ (equal rounded values); Kohlrausch expression ½, value 1, α ½ | Q27 p.4 Q21(II): "Cathode: Mg2+ + 2e- → Mg (l)" ½, "Anode: 2Cl- → Cl2 (g) + 2e-" ½. K25 p.7 Q31(B)(a): "At anode" ½, "At cathode" ½, "Overall reaction" 1. K24 p.4 Q20: Nernst equation ½, substitution 1, "= – 0·509 V" ½. K25e p.6 Q31(a)(ii): Nernst with n = 2 ½, substitution 1, "= 3.0225 V or 3.02 V" ½. K25e p.6 Q31(b)(ii): "Λ°mNH4OH = Λ°mNH4Cl + Λ°mNaOH − Λ°mNaCl" ½, "= 238.3 Scm²mol⁻¹" 1, "α = Λmᶜ/Λ°m" ½ (rendered page). |
| K6 | Each derived quantity is its own point; a wrong VALUE carried correctly earns the later steps (General Instruction 10) | K25 p.4 Q24: "t1/2 = 0.693/k" with k₁ ½, k₂ ½, Arrhenius expression ½, substitution ½, "Ea = 24209 J mol-1 or 24.209 kJ mol-1" 1. K24 p.6 Q27(a): "Order w.r.t NO = 2" ½, "Order w.r.t Br2 = 1" ½. K26 p.4 Q24 (rendered): α ½, ΔTb = i Kb m expression ½, i 1, Tb 1. K26c p.4 Q22: "k = 0.693/t½" ½, first-order expression ½, substitution 1, t 1. K26 p.2 General Instruction 10: "No marks to be deducted for the cumulative effect of an error. It should be penalized only once." |
| K7 | Unit: the final quantity without its unit, or with a wrong one, loses ½; every correct form of the unit is accepted | K25 p.4 Q24: "(Deduct ½ mark for no or incorrect unit)" under "Ea = 24209 J mol-1 or 24.209 kJ mol-1". K25 p.4 Q22: "= 0.20 oC or 0.20 K". K24 p.6 Q28: "(Deduct ½ mark for no unit or incorrect unit)". Q27 p.5 Q23: "(Correct answer and correct unit)" ½, ½. |
| K8 | No calculators or log tables: a value from rounded logs or constants that agrees with the key after rounding is equal; graph-read values may vary slightly | Q27 p.1 General Instruction 9: "Use of log tables and calculators is not allowed." K25d p.4: "Ecell=1.439V/1.44V". K26c p.4 Q22: "t = 0.598 × 10¹⁰ years OR 6 × 10⁹years". K25e p.6: "3.0225 V or 3.02 V". Q27 p.5 Q23: "(value of slope may vary slightly if different values of y2,y1, x2 and x1 are chosen)". |
| K9 | An order / comparison is one point, earned by the whole sequence | K25 p.5 Q27(a): "(CH₃)₂NH < CH₃CH2NH₂ < CH₃CH2OH" 1. K26 p.7 Q31(b)(ii): "Di-tert-butyl ketone < Acetone < Acetaldehyde" 1. K24 p.5 Q25(b): the three complexes in order, 1. |
| K10 | A reason is paid for the chemical reason in the student's own words; any of the scheme's alternative reasons earns it; a result without its reason earns only the result's share | K25 p.5 Q27(b)(ii): "Due to resonance the lone pair on nitrogen is less available for donation/ Due to +R effect lone pair of electrons is not easily available on N of -NH2 group/ Due to -R effect of carbonyl group, electron density on N atom of -NH2 group decreases." K25 p.3 Q19: "Less reactive" 1, the reason (less electrophilic carbonyl carbon / resonance) 1. Q27 p.4 Q20: "Nitro group will increase the reactivity." 1, the electron-withdrawing reason ½ + ½. |
| K11 | Hybridisation and magnetic behaviour are separate points | K26 p.6 Q30(c) OR: "Hybridisation- d2sp3", "Magnetic behaviour: Paramagnetic", "½½". K25 p.7 Q32(B)(b): "d2sp3 , diamagnetic" 1+1. |
| K12 | Identification problems: each compound is its own share; a reaction asked for with it is a separate share | K25 p.3 Q20: "(a) A = CH3CH2CN ; B= CH3CH2 CH2NH2 (b) A = C6H5N+2Cl- ; B = …" "½ x 4". K24 p.4 Q22: "½ x6". 2024 56/4/1 p.8: "(1 mark for identification of A, ½ + ½ each for identification and reaction of formation of B, C, …". |

## The Class 12 set-up ruling

The block ends with the owner's 12 Dec 2026 Class 12 ruling on a wrong set-up, re-worded with chemistry examples. It is not a
marking-scheme convention. It is rendered because `postprocess.cjs` already enforces it for every Class 12 question
(`examClass 12`, the `c12Question` / set-up dependency code of C12-GRADER-RULES-1), so a Chemistry prompt without it would
contradict the server.

**K2, extra points: "first N" is LazyTopper's convention, not a scheme instruction.** No staged Chemistry scheme says what happens
when a student writes more points than "any two" asks. A text search of all 48 English schemes for "first" finds no instruction.
The General Instructions only cover an extra QUESTION (2024 and 2025, e.g. K24 p.1: "If a student has attempted an extra question,
answer of the question deserving more marks should be retained and the other answer scored out with a note “Extra Question”."). We
mark the first N written so that a list of guesses cannot collect the marks.

## State symbols — owner ruling, 19 Dec 2026: Class 12 Chemistry follows CBSE

No staged Chemistry scheme pays a separate mark for state symbols. K26 p.4 Q23(a)(iii) prints them inside a 1-mark equation, and the
organic equations (K26 p.5 Q27) carry none. So on a Class 12 Chemistry paper, missing state symbols cost **nothing unless the question
itself asks for them**:
- **Prompt.** `rules.cjs` `C12_CHEM_STATESYM_TEXT` swaps the R2 (9 Dec 2026) sentences in MISTAKE TAXONOMY, PRESENTATION and the
  Science checklist. `prompt.cjs` uses the swapped sentences only for examClass 12 + examSubject 'chemistry'.
- **Server.** `postprocess.cjs` gives back (up to ½) a loss whose sole fault is missing state symbols, on such a question, unless its
  text names state symbols.

Class 10 Science and Class 12 Maths are unchanged.

## Read but deliberately left out

- **Both alternatives of an OR question attempted: keep the higher score** (K26 p.2 ¶17: "The system will take the higher of two
  scores and disregard the other response"). As for Maths: a grader result is the sum of its steps, so this needs a server rule.
- **Balancing.** K25-B (2025 56/B, visually impaired) p.6 prints "(Balancing may be ignored)" for the KMnO₄ / K₂Cr₂O₇
  preparations. That is one paper and one reaction, and the rulebook's balancing rule is an owner ruling ("a little STRICTER than
  a CBSE examiner"), so it is not generalised.
- **"(Unit can be ignored)"** (K24 p.6 Q27(b), the rate constant "8 L2 mol–2 s–1"; also 2024 56/1/1 p.5, 56/1/3 p.5). It is printed
  for one rate constant of a third-order reaction, not as a rule, so the UNITS rule stands.
- **"(Percentage can be ignored)"** (K25 p.3 Q17(B), the azeotrope example). One example's detail, not a convention.
- **"Award full marks if the students writes Y …"** (K26 p.5 Q28(b)) and **"Award full marks if attempted"** (2025 56/2/1 p.6). These
  are corrections for one question on one paper.

## Already covered by the rulebook (not repeated in the block)

ECF and "penalized only once" (K26 p.2 ¶10), full marks when deserved (¶11), totally incorrect = 0 (¶14), the scheme being
"suggested value points … Guidelines only" (¶5), per-part marking (¶8), and the UNITS ½. The block cites them only where a
Chemistry-specific allocation needs them.
