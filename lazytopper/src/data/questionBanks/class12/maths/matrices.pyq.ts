// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Matrices
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_MATRICES_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-2", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Remembering",
    questionText: "Which of the following cannot be the order of a row-matrix ?",
    options: ["2 × 1", "1 × 2", "1 × 1", "1 × n"],
    answer: "2 × 1",
    solutionSteps: ["[1 mark] A row-matrix has exactly one row, so its order is 1 × n; 2 × 1 has two rows (it is a column matrix), so it cannot be the order of a row-matrix. Correct option: (a)."],
    finalAnswer: "(a) 2 × 1",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-3", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "Which of the following properties is/are true for two matrices of suitable orders ? (i) (A + B)′ = A′ + B′ (ii) (A − B)′ = B′ − A′ (iii) (AB)′ = A′B′ (iv) (kAB)′ = kB′A′ (k is a scalar)",
    options: ["(i) only", "(i), (ii) and (iii)", "(i) and (ii)", "(i) and (iv)"],
    answer: "(i) and (iv)",
    solutionSteps: ["[1 mark] (i) is true. (ii) is false because (A − B)′ = A′ − B′. (iii) is false because (AB)′ = B′A′. (iv) is true because (kAB)′ = k(AB)′ = kB′A′. So (i) and (iv) are true. Correct option: (d)."],
    finalAnswer: "(d) (i) and (iv)",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-6", classLevel: "12", subject: "Maths", topicKey: "c12-math-matrices", subtopic: "Concept, notation, order, equality, types, zero/identity, transpose, symmetric and skew-symmetric", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Understanding",
    questionText: "If A and B are skew symmetric matrices of same order, then which of the following matrices is also skew symmetric ?",
    options: ["AB", "AB + BA", "(A + B)²", "A − B"],
    answer: "A − B",
    solutionSteps: ["[1 mark] A′ = −A and B′ = −B, so (A − B)′ = A′ − B′ = −A + B = −(A − B); hence A − B is skew symmetric. (AB)′ = B′A′ = BA, so AB, AB + BA and (A + B)² are not skew symmetric in general. Correct option: (d)."],
    finalAnswer: "(d) A − B",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
