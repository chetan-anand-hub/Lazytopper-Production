// Class 12 Maths — CBSE board-paper PYQs (set 65/1/1), chapter: Relations and Functions
// Source: CBSE Class XII Mathematics (041) question paper + marking scheme, set 65/1/1 (cbseacademic.nic.in).
// Transcribed from the paper page IMAGES; answers and step marks checked against the marking scheme.
// NOTATION (C12-PYQ-BANK-1): plain Unicode like Class 10 rows. Fractions a/b, (…)/(…) when compound; matrices
// [[r1c1, r1c2], [r2c1, r2c2]]; determinant det[[…]]; modulus |x|; definite integral ∫_{a}^{b} f(x) dx;
// vectors î ĵ k̂ and a⃗ (combining arrow); e^x / e^(…) for exponentials.
// ncertRef is deliberately unset (not needed for PYQs; see PR body, P7). Years present: 2026.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_RELATIONS_AND_FUNCTIONS_PYQ: CanonicalQuestion[] = [
  { id: "C12M-PYQ-2026-32a", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "Types of relations: reflexive, symmetric, transitive, equivalence", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A relation R is defined on Z, the set of integers, as R = {(x, y) : |x − y| is divisible by a prime number ‘p’, x, y ∈ Z}. Check whether R is an equivalence relation or not.",
    answer: "R is an equivalence relation.",
    solutionSteps: ["[1.5 marks] Reflexive: for x ∈ Z, |x − x| = 0 is divisible by p, so (x, x) ∈ R.", "[1.5 marks] Symmetric: if |x − y| is divisible by p then |y − x| = |x − y| is divisible by p, so (y, x) ∈ R.", "[1.5 marks] Transitive: if |x − y| and |y − z| are divisible by p then x − y and y − z are, so x − z = (x − y) + (y − z) is divisible by p; hence |x − z| is divisible by p and (x, z) ∈ R.", "[0.5 mark] R is reflexive, symmetric and transitive, so R is an equivalence relation."],
    finalAnswer: "R is an equivalence relation.",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
  { id: "C12M-PYQ-2026-32b", classLevel: "12", subject: "Maths", topicKey: "c12-math-relations-and-functions", subtopic: "One-one and onto functions", section: "D", marks: 5, format: "Long", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "A function f : R − {3/5} → R − {3/5} is defined as f(x) = (3x + 2)/(5x − 3). Show that f is one-one and onto.",
    answer: "f is one-one and onto (shown).",
    solutionSteps: ["[2.5 marks] One-one: let f(x₁) = f(x₂). Then (3x₁ + 2)/(5x₁ − 3) = (3x₂ + 2)/(5x₂ − 3) ⟹ 15x₁x₂ − 9x₁ + 10x₂ − 6 = 15x₁x₂ + 10x₁ − 9x₂ − 6 ⟹ x₁ = x₂. So f is one-one.", "[2.5 marks] Onto: let y ∈ R − {3/5} (codomain). (3x + 2)/(5x − 3) = y ⟹ x = (3y + 2)/(5y − 3), which lies in the domain. So f((3y + 2)/(5y − 3)) = y for every y, and f is onto."],
    finalAnswer: "f is one-one and onto (shown).",
    isCompetencyBased: false, pyqYear: "2026", pyqSet: "65/1/1", questionProvenance: "transcribed",
  },
];
