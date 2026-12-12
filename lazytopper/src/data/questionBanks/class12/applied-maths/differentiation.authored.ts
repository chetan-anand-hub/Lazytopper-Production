// C12-AMATH-AUTHORED-3 (12 Dec 2026): LazyTopper-authored Class 12 Applied Mathematics (241) questions, Higher Order Derivatives (c12-amath-differentiation).
// Each row is written from scratch (own context, numbers and wording) and modelled on the official 241 bank row in `shapedFrom` /
// `modelledOn`. Reference books were used only for question TYPES; no text, numbers, story or figure is taken from them, and no
// official 241 data set is reused (guards: ./authoredOriginality.guard.test.ts, ./authoredDataOriginality.guard.test.ts).
// Every number and answer was checked with sympy (lane generator and verifier, C12-AMATH-AUTHORED-3 lane A). `variantFamily` groups
// practice variants of one template (owner ruling 11 Dec 2026, similar practice). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

/** An authored row may carry its practice-family key (not yet a CanonicalQuestion field; read by the authored guards). */
export type C12AAuthoredRow = CanonicalQuestion & { variantFamily: string };

export const C12A_DIFFERENTIATION_AUTHORED: C12AAuthoredRow[] = [
  {
    "id": "C12A-LT-DIF-001",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If y = x⁵ − 4x³, then the value of \\(\\frac{d^{2}y}{dx^{2}}\\) at x = 1 is",
    "options": [
      "4",
      "−12",
      "8",
      "−4"
    ],
    "answer": "−4",
    "solutionSteps": [
      "[1 mark] y₁ = 5x⁴ − 12x² and y₂ = 20x³ − 24x, so at x = 1, y₂ = 20 − 24 = −4. Correct option: (D)."
    ],
    "finalAnswer": "(D) −4",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-A-poly-second"
  },
  {
    "id": "C12A-LT-DIF-002",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If y = \\(e^{-2x}\\), then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "4y",
      "−2y",
      "−4y",
      "2y"
    ],
    "answer": "4y",
    "solutionSteps": [
      "[1 mark] y₁ = \\(-2e^{-2x}\\) and y₂ = \\(4e^{-2x}\\) = 4y. Correct option: (A)."
    ],
    "finalAnswer": "(A) 4y",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-A-exp-second"
  },
  {
    "id": "C12A-LT-DIF-003",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If y = log 3x, x > 0, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "−1/(3x²)",
      "1/x²",
      "−1/x²",
      "−3/x²"
    ],
    "answer": "−1/x²",
    "solutionSteps": [
      "[1 mark] log 3x = log 3 + log x, so y₁ = 1/x and y₂ = −1/x². Correct option: (C)."
    ],
    "finalAnswer": "(C) −1/x²",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-A-log-second"
  },
  {
    "id": "C12A-LT-DIF-004",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If x = t² + 1 and y = t³ − 3t, then \\(\\frac{dy}{dx}\\) at t = 2 is",
    "options": [
      "3/2",
      "4/9",
      "9",
      "9/4"
    ],
    "answer": "9/4",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dt}\\) = 3t² − 3 = 9 and \\(\\frac{dx}{dt}\\) = 2t = 4 at t = 2, so \\(\\frac{dy}{dx}\\) = 9/4. Correct option: (D)."
    ],
    "finalAnswer": "(D) 9/4",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-465-7",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-465-7",
    "variantFamily": "DIF-A-param-first"
  },
  {
    "id": "C12A-LT-DIF-005",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "For the curve x² + 3xy + y² = 11, the value of \\(\\frac{dy}{dx}\\) at the point (1, 2) is",
    "options": [
      "8/7",
      "−7/8",
      "−8/7",
      "−5/7"
    ],
    "answer": "−8/7",
    "solutionSteps": [
      "[1 mark] 2x + 3y + (3x + 2y)\\(\\frac{dy}{dx}\\) = 0 gives \\(\\frac{dy}{dx}\\) = −(2x + 3y)/(3x + 2y) = −8/7 at (1, 2). Correct option: (C)."
    ],
    "finalAnswer": "(C) −8/7",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-6",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-6",
    "variantFamily": "DIF-A-implicit-first"
  },
  {
    "id": "C12A-LT-DIF-006",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If xy = 16, then the value of \\(\\frac{d^{2}y}{dx^{2}}\\) at the point (4, 4) is",
    "options": [
      "1/2",
      "2",
      "1/4",
      "−1/2"
    ],
    "answer": "1/2",
    "solutionSteps": [
      "[1 mark] y = 16/x gives y₁ = −16/x² and y₂ = 32/x³ = 32/64 = 1/2 at x = 4. Correct option: (A)."
    ],
    "finalAnswer": "(A) 1/2",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-6",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-6",
    "variantFamily": "DIF-A-implicit-second"
  },
  {
    "id": "C12A-LT-DIF-007",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If y = \\(xe^{x}\\), then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "\\((x + 1)e^{x}\\)",
      "\\((x + 2)e^{x}\\)",
      "\\(2e^{x}\\)",
      "\\(xe^{x}\\)"
    ],
    "answer": "\\((x + 2)e^{x}\\)",
    "solutionSteps": [
      "[1 mark] y₁ = \\((x + 1)e^{x}\\) and y₂ = \\(e^{x}\\) + \\((x + 1)e^{x}\\) = \\((x + 2)e^{x}\\). Correct option: (B)."
    ],
    "finalAnswer": "(B) \\((x + 2)e^{x}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-A-product-second"
  },
  {
    "id": "C12A-LT-DIF-008",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If y = (2x + 1)⁴, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "24(2x + 1)²",
      "12(2x + 1)²",
      "48(2x + 1)²",
      "8(2x + 1)³"
    ],
    "answer": "48(2x + 1)²",
    "solutionSteps": [
      "[1 mark] y₁ = 8(2x + 1)³ and y₂ = 8 × 3(2x + 1)² × 2 = 48(2x + 1)². Correct option: (C)."
    ],
    "finalAnswer": "(C) 48(2x + 1)²",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-A-chain-second"
  },
  {
    "id": "C12A-LT-DIF-009",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = \\(e^{x^{2}}\\), then the value of \\(\\frac{d^{2}y}{dx^{2}}\\) at x = 0 is",
    "options": [
      "4",
      "2",
      "0",
      "1"
    ],
    "answer": "2",
    "solutionSteps": [
      "[1 mark] y₁ = \\(2xe^{x^{2}}\\) and y₂ = \\((2 + 4x^{2})e^{x^{2}}\\), which is 2 at x = 0. Correct option: (B)."
    ],
    "finalAnswer": "(B) 2",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-A-chain-second"
  },
  {
    "id": "C12A-LT-DIF-010",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = log(x² + 1), then the value of \\(\\frac{d^{2}y}{dx^{2}}\\) at x = 1 is",
    "options": [
      "0",
      "−1/2",
      "1",
      "1/2"
    ],
    "answer": "0",
    "solutionSteps": [
      "[1 mark] y₁ = 2x/(x² + 1) and y₂ = 2(1 − x²)/(x² + 1)², which is 0 at x = 1. Correct option: (A)."
    ],
    "finalAnswer": "(A) 0",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-A-log-second"
  },
  {
    "id": "C12A-LT-DIF-011",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If x = \\(e^{t}\\) and y = \\(te^{t}\\), then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "\\(e^{-t}\\)",
      "1 + t",
      "\\(te^{-t}\\)",
      "\\(e^{t}\\)"
    ],
    "answer": "\\(e^{-t}\\)",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = \\((1 + t)e^{t}\\)/\\(e^{t}\\) = 1 + t, so \\(\\frac{d^{2}y}{dx^{2}}\\) = 1 ÷ \\(e^{t}\\) = \\(e^{-t}\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(e^{-t}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-A-param-second"
  },
  {
    "id": "C12A-LT-DIF-012",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If x² − y² = 9, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "x/y",
      "−9/y³",
      "−x/y³",
      "9/y³"
    ],
    "answer": "−9/y³",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = x/y, so y₂ = (y − x · x/y)/y² = (y² − x²)/y³ = −9/y³. Correct option: (B)."
    ],
    "finalAnswer": "(B) −9/y³",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-6",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-6",
    "variantFamily": "DIF-A-implicit-second"
  },
  {
    "id": "C12A-LT-DIF-013",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = (x + 1)/(x − 1), x ≠ 1, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "−2/(x − 1)²",
      "−4/(x − 1)³",
      "4/(x − 1)³",
      "2/(x − 1)³"
    ],
    "answer": "4/(x − 1)³",
    "solutionSteps": [
      "[1 mark] y = 1 + 2/(x − 1), so y₁ = −2/(x − 1)² and y₂ = 4/(x − 1)³. Correct option: (C)."
    ],
    "finalAnswer": "(C) 4/(x − 1)³",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-A-rational-second"
  },
  {
    "id": "C12A-LT-DIF-014",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "The function y = \\(e^{kx}\\) satisfies \\(\\frac{d^{2}y}{dx^{2}} - \\frac{dy}{dx} - 6y = 0\\) when k is",
    "options": [
      "3 or −2",
      "6 or −1",
      "−3 or 2",
      "1 or −6"
    ],
    "answer": "3 or −2",
    "solutionSteps": [
      "[1 mark] Substituting gives \\((k^{2} - k - 6)e^{kx}\\) = 0, so (k − 3)(k + 2) = 0. Correct option: (A)."
    ],
    "finalAnswer": "(A) 3 or −2",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-A-exp-second"
  },
  {
    "id": "C12A-LT-DIF-015",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A particle moves along a straight line so that its displacement after t seconds is s = t³ − 9t² + 15t metres. Its acceleration at t = 4 s is",
    "options": [
      "−6 m/s²",
      "24 m/s²",
      "−9 m/s²",
      "6 m/s²"
    ],
    "answer": "6 m/s²",
    "solutionSteps": [
      "[1 mark] Acceleration = \\(\\frac{d^{2}s}{dt^{2}}\\) = 6t − 18 = 6 m/s² at t = 4. Correct option: (D)."
    ],
    "finalAnswer": "(D) 6 m/s²",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-motion"
  },
  {
    "id": "C12A-LT-DIF-016",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The displacement of a toy car after t seconds is s = 2t³ − 12t² + 7 metres. Its acceleration is zero when t is",
    "options": [
      "3 s",
      "2 s",
      "1 s",
      "4 s"
    ],
    "answer": "2 s",
    "solutionSteps": [
      "[1 mark] \\(\\frac{d^{2}s}{dt^{2}}\\) = 12t − 24 = 0 gives t = 2 s. Correct option: (B)."
    ],
    "finalAnswer": "(B) 2 s",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-motion"
  },
  {
    "id": "C12A-LT-DIF-017",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Understanding",
    "questionText": "A ball thrown upwards is at height h = 30t − 5t² metres after t seconds. Its acceleration throughout the flight is",
    "options": [
      "−5 m/s²",
      "−10 m/s²",
      "10 m/s²",
      "30 m/s²"
    ],
    "answer": "−10 m/s²",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dh}{dt}\\) = 30 − 10t, so \\(\\frac{d^{2}h}{dt^{2}}\\) = −10 m/s² (directed downwards). Correct option: (B)."
    ],
    "finalAnswer": "(B) −10 m/s²",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-motion"
  },
  {
    "id": "C12A-LT-DIF-018",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The total cost of producing x units of an item is C(x) = 0.5x³ − 6x² + 40x + 200 rupees. The rate at which the marginal cost changes with output, when x = 10, is",
    "options": [
      "₹ 70 per unit",
      "₹ 6 per unit",
      "₹ 18 per unit",
      "₹ 30 per unit"
    ],
    "answer": "₹ 18 per unit",
    "solutionSteps": [
      "[1 mark] MC = \\(\\frac{dC}{dx}\\) = 1.5x² − 12x + 40, so \\(\\frac{d(MC)}{dx}\\) = 3x − 12 = 18 at x = 10. Correct option: (C)."
    ],
    "finalAnswer": "(C) ₹ 18 per unit",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-cost"
  },
  {
    "id": "C12A-LT-DIF-019",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A firm's revenue from selling x units is R(x) = 50x − 0.02x³ rupees. The value of the second derivative of R when x = 10 is",
    "options": [
      "1.2",
      "44",
      "−0.6",
      "−1.2"
    ],
    "answer": "−1.2",
    "solutionSteps": [
      "[1 mark] R′(x) = 50 − 0.06x² and R″(x) = −0.12x = −1.2 at x = 10. Correct option: (D)."
    ],
    "finalAnswer": "(D) −1.2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-revenue"
  },
  {
    "id": "C12A-LT-DIF-020",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The population of a town t years from now is modelled by P(t) = 2000 + 60t² − t³. The rate at which its growth rate is changing when t = 5 is",
    "options": [
      "525 people per year per year",
      "90 people per year per year",
      "30 people per year per year",
      "150 people per year per year"
    ],
    "answer": "90 people per year per year",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dP}{dt}\\) = 120t − 3t² and \\(\\frac{d^{2}P}{dt^{2}}\\) = 120 − 6t = 90 at t = 5. Correct option: (B)."
    ],
    "finalAnswer": "(B) 90 people per year per year",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-population"
  },
  {
    "id": "C12A-LT-DIF-021",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A drone flies so that after t seconds its horizontal distance is x = 2t metres and its height is y = 12t − t² metres. The slope of its path when t = 4 is",
    "options": [
      "4",
      "1/2",
      "−2",
      "2"
    ],
    "answer": "2",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = (12 − 2t)/2 = 6 − t = 2 at t = 4. Correct option: (D)."
    ],
    "finalAnswer": "(D) 2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-path-slope"
  },
  {
    "id": "C12A-LT-DIF-022",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The price p (in ₹) and the weekly demand x of a product satisfy xp + 5x = 400. When x = 20, the rate of change of price with respect to demand is",
    "options": [
      "1",
      "−20",
      "−15/20",
      "−1"
    ],
    "answer": "−1",
    "solutionSteps": [
      "[1 mark] Differentiating, p + x\\(\\frac{dp}{dx}\\) + 5 = 0. At x = 20, p = 15, so \\(\\frac{dp}{dx}\\) = −20/20 = −1. Correct option: (D)."
    ],
    "finalAnswer": "(D) −1",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-6",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-6",
    "variantFamily": "DIF-A-demand-implicit"
  },
  {
    "id": "C12A-LT-DIF-023",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A cup of tea cools so that its temperature after t minutes is T = 25 + \\(60e^{-0.5t}\\) °C. The value of \\(\\frac{d^{2}T}{dt^{2}}\\) at t = 0 is",
    "options": [
      "15",
      "30",
      "−30",
      "−15"
    ],
    "answer": "15",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dT}{dt}\\) = \\(-30e^{-0.5t}\\) and \\(\\frac{d^{2}T}{dt^{2}}\\) = \\(15e^{-0.5t}\\) = 15 at t = 0. Correct option: (A)."
    ],
    "finalAnswer": "(A) 15",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-cooling"
  },
  {
    "id": "C12A-LT-DIF-024",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "A bacteria culture has N = \\(800e^{0.3t}\\) cells after t hours. The ratio \\(\\frac{d^{2}N}{dt^{2}}\\) : N is",
    "options": [
      "0.3",
      "0.09",
      "240",
      "0.6"
    ],
    "answer": "0.09",
    "solutionSteps": [
      "[1 mark] \\(\\frac{d^{2}N}{dt^{2}}\\) = \\(0.09 \\times 800e^{0.3t}\\) = 0.09N. Correct option: (B)."
    ],
    "finalAnswer": "(B) 0.09",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-growth"
  },
  {
    "id": "C12A-LT-DIF-025",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A company's profit from x hundred units is P(x) = −x³ + 18x² + 20x − 50 (₹ thousand). The rate of change of the marginal profit at x = 4 is",
    "options": [
      "12",
      "−12",
      "116",
      "36"
    ],
    "answer": "12",
    "solutionSteps": [
      "[1 mark] P′(x) = −3x² + 36x + 20 and P″(x) = −6x + 36 = 12 at x = 4. Correct option: (A)."
    ],
    "finalAnswer": "(A) 12",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-profit"
  },
  {
    "id": "C12A-LT-DIF-026",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "A ball is kicked so that after t seconds x = 10t and y = 20t − 5t² (in metres). The value of \\(\\frac{d^{2}y}{dx^{2}}\\) along its path is",
    "options": [
      "−5",
      "−10",
      "−1/10",
      "−1/2"
    ],
    "answer": "−1/10",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = (20 − 10t)/10 = 2 − t, so \\(\\frac{d^{2}y}{dx^{2}}\\) = (−1) ÷ 10 = −1/10. Correct option: (C)."
    ],
    "finalAnswer": "(C) −1/10",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-path-second"
  },
  {
    "id": "C12A-LT-DIF-027",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If x = 4t and y = 2t² − 3, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "1/8",
      "1",
      "1/4",
      "4"
    ],
    "answer": "1/4",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = 4t/4 = t, so \\(\\frac{d^{2}y}{dx^{2}}\\) = 1 ÷ 4 = 1/4. Correct option: (C)."
    ],
    "finalAnswer": "(C) 1/4",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2021-22-Term1-29",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2021-22-Term1-29",
    "variantFamily": "DIF-A-param-second"
  },
  {
    "id": "C12A-LT-DIF-028",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = log u and u = \\(x^{2} + 3x\\), then \\(\\frac{dy}{du}\\) at x = 1 is",
    "options": [
      "5/4",
      "1/4",
      "4",
      "1/5"
    ],
    "answer": "1/4",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{du}\\) = 1/u, and u = 1 + 3 = 4 at x = 1, so the value is 1/4. Correct option: (B)."
    ],
    "finalAnswer": "(B) 1/4",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-5",
    "variantFamily": "DIF-A-chain-first"
  },
  {
    "id": "C12A-LT-DIF-029",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = x³ log x, x > 0, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "6x log x + 3x",
      "3x² log x + x²",
      "6x log x + x",
      "6x log x + 5x"
    ],
    "answer": "6x log x + 5x",
    "solutionSteps": [
      "[1 mark] y₁ = 3x² log x + x² and y₂ = 6x log x + 3x + 2x = 6x log x + 5x. Correct option: (D)."
    ],
    "finalAnswer": "(D) 6x log x + 5x",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-A-log-second"
  },
  {
    "id": "C12A-LT-DIF-030",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If y = 1/x², x ≠ 0, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "−2/x³",
      "2/x⁴",
      "−6/x⁴",
      "6/x⁴"
    ],
    "answer": "6/x⁴",
    "solutionSteps": [
      "[1 mark] y = x⁻², so y₁ = −2x⁻³ and y₂ = 6x⁻⁴ = 6/x⁴. Correct option: (D)."
    ],
    "finalAnswer": "(D) 6/x⁴",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-A-rational-second"
  },
  {
    "id": "C12A-LT-DIF-031",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y² = 8x, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "−16/y³",
      "4/y",
      "16/y³",
      "−4/y²"
    ],
    "answer": "−16/y³",
    "solutionSteps": [
      "[1 mark] 2y\\(\\frac{dy}{dx}\\) = 8 gives \\(\\frac{dy}{dx}\\) = 4/y, so \\(\\frac{d^{2}y}{dx^{2}}\\) = −(4/y²)(4/y) = −16/y³. Correct option: (A)."
    ],
    "finalAnswer": "(A) −16/y³",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-6",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-6",
    "variantFamily": "DIF-A-implicit-second"
  },
  {
    "id": "C12A-LT-DIF-032",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If x = 3t − 1 and y = t² + t, then \\(\\frac{d^{2}y}{dx^{2}}\\) is equal to",
    "options": [
      "(2t + 1)/3",
      "2/3",
      "2/9",
      "1/9"
    ],
    "answer": "2/9",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = (2t + 1)/3, so \\(\\frac{d^{2}y}{dx^{2}}\\) = (2/3) ÷ 3 = 2/9. Correct option: (C)."
    ],
    "finalAnswer": "(C) 2/9",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2021-22-Term1-29",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2021-22-Term1-29",
    "variantFamily": "DIF-A-param-second"
  },
  {
    "id": "C12A-LT-DIF-033",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A cyclist's distance from a checkpoint after t minutes is s = 3t² − t³/3 hundred metres. The acceleration at t = 2 is",
    "options": [
      "2 hundred metres per min²",
      "8 hundred metres per min²",
      "6 hundred metres per min²",
      "4 hundred metres per min²"
    ],
    "answer": "2 hundred metres per min²",
    "solutionSteps": [
      "[1 mark] \\(\\frac{ds}{dt}\\) = 6t − t² and \\(\\frac{d^{2}s}{dt^{2}}\\) = 6 − 2t = 2 at t = 2. Correct option: (A)."
    ],
    "finalAnswer": "(A) 2 hundred metres per min²",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-motion"
  },
  {
    "id": "C12A-LT-DIF-034",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The revenue from selling x units is R(x) = 100x − x³/30 rupees. The rate at which the marginal revenue changes with output at x = 10 is",
    "options": [
      "90",
      "−2",
      "−10",
      "2"
    ],
    "answer": "−2",
    "solutionSteps": [
      "[1 mark] MR = R′(x) = 100 − x²/10, so \\(\\frac{d(MR)}{dx}\\) = −x/5 = −2 at x = 10. Correct option: (B)."
    ],
    "finalAnswer": "(B) −2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-A-revenue"
  },
  {
    "id": "C12A-LT-DIF-035",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If y = x⁴, then the value of \\(\\frac{d^{2}y}{dx^{2}}\\) at x = 1 is 12. Reason (R) : The function y = x⁴ takes its least value at x = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] A is true: y₂ = 12x² = 12 at x = 1. R is true (x⁴ ≥ 0 = y(0)), but it is about the least value, not the second derivative at x = 1. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-AR-poly"
  },
  {
    "id": "C12A-LT-DIF-036",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If xy = 1, then \\(\\frac{d^{2}y}{dx^{2}}\\) = 2/x². Reason (R) : The derivative of 1/x with respect to x is −1/x².",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] R is true. With y = 1/x, y₁ = −1/x² and y₂ = 2/x³, so A is false. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-6",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-6",
    "variantFamily": "DIF-AR-implicit"
  },
  {
    "id": "C12A-LT-DIF-037",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If y = x log x, x > 0, then \\(\\frac{d^{2}y}{dx^{2}}\\) = log x. Reason (R) : For y = x log x, \\(\\frac{dy}{dx}\\) = log x + 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] R is true by the product rule. Differentiating R again gives y₂ = 1/x, so A is false. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-AR-log"
  },
  {
    "id": "C12A-LT-DIF-038",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If y = \\(e^{2x}\\), then \\(\\frac{d^{2}y}{dx^{2}}\\) − 4y = 0. Reason (R) : \\(e^{2x}\\) > 0 for every real x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] A is true: y₂ = \\(4e^{2x}\\) = 4y. R is true, but positivity of \\(e^{2x}\\) plays no part in finding y₂. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-AR-exp"
  },
  {
    "id": "C12A-LT-DIF-039",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Understanding",
    "questionText": "Assertion (A) : If y = 1/(x + 2), then \\(\\frac{d^{2}y}{dx^{2}}\\) = 2/(x + 2)³. Reason (R) : For n > 0, the derivative of \\((x + 2)^{-n}\\) is \\(-n(x + 2)^{-n-1}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Using R with n = 1 and then n = 2: y₁ = \\(-(x + 2)^{-2}\\) and y₂ = \\(2(x + 2)^{-3}\\). Both are true and R explains A. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-AR-chain"
  },
  {
    "id": "C12A-LT-DIF-040",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If x = t³ + 1 and y = t² − 1, then \\(\\frac{dy}{dx}\\) = 2/(3t), t ≠ 0. Reason (R) : For a curve given parametrically, \\(\\frac{dy}{dx}\\) = \\(\\frac{dx}{dt}\\) ÷ \\(\\frac{dy}{dt}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] A is true: \\(\\frac{dy}{dx}\\) = 2t/(3t²) = 2/(3t). R is false: the correct form is \\(\\frac{dy}{dt}\\) ÷ \\(\\frac{dx}{dt}\\). Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-465-7",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-465-7",
    "variantFamily": "DIF-AR-param"
  },
  {
    "id": "C12A-LT-DIF-041",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If y = log 5x, x > 0, then \\(\\frac{dy}{dx}\\) = 5/x. Reason (R) : For a constant a > 0 and x > 0, log ax and log x have the same derivative.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] R is true, since log ax = log a + log x. So \\(\\frac{dy}{dx}\\) = 1/x, and A is false. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-5",
    "variantFamily": "DIF-AR-log"
  },
  {
    "id": "C12A-LT-DIF-042",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Understanding",
    "questionText": "Assertion (A) : A particle whose displacement is s = 5t² − 2t³ metres has acceleration −2 m/s² at t = 1 s. Reason (R) : Acceleration is the second derivative of displacement with respect to time.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By R, a = \\(\\frac{d^{2}s}{dt^{2}}\\) = 10 − 12t = −2 at t = 1. Both are true and R explains A. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-AR-motion"
  },
  {
    "id": "C12A-LT-DIF-043",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If y = \\(e^{x} + e^{-x}\\), then \\(\\frac{d^{2}y}{dx^{2}}\\) = y. Reason (R) : The second derivative of \\(e^{-x}\\) is \\(-e^{-x}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] A is true: y₁ = \\(e^{x} - e^{-x}\\) and y₂ = \\(e^{x} + e^{-x}\\) = y. R is false: differentiating \\(e^{-x}\\) twice gives \\(e^{-x}\\). Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-AR-exp"
  },
  {
    "id": "C12A-LT-DIF-044",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Understanding",
    "questionText": "Assertion (A) : If y = \\(e^{4x}\\), then \\(\\frac{d^{2}y}{dx^{2}}\\) = 16y. Reason (R) : For a constant k, \\(\\frac{d}{dx}\\left(e^{kx}\\right) = ke^{kx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Applying R twice: y₁ = \\(4e^{4x}\\) and y₂ = \\(16e^{4x}\\) = 16y, so A is true and R explains it. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2026-27-5",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2026-27-5",
    "variantFamily": "DIF-AR-exp"
  },
  {
    "id": "C12A-LT-DIF-045",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Understanding",
    "questionText": "Assertion (A) : If y = (3x − 1)⁵, then \\(\\frac{dy}{dx}\\) = 15(3x − 1)⁴. Reason (R) : For constants a and b, the derivative of f(ax + b) is af′(ax + b).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By R with f(u) = u⁵ and a = 3, y₁ = 3 × 5(3x − 1)⁴ = 15(3x − 1)⁴. Both are true and R explains A. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-AR-chain"
  },
  {
    "id": "C12A-LT-DIF-046",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If y = (x − 2)², then \\(\\frac{d^{2}y}{dx^{2}}\\) = 2 for every real x. Reason (R) : The function y = (x − 2)² is decreasing on (−∞, 2).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] A is true: y₁ = 2(x − 2) and y₂ = 2. R is true, since y₁ < 0 for x < 2, but it describes where y decreases, not why y₂ is constant. Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-AR-poly"
  },
  {
    "id": "C12A-LT-DIF-047",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Understanding",
    "questionText": "Assertion (A) : If y = x³ − 3x, then \\(\\frac{d^{2}y}{dx^{2}}\\) = 6x. Reason (R) : The second derivative of every cubic polynomial is a constant.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] A is true: y₁ = 3x² − 3 and y₂ = 6x. R is false: the second derivative of a cubic is linear, as here. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2025-26-3",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2025-26-3",
    "variantFamily": "DIF-AR-poly"
  },
  {
    "id": "C12A-LT-DIF-048",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A) : If x = 2t + 3 and y = t², then \\(\\frac{d^{2}y}{dx^{2}}\\) = 2. Reason (R) : For a curve given parametrically, \\(\\frac{d^{2}y}{dx^{2}}\\) = \\(\\frac{d}{dt}\\left(\\frac{dy}{dx}\\right)\\) × \\(\\frac{dt}{dx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] R is true. By R, \\(\\frac{dy}{dx}\\) = 2t/2 = t and \\(\\frac{d^{2}y}{dx^{2}}\\) = 1 × 1/2 = 1/2, not 2, so A is false. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-465-7",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-465-7",
    "variantFamily": "DIF-AR-param"
  },
  {
    "id": "C12A-LT-DIF-049",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Understanding",
    "questionText": "Assertion (A) : For the curve x³ + y³ = 9, \\(\\frac{dy}{dx}\\) = −x²/y² wherever y ≠ 0. Reason (R) : The derivative of y³ with respect to x is 3y²\\(\\frac{dy}{dx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Differentiating, 3x² + 3y²\\(\\frac{dy}{dx}\\) = 0, which uses R; so \\(\\frac{dy}{dx}\\) = −x²/y². Both are true and R explains A. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-6",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-6",
    "variantFamily": "DIF-AR-implicit"
  },
  {
    "id": "C12A-LT-DIF-050",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = \\((2x - 1)e^{-3x}\\), show that \\(\\frac{d^{2}y}{dx^{2}} + 6\\frac{dy}{dx} + 9y = 0\\).",
    "answer": "Shown: y₂ + 6y₁ + 9y = 0",
    "solutionSteps": [
      "[1 mark] y₁ = \\(2e^{-3x} - 3(2x - 1)e^{-3x}\\) = \\((5 - 6x)e^{-3x}\\), and y₂ = \\(-6e^{-3x} - 3(5 - 6x)e^{-3x}\\) = \\((18x - 21)e^{-3x}\\).",
      "[1 mark] y₂ + 6y₁ + 9y = \\(e^{-3x}\\)[(18x − 21) + (30 − 36x) + (18x − 9)] = 0."
    ],
    "finalAnswer": "Shown: y₂ + 6y₁ + 9y = 0",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2024-COMPTT-465-S-22",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2024-COMPTT-465-S-22",
    "variantFamily": "DIF-B-show"
  },
  {
    "id": "C12A-LT-DIF-051",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If x = t² + 2t and y = t³ − 12t, find \\(\\frac{d^{2}y}{dx^{2}}\\) at t = 1.",
    "answer": "21/32",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = (3t² − 12)/(2t + 2), so \\(\\frac{d}{dt}\\left(\\frac{dy}{dx}\\right)\\) = (6t(2t + 2) − 2(3t² − 12))/(2t + 2)².",
      "[1 mark] At t = 1 this is (24 + 18)/16 = 21/8, and \\(\\frac{dx}{dt}\\) = 2t + 2 = 4, so \\(\\frac{d^{2}y}{dx^{2}}\\) = (21/8)/4 = 21/32."
    ],
    "finalAnswer": "21/32",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-465-7",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-465-7",
    "variantFamily": "DIF-B-param"
  },
  {
    "id": "C12A-LT-DIF-052",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A particle moves along a straight line so that its displacement after t seconds is s = t³ − 6t² + 9t + 4 metres. Find its velocity and its acceleration at t = 4 s.",
    "answer": "Velocity 9 m/s, acceleration 12 m/s²",
    "solutionSteps": [
      "[1 mark] v = \\(\\frac{ds}{dt}\\) = 3t² − 12t + 9 = 48 − 48 + 9 = 9 m/s at t = 4.",
      "[1 mark] a = \\(\\frac{d^{2}s}{dt^{2}}\\) = 6t − 12 = 12 m/s² at t = 4."
    ],
    "finalAnswer": "Velocity 9 m/s, acceleration 12 m/s²",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-B-motion"
  },
  {
    "id": "C12A-LT-DIF-053",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If x² + 2xy + 3y² = 6, find \\(\\frac{dy}{dx}\\) and \\(\\frac{d^{2}y}{dx^{2}}\\) at the point (1, 1).",
    "answer": "\\(\\frac{dy}{dx}\\) = −1/2, \\(\\frac{d^{2}y}{dx^{2}}\\) = −3/16",
    "solutionSteps": [
      "[1 mark] Differentiating and halving, x + y + (x + 3y)\\(\\frac{dy}{dx}\\) = 0, so \\(\\frac{dy}{dx}\\) = −(x + y)/(x + 3y) = −2/4 = −1/2 at (1, 1).",
      "[1 mark] Differentiating again, \\(1 + 2\\frac{dy}{dx} + 3\\left(\\frac{dy}{dx}\\right)^{2} + (x + 3y)\\frac{d^{2}y}{dx^{2}} = 0\\).",
      "[1 mark] At (1, 1): \\(1 - 1 + \\frac{3}{4} + 4\\frac{d^{2}y}{dx^{2}} = 0\\), so \\(\\frac{d^{2}y}{dx^{2}}\\) = −3/16."
    ],
    "finalAnswer": "\\(\\frac{dy}{dx}\\) = −1/2, \\(\\frac{d^{2}y}{dx^{2}}\\) = −3/16",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2026-COMPTT-465-7-6",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2026-COMPTT-465-7-6",
    "variantFamily": "DIF-C-implicit-second"
  },
  {
    "id": "C12A-LT-DIF-054",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = \\(e^{2x}(3x + 1)\\), prove that \\(\\frac{d^{2}y}{dx^{2}} - 4\\frac{dy}{dx} + 4y = 0\\).",
    "answer": "Proved",
    "solutionSteps": [
      "[1 mark] y₁ = \\(2e^{2x}(3x + 1) + 3e^{2x}\\) = \\(e^{2x}(6x + 5)\\).",
      "[1 mark] y₂ = \\(2e^{2x}(6x + 5) + 6e^{2x}\\) = \\(e^{2x}(12x + 16)\\).",
      "[1 mark] y₂ − 4y₁ + 4y = \\(e^{2x}\\)[(12x + 16) − (24x + 20) + (12x + 4)] = 0."
    ],
    "finalAnswer": "Proved",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-PYQ-2024-COMPTT-465-S-22",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-PYQ-2024-COMPTT-465-S-22",
    "variantFamily": "DIF-C-show"
  },
  {
    "id": "C12A-LT-DIF-055",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A ball is thrown so that after t seconds its horizontal distance is x = 6t metres and its height is y = 8t − 2t² metres. Find \\(\\frac{dy}{dx}\\) and \\(\\frac{d^{2}y}{dx^{2}}\\) at t = 1, and state whether the ball is rising or falling at that instant.",
    "answer": "\\(\\frac{dy}{dx}\\) = 2/3 (rising), \\(\\frac{d^{2}y}{dx^{2}}\\) = −1/9",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = (8 − 4t)/6, which is 4/6 = 2/3 at t = 1.",
      "[1 mark] \\(\\frac{d^{2}y}{dx^{2}}\\) = \\(\\frac{d}{dt}\\left(\\frac{8 - 4t}{6}\\right)\\) × \\(\\frac{dt}{dx}\\) = (−4/6) × (1/6) = −1/9.",
      "[1 mark] Since \\(\\frac{dy}{dx}\\) > 0 at t = 1, the height is increasing with x: the ball is rising."
    ],
    "finalAnswer": "\\(\\frac{dy}{dx}\\) = 2/3 (rising), \\(\\frac{d^{2}y}{dx^{2}}\\) = −1/9",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-C-path"
  },
  {
    "id": "C12A-LT-DIF-056",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "The average cost of producing x units of a toy is AC = 2x + 50 + 800/x rupees. (i) Find the marginal cost when x = 10. (ii) Show that \\(\\frac{d(AC)}{dx}\\) = 0 at x = 20 and that \\(\\frac{d^{2}(AC)}{dx^{2}}\\) is positive there.",
    "answer": "(i) ₹ 90 (ii) \\(\\frac{d(AC)}{dx}\\) = 2 − 800/x² = 0 at x = 20; second derivative 1600/x³ = 0.2 > 0",
    "solutionSteps": [
      "[1 mark] (i) C = x × AC = 2x² + 50x + 800, so MC = 4x + 50 = ₹ 90 at x = 10.",
      "[1 mark] (ii) \\(\\frac{d(AC)}{dx}\\) = 2 − 800/x² = 2 − 2 = 0 at x = 20.",
      "[1 mark] \\(\\frac{d^{2}(AC)}{dx^{2}}\\) = 1600/x³ = 1600/8000 = 0.2 > 0 at x = 20."
    ],
    "finalAnswer": "(i) ₹ 90 (ii) \\(\\frac{d(AC)}{dx}\\) = 2 − 800/x² = 0 at x = 20; second derivative 1600/x³ = 0.2 > 0",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-C-cost"
  },
  {
    "id": "C12A-LT-DIF-057",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A camera drone films a cycle race. After t seconds (0 ≤ t ≤ 4) its horizontal distance from the start line is x = 2t metres and its height above the road is y = t³ − 6t² + 9t + 5 metres. Based on the above information, answer the following questions: (i) Find \\(\\frac{dy}{dx}\\) in terms of t. (ii) At what times is the path of the drone horizontal? (iii)(a) Find \\(\\frac{d^{2}y}{dx^{2}}\\) at t = 3 and say whether the drone is at a locally lowest or highest point of its path there.",
    "answer": "(i) \\(\\frac{dy}{dx}\\) = (3t² − 12t + 9)/2 (ii) t = 1 s and t = 3 s (iii)(a) \\(\\frac{d^{2}y}{dx^{2}}\\) = 3/2 > 0: a locally lowest point",
    "solutionSteps": [
      "[1 mark] (i) \\(\\frac{dy}{dt}\\) = 3t² − 12t + 9 and \\(\\frac{dx}{dt}\\) = 2, so \\(\\frac{dy}{dx}\\) = (3t² − 12t + 9)/2.",
      "[1 mark] (ii) 3(t − 1)(t − 3) = 0 gives t = 1 s and t = 3 s.",
      "[1 mark] (iii)(a) \\(\\frac{d^{2}y}{dx^{2}}\\) = \\(\\frac{d}{dt}\\left(\\frac{dy}{dx}\\right)\\) × \\(\\frac{dt}{dx}\\) = (6t − 12)/2 × 1/2 = (6t − 12)/4.",
      "[1 mark] At t = 3 it is 6/4 = 3/2 > 0, so the path is at a locally lowest point."
    ],
    "finalAnswer": "(i) \\(\\frac{dy}{dx}\\) = (3t² − 12t + 9)/2 (ii) t = 1 s and t = 3 s (iii)(a) \\(\\frac{d^{2}y}{dx^{2}}\\) = 3/2 > 0: a locally lowest point",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-E-drone"
  },
  {
    "id": "C12A-LT-DIF-058",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-amath-differentiation",
    "subtopic": "Derivatives up to second order: parametric and implicit functions",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A camera drone films a cycle race. After t seconds (0 ≤ t ≤ 4) its horizontal distance from the start line is x = 2t metres and its height above the road is y = t³ − 6t² + 9t + 5 metres. Based on the above information, answer the following questions: (i) Find \\(\\frac{dy}{dx}\\) in terms of t. (ii) At what times is the path of the drone horizontal? (iii)(b) Find \\(\\frac{d^{2}y}{dx^{2}}\\) at t = 1 and the height of the drone at that instant.",
    "answer": "(i) \\(\\frac{dy}{dx}\\) = (3t² − 12t + 9)/2 (ii) t = 1 s and t = 3 s (iii)(b) \\(\\frac{d^{2}y}{dx^{2}}\\) = −3/2; height 9 m",
    "solutionSteps": [
      "[1 mark] (i) \\(\\frac{dy}{dt}\\) = 3t² − 12t + 9 and \\(\\frac{dx}{dt}\\) = 2, so \\(\\frac{dy}{dx}\\) = (3t² − 12t + 9)/2.",
      "[1 mark] (ii) 3(t − 1)(t − 3) = 0 gives t = 1 s and t = 3 s.",
      "[1 mark] (iii)(b) \\(\\frac{d^{2}y}{dx^{2}}\\) = (6t − 12)/4, which is −6/4 = −3/2 at t = 1.",
      "[1 mark] Height y(1) = 1 − 6 + 9 + 5 = 9 m."
    ],
    "finalAnswer": "(i) \\(\\frac{dy}{dx}\\) = (3t² − 12t + 9)/2 (ii) t = 1 s and t = 3 s (iii)(b) \\(\\frac{d^{2}y}{dx^{2}}\\) = −3/2; height 9 m",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12A-SQP-2024-25-9",
    "modelledOn": "Class 12 Applied Maths official bank row C12A-SQP-2024-25-9",
    "variantFamily": "DIF-E-drone"
  }
];
