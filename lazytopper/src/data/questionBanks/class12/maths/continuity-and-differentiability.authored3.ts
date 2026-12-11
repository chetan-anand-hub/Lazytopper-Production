// Class 12 Maths — LazyTopper-authored questions, chapter: Continuity and Differentiability (C12-AUTHORED-3 CALC, 11 Dec 2026).
// Each row is ORIGINAL (own context, numbers and wording), modelled on the official bank row named in `shapedFrom` / `modelledOn`.
// Reference books gave question types only; no reference or official question is copied, reworded or renumbered.
// Internal provenance fields (origin / questionProvenance / shapedFrom / modelledOn) must never be shown to students.
// Every number was checked with sympy (outputs/c12-analysis/authored3/CALC) at authoring time; the blind second solve is run by the coordinator.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_AUTHORED3: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-CD-073",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A taxi company in Pune charges a fare of F(x) rupees for a ride of x km, where F(x) = 50 + 12x for 0 ≤ x ≤ 10 and F(x) = 20 + 15x for x > 10. Show that the fare function F is continuous at x = 10.",
    "answer": "LHL = RHL = F(10) = ₹170, so F is continuous at x = 10",
    "solutionSteps": [
      "[0.5 mark] F(10) = 50 + 120 = 170.",
      "[0.5 mark] LHL = \\(\\lim_{x \\to 10^{-}} (50 + 12x)\\) = 170.",
      "[0.5 mark] RHL = \\(\\lim_{x \\to 10^{+}} (20 + 15x)\\) = 170.",
      "[0.5 mark] LHL = RHL = F(10), so F is continuous at x = 10."
    ],
    "finalAnswer": "LHL = RHL = F(10) = ₹170, so F is continuous at x = 10",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38a",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38a"
  },
  {
    "id": "C12M-LT-CD-074",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A town charges for water by the bill B(x) = 8x rupees for 0 ≤ x ≤ 20 and B(x) = 12x − 80 rupees for x > 20, where x is the water used in kilolitres. (i) Show that B is continuous at x = 20. (ii) Is B differentiable at x = 20? Justify your answer.",
    "answer": "(i) LHL = RHL = B(20) = 160, so B is continuous at x = 20 (ii) No: LHD = 8 and RHD = 12",
    "solutionSteps": [
      "[0.5 mark] (i) B(20) = 160; LHL = \\(\\lim_{x \\to 20^{-}} 8x\\) = 160.",
      "[0.5 mark] RHL = \\(\\lim_{x \\to 20^{+}} (12x - 80)\\) = 160.",
      "[0.5 mark] LHL = RHL = B(20), so B is continuous at x = 20.",
      "[0.5 mark] (ii) LHD = \\(\\lim_{h \\to 0} \\frac{8(20 - h) - 160}{-h}\\) = 8.",
      "[0.5 mark] RHD = \\(\\lim_{h \\to 0} \\frac{12(20 + h) - 80 - 160}{h}\\) = 12.",
      "[0.5 mark] LHD ≠ RHD, so B is not differentiable at x = 20."
    ],
    "finalAnswer": "(i) LHL = RHL = B(20) = 160, so B is continuous at x = 20 (ii) No: LHD = 8 and RHD = 12",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38a",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38a"
  },
  {
    "id": "C12M-LT-CD-075",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A mall charges P(t) = 20t rupees for parking t hours, 0 ≤ t ≤ 3, and P(t) = 30t + k rupees for t > 3. Find the value of k for which the charge P is a continuous function of t at t = 3.",
    "answer": "k = −30",
    "solutionSteps": [
      "[0.5 mark] P(3) = 60, and LHL = \\(\\lim_{t \\to 3^{-}} 20t\\) = 60.",
      "[0.5 mark] RHL = \\(\\lim_{t \\to 3^{+}} (30t + k)\\) = 90 + k.",
      "[0.5 mark] For continuity at t = 3: 90 + k = 60.",
      "[0.5 mark] k = −30."
    ],
    "finalAnswer": "k = −30",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38a",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38a"
  },
  {
    "id": "C12M-LT-CD-076",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The edge of a flyover ramp, seen from the side, is modelled by f(x) = x² for 0 ≤ x ≤ 2 and f(x) = 4x − 4 for 2 < x ≤ 5. The ramp is smooth at x = 2 if f is differentiable there. Show that f is continuous at x = 2 and that the ramp is smooth at x = 2.",
    "answer": "f is continuous at x = 2 and LHD = RHD = 4, so the ramp is smooth at x = 2",
    "solutionSteps": [
      "[0.5 mark] f(2) = 4; LHL = \\(\\lim_{x \\to 2^{-}} x^{2}\\) = 4; RHL = \\(\\lim_{x \\to 2^{+}} (4x - 4)\\) = 4.",
      "[0.5 mark] LHL = RHL = f(2), so f is continuous at x = 2.",
      "[0.5 mark] LHD = \\(\\lim_{h \\to 0} \\frac{(2 - h)^{2} - 4}{-h} = \\lim_{h \\to 0} (4 - h)\\)",
      "[0.5 mark] = 4.",
      "[0.5 mark] RHD = \\(\\lim_{h \\to 0} \\frac{4(2 + h) - 4 - 4}{h}\\) = 4.",
      "[0.5 mark] LHD = RHD = 4, so f is differentiable at x = 2: the ramp is smooth there."
    ],
    "finalAnswer": "f is continuous at x = 2 and LHD = RHD = 4, so the ramp is smooth at x = 2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38a",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38a"
  },
  {
    "id": "C12M-LT-CD-077",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A wheelchair ramp joins two levels. Its height above the lower floor is h(x) = ax for 0 ≤ x ≤ 4 and h(x) = 2x − 2 for 4 < x ≤ 8, where x is the horizontal distance in metres. Find the value of a for which h has no break at x = 4.",
    "answer": "a = 3/2",
    "solutionSteps": [
      "[0.5 mark] h(4) = 4a = LHL.",
      "[0.5 mark] RHL = \\(\\lim_{x \\to 4^{+}} (2x - 2)\\) = 6.",
      "[0.5 mark] For continuity at x = 4: 4a = 6.",
      "[0.5 mark] a = 3/2."
    ],
    "finalAnswer": "a = 3/2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38a",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38a"
  },
  {
    "id": "C12M-LT-CD-078",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "A children's slide is modelled, in metres, by y = 6 − ax² for 0 ≤ x ≤ 1 and y = b − 2x for 1 < x ≤ 3.5. For a safe ride the slide must be continuous and differentiable at x = 1. Find a and b.",
    "answer": "a = 1, b = 7",
    "solutionSteps": [
      "[0.5 mark] Continuity at x = 1: LHL = f(1) = 6 − a and RHL = \\(\\lim_{x \\to 1^{+}} (b - 2x)\\) = b − 2.",
      "[0.5 mark] So 6 − a = b − 2.",
      "[0.5 mark] For x < 1 the derivative is −2ax, so LHD = −2a; for x > 1 it is −2, so RHD = −2.",
      "[0.5 mark] Differentiability at x = 1: −2a = −2.",
      "[0.5 mark] a = 1.",
      "[0.5 mark] b = 8 − a = 7."
    ],
    "finalAnswer": "a = 1, b = 7",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38a",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38a"
  },
  {
    "id": "C12M-LT-CD-079",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A test car's speed is v(t) = 3t² m/s for 0 ≤ t ≤ 2 and v(t) = 12t − 12 m/s for 2 < t ≤ 5, where t is in seconds. Its acceleration has no sudden jump at t = 2 if v is differentiable there. Show that v is differentiable at t = 2.",
    "answer": "v is continuous at t = 2 and LHD = RHD = 12, so v is differentiable at t = 2",
    "solutionSteps": [
      "[0.5 mark] v(2) = 12 and \\(\\lim_{t \\to 2^{+}} (12t - 12)\\) = 12, so v is continuous at t = 2.",
      "[0.5 mark] LHD = \\(\\lim_{h \\to 0} \\frac{3(2 - h)^{2} - 12}{-h} = \\lim_{h \\to 0} (12 - 3h)\\) = 12.",
      "[0.5 mark] RHD = \\(\\lim_{h \\to 0} \\frac{12(2 + h) - 12 - 12}{h}\\) = 12.",
      "[0.5 mark] LHD = RHD, so v is differentiable at t = 2."
    ],
    "finalAnswer": "v is continuous at t = 2 and LHD = RHD = 12, so v is differentiable at t = 2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-2-1-38a",
    "modelledOn": "C12M-PYQ-2026-65-2-1-38a"
  },
  {
    "id": "C12M-LT-CD-080",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A printer charges C(x) = kx rupees for x ≤ 2 kg of paper and C(x) = x² + 2 rupees for x > 2 kg. For C to be continuous at x = 2, k must be:",
    "options": [
      "3",
      "2",
      "6",
      "4"
    ],
    "answer": "3",
    "solutionSteps": [
      "[1 mark] Continuity at x = 2: 2k = 2² + 2 = 6, so k = 3. Correct option: (A)."
    ],
    "finalAnswer": "(A) 3",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-081",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The profile of a toy is f(x) = 3x⁴ − 2x². The value of f″(1) is:",
    "options": [
      "28",
      "32",
      "8",
      "36"
    ],
    "answer": "32",
    "solutionSteps": [
      "[1 mark] f′(x) = 12x³ − 4x and f″(x) = 36x² − 4, so f″(1) = 32. Correct option: (B)."
    ],
    "finalAnswer": "(B) 32",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-082",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A drone's position at time t is x = 2t, y = t² (in metres). The slope \\(\\frac{dy}{dx}\\) of its path at t = 3 is:",
    "options": [
      "9",
      "3/2",
      "3",
      "6"
    ],
    "answer": "3",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt} = \\frac{2t}{2}\\) = t, which is 3 at t = 3. Correct option: (C)."
    ],
    "finalAnswer": "(C) 3",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-083",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The radius of a spherical balloon is r = 2t + 1 cm after t seconds. Using V = (4/3)πr³, the rate of change of its volume at t = 1 is:",
    "options": [
      "36π cm³/s",
      "18π cm³/s",
      "24π cm³/s",
      "72π cm³/s"
    ],
    "answer": "72π cm³/s",
    "solutionSteps": [
      "[1 mark] By the chain rule, \\(\\frac{dV}{dt} = 4\\pi r^{2} \\cdot \\frac{dr}{dt} = 4\\pi r^{2} \\cdot 2\\). At t = 1, r = 3, so it is 72π cm³/s. Correct option: (D)."
    ],
    "finalAnswer": "(D) 72π cm³/s",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-084",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A town's population is modelled by P(t) = 1000 × \\(2^{t}\\), where t is in decades. The rate \\(\\frac{dP}{dt}\\) is:",
    "options": [
      "\\(1000 \\times 2^{t}\\log 2\\)",
      "\\(1000t \\times 2^{t-1}\\)",
      "\\(1000 \\times 2^{t}\\)",
      "\\(\\frac{1000 \\times 2^{t}}{\\log 2}\\)"
    ],
    "answer": "\\(1000 \\times 2^{t}\\log 2\\)",
    "solutionSteps": [
      "[1 mark] \\(\\frac{d}{dt}(a^{t}) = a^{t}\\log a\\), so \\(\\frac{dP}{dt} = 1000 \\times 2^{t}\\log 2\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(1000 \\times 2^{t}\\log 2\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-085",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A camera 40 m from the foot of a tower films a lift. When the lift is x m up, the camera's angle of elevation is θ = tan⁻¹(x/40). The value of \\(\\frac{d\\theta}{dx}\\) when x = 30 is:",
    "options": [
      "1/50",
      "2/125",
      "1/40",
      "4/125"
    ],
    "answer": "2/125",
    "solutionSteps": [
      "[1 mark] \\(\\frac{d\\theta}{dx} = \\frac{1}{1 + x^{2}/1600} \\cdot \\frac{1}{40} = \\frac{40}{1600 + x^{2}}\\), which is 40/2500 = 2/125 at x = 30. Correct option: (B)."
    ],
    "finalAnswer": "(B) 2/125",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-086",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The edge of a circular flower bed is x² + y² = 25, with x and y in metres measured from its centre. At the point (3, 4) on the edge, \\(\\frac{dy}{dx}\\) is:",
    "options": [
      "−4/3",
      "4/3",
      "−3/4",
      "3/4"
    ],
    "answer": "−3/4",
    "solutionSteps": [
      "[1 mark] 2x + 2y \\(\\frac{dy}{dx}\\) = 0 gives \\(\\frac{dy}{dx}\\) = −x/y = −3/4 at (3, 4). Correct option: (C)."
    ],
    "finalAnswer": "(C) −3/4",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-087",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "The graph of a company's monthly profit P(x) against units sold x is unbroken but has a sharp corner at x = 200. Which statement is true at x = 200?",
    "options": [
      "P is differentiable but not continuous",
      "P is neither continuous nor differentiable",
      "P is both continuous and differentiable",
      "P is continuous but not differentiable"
    ],
    "answer": "P is continuous but not differentiable",
    "solutionSteps": [
      "[1 mark] An unbroken graph means P is continuous; a sharp corner means the left and right derivatives differ, so P is not differentiable there. Correct option: (D)."
    ],
    "finalAnswer": "(D) P is continuous but not differentiable",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-088",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A cyclist's speed is v(t) = 4t m/s for 0 ≤ t ≤ 5 and v(t) = 30 − 2t m/s for 5 < t ≤ 15, with t in seconds. At t = 5, the speed function v is:",
    "options": [
      "continuous but not differentiable",
      "differentiable",
      "not continuous",
      "not defined"
    ],
    "answer": "continuous but not differentiable",
    "solutionSteps": [
      "[1 mark] Both pieces give 20 at t = 5, so v is continuous. The left derivative is 4 and the right derivative is −2, so v is not differentiable at t = 5. Correct option: (A)."
    ],
    "finalAnswer": "(A) continuous but not differentiable",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-089",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A delivery van's cost is C(x) = 100 + 5|x − 40| rupees, where x is the number of parcels. C is NOT differentiable at:",
    "options": [
      "no value of x",
      "x = 40 only",
      "x = 0 only",
      "x = 0 and x = 40"
    ],
    "answer": "x = 40 only",
    "solutionSteps": [
      "[1 mark] |x − 40| has a corner at x = 40 (LHD = −5, RHD = 5) and is differentiable everywhere else. Correct option: (B)."
    ],
    "finalAnswer": "(B) x = 40 only",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-090",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The number of complete hours a machine has run after t hours is f(t) = [t], the greatest integer not exceeding t. The number of points in the open interval (0, 3) at which f is discontinuous is:",
    "options": [
      "1",
      "0",
      "2",
      "3"
    ],
    "answer": "2",
    "solutionSteps": [
      "[1 mark] [t] jumps at every integer. In (0, 3) these are t = 1 and t = 2, so there are 2 points. Correct option: (C)."
    ],
    "finalAnswer": "(C) 2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-091",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A rule is f(x) = x + a for x < 1, f(1) = 3 and f(x) = bx − 1 for x > 1. If f is continuous at x = 1, then (a, b) is:",
    "options": [
      "(3, 4)",
      "(2, 3)",
      "(4, 2)",
      "(2, 4)"
    ],
    "answer": "(2, 4)",
    "solutionSteps": [
      "[1 mark] LHL = 1 + a = 3 gives a = 2; RHL = b − 1 = 3 gives b = 4. Correct option: (D)."
    ],
    "finalAnswer": "(D) (2, 4)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-092",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The temperature in a greenhouse is T(t) = 20 + 10 sin(πt/12) °C, t hours after 6 am. The rate of change of temperature at 10 am is:",
    "options": [
      "5π/12 °C per hour",
      "5π√3/12 °C per hour",
      "10π/12 °C per hour",
      "5 °C per hour"
    ],
    "answer": "5π/12 °C per hour",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dT}{dt} = \\frac{10\\pi}{12}\\cos\\frac{\\pi t}{12}\\). At 10 am, t = 4 and cos(π/3) = 1/2, so the rate is 5π/12 °C per hour. Correct option: (A)."
    ],
    "finalAnswer": "(A) 5π/12 °C per hour",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-093",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A ball is thrown so that its position after t seconds is x = 20t, y = 20t − 5t² (in metres). The slope \\(\\frac{dy}{dx}\\) of its path at t = 1 is:",
    "options": [
      "2",
      "1/2",
      "1",
      "10"
    ],
    "answer": "1/2",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx} = \\frac{20 - 10t}{20}\\), which is 10/20 = 1/2 at t = 1. Correct option: (B)."
    ],
    "finalAnswer": "(B) 1/2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-094",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A firm's revenue is R(x) = 1000x\\(e^{x/10}\\) rupees when x machines run. The value of R′(10) is:",
    "options": [
      "1100e",
      "100e",
      "2000e",
      "1000e"
    ],
    "answer": "2000e",
    "solutionSteps": [
      "[1 mark] R′(x) = \\(1000e^{x/10} + 100xe^{x/10}\\), so R′(10) = 1000e + 1000e = 2000e. Correct option: (C)."
    ],
    "finalAnswer": "(C) 2000e",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-095",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A particle's position on a line is s(t) = t³ − 6t² + 9t metres at time t seconds. Its acceleration is zero at:",
    "options": [
      "t = 1",
      "t = 3",
      "t = 1 and t = 3",
      "t = 2"
    ],
    "answer": "t = 2",
    "solutionSteps": [
      "[1 mark] \\(\\frac{d^{2}s}{dt^{2}}\\) = 6t − 12, which is zero at t = 2. (t = 1 and t = 3 are where the velocity is zero.) Correct option: (D)."
    ],
    "finalAnswer": "(D) t = 2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-096",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Rectangular plots of area 36 m² have length x m and width y m, so xy = 36. For the plot with x = 4, \\(\\frac{dy}{dx}\\) is:",
    "options": [
      "−9/4",
      "9/4",
      "−4/9",
      "−9"
    ],
    "answer": "−9/4",
    "solutionSteps": [
      "[1 mark] y + x \\(\\frac{dy}{dx}\\) = 0 gives \\(\\frac{dy}{dx}\\) = −y/x = −9/4 at (4, 9). Correct option: (A)."
    ],
    "finalAnswer": "(A) −9/4",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-097",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A crane's hook is at height h = 10 sin θ metres, and the arm turns so that θ = t/5 radians after t seconds. The rate \\(\\frac{dh}{dt}\\) at t = 0 is:",
    "options": [
      "0 m/s",
      "2 m/s",
      "10 m/s",
      "1/5 m/s"
    ],
    "answer": "2 m/s",
    "solutionSteps": [
      "[1 mark] By the chain rule, \\(\\frac{dh}{dt} = 10\\cos\\theta \\cdot \\frac{1}{5}\\) = 2 cos θ, which is 2 at θ = 0. Correct option: (B)."
    ],
    "finalAnswer": "(B) 2 m/s",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-098",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A sensor reports f(x) = \\(\\frac{x^{2} - 16}{x - 4}\\) for x ≠ 4 and has no value at x = 4. The value that must be assigned at x = 4 to make f continuous there is:",
    "options": [
      "0",
      "16",
      "8",
      "4"
    ],
    "answer": "8",
    "solutionSteps": [
      "[1 mark] For x ≠ 4, f(x) = x + 4, so \\(\\lim_{x \\to 4} f(x)\\) = 8. Defining f(4) = 8 makes f continuous at 4. Correct option: (C)."
    ],
    "finalAnswer": "(C) 8",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-099",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The mass of a radioactive sample is m(t) = \\(80e^{-t/20}\\) grams after t years. The rate of change of mass at t = 0 is:",
    "options": [
      "4 g per year",
      "−80 g per year",
      "−1/20 g per year",
      "−4 g per year"
    ],
    "answer": "−4 g per year",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dm}{dt} = 80 \\cdot \\left(-\\frac{1}{20}\\right)e^{-t/20}\\), which is −4 at t = 0. Correct option: (D)."
    ],
    "finalAnswer": "(D) −4 g per year",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-100",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "A surveyor's formula gives an angle θ(x) = tan⁻¹(√(1 + x²) − x), x ∈ \\(\\mathbf{R}\\). Then \\(\\frac{d\\theta}{dx}\\) is:",
    "options": [
      "\\(-\\frac{1}{2(1 + x^{2})}\\)",
      "\\(\\frac{1}{2(1 + x^{2})}\\)",
      "\\(\\frac{1}{1 + x^{2}}\\)",
      "\\(-\\frac{1}{1 + x^{2}}\\)"
    ],
    "answer": "\\(-\\frac{1}{2(1 + x^{2})}\\)",
    "solutionSteps": [
      "[1 mark] Put x = tan α, −π/2 < α < π/2: √(1 + x²) − x = (1 − sin α)/cos α = tan(π/4 − α/2), with π/4 − α/2 in (0, π/2). So θ = π/4 − (1/2) tan⁻¹x and \\(\\frac{d\\theta}{dx} = -\\frac{1}{2(1 + x^{2})}\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(-\\frac{1}{2(1 + x^{2})}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-101",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "A model gives a vehicle's velocity as v(t) = t|t| for −2 ≤ t ≤ 2. At t = 0, v is:",
    "options": [
      "differentiable, with v′(0) = 1",
      "differentiable, with v′(0) = 0",
      "continuous but not differentiable",
      "not continuous"
    ],
    "answer": "differentiable, with v′(0) = 0",
    "solutionSteps": [
      "[1 mark] v(t) = −t² for t < 0 and t² for t ≥ 0. LHD = \\(\\lim_{h \\to 0} \\frac{-h^{2}}{-h}\\) = 0 and RHD = \\(\\lim_{h \\to 0} \\frac{h^{2}}{h}\\) = 0, so v is differentiable at 0 with v′(0) = 0. Correct option: (B)."
    ],
    "finalAnswer": "(B) differentiable, with v′(0) = 0",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-102",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "A designer joins two curves: f(x) = ax² + 1 for x ≤ 1 and f(x) = 4x + b for x > 1. If f is differentiable at x = 1, then (a, b) is:",
    "options": [
      "(2, 1)",
      "(1, 2)",
      "(2, −1)",
      "(4, −3)"
    ],
    "answer": "(2, −1)",
    "solutionSteps": [
      "[1 mark] Differentiability needs equal derivatives at 1: 2a = 4, so a = 2. Continuity (also needed) gives a + 1 = 4 + b, so b = −1. Correct option: (C)."
    ],
    "finalAnswer": "(C) (2, −1)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-103",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "A particle moves along the path x = 2t + 1, y = t³. The value of \\(\\frac{d^{2}y}{dx^{2}}\\) at t = 1 is:",
    "options": [
      "3",
      "6",
      "3/4",
      "3/2"
    ],
    "answer": "3/2",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx} = \\frac{3t^{2}}{2}\\). Then \\(\\frac{d^{2}y}{dx^{2}} = \\frac{d}{dt}\\left(\\frac{3t^{2}}{2}\\right) \\cdot \\frac{dt}{dx} = 3t \\cdot \\frac{1}{2}\\) = 3/2 at t = 1. (Stopping at \\(\\frac{d}{dt}\\left(\\frac{dy}{dx}\\right)\\) gives the wrong value 3.) Correct option: (D)."
    ],
    "finalAnswer": "(D) 3/2",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-75",
    "modelledOn": "C12M-CBSEQB-75"
  },
  {
    "id": "C12M-LT-CD-104",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The cost of storing x crates is modelled by y = (x + 1)²(x + 2)³ rupees. Using logarithmic differentiation, the value of \\(\\frac{dy}{dx}\\) at x = 0 is:",
    "options": [
      "28",
      "12",
      "20",
      "8"
    ],
    "answer": "28",
    "solutionSteps": [
      "[1 mark] log y = 2 log(x + 1) + 3 log(x + 2), so \\(\\frac{1}{y}\\frac{dy}{dx} = \\frac{2}{x + 1} + \\frac{3}{x + 2}\\). At x = 0, y = 8, so \\(\\frac{dy}{dx}\\) = 8(2 + 3/2) = 28. Correct option: (A)."
    ],
    "finalAnswer": "(A) 28",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
  },
  {
    "id": "C12M-LT-CD-105",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If y = \\((x^{2} + 1)^{x}\\), find \\(\\frac{dy}{dx}\\).",
    "answer": "\\(\\frac{dy}{dx} = (x^{2} + 1)^{x}\\left[\\log(x^{2} + 1) + \\frac{2x^{2}}{x^{2} + 1}\\right]\\)",
    "solutionSteps": [
      "[1 mark] log y = x log(x² + 1), so \\(\\frac{1}{y}\\frac{dy}{dx} = \\log(x^{2} + 1) + \\frac{2x^{2}}{x^{2} + 1}\\).",
      "[1 mark] \\(\\frac{dy}{dx} = (x^{2} + 1)^{x}\\left[\\log(x^{2} + 1) + \\frac{2x^{2}}{x^{2} + 1}\\right]\\)."
    ],
    "finalAnswer": "\\(\\frac{dy}{dx} = (x^{2} + 1)^{x}\\left[\\log(x^{2} + 1) + \\frac{2x^{2}}{x^{2} + 1}\\right]\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-27b",
    "modelledOn": "C12M-PYQ-2024-27b"
  },
  {
    "id": "C12M-LT-CD-106",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If x³ + 2xy² = 12, find \\(\\frac{dy}{dx}\\).",
    "answer": "\\(\\frac{dy}{dx} = -\\frac{3x^{2} + 2y^{2}}{4xy}\\)",
    "solutionSteps": [
      "[1 mark] Differentiating with respect to x: 3x² + 2y² + 4xy \\(\\frac{dy}{dx}\\) = 0.",
      "[1 mark] \\(\\frac{dy}{dx} = -\\frac{3x^{2} + 2y^{2}}{4xy}\\)."
    ],
    "finalAnswer": "\\(\\frac{dy}{dx} = -\\frac{3x^{2} + 2y^{2}}{4xy}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-27b",
    "modelledOn": "C12M-PYQ-2024-27b"
  },
  {
    "id": "C12M-LT-CD-107",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If x = \\(e^{2t} + 1\\) and y = \\(te^{2t}\\), find \\(\\frac{dy}{dx}\\).",
    "answer": "\\(\\frac{dy}{dx} = \\frac{1 + 2t}{2}\\)",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dx}{dt} = 2e^{2t}\\) and \\(\\frac{dy}{dt} = e^{2t} + 2te^{2t} = e^{2t}(1 + 2t)\\).",
      "[1 mark] \\(\\frac{dy}{dx} = \\frac{e^{2t}(1 + 2t)}{2e^{2t}} = \\frac{1 + 2t}{2}\\)."
    ],
    "finalAnswer": "\\(\\frac{dy}{dx} = \\frac{1 + 2t}{2}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-27b",
    "modelledOn": "C12M-PYQ-2024-27b"
  },
  {
    "id": "C12M-LT-CD-108",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If y = \\(x^{2}e^{3x}\\sin x\\), 0 < x < π, find \\(\\frac{dy}{dx}\\) using logarithmic differentiation.",
    "answer": "\\(\\frac{dy}{dx} = x^{2}e^{3x}\\sin x\\left(\\frac{2}{x} + 3 + \\cot x\\right)\\)",
    "solutionSteps": [
      "[1 mark] log y = 2 log x + 3x + log sin x, so \\(\\frac{1}{y}\\frac{dy}{dx} = \\frac{2}{x} + 3 + \\cot x\\).",
      "[1 mark] \\(\\frac{dy}{dx} = x^{2}e^{3x}\\sin x\\left(\\frac{2}{x} + 3 + \\cot x\\right)\\)."
    ],
    "finalAnswer": "\\(\\frac{dy}{dx} = x^{2}e^{3x}\\sin x\\left(\\frac{2}{x} + 3 + \\cot x\\right)\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-27b",
    "modelledOn": "C12M-PYQ-2024-27b"
  },
  {
    "id": "C12M-LT-CD-109",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "If \\(xe^{y} + ye^{x} = 5\\), find \\(\\frac{dy}{dx}\\).",
    "answer": "\\(\\frac{dy}{dx} = -\\frac{e^{y} + ye^{x}}{xe^{y} + e^{x}}\\)",
    "solutionSteps": [
      "[1 mark] Differentiating: \\(e^{y} + xe^{y}\\frac{dy}{dx} + e^{x}\\frac{dy}{dx} + ye^{x} = 0\\).",
      "[1 mark] \\(\\frac{dy}{dx} = -\\frac{e^{y} + ye^{x}}{xe^{y} + e^{x}}\\)."
    ],
    "finalAnswer": "\\(\\frac{dy}{dx} = -\\frac{e^{y} + ye^{x}}{xe^{y} + e^{x}}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-27b",
    "modelledOn": "C12M-PYQ-2024-27b"
  },
  {
    "id": "C12M-LT-CD-110",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The number of points at which f(x) = |x| + |x − 2| + |x + 1| is not differentiable is:",
    "options": [
      "0",
      "3",
      "2",
      "1"
    ],
    "answer": "3",
    "solutionSteps": [
      "[1 mark] Each modulus term has a corner where its inside is 0: x = 0, x = 2 and x = −1. At each of these, one term has a corner and the other two are differentiable, so f is not differentiable at 3 points. Correct option: (B)."
    ],
    "finalAnswer": "(B) 3",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-8",
    "modelledOn": "C12M-PYQ-2026-65-4-1-8"
  },
  {
    "id": "C12M-LT-CD-111",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The number of points at which f(x) = |x² − 4| is not differentiable is:",
    "options": [
      "3",
      "0",
      "2",
      "1"
    ],
    "answer": "2",
    "solutionSteps": [
      "[1 mark] x² − 4 changes sign at x = −2 and x = 2, where the graph has corners (for example at x = 2, LHD = −4 and RHD = 4). At x = 0, f = 4 − x² is differentiable. So there are 2 points. Correct option: (C)."
    ],
    "finalAnswer": "(C) 2",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-8",
    "modelledOn": "C12M-PYQ-2026-65-4-1-8"
  },
  {
    "id": "C12M-LT-CD-112",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Consider f(x) = (x − 2)|x − 2| + |x + 1|, x ∈ \\(\\mathbf{R}\\). At how many real values of x does f fail to be differentiable?",
    "options": [
      "2",
      "0",
      "3",
      "1"
    ],
    "answer": "1",
    "solutionSteps": [
      "[1 mark] (x − 2)|x − 2| is −(x − 2)² for x < 2 and (x − 2)² for x ≥ 2; both one-sided derivatives at 2 are 0, so it is differentiable at x = 2. |x + 1| has a corner at x = −1. So f fails to be differentiable only at x = −1: 1 point. Correct option: (D)."
    ],
    "finalAnswer": "(D) 1",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-8",
    "modelledOn": "C12M-PYQ-2026-65-4-1-8"
  },
  {
    "id": "C12M-LT-CD-113",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = x + √(x² + 1), show that (x² + 1)\\(\\frac{d^{2}y}{dx^{2}} + x\\frac{dy}{dx}\\) − y = 0.",
    "answer": "Shown: (x² + 1)\\(\\frac{d^{2}y}{dx^{2}} + x\\frac{dy}{dx}\\) − y = 0",
    "solutionSteps": [
      "[0.5 mark] \\(\\frac{dy}{dx} = 1 + \\frac{x}{\\sqrt{x^{2} + 1}} = \\frac{\\sqrt{x^{2} + 1} + x}{\\sqrt{x^{2} + 1}} = \\frac{y}{\\sqrt{x^{2} + 1}}\\), so \\(\\sqrt{x^{2} + 1}\\,\\frac{dy}{dx}\\) = y.",
      "[0.5 mark] Differentiating again: \\(\\sqrt{x^{2} + 1}\\,\\frac{d^{2}y}{dx^{2}} + \\frac{x}{\\sqrt{x^{2} + 1}}\\frac{dy}{dx} = \\frac{dy}{dx}\\).",
      "[0.5 mark] Multiplying by √(x² + 1): (x² + 1)\\(\\frac{d^{2}y}{dx^{2}} + x\\frac{dy}{dx} = \\sqrt{x^{2} + 1}\\,\\frac{dy}{dx}\\).",
      "[0.5 mark] The right side is y, so (x² + 1)\\(\\frac{d^{2}y}{dx^{2}} + x\\frac{dy}{dx}\\) − y = 0."
    ],
    "finalAnswer": "Shown: (x² + 1)\\(\\frac{d^{2}y}{dx^{2}} + x\\frac{dy}{dx}\\) − y = 0",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-3-28a",
    "modelledOn": "C12M-PYQ-2024-65-2-3-28a"
  },
  {
    "id": "C12M-LT-CD-114",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "B",
    "marks": 2,
    "format": "VSA",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = (x + 2)\\(e^{-x}\\), show that \\(\\frac{d^{2}y}{dx^{2}} + 2\\frac{dy}{dx}\\) + y = 0.",
    "answer": "Shown: \\(\\frac{d^{2}y}{dx^{2}} + 2\\frac{dy}{dx}\\) + y = 0",
    "solutionSteps": [
      "[0.5 mark] \\(\\frac{dy}{dx} = e^{-x} - (x + 2)e^{-x} = -(x + 1)e^{-x}\\).",
      "[0.5 mark] \\(\\frac{d^{2}y}{dx^{2}} = -e^{-x} + (x + 1)e^{-x} = xe^{-x}\\).",
      "[0.5 mark] \\(\\frac{d^{2}y}{dx^{2}} + 2\\frac{dy}{dx} + y = e^{-x}\\left[x - 2(x + 1) + (x + 2)\\right]\\)",
      "[0.5 mark] = \\(e^{-x}\\) × 0 = 0."
    ],
    "finalAnswer": "Shown: \\(\\frac{d^{2}y}{dx^{2}} + 2\\frac{dy}{dx}\\) + y = 0",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-2-3-28a",
    "modelledOn": "C12M-PYQ-2024-65-2-3-28a"
  },
  {
    "id": "C12M-LT-CD-115",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = |x − 2| is continuous at x = 2. Reason (R): \\(\\lim_{x \\to 2^{-}} |x - 2| = \\lim_{x \\to 2^{+}} |x - 2|\\) = 0 = f(2).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true: both one-sided limits are 0, which equals f(2). That is exactly the condition for continuity at x = 2, so Assertion (A) is true and Reason (R) explains it. Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-116",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = |x| is not differentiable at x = 0. Reason (R): f(x) = |x| is continuous at x = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] At 0, LHD = −1 and RHD = 1, so Assertion (A) is true. Reason (R) is true, but continuity does not explain the failure of differentiability. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-117",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Every function that is continuous at a point is differentiable at that point. Reason (R): Every function that is differentiable at a point is continuous at that point.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is a true theorem. Its converse, Assertion (A), is false: |x| is continuous at 0 but not differentiable there. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-118",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The greatest integer function f(x) = [x] is discontinuous at x = 1. Reason (R): The greatest integer function is discontinuous at every real number.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] At x = 1, LHL = 0 and RHL = 1, so Assertion (A) is true. Reason (R) is false: [x] is continuous at every non-integer, for example at x = 1.5. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-119",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The function f(x) = \\(\\frac{\\sin 3x}{x}\\) for x ≠ 0, f(0) = 3, is continuous at x = 0. Reason (R): \\(\\lim_{\\theta \\to 0} \\frac{\\sin\\theta}{\\theta}\\) = 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Using Reason (R) with θ = 3x: \\(\\lim_{x \\to 0} \\frac{\\sin 3x}{x} = 3\\lim_{x \\to 0} \\frac{\\sin 3x}{3x}\\) = 3 = f(0). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-120",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): \\(\\frac{d}{dx}\\left(e^{x^{2}}\\right) = e^{x^{2}}\\). Reason (R): If y = f(g(x)), then \\(\\frac{dy}{dx}\\) = f′(g(x)) g′(x).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R), the chain rule, is true. By it, \\(\\frac{d}{dx}\\left(e^{x^{2}}\\right) = 2xe^{x^{2}}\\), so Assertion (A) is false. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-121",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = x|x| is differentiable at x = 0. Reason (R): A function whose rule contains |x| is not differentiable at x = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] f(x) = −x² for x < 0 and x² for x ≥ 0, so LHD = RHD = 0: Assertion (A) is true. Reason (R) is false, and f itself is the counter-example. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-122",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = \\(e^{x}\\) is differentiable at every real x. Reason (R): f(x) = \\(e^{x}\\) is continuous at every real x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Both statements are true. But continuity does not imply differentiability, so Reason (R) cannot explain Assertion (A). Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-123",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): \\(\\frac{d}{dx}\\left(\\sin^{-1}x + \\cos^{-1}x\\right)\\) = 0 for −1 < x < 1. Reason (R): sin⁻¹x + cos⁻¹x = π/2 for every x in [−1, 1].",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By Reason (R), the sum is the constant π/2 on (−1, 1), so its derivative is 0. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-124",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If y = log(x²), x > 0, then \\(\\frac{dy}{dx} = \\frac{2}{x}\\). Reason (R): \\(\\frac{d}{dx}\\log f(x) = \\frac{1}{f(x)}\\) for f(x) > 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] By the chain rule, \\(\\frac{d}{dx}\\log(x^{2}) = \\frac{2x}{x^{2}} = \\frac{2}{x}\\), so Assertion (A) is true. Reason (R) leaves out the factor f′(x), so it is false (for f(x) = x² it gives 1/x²). Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-125",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If x = 2t and y = t², then \\(\\frac{d^{2}y}{dx^{2}}\\) = 2. Reason (R): For a curve given by x = f(t), y = g(t), \\(\\frac{d^{2}y}{dx^{2}} = \\frac{d}{dt}\\left(\\frac{dy}{dx}\\right) \\cdot \\frac{dt}{dx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true. Here \\(\\frac{dy}{dx} = \\frac{2t}{2}\\) = t, so \\(\\frac{d^{2}y}{dx^{2}} = 1 \\cdot \\frac{1}{2} = \\frac{1}{2}\\), not 2. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-126",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If y = \\(5^{x}\\), then \\(\\frac{dy}{dx} = 5^{x}\\log 5\\). Reason (R): \\(\\frac{d}{dx}(a^{x}) = a^{x}\\log a\\) for a > 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is the true standard derivative, and with a = 5 it gives Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-127",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If y = sin⁻¹x, −1 < x < 1, then (1 − x²)\\(\\frac{d^{2}y}{dx^{2}} - x\\frac{dy}{dx}\\) = 0. Reason (R): If y = sin⁻¹x, then \\(\\frac{dy}{dx} = \\frac{1}{\\sqrt{1 - x^{2}}}\\), −1 < x < 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] From Reason (R), \\(\\sqrt{1 - x^{2}}\\,\\frac{dy}{dx}\\) = 1. Differentiating, \\(\\sqrt{1 - x^{2}}\\,\\frac{d^{2}y}{dx^{2}} - \\frac{x}{\\sqrt{1 - x^{2}}}\\frac{dy}{dx}\\) = 0, and multiplying by √(1 − x²) gives Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-128",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = 1/x is continuous at every point of its domain. Reason (R): f(x) = 1/x is continuous at x = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] Assertion (A) is true: 1/x is continuous at every x ≠ 0, and 0 is not in its domain. Reason (R) is false: f is not even defined at 0. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-129",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = |x − 1| + |x + 1| is differentiable at x = 1. Reason (R): |x − 1| is not differentiable at x = 1, while |x + 1| is differentiable at x = 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true. The sum of a function with a corner at x = 1 and a function differentiable there has a corner at x = 1 (LHD = 0, RHD = 2), so Assertion (A) is false. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-130",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): sin x is continuous at every real x. Reason (R): Every polynomial function is continuous at every real x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Both statements are true. But sin x is not a polynomial, so Reason (R) does not explain Assertion (A). Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-131",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = \\(\\frac{x^{2} - 1}{x - 1}\\) for x ≠ 1, f(1) = 2, is continuous at x = 1. Reason (R): A function is continuous at a point whenever its limit exists at that point.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] \\(\\lim_{x \\to 1} (x + 1)\\) = 2 = f(1), so Assertion (A) is true. Reason (R) is false: the limit must also equal the value of the function there (for example, the same rule with f(1) = 5 has a limit but is not continuous). Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-132",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = |x|³ is differentiable at x = 0. Reason (R): f(x) = x³ for x ≥ 0 and f(x) = −x³ for x < 0, so its left and right derivatives at 0 are both 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true: \\(\\lim_{h \\to 0} \\frac{-(-h)^{3}}{-h}\\) = 0 and \\(\\lim_{h \\to 0} \\frac{h^{3}}{h}\\) = 0. Equal one-sided derivatives give Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-133",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): \\(\\frac{d}{dx}\\log|x| = \\frac{1}{x}\\) for x ≠ 0. Reason (R): log|x| is an even function.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] For x > 0 the derivative of log x is 1/x; for x < 0, \\(\\frac{d}{dx}\\log(-x) = \\frac{-1}{-x} = \\frac{1}{x}\\). So Assertion (A) is true. Reason (R) is true, but evenness alone does not give the derivative. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-134",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = sin|x| is not differentiable at x = 0. Reason (R): If g is differentiable everywhere, then g(|x|) is never differentiable at x = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] For f = sin|x|, LHD = −1 and RHD = 1 at 0, so Assertion (A) is true. Reason (R) is false: cos|x| = cos x is differentiable at 0. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-135",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Derivatives of sin⁻¹ x, cos⁻¹ x, tan⁻¹ x; implicit functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If x² + y² = 1, then \\(\\frac{dy}{dx} = \\frac{x}{y}\\) (y ≠ 0). Reason (R): Differentiating x² + y² = 1 with respect to x gives 2x + 2y\\(\\frac{dy}{dx}\\) = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true, and it gives \\(\\frac{dy}{dx} = -\\frac{x}{y}\\), not x/y. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-136",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): y = \\(e^{3x}\\) satisfies \\(\\frac{d^{2}y}{dx^{2}}\\) = 9y. Reason (R): \\(e^{3x}\\) > 0 for every real x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] y′ = \\(3e^{3x}\\) and y″ = \\(9e^{3x}\\) = 9y, so Assertion (A) is true. Reason (R) is true but plays no part in this. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-137",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = x + 1 for x ≤ 2 and f(x) = 2x − 1 for x > 2 is differentiable at x = 2. Reason (R): This function f is continuous at x = 2.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Both pieces give 3 at x = 2, so Reason (R) is true. But LHD = 1 and RHD = 2, so f is not differentiable at 2 and Assertion (A) is false. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  },
  {
    "id": "C12M-LT-CD-138",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): \\(\\frac{d}{dx}\\log(\\sin x)\\) = cot x for 0 < x < π. Reason (R): sin x is continuous on \\(\\mathbf{R}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By the chain rule, \\(\\frac{d}{dx}\\log(\\sin x) = \\frac{\\cos x}{\\sin x}\\) = cot x, so Assertion (A) is true. Reason (R) is true but is not the reason. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2024-25-19",
    "modelledOn": "C12M-SQP-2024-25-19"
  },
  {
    "id": "C12M-LT-CD-139",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-continuity-and-differentiability",
    "subtopic": "Continuity, differentiability, chain rule, composite functions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = x² is differentiable at every real x. Reason (R): A function is differentiable at every point where it is defined.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] f′(x) = 2x exists for every x, so Assertion (A) is true. Reason (R) is false: |x| is defined at 0 but not differentiable there. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  }
];
