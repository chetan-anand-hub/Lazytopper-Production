import type { CanonicalQuestion } from '../../predictionTypes';

// TS-VERSION-1 (owner rulings 8 Dec 2026 23:07 IST and 9 Dec 2026 03:12 IST): CORRECTED copies of four rows that sit on paid Test
// Series papers. The original row stays in its own file BYTE-FOR-BYTE (a student who already sat the old paper keeps it exactly, and
// the server still checks that paper's written answers against the old text's hash). Each corrected row has its own id (`<old id>-R2`)
// and reaches students ONLY through a Test Series paper VERSION (src/lib/testSeries/paperVersionSwaps.ts):
//   - every id here is in WITHHELD_QUESTION_IDS (canonicalQuestionBank.ts, TS-VERSION-1 block), so no practice draw, pack draw or
//     seeded paper moves; the paper builders resolve a withheld pinned id from the raw bank (rawBankRows.ts), as they already do.
//   - this array is spread LAST into RAW_CANONICAL_QUESTION_BANK, so no other array's spread position moves.

export const TEST_SERIES_REVISION_ROWS: CanonicalQuestion[] = [
  // REPR-EXMPLR-7-SA-009 (TS-CT-S07-4, Q13): part (c)'s key ("generally yes, more chromosomes = more DNA") is wrong, and the stem asked
  // the student to search the internet. Corrected: the chromosome data are GIVEN (standard values), and (c) is answered correctly - the
  // DNA in a cell depends on the size of its chromosomes as well as their number, so more chromosomes need not mean more DNA.
  { id: "REPR-EXMPLR-7-SA-009-R2", subject: "Science", topicKey: "how-do-organisms-reproduce", subtopic: "Chromosome Number", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "The number of chromosomes in the body cells of some animals and plants is given below.\nAnimals: fruit fly 8, frog 26, cat 38, human 46, dog 78.\nPlants: pea 14, onion 16, rice 24, wheat 42, potato 48.\nUsing these data, answer the following.\n(a) Do larger organisms always have more chromosomes? Support your answer with an example from the data.\n(b) Can an organism with fewer chromosomes reproduce more easily than an organism with more chromosomes? Give a reason.\n(c) \"More the number of chromosomes, greater is the DNA content of a cell.\" Is this always true? Justify.",
    answer: "(a) No. Chromosome number does not depend on the size of the organism: a dog has 78 chromosomes while a human, a larger organism, has 46. (b) No. Every species has its own fixed chromosome number, which stays the same from one generation to the next; organisms with few chromosomes (fruit fly, 8) and with many (dog, 78) both reproduce successfully, so chromosome number does not decide how easily an organism reproduces. (c) Not always. Chromosomes carry the DNA of the cell, but chromosomes differ in size, so the DNA content of a cell depends on the size of its chromosomes as well as on their number. An organism with more chromosomes need not have more DNA.",
    solutionSteps: [
      "[1 mark] (a) No. Chromosome number is not related to body size: a dog has 78 chromosomes, more than a human (46), although a human is larger.",
      "[1 mark] (b) No. Each species has its own fixed chromosome number, kept constant from one generation to the next; organisms with few chromosomes (fruit fly, 8) and with many (dog, 78) both reproduce successfully, so chromosome number does not decide how easily an organism reproduces.",
      "[1 mark] (c) Not always. Chromosomes carry the DNA, but chromosomes differ in size, so the DNA content of a cell depends on the size of its chromosomes as well as on their number. An organism with more chromosomes need not have more DNA.",
    ],
    finalAnswer: "(a) No - e.g. dog 78 chromosomes, human 46. (b) No - chromosome number is fixed for each species and does not decide how easily it reproduces. (c) Not always - DNA content depends on the size of the chromosomes as well as their number.",
    ncertRef: "Exemplar Q36 (adapted: the chromosome data are given)", isCompetencyBased: true },

  // TRIG-N-EXMPLR-8-LA-001 (focus set FS-M-LA-4, Q1): the stem carried drafting text ("√(... )", "…", "[Actually prove:]"). Corrected to
  // the one statement its steps prove, with the acute-angle condition the steps use (step 4: both sides positive for 0° < θ < 90°).
  { id: "TRIG-N-EXMPLR-8-LA-001-R2", subject: "Maths", topicKey: "trigonometry", subtopic: "Trigonometric Identities", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Prove that √(sec²θ + cosec²θ) = tan θ + cot θ, where θ is an acute angle.",
    solutionSteps: [
      "[1 mark] Square the LHS: (LHS)² = sec²θ + cosec²θ = 1/cos²θ + 1/sin²θ.",
      "[1 mark] Taking LCM: (LHS)² = (sin²θ + cos²θ)/(sin²θ cos²θ) = 1/(sin²θ cos²θ), using the identity sin²θ + cos²θ = 1.",
      "[1 mark] RHS = tan θ + cot θ = sin θ/cos θ + cos θ/sin θ = (sin²θ + cos²θ)/(sin θ cos θ) = 1/(sin θ cos θ).",
      "[1 mark] So (RHS)² = 1/(sin²θ cos²θ) = (LHS)². For an acute angle θ, sin θ > 0 and cos θ > 0, so both sides are positive.",
      "[1 mark] Two positive numbers with equal squares are equal, so √(sec²θ + cosec²θ) = tan θ + cot θ. Hence proved.",
    ],
    finalAnswer: "√(sec²θ + cosec²θ) = tan θ + cot θ (both sides equal 1/(sin θ cos θ) for an acute angle θ).",
    ncertRef: "Exemplar Ch8 Ex 8.4 Q2", isCompetencyBased: true,
    strategyHint: "Reduce both sides to expressions in sin θ cos θ; everything collapses to 1/(sin θ cos θ)." },

  // TRIG-N-EXMPLR-8-AR-001 (TS-FM-M13, Q14): the Assertion said 0° ≤ A ≤ 90°, but at 0° and 90° there is no right triangle, so
  // "R explains A" was overstated (the ledger's note). Corrected: the Assertion is for every ACUTE angle, where the right-triangle
  // derivation (NCERT Ch 8 §8.4: divide AB² + BC² = AC² by AC²) is exactly the explanation. Key (A), now certain.
  { id: "TRIG-N-EXMPLR-8-AR-001-R2", subject: "Maths", topicKey: "trigonometry", subtopic: "Trigonometric Identities", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Assertion (A): For every acute angle A, sin²A + cos²A = 1.\nReason (R): In a right triangle, the square of the hypotenuse is equal to the sum of the squares of the other two sides.\nChoose the correct option.",
    options: [
      "(A) Both Assertion and Reason are true and Reason is the correct explanation of Assertion.",
      "(B) Both Assertion and Reason are true but Reason is NOT the correct explanation of Assertion.",
      "(C) Assertion is true but Reason is false.",
      "(D) Assertion is false but Reason is true."
    ],
    answer: "(A) Both Assertion and Reason are true and Reason is the correct explanation of Assertion.",
    solutionSteps: [
      "In ΔABC right-angled at B, for the acute angle A: sin A = BC/AC and cos A = AB/AC, so sin²A + cos²A = (BC² + AB²)/AC².",
      "By the Reason (Pythagoras' theorem), AB² + BC² = AC², so sin²A + cos²A = AC²/AC² = 1. Both are true and the Reason explains the Assertion. Answer: (A)"
    ],
    finalAnswer: "Option (A) — both true and Reason explains Assertion.",
    ncertRef: "Exemplar Ch8 (derived)", isCompetencyBased: true,
    strategyHint: "The Pythagorean identity in trig IS Pythagoras' theorem applied to side-ratios." },

  // HERED-EXMPLR-8-MCQ-002 (TS-FM-S16, Q13): the key said (b) self pollination. The progeny come from crossing two pink-flowered plants,
  // so the cross is cross-fertilisation - the official NCERT Exemplar key is (c). Question text and options unchanged.
  { id: "HERED-EXMPLR-8-MCQ-002-R2", subject: "Science", topicKey: "heredity", subtopic: "Monohybrid Cross", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "Two pink coloured flowers on crossing resulted in 1 red, 2 pink and 1 white flower progeny. The nature of the cross will be",
    options: ["double fertilisation", "self pollination", "cross fertilisation", "no fertilisation"],
    answer: "cross fertilisation",
    solutionSteps: ["The progeny come from crossing two pink-flowered plants: the male gamete from one plant fuses with the female gamete of the other plant. Fusion of gametes from two different plants is cross fertilisation. Answer: (C)"],
    finalAnswer: "Cross fertilisation — option (c).",
    ncertRef: "Exemplar MCQ Q2", isCompetencyBased: true },
];
