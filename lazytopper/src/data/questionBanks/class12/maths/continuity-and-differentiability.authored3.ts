// Class 12 Maths — LazyTopper-authored questions, chapter: Continuity and Differentiability (C12-AUTHORED-3 CALC, 11 Dec 2026; round 2 after the examiner reviews).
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
    "questionText": "A taxi company in Pune charges ₹50 plus ₹12 per km for the first 10 km of a ride, and ₹15 per km for every km beyond 10 km (part-kilometres are charged in proportion). Write the fare F(x), in rupees, for a ride of x km, and show that F is continuous at x = 10.",
    "answer": "F(x) = 50 + 12x (0 ≤ x ≤ 10), 15x + 20 (x > 10); LHL = RHL = F(10) = ₹170, so F is continuous at x = 10",
    "solutionSteps": [
      "[0.5 mark] F(x) = 50 + 12x for 0 ≤ x ≤ 10, and F(x) = 170 + 15(x − 10) = 15x + 20 for x > 10.",
      "[0.5 mark] F(10) = 170 = \\(\\lim_{x \\to 10^{-}} (50 + 12x)\\).",
      "[0.5 mark] \\(\\lim_{x \\to 10^{+}} (15x + 20)\\) = 170.",
      "[0.5 mark] LHL = RHL = F(10), so F is continuous at x = 10."
    ],
    "finalAnswer": "F(x) = 50 + 12x (0 ≤ x ≤ 10), 15x + 20 (x > 10); LHL = RHL = F(10) = ₹170, so F is continuous at x = 10",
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
    "questionText": "A town charges for water at ₹8 per kilolitre for the first 20 kilolitres used in a month and ₹12 per kilolitre for every kilolitre beyond 20. (i) Write the monthly bill B(x), in rupees, for x kilolitres and show that B is continuous at x = 20. (ii) Is B differentiable at x = 20? Justify your answer.",
    "answer": "(i) B(x) = 8x (0 ≤ x ≤ 20), 12x − 80 (x > 20); continuous at 20 (ii) No: LHD = 8 and RHD = 12",
    "solutionSteps": [
      "[0.5 mark] (i) B(x) = 8x for 0 ≤ x ≤ 20 and B(x) = 160 + 12(x − 20) = 12x − 80 for x > 20.",
      "[0.5 mark] B(20) = 160 = \\(\\lim_{x \\to 20^{-}} 8x\\), and \\(\\lim_{x \\to 20^{+}} (12x - 80)\\) = 160.",
      "[0.5 mark] LHL = RHL = B(20), so B is continuous at x = 20.",
      "[0.5 mark] (ii) LHD = \\(\\lim_{h \\to 0} \\frac{8(20 - h) - 160}{-h}\\) = 8.",
      "[0.5 mark] RHD = \\(\\lim_{h \\to 0} \\frac{12(20 + h) - 80 - 160}{h}\\) = 12.",
      "[0.5 mark] LHD ≠ RHD, so B is not differentiable at x = 20."
    ],
    "finalAnswer": "(i) B(x) = 8x (0 ≤ x ≤ 20), 12x − 80 (x > 20); continuous at 20 (ii) No: LHD = 8 and RHD = 12",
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
    "isCompetencyBased": false,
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
      "[0.5 mark] f(2) = 4, and LHL = \\(\\lim_{x \\to 2^{-}} x^{2}\\) = 4.",
      "[0.5 mark] RHL = \\(\\lim_{x \\to 2^{+}} (4x - 4)\\) = 4; LHL = RHL = f(2), so f is continuous at x = 2.",
      "[1 mark] LHD = \\(\\lim_{h \\to 0} \\frac{(2 - h)^{2} - 4}{-h} = \\lim_{h \\to 0} (4 - h)\\) = 4.",
      "[0.5 mark] RHD = \\(\\lim_{h \\to 0} \\frac{4(2 + h) - 8}{h}\\) = 4.",
      "[0.5 mark] LHD = RHD, so f is differentiable at x = 2 and the ramp is smooth there."
    ],
    "finalAnswer": "f is continuous at x = 2 and LHD = RHD = 4, so the ramp is smooth at x = 2",
    "isCompetencyBased": false,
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
    "questionText": "A wheelchair ramp rises from the floor to a landing. Its height above the floor is h(x) = ax for 0 ≤ x ≤ 6 and h(x) = 0.5 for 6 < x ≤ 8, where x is the horizontal distance in metres. Find the value of a for which h has no break at x = 6.",
    "answer": "a = 1/12",
    "solutionSteps": [
      "[0.5 mark] h(6) = 6a = LHL.",
      "[0.5 mark] RHL = \\(\\lim_{x \\to 6^{+}} 0.5\\) = 0.5.",
      "[0.5 mark] For continuity at x = 6: 6a = 0.5.",
      "[0.5 mark] a = 1/12 (a 1 : 12 ramp)."
    ],
    "finalAnswer": "a = 1/12",
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "The profile of a water-slide is modelled by y = 6 − ax² for 0 ≤ x ≤ 1 and y = b − 2x for 1 < x ≤ 3.5. The slide must be continuous and differentiable at x = 1. Find a and b.",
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
    "isCompetencyBased": false,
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
    "questionText": "A test car's speed is v(t) = 2t² m/s for 0 ≤ t ≤ 2 and v(t) = 6t − 4 m/s for 2 < t ≤ 5, with t in seconds. Is v differentiable at t = 2? Justify your answer.",
    "answer": "No: v is continuous at t = 2, but LHD = 8 and RHD = 6",
    "solutionSteps": [
      "[0.5 mark] v(2) = 8 = \\(\\lim_{t \\to 2^{+}} (6t - 4)\\), so v is continuous at t = 2.",
      "[0.5 mark] LHD = \\(\\lim_{h \\to 0} \\frac{2(2 - h)^{2} - 8}{-h} = \\lim_{h \\to 0} (8 - 2h)\\) = 8.",
      "[0.5 mark] RHD = \\(\\lim_{h \\to 0} \\frac{6(2 + h) - 4 - 8}{h}\\) = 6.",
      "[0.5 mark] LHD ≠ RHD, so v is not differentiable at t = 2."
    ],
    "finalAnswer": "No: v is continuous at t = 2, but LHD = 8 and RHD = 6",
    "isCompetencyBased": false,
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
    "questionText": "A courier charges ₹40 for a parcel weighing up to 2 kg, and ₹40 plus ₹15 for every kg above 2 kg (part-kilograms charged in proportion). As a function of the weight x kg, the charge at x = 2 is:",
    "options": [
      "differentiable, with derivative 15",
      "continuous but not differentiable",
      "not continuous",
      "not defined"
    ],
    "answer": "continuous but not differentiable",
    "solutionSteps": [
      "[1 mark] C(x) = 40 for 0 < x ≤ 2 and C(x) = 40 + 15(x − 2) for x > 2. Both one-sided limits at 2 are 40 = C(2), so C is continuous; LHD = 0 and RHD = 15, so C is not differentiable at 2. Correct option: (B)."
    ],
    "finalAnswer": "(B) continuous but not differentiable",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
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
    "questionText": "If y = x³ + 2x² − 5x, then \\(\\frac{d^{2}y}{dx^{2}}\\) at x = 1 is:",
    "options": [
      "6",
      "2",
      "10",
      "0"
    ],
    "answer": "10",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = 3x² + 4x − 5 and \\(\\frac{d^{2}y}{dx^{2}}\\) = 6x + 4, which is 10 at x = 1. Correct option: (C)."
    ],
    "finalAnswer": "(C) 10",
    "isCompetencyBased": false,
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
      "6",
      "3",
      "9",
      "3/2"
    ],
    "answer": "3",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt} = \\frac{2t}{2}\\) = t, which is 3 at t = 3. Correct option: (B)."
    ],
    "finalAnswer": "(B) 3",
    "isCompetencyBased": false,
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
    "questionText": "The side of a square metal plate expands with heat: at a temperature of T °C its side is s = 10 + 0.02T cm. The rate of change of the area of the plate with respect to temperature, when T = 50, is:",
    "options": [
      "0.22 cm² per °C",
      "0.44 cm² per °C",
      "0.4 cm² per °C",
      "2.42 cm² per °C"
    ],
    "answer": "0.44 cm² per °C",
    "solutionSteps": [
      "[1 mark] Area A = s², so \\(\\frac{dA}{dT} = 2s\\frac{ds}{dT}\\) = 2 × 11 × 0.02 = 0.44 cm² per °C (s = 11 at T = 50). Correct option: (B)."
    ],
    "finalAnswer": "(B) 0.44 cm² per °C",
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
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A town's population doubles every decade: P(t) = 1000 × \\(2^{t}\\), where t is the time in decades. At the moment the population reaches 8000, it is growing at the rate of:",
    "options": [
      "8000 per decade",
      "12 000 per decade",
      "\\(\\frac{8000}{\\log 2}\\) per decade",
      "8000 log 2 per decade"
    ],
    "answer": "8000 log 2 per decade",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dP}{dt} = 1000 \\times 2^{t}\\log 2 = P\\log 2\\), so when P = 8000 the rate is 8000 log 2 per decade. Correct option: (D)."
    ],
    "finalAnswer": "(D) 8000 log 2 per decade",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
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
      "1/40",
      "2/125",
      "4/125",
      "1/50"
    ],
    "answer": "2/125",
    "solutionSteps": [
      "[1 mark] \\(\\frac{d\\theta}{dx} = \\frac{1}{1 + x^{2}/1600} \\cdot \\frac{1}{40} = \\frac{40}{1600 + x^{2}}\\), which is 40/2500 = 2/125 at x = 30. Correct option: (B)."
    ],
    "finalAnswer": "(B) 2/125",
    "isCompetencyBased": false,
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
      "−3/4",
      "3/4",
      "−4/3",
      "4/3"
    ],
    "answer": "−3/4",
    "solutionSteps": [
      "[1 mark] 2x + 2y \\(\\frac{dy}{dx}\\) = 0 gives \\(\\frac{dy}{dx}\\) = −x/y = −3/4 at (3, 4). Correct option: (A)."
    ],
    "finalAnswer": "(A) −3/4",
    "isCompetencyBased": false,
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
      "P is continuous but not differentiable",
      "P is neither continuous nor differentiable",
      "P is both continuous and differentiable"
    ],
    "answer": "P is continuous but not differentiable",
    "solutionSteps": [
      "[1 mark] An unbroken graph means P is continuous; a sharp corner means the left and right derivatives differ, so P is not differentiable there. Correct option: (B)."
    ],
    "finalAnswer": "(B) P is continuous but not differentiable",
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
      "differentiable",
      "not continuous",
      "continuous but not differentiable",
      "not defined"
    ],
    "answer": "continuous but not differentiable",
    "solutionSteps": [
      "[1 mark] Both pieces give 20 at t = 5, so v is continuous. The left derivative is 4 and the right derivative is −2, so v is not differentiable at t = 5. Correct option: (C)."
    ],
    "finalAnswer": "(C) continuous but not differentiable",
    "isCompetencyBased": false,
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
    "questionText": "A van's fuel cost per trip is C(x) = 100 + 5|x − 40| rupees, where x km/h is its average speed. C is NOT differentiable at:",
    "options": [
      "x = 40 only",
      "no value of x",
      "x = 0 only",
      "x = 0 and x = 40"
    ],
    "answer": "x = 40 only",
    "solutionSteps": [
      "[1 mark] |x − 40| has a corner at x = 40 (LHD = −5, RHD = 5) and is differentiable elsewhere, so C fails to be differentiable only at x = 40. Correct option: (A)."
    ],
    "finalAnswer": "(A) x = 40 only",
    "isCompetencyBased": false,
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
    "questionText": "f(x) = x + 1 for x < 1; f(x) = 2x for 1 ≤ x < 3; f(x) = x + 4 for x ≥ 3. The number of points at which f is discontinuous is:",
    "options": [
      "0",
      "2",
      "3",
      "1"
    ],
    "answer": "1",
    "solutionSteps": [
      "[1 mark] At x = 1: LHL = 2 = f(1) = RHL, so f is continuous. At x = 3: LHL = 6 but f(3) = 7, so f is discontinuous. Elsewhere each piece is a polynomial. One point. Correct option: (D)."
    ],
    "finalAnswer": "(D) 1",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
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
      "(2, 4)",
      "(2, 3)",
      "(4, 2)"
    ],
    "answer": "(2, 4)",
    "solutionSteps": [
      "[1 mark] LHL = 1 + a = 3 gives a = 2; RHL = b − 1 = 3 gives b = 4. Correct option: (B)."
    ],
    "finalAnswer": "(B) (2, 4)",
    "isCompetencyBased": false,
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
      "5π√3/12 °C per hour",
      "5π/12 °C per hour",
      "10π/12 °C per hour",
      "5 °C per hour"
    ],
    "answer": "5π/12 °C per hour",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dT}{dt} = \\frac{10\\pi}{12}\\cos\\frac{\\pi t}{12}\\). At 10 am, t = 4 and cos(π/3) = 1/2, so the rate is 5π/12 °C per hour. Correct option: (B)."
    ],
    "finalAnswer": "(B) 5π/12 °C per hour",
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
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A ball is thrown so that its position after t seconds is x = 20t, y = 20t − 5t² (in metres). At what time is the ball moving horizontally?",
    "options": [
      "t = 4 s",
      "t = 1 s",
      "t = 0 s",
      "t = 2 s"
    ],
    "answer": "t = 2 s",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx} = \\frac{20 - 10t}{20}\\), which is 0 (horizontal motion) when t = 2. Correct option: (D)."
    ],
    "finalAnswer": "(D) t = 2 s",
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
    "questionText": "A firm's revenue, when it spends x lakh rupees on advertising, is modelled by R(x) = 100x\\(e^{-x/10}\\) lakh rupees. The marginal revenue from advertising is zero when x is:",
    "options": [
      "20",
      "1",
      "10",
      "100"
    ],
    "answer": "10",
    "solutionSteps": [
      "[1 mark] R′(x) = \\(100e^{-x/10}\\left(1 - \\frac{x}{10}\\right)\\), which is 0 only when x = 10. Correct option: (C)."
    ],
    "finalAnswer": "(C) 10",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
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
    "questionText": "A particle's position on a line is s(t) = 2t³ − 15t² + 24t metres at time t seconds. Its acceleration is zero at:",
    "options": [
      "t = 1",
      "t = 5/2",
      "t = 4",
      "t = 1 and t = 4"
    ],
    "answer": "t = 5/2",
    "solutionSteps": [
      "[1 mark] Acceleration = s″(t) = 12t − 30, which is 0 at t = 5/2. (The velocity 6t² − 30t + 24 = 6(t − 1)(t − 4) is 0 at t = 1 and t = 4.) Correct option: (B)."
    ],
    "finalAnswer": "(B) t = 5/2",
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
    "questionText": "Rectangular plots, each of area 36 m², have length x m and width y m. For the plot with x = 4, the rate \\(\\frac{dy}{dx}\\) at which the width changes with the length is:",
    "options": [
      "9/4",
      "−4/9",
      "−9/4",
      "−9"
    ],
    "answer": "−9/4",
    "solutionSteps": [
      "[1 mark] xy = 36, so y + x\\(\\frac{dy}{dx}\\) = 0 and \\(\\frac{dy}{dx}\\) = −y/x = −9/4 (y = 9 when x = 4). Correct option: (C)."
    ],
    "finalAnswer": "(C) −9/4",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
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
    "questionText": "A crane's hook is at height h = 10 sin θ metres, and the arm turns so that θ = t/5 radians after t seconds. At what angle θ is the hook rising at half the rate at which it rises at t = 0?",
    "options": [
      "π/6",
      "π/4",
      "π/3",
      "π/2"
    ],
    "answer": "π/3",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dh}{dt} = 10\\cos\\theta \\cdot \\frac{1}{5}\\) = 2 cos θ, which is 2 m/s at t = 0. Half of it: 2 cos θ = 1, so θ = π/3. Correct option: (C)."
    ],
    "finalAnswer": "(C) π/3",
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
      "8",
      "4",
      "0",
      "16"
    ],
    "answer": "8",
    "solutionSteps": [
      "[1 mark] For x ≠ 4, f(x) = x + 4, so \\(\\lim_{x \\to 4} f(x)\\) = 8. Defining f(4) = 8 makes f continuous at 4. Correct option: (A)."
    ],
    "finalAnswer": "(A) 8",
    "isCompetencyBased": false,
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
    "questionText": "The mass of a radioactive sample is m(t) = \\(80e^{-t/20}\\) grams after t years. After how many years has the rate of decay fallen to half its value at t = 0?",
    "options": [
      "10",
      "40",
      "\\(\\frac{\\log 2}{20}\\)",
      "20 log 2"
    ],
    "answer": "20 log 2",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dm}{dt} = -4e^{-t/20}\\); its size is half of 4 when \\(e^{-t/20}\\) = 1/2, i.e. t = 20 log 2. Correct option: (D)."
    ],
    "finalAnswer": "(D) 20 log 2",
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
      "\\(\\frac{1}{2(1 + x^{2})}\\)",
      "\\(\\frac{1}{1 + x^{2}}\\)",
      "\\(-\\frac{1}{2(1 + x^{2})}\\)",
      "\\(-\\frac{1}{1 + x^{2}}\\)"
    ],
    "answer": "\\(-\\frac{1}{2(1 + x^{2})}\\)",
    "solutionSteps": [
      "[1 mark] Put x = tan α, −π/2 < α < π/2: √(1 + x²) − x = (1 − sin α)/cos α = tan(π/4 − α/2), with π/4 − α/2 in (0, π/2). So θ = π/4 − (1/2) tan⁻¹x and \\(\\frac{d\\theta}{dx} = -\\frac{1}{2(1 + x^{2})}\\). Correct option: (C)."
    ],
    "finalAnswer": "(C) \\(-\\frac{1}{2(1 + x^{2})}\\)",
    "isCompetencyBased": false,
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
    "bloomSkill": "Applying",
    "questionText": "For f(x) = \\(x^{1/3}\\), x ∈ \\(\\mathbf{R}\\), at x = 0 the function f is:",
    "options": [
      "continuous but not differentiable",
      "differentiable, with f′(0) = 0",
      "differentiable, with f′(0) = 1/3",
      "not continuous"
    ],
    "answer": "continuous but not differentiable",
    "solutionSteps": [
      "[1 mark] \\(\\lim_{h \\to 0} h^{1/3}\\) = 0 = f(0), so f is continuous; \\(\\frac{f(h) - f(0)}{h} = h^{-2/3}\\) → ∞, so f is not differentiable at 0. Correct option: (A)."
    ],
    "finalAnswer": "(A) continuous but not differentiable",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-78",
    "modelledOn": "C12M-CBSEQB-78"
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
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "f(x) = ax³ + b for x ≤ 2 and f(x) = 12x − 10 for x > 2. If f is differentiable at x = 2, then (a, b) is:",
    "options": [
      "(1, 4)",
      "(2, −2)",
      "(6, 1)",
      "(1, 6)"
    ],
    "answer": "(1, 6)",
    "solutionSteps": [
      "[1 mark] Equal one-sided derivatives: 12a = 12, so a = 1. Continuity: 8a + b = 14, so b = 6. Correct option: (D)."
    ],
    "finalAnswer": "(D) (1, 6)",
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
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
    "isCompetencyBased": false,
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
    "questionText": "If y = \\((2x + 1)^{3}(x + 3)^{2}\\), then by logarithmic differentiation \\(\\frac{dy}{dx}\\) at x = 0 is:",
    "options": [
      "60",
      "54",
      "20/3",
      "33"
    ],
    "answer": "60",
    "solutionSteps": [
      "[1 mark] log y = 3 log(2x + 1) + 2 log(x + 3), so \\(\\frac{1}{y}\\frac{dy}{dx} = \\frac{6}{2x + 1} + \\frac{2}{x + 3}\\) = 20/3 at x = 0; y(0) = 9, so \\(\\frac{dy}{dx}\\) = 60. Correct option: (A)."
    ],
    "finalAnswer": "(A) 60",
    "isCompetencyBased": false,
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
      "2",
      "1",
      "3",
      "0"
    ],
    "answer": "3",
    "solutionSteps": [
      "[1 mark] Each modulus term has a corner where its inside is 0: x = 0, x = 2 and x = −1. At each of these, one term has a corner and the other two are differentiable, so f is not differentiable at 3 points. Correct option: (C)."
    ],
    "finalAnswer": "(C) 3",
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
      "2",
      "1",
      "3",
      "0"
    ],
    "answer": "2",
    "solutionSteps": [
      "[1 mark] x² − 4 changes sign at x = −2 and x = 2, where the graph has corners (for example at x = 2, LHD = −4 and RHD = 4). At x = 0, f = 4 − x² is differentiable. So there are 2 points. Correct option: (A)."
    ],
    "finalAnswer": "(A) 2",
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
      "1",
      "0",
      "3"
    ],
    "answer": "1",
    "solutionSteps": [
      "[1 mark] (x − 2)|x − 2| is −(x − 2)² for x < 2 and (x − 2)² for x ≥ 2; both one-sided derivatives at 2 are 0, so it is differentiable at x = 2. |x + 1| has a corner at x = −1. So f fails to be differentiable only at x = −1: 1 point. Correct option: (B)."
    ],
    "finalAnswer": "(B) 1",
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
    "questionText": "If y = tan x, −π/2 < x < π/2, show that \\(\\frac{d^{2}y}{dx^{2}}\\) = 2y(1 + y²).",
    "answer": "Shown: \\(\\frac{d^{2}y}{dx^{2}}\\) = 2y(1 + y²)",
    "solutionSteps": [
      "[0.5 mark] \\(\\frac{dy}{dx}\\) = sec²x.",
      "[0.5 mark] sec²x = 1 + tan²x, so \\(\\frac{dy}{dx}\\) = 1 + y².",
      "[0.5 mark] Differentiating again: \\(\\frac{d^{2}y}{dx^{2}} = 2y\\frac{dy}{dx}\\).",
      "[0.5 mark] = 2y(1 + y²), as required."
    ],
    "finalAnswer": "Shown: \\(\\frac{d^{2}y}{dx^{2}}\\) = 2y(1 + y²)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-5-1-24",
    "modelledOn": "C12M-PYQ-2025-65-5-1-24"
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
    "questionText": "Assertion (A): f(x) = x² + 3 for x ≤ 1 and f(x) = 5x − 1 for x > 1 is continuous at x = 1. Reason (R): A function defined by two polynomial pieces is continuous at the point where the pieces join.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] LHL = f(1) = 4 and RHL = \\(\\lim_{x \\to 1^{+}} (5x - 1)\\) = 4, so Assertion (A) is true. Reason (R) is false: for example x² for x ≤ 1 and x + 5 for x > 1 jumps at 1. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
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
    "subtopic": "Exponential/log functions, logarithmic differentiation, parametric forms, second-order derivatives",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = |log x|, x > 0, is not differentiable at x = 1. Reason (R): |log x| ≥ 0 for every x > 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] For x < 1, f = −log x, so LHD = −1; for x > 1, f = log x, so RHD = 1. LHD ≠ RHD, so Assertion (A) is true. Reason (R) is true, since an absolute value is never negative, but it says nothing about the one-sided derivatives at x = 1. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): f(x) = x² + |x − 3| is continuous at every real x. Reason (R): f(x) = x² + |x − 3| is not differentiable at x = 3.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] x² and |x − 3| are continuous everywhere, so their sum is: Assertion (A) is true. Reason (R) is true (LHD = 5, RHD = 7 at x = 3), but a corner says nothing about continuity. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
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
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = x²|x − 2| is not differentiable at x = 2. Reason (R): If g is differentiable at c and g(c) ≠ 0, then g(x)|x − c| is not differentiable at c.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true: the one-sided derivatives of g(x)|x − c| at c are −g(c) and g(c), which differ when g(c) ≠ 0. With g(x) = x², g(2) = 4: LHD = −4, RHD = 4, which gives Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): If x = 3t and y = t³, then \\(\\frac{d^{2}y}{dx^{2}}\\) = 2t. Reason (R): For a curve given by x = f(t), y = g(t), \\(\\frac{d^{2}y}{dx^{2}} = \\frac{d}{dt}\\left(\\frac{dy}{dx}\\right) \\cdot \\frac{dt}{dx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true. Here \\(\\frac{dy}{dx} = \\frac{3t^{2}}{3}\\) = t², so \\(\\frac{d^{2}y}{dx^{2}} = 2t \\cdot \\frac{1}{3} = \\frac{2t}{3}\\), not 2t. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): If y = \\(5^{x}\\), then \\(\\frac{dy}{dx} = x \\cdot 5^{x - 1}\\). Reason (R): \\(\\frac{d}{dx}(a^{x}) = a^{x}\\log a\\) for a > 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true, and it gives \\(\\frac{dy}{dx} = 5^{x}\\log 5\\); the power rule does not apply to a variable exponent, so Assertion (A) is false. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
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
    "questionText": "Assertion (A): If y = tan⁻¹x, then (1 + x²)\\(\\frac{d^{2}y}{dx^{2}} + 2x\\frac{dy}{dx}\\) = 0. Reason (R): If y = tan⁻¹x, then (1 + x²)\\(\\frac{dy}{dx}\\) = 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true. Differentiating (1 + x²)y′ = 1 gives (1 + x²)y″ + 2xy′ = 0, which is Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): f(x) = √x is continuous at every point of its domain [0, ∞). Reason (R): f(x) = √x is differentiable at x = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] √x is continuous on [0, ∞), including the right-hand limit 0 at x = 0, so Assertion (A) is true. Reason (R) is false: \\(\\lim_{h \\to 0^{+}} \\frac{\\sqrt{h}}{h}\\) is not finite. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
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
    "questionText": "Assertion (A): f(x) = |x| + 2|x − 1| is differentiable at x = 1. Reason (R): For 0 < x < 1, f(x) = 2 − x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true: for 0 < x < 1, f = x + 2(1 − x) = 2 − x, so LHD = −1. For x > 1, f = 3x − 2, so RHD = 3. LHD ≠ RHD, so Assertion (A) is false. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): f(x) = |x − 1| + |x − 2| is continuous at every real x. Reason (R): f(x) = 1 for every x in [1, 2].",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] |x − 1| and |x − 2| are continuous everywhere, so their sum is: Assertion (A) is true. Reason (R) is true (on [1, 2], f = (x − 1) + (2 − x) = 1), but it covers only [1, 2] and does not explain continuity elsewhere. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): f(x) = sin x + |sin x| is not differentiable at x = 0. Reason (R): |sin x| is not differentiable at x = 0, while sin x is differentiable at x = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true (|sin x| has LHD = −1, RHD = 1 at 0). The sum of a function differentiable at 0 and one not differentiable at 0 is not differentiable at 0, so Reason (R) gives Assertion (A) (LHD = 0, RHD = 2). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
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
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): \\(\\frac{d}{dx}\\log(x^{2} + 1) = \\frac{2x}{x^{2} + 1}\\) for every real x. Reason (R): If u is differentiable and u(x) > 0, then \\(\\frac{d}{dx}\\log u = \\frac{u'}{u}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is the chain rule for log and is true. With u = x² + 1 > 0 and u′ = 2x it gives Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x) = |tan x|, −π/2 < x < π/2, is not differentiable at x = 0. Reason (R): If g is differentiable at c, then |g(x)| is never differentiable at c.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] At 0: LHD = −1 and RHD = 1, so Assertion (A) is true. Reason (R) is false: g(x) = x² is differentiable at 0 and so is |g(x)| = x². Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): y = \\(e^{3x}\\) satisfies \\(\\frac{d^{2}y}{dx^{2}}\\) = 9y. Reason (R): If y = \\(e^{mx}\\), then \\(\\frac{d^{2}y}{dx^{2}} = m^{2}e^{mx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true (y′ = \\(me^{mx}\\), y″ = \\(m^{2}e^{mx}\\)). With m = 3 it gives y″ = \\(9e^{3x}\\) = 9y, which is Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): \\(\\frac{d}{dx}\\log(1 + e^{x}) = \\frac{e^{x}}{1 + e^{x}}\\) for every real x. Reason (R): log(1 + \\(e^{x}\\)) > 0 for every real x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By the chain rule, Assertion (A) is true. Reason (R) is true, because 1 + \\(e^{x}\\) > 1, but the sign of the function does not give its derivative. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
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
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-S-1-20",
    "modelledOn": "C12M-PYQ-2025-65-S-1-20"
  }
];
