// Class 12 Maths — LazyTopper-authored questions, chapter: Differential Equations (C12-AUTHORED-3 CALC, 11 Dec 2026).
// Each row is ORIGINAL (own context, numbers and wording), modelled on the official bank row named in `shapedFrom` / `modelledOn`.
// Reference books gave question types only; no reference or official question is copied, reworded or renumbered.
// Internal provenance fields (origin / questionProvenance / shapedFrom / modelledOn) must never be shown to students.
// Every number was checked with sympy (outputs/c12-analysis/authored3/CALC) at authoring time; the blind second solve is run by the coordinator.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_DIFFERENTIAL_EQUATIONS_AUTHORED3: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-DE-069",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "The mass y (in kg) of a pollutant in a small lake t years after monitoring starts satisfies \\(\\frac{dy}{dt} + 2y = 4te^{-t}\\): pollutant flows in at the rate \\(4te^{-t}\\) kg per year and is removed at the rate 2y kg per year. At t = 0 the lake holds 6 kg of the pollutant. Find y as a function of t.",
    "answer": "y = \\(4(t - 1)e^{-t} + 10e^{-2t}\\)",
    "solutionSteps": [
      "[0.5 mark] The equation is linear: \\(\\frac{dy}{dt}\\) + Py = Q with P = 2 and Q = \\(4te^{-t}\\).",
      "[1 mark] I.F. = \\(e^{\\int 2\\,dt} = e^{2t}\\).",
      "[0.5 mark] The solution is \\(ye^{2t} = \\int 4te^{-t} \\cdot e^{2t}\\,dt = \\int 4te^{t}\\,dt\\).",
      "[1 mark] By parts, \\(\\int 4te^{t}\\,dt = 4(te^{t} - e^{t}) + C\\), so \\(ye^{2t} = 4(t - 1)e^{t} + C\\).",
      "[1 mark] At t = 0, y = 6: 6 = 4(−1) + C, so C = 10.",
      "[1 mark] y = \\(4(t - 1)e^{-t} + 10e^{-2t}\\)."
    ],
    "finalAnswer": "y = \\(4(t - 1)e^{-t} + 10e^{-2t}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-34a",
    "modelledOn": "C12M-PYQ-2026-65-4-1-34a"
  },
  {
    "id": "C12M-LT-DE-070",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Find the particular solution of the differential equation \\(\\frac{dy}{dx}\\) + y tan x = x cos²x, −π/2 < x < π/2, given that y = 2 when x = 0.",
    "answer": "y = cos x (x sin x + cos x + 1)",
    "solutionSteps": [
      "[0.5 mark] Linear in y with P = tan x and Q = x cos²x.",
      "[1 mark] I.F. = \\(e^{\\int \\tan x\\,dx} = e^{\\log \\sec x}\\) = sec x (sec x > 0 here).",
      "[0.5 mark] y sec x = ∫ x cos²x · sec x dx = ∫ x cos x dx.",
      "[1 mark] By parts, ∫ x cos x dx = x sin x + cos x + C, so y sec x = x sin x + cos x + C.",
      "[1 mark] At x = 0, y = 2: 2 = 0 + 1 + C, so C = 1.",
      "[1 mark] y = cos x (x sin x + cos x + 1)."
    ],
    "finalAnswer": "y = cos x (x sin x + cos x + 1)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-34a",
    "modelledOn": "C12M-PYQ-2026-65-4-1-34a"
  },
  {
    "id": "C12M-LT-DE-071",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Solve the differential equation y dx = \\((y^{2}e^{y} - x)\\,dy\\), y > 0, given that x = 0 when y = 1.",
    "answer": "\\(xy = e^{y}(y^{2} - 2y + 2) - e\\)",
    "solutionSteps": [
      "[1 mark] Dividing by y dy: \\(\\frac{dx}{dy} + \\frac{x}{y} = ye^{y}\\), a linear equation in x with P = 1/y and Q = \\(ye^{y}\\).",
      "[0.5 mark] I.F. = \\(e^{\\int \\frac{1}{y}\\,dy}\\) = \\(e^{\\log y}\\) = y.",
      "[0.5 mark] The solution is \\(xy = \\int y^{2}e^{y}\\,dy\\).",
      "[1 mark] By parts twice: \\(\\int y^{2}e^{y}\\,dy = y^{2}e^{y} - \\int 2ye^{y}\\,dy = y^{2}e^{y} - 2ye^{y} + 2e^{y}\\) + C.",
      "[0.5 mark] So \\(xy = e^{y}(y^{2} - 2y + 2) + C\\).",
      "[1 mark] x = 0 when y = 1: 0 = e(1 − 2 + 2) + C, so C = −e.",
      "[0.5 mark] The particular solution is \\(xy = e^{y}(y^{2} - 2y + 2) - e\\)."
    ],
    "finalAnswer": "\\(xy = e^{y}(y^{2} - 2y + 2) - e\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-34a",
    "modelledOn": "C12M-PYQ-2026-65-4-1-34a"
  },
  {
    "id": "C12M-LT-DE-072",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "The temperature y (in °C) inside a greenhouse t hours after a heater is set to a cycle satisfies \\(\\frac{dy}{dt}\\) = 20 + 5 sin t − y. At t = 0 the temperature is 15 °C. Find y as a function of t.",
    "answer": "y = \\(20 + \\frac{5}{2}(\\sin t - \\cos t) - \\frac{5}{2}e^{-t}\\)",
    "solutionSteps": [
      "[0.5 mark] Rewrite as \\(\\frac{dy}{dt}\\) + y = 20 + 5 sin t: linear with P = 1 and Q = 20 + 5 sin t.",
      "[0.5 mark] I.F. = \\(e^{\\int 1\\,dt} = e^{t}\\).",
      "[0.5 mark] \\(ye^{t} = \\int (20e^{t} + 5e^{t}\\sin t)\\,dt\\).",
      "[1 mark] Let J = \\(\\int e^{t}\\sin t\\,dt\\). By parts twice, J = \\(e^{t}\\sin t - e^{t}\\cos t - J\\), so J = \\(\\frac{e^{t}}{2}(\\sin t - \\cos t)\\).",
      "[0.5 mark] \\(ye^{t} = 20e^{t} + \\frac{5}{2}e^{t}(\\sin t - \\cos t) + C\\).",
      "[1 mark] At t = 0, y = 15: 15 = 20 − 5/2 + C, so C = −5/2.",
      "[1 mark] y = \\(20 + \\frac{5}{2}(\\sin t - \\cos t) - \\frac{5}{2}e^{-t}\\) °C."
    ],
    "finalAnswer": "y = \\(20 + \\frac{5}{2}(\\sin t - \\cos t) - \\frac{5}{2}e^{-t}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-34a",
    "modelledOn": "C12M-PYQ-2026-65-4-1-34a"
  },
  {
    "id": "C12M-LT-DE-073",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "D",
    "marks": 5,
    "format": "Long",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Find the particular solution of the differential equation \\(x\\frac{dy}{dx} - y = x^{3}e^{x}\\), x > 0, given that y = 2 when x = 1.",
    "answer": "y = \\(x(x - 1)e^{x} + 2x\\)",
    "solutionSteps": [
      "[0.5 mark] Dividing by x: \\(\\frac{dy}{dx} - \\frac{y}{x} = x^{2}e^{x}\\), linear with P = −1/x and Q = \\(x^{2}e^{x}\\).",
      "[1 mark] I.F. = \\(e^{-\\int \\frac{1}{x}\\,dx} = e^{-\\log x}\\) = 1/x.",
      "[0.5 mark] \\(\\frac{y}{x} = \\int \\frac{1}{x} \\cdot x^{2}e^{x}\\,dx = \\int xe^{x}\\,dx\\).",
      "[1 mark] By parts, \\(\\int xe^{x}\\,dx = (x - 1)e^{x} + C\\), so \\(\\frac{y}{x} = (x - 1)e^{x} + C\\).",
      "[1 mark] At x = 1, y = 2: 2 = 0 + C, so C = 2.",
      "[1 mark] y = \\(x(x - 1)e^{x} + 2x\\)."
    ],
    "finalAnswer": "y = \\(x(x - 1)e^{x} + 2x\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-4-1-34a",
    "modelledOn": "C12M-PYQ-2026-65-4-1-34a"
  },
  {
    "id": "C12M-LT-DE-074",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A bacteria culture grows according to \\(\\frac{dN}{dt} = \\frac{N}{2}\\), where N is the number of bacteria after t hours, and N = 200 at t = 0. Then N is:",
    "options": [
      "\\(200e^{t/2}\\)",
      "\\(200e^{2t}\\)",
      "\\(200 + e^{t/2}\\)",
      "\\(\\frac{t}{2} + 200\\)"
    ],
    "answer": "\\(200e^{t/2}\\)",
    "solutionSteps": [
      "[1 mark] Separating, \\(\\frac{dN}{N} = \\frac{dt}{2}\\), so log N = t/2 + C. N(0) = 200 gives N = \\(200e^{t/2}\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) \\(200e^{t/2}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-88",
    "modelledOn": "C12M-CBSEQB-88"
  },
  {
    "id": "C12M-LT-DE-075",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "A seedling's height h (in cm) grows according to \\(\\frac{dh}{dt}\\) = 3t² + 2, where t is in weeks, and h = 5 cm at t = 0. Its height after 2 weeks is:",
    "options": [
      "19 cm",
      "17 cm",
      "12 cm",
      "14 cm"
    ],
    "answer": "17 cm",
    "solutionSteps": [
      "[1 mark] h = t³ + 2t + C, and h(0) = 5 gives C = 5. So h(2) = 8 + 4 + 5 = 17 cm. Correct option: (B)."
    ],
    "finalAnswer": "(B) 17 cm",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-87",
    "modelledOn": "C12M-CBSEQB-87"
  },
  {
    "id": "C12M-LT-DE-076",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A cup of tea cools in a room at 25 °C according to \\(\\frac{dT}{dt}\\) = −k(T − 25), k > 0, where T is its temperature (°C) after t minutes. If T = 85 at t = 0, then T is:",
    "options": [
      "\\(85 - 60e^{-kt}\\)",
      "\\(25 + 85e^{-kt}\\)",
      "\\(25 + 60e^{-kt}\\)",
      "\\(85e^{-kt}\\)"
    ],
    "answer": "\\(25 + 60e^{-kt}\\)",
    "solutionSteps": [
      "[1 mark] Separating, \\(\\frac{dT}{T - 25}\\) = −k dt, so log|T − 25| = −kt + C and T − 25 = \\(Ae^{-kt}\\). T(0) = 85 gives A = 60. Correct option: (C)."
    ],
    "finalAnswer": "(C) \\(25 + 60e^{-kt}\\)",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-88",
    "modelledOn": "C12M-CBSEQB-88"
  },
  {
    "id": "C12M-LT-DE-077",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Money in a savings scheme grows according to \\(\\frac{dA}{dt} = \\frac{A}{20}\\), where A is the amount (in rupees) after t years. The time taken for the amount to double is:",
    "options": [
      "20 years",
      "10 years",
      "(log 2)/20 years",
      "20 log 2 years"
    ],
    "answer": "20 log 2 years",
    "solutionSteps": [
      "[1 mark] Separating, log A = t/20 + C, so A = \\(A_{0}e^{t/20}\\). A = 2A₀ when \\(e^{t/20}\\) = 2, i.e. t = 20 log 2 years (about 13.9 years). Correct option: (D)."
    ],
    "finalAnswer": "(D) 20 log 2 years",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-87",
    "modelledOn": "C12M-CBSEQB-87"
  },
  {
    "id": "C12M-LT-DE-078",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Water drains from a tank so that the depth h (in m) after t minutes satisfies \\(\\frac{dh}{dt} = -2\\sqrt{h}\\), with h = 9 at t = 0. The tank becomes empty when t is:",
    "options": [
      "3 minutes",
      "9 minutes",
      "4.5 minutes",
      "6 minutes"
    ],
    "answer": "3 minutes",
    "solutionSteps": [
      "[1 mark] Separating, \\(\\frac{dh}{\\sqrt{h}}\\) = −2 dt, so 2√h = −2t + C. h(0) = 9 gives C = 6, so √h = 3 − t, and h = 0 at t = 3. Correct option: (A)."
    ],
    "finalAnswer": "(A) 3 minutes",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-88",
    "modelledOn": "C12M-CBSEQB-88"
  },
  {
    "id": "C12M-LT-DE-079",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "News spreads in a town of 1000 people so that \\(\\frac{dN}{dt}\\) = k(1000 − N), where N people have heard it after t hours. If N = 0 at t = 0 and N = 500 at t = 1, then N at t = 2 is:",
    "options": [
      "600",
      "750",
      "1000",
      "875"
    ],
    "answer": "750",
    "solutionSteps": [
      "[1 mark] Separating, 1000 − N = \\(1000e^{-kt}\\). N(1) = 500 gives \\(e^{-k}\\) = 1/2. So N(2) = 1000(1 − 1/4) = 750. Correct option: (B)."
    ],
    "finalAnswer": "(B) 750",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-CBSEQB-87",
    "modelledOn": "C12M-CBSEQB-87"
  },
  {
    "id": "C12M-LT-DE-080",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Solve the differential equation \\(xy^{2}\\frac{dy}{dx}\\) = x³ + y³, x > 0.",
    "answer": "y³ = 3x³ log x + 3Cx³ (C an arbitrary constant)",
    "solutionSteps": [
      "[0.5 mark] \\(\\frac{dy}{dx} = \\frac{x^{3} + y^{3}}{xy^{2}}\\) is homogeneous. Put y = vx, so \\(\\frac{dy}{dx} = v + x\\frac{dv}{dx}\\).",
      "[1 mark] \\(v + x\\frac{dv}{dx} = \\frac{1 + v^{3}}{v^{2}} = \\frac{1}{v^{2}} + v\\), so \\(v^{2}\\,dv = \\frac{dx}{x}\\).",
      "[1 mark] Integrating: \\(\\frac{v^{3}}{3}\\) = log x + C.",
      "[0.5 mark] With v = y/x: y³ = 3x³ log x + 3Cx³."
    ],
    "finalAnswer": "y³ = 3x³ log x + 3Cx³ (C an arbitrary constant)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-13",
    "modelledOn": "C12M-PYQ-2026-65-3-1-13"
  },
  {
    "id": "C12M-LT-DE-081",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Solve the differential equation \\(\\frac{dy}{dx}\\) + y cot x = 2 cos x, 0 < x < π.",
    "answer": "y = sin x + C cosec x",
    "solutionSteps": [
      "[0.5 mark] Linear in y with P = cot x and Q = 2 cos x.",
      "[1 mark] I.F. = \\(e^{\\int \\cot x\\,dx} = e^{\\log \\sin x}\\) = sin x (sin x > 0 here).",
      "[1 mark] y sin x = ∫ 2 sin x cos x dx = sin²x + C.",
      "[0.5 mark] y = sin x + C cosec x."
    ],
    "finalAnswer": "y = sin x + C cosec x",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-13",
    "modelledOn": "C12M-PYQ-2026-65-3-1-13"
  },
  {
    "id": "C12M-LT-DE-082",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "C",
    "marks": 3,
    "format": "Short",
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Solve the differential equation \\(x\\frac{dy}{dx}\\) = 2y + x³, x > 0.",
    "answer": "y = x³ + Cx²",
    "solutionSteps": [
      "[0.5 mark] Standard form: \\(\\frac{dy}{dx} - \\frac{2}{x}y\\) = x², linear with P = −2/x and Q = x².",
      "[1 mark] I.F. = \\(e^{-\\int \\frac{2}{x}\\,dx} = e^{-2\\log x}\\) = 1/x².",
      "[1 mark] \\(\\frac{y}{x^{2}} = \\int x^{2} \\cdot \\frac{1}{x^{2}}\\,dx\\) = x + C.",
      "[0.5 mark] y = x³ + Cx²."
    ],
    "finalAnswer": "y = x³ + Cx²",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-13",
    "modelledOn": "C12M-PYQ-2026-65-3-1-13"
  },
  {
    "id": "C12M-LT-DE-083",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Which of the following functions is a solution of the differential equation \\(\\frac{d^{2}y}{dx^{2}}\\) − 9y = 0?",
    "options": [
      "y = \\(e^{9x}\\)",
      "y = cos 3x",
      "y = \\(e^{3x}\\)",
      "y = sin 3x"
    ],
    "answer": "y = \\(e^{3x}\\)",
    "solutionSteps": [
      "[1 mark] For y = \\(e^{3x}\\), y″ = \\(9e^{3x}\\) = 9y. For sin 3x and cos 3x, y″ = −9y, and for \\(e^{9x}\\), y″ = 81y. Correct option: (C)."
    ],
    "finalAnswer": "(C) y = \\(e^{3x}\\)",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-S-1-14",
    "modelledOn": "C12M-PYQ-2024-65-S-1-14"
  },
  {
    "id": "C12M-LT-DE-084",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "If y = \\(e^{kx}\\) is a solution of \\(\\frac{d^{2}y}{dx^{2}} + \\frac{dy}{dx}\\) − 6y = 0, then the values of k are:",
    "options": [
      "−2 and 3",
      "1 and −6",
      "−2 and −3",
      "2 and −3"
    ],
    "answer": "2 and −3",
    "solutionSteps": [
      "[1 mark] Substituting: \\(e^{kx}\\)(k² + k − 6) = 0, so k² + k − 6 = (k − 2)(k + 3) = 0, giving k = 2 or k = −3. Correct option: (D)."
    ],
    "finalAnswer": "(D) 2 and −3",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-S-1-14",
    "modelledOn": "C12M-PYQ-2024-65-S-1-14"
  },
  {
    "id": "C12M-LT-DE-085",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Which of the following is a solution of the differential equation \\(x\\frac{dy}{dx}\\) = y + x², where C is an arbitrary constant?",
    "options": [
      "y = x² + Cx",
      "y = x² + C",
      "y = Cx²",
      "y = x² log x"
    ],
    "answer": "y = x² + Cx",
    "solutionSteps": [
      "[1 mark] For y = x² + Cx: \\(x\\frac{dy}{dx}\\) = x(2x + C) = 2x² + Cx, and y + x² = 2x² + Cx. The other three fail on substitution. Correct option: (A)."
    ],
    "finalAnswer": "(A) y = x² + Cx",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-S-1-14",
    "modelledOn": "C12M-PYQ-2024-65-S-1-14"
  },
  {
    "id": "C12M-LT-DE-086",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "The general solution of the differential equation \\(\\frac{d^{2}y}{dx^{2}}\\) = 6x is (C₁, C₂ arbitrary constants):",
    "options": [
      "y = x³ + C₁x² + C₂",
      "y = x³ + C₁x + C₂",
      "y = x³ + C₁",
      "y = 3x² + C₁"
    ],
    "answer": "y = x³ + C₁x + C₂",
    "solutionSteps": [
      "[1 mark] Integrating once: \\(\\frac{dy}{dx}\\) = 3x² + C₁; again: y = x³ + C₁x + C₂. A second-order equation needs two arbitrary constants, and y = x³ + C₁x² + C₂ does not satisfy it. Correct option: (B)."
    ],
    "finalAnswer": "(B) y = x³ + C₁x + C₂",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-S-1-14",
    "modelledOn": "C12M-PYQ-2024-65-S-1-14"
  },
  {
    "id": "C12M-LT-DE-087",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "MCQ",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "For an arbitrary constant C, the function y = sin(x + C) is a solution of which differential equation?",
    "options": [
      "\\(\\frac{d^{2}y}{dx^{2}}\\) − y = 0",
      "\\(\\left(\\frac{dy}{dx}\\right)^{2}\\) − y² = 1",
      "\\(\\left(\\frac{dy}{dx}\\right)^{2}\\) + y² = 1",
      "\\(\\frac{dy}{dx}\\) + y = 0"
    ],
    "answer": "\\(\\left(\\frac{dy}{dx}\\right)^{2}\\) + y² = 1",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dy}{dx}\\) = cos(x + C), so \\(\\left(\\frac{dy}{dx}\\right)^{2}\\) + y² = cos²(x + C) + sin²(x + C) = 1. The other equations fail for general x. Correct option: (C)."
    ],
    "finalAnswer": "(C) \\(\\left(\\frac{dy}{dx}\\right)^{2}\\) + y² = 1",
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2024-65-S-1-14",
    "modelledOn": "C12M-PYQ-2024-65-S-1-14"
  },
  {
    "id": "C12M-LT-DE-088",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The order of the differential equation \\(\\frac{d^{2}y}{dx^{2}} + 3\\frac{dy}{dx}\\) − 4y = 0 is 2. Reason (R): The order of a differential equation is the order of the highest order derivative occurring in it.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The highest derivative is \\(\\frac{d^{2}y}{dx^{2}}\\), of order 2. Reason (R) is the definition that gives this. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-089",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The degree of the differential equation \\(\\left(\\frac{d^{2}y}{dx^{2}}\\right)^{3} + \\left(\\frac{dy}{dx}\\right)^{4}\\) + y = 0 is 4. Reason (R): When a differential equation is a polynomial in its derivatives, its degree is the highest power of its highest order derivative.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is the true definition. The highest order derivative is \\(\\frac{d^{2}y}{dx^{2}}\\), whose power is 3, so the degree is 3, not 4 (4 is the power of the lower derivative \\(\\frac{dy}{dx}\\)). Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-090",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The degree of the differential equation \\(\\frac{d^{2}y}{dx^{2}}\\) + sin\\(\\left(\\frac{dy}{dx}\\right)\\) = 0 is not defined. Reason (R): Every differential equation has a degree.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] The equation is not a polynomial in \\(\\frac{dy}{dx}\\) (it appears inside sin), so its degree is not defined: Assertion (A) is true. Reason (R) is false, and this equation is the counter-example. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-091",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): y = \\(e^{2x}\\) is a solution of the differential equation \\(\\frac{dy}{dx}\\) = 2y. Reason (R): \\(e^{2x}\\) > 0 for every real x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\(\\frac{d}{dx}\\left(e^{2x}\\right) = 2e^{2x}\\) = 2y, so Assertion (A) is true. Reason (R) is true but plays no part in checking the solution. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-092",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The general solution of \\(\\frac{d^{2}y}{dx^{2}}\\) = 0 contains two arbitrary constants. Reason (R): The general solution of a differential equation of order n contains n arbitrary constants.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The equation has order 2, and its general solution y = C₁x + C₂ has two arbitrary constants, as Reason (R) states. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-093",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The differential equation \\(\\frac{dy}{dx}\\) = x²y cannot be solved by separating the variables. Reason (R): A differential equation of the form \\(\\frac{dy}{dx}\\) = f(x)g(y) can be solved by separating the variables.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true. Here f(x) = x² and g(y) = y, so the equation is separable (\\(\\frac{dy}{y}\\) = x² dx), and Assertion (A) is false. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-094",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The differential equation \\(\\frac{dx}{dy} + \\frac{x}{y}\\) = y², y > 0, is linear. Reason (R): A first-order differential equation is linear only if it can be written as \\(\\frac{dy}{dx}\\) + Py = Q, with P and Q functions of x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] Assertion (A) is true: it is of the form \\(\\frac{dx}{dy}\\) + Px = Q, linear in x. Reason (R) is false, because \\(\\frac{dx}{dy}\\) + Px = Q (P, Q functions of y) is also linear. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-095",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The integrating factor of \\(\\frac{dy}{dx}\\) + 2y = \\(e^{x}\\) is \\(e^{2x}\\). Reason (R): \\(e^{x}\\) > 0 for every real x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] I.F. = \\(e^{\\int 2\\,dx} = e^{2x}\\), so Assertion (A) is true. Reason (R) is true but has nothing to do with the I.F. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-096",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The integrating factor of \\(\\frac{dy}{dx}\\) − y tan x = cos x, −π/2 < x < π/2, is cos x. Reason (R): The I.F. of \\(\\frac{dy}{dx}\\) + Py = Q is \\(e^{\\int P\\,dx}\\), and \\(\\int (-\\tan x)\\,dx\\) = log cos x for −π/2 < x < π/2.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By Reason (R), I.F. = \\(e^{\\log \\cos x}\\) = cos x. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-097",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): f(x, y) = x² + xy + 1 is a homogeneous function of degree 2. Reason (R): f(x, y) is homogeneous of degree n if f(λx, λy) = λⁿ f(x, y) for every λ > 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is the true definition. But f(λx, λy) = λ²(x² + xy) + 1 ≠ λ² f(x, y), because of the constant 1. So Assertion (A) is false. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-098",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The differential equation \\(\\frac{dy}{dx} = \\frac{x + y}{x}\\) is homogeneous. Reason (R): Every differential equation in which y/x appears is homogeneous.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] (x + y)/x = 1 + y/x is a function of y/x alone, so Assertion (A) is true. Reason (R) is false: \\(\\frac{dy}{dx}\\) = y/x + x contains y/x but is not homogeneous. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-099",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): y = \\(Ce^{-x}\\) is the general solution of \\(\\frac{dy}{dx}\\) + y = 0. Reason (R): A solution that contains no arbitrary constant is called a particular solution.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] \\(\\frac{d}{dx}\\left(Ce^{-x}\\right) = -Ce^{-x}\\) = −y, and it has one arbitrary constant for a first-order equation, so Assertion (A) is true. Reason (R) is a true definition, but it is about particular solutions. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-100",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The particular solution of \\(\\frac{dy}{dx}\\) = 2x with y(0) = 3 is y = x² + 3. Reason (R): The general solution of \\(\\frac{dy}{dx}\\) = 2x is y = x² + C, and the condition y(0) = 3 fixes C.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] By Reason (R), y = x² + C and y(0) = 3 gives C = 3. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-101",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): y = sin x + cos x is the general solution of \\(\\frac{d^{2}y}{dx^{2}}\\) + y = 0. Reason (R): y = sin x + cos x satisfies \\(\\frac{d^{2}y}{dx^{2}}\\) + y = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true: y″ = −sin x − cos x = −y. But the general solution of a second-order equation needs two arbitrary constants (y = A sin x + B cos x); sin x + cos x is only a particular solution. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-102",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The order of the differential equation \\(\\left(\\frac{dy}{dx}\\right)^{3}\\) + y = x is 1. Reason (R): The order of a differential equation is the highest power of any derivative occurring in it.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] Only the first derivative occurs, so the order is 1 and Assertion (A) is true. Reason (R) describes the degree, not the order, so it is false. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-103",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The degree of the differential equation \\(\\left(\\frac{dy}{dx}\\right)^{2}\\) + y = x is 2. Reason (R): The order of the differential equation \\(\\left(\\frac{dy}{dx}\\right)^{2}\\) + y = x is 1.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The highest order derivative, \\(\\frac{dy}{dx}\\), occurs with power 2, so Assertion (A) is true. Reason (R) is also true, but the order does not determine the degree. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-104",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For x, y > 0, the general solution of \\(\\frac{dy}{dx} = \\frac{y}{x}\\) is y = Cx. Reason (R): Separating the variables, \\(\\frac{dy}{y} = \\frac{dx}{x}\\), which integrates to log y = log x + log C.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is the correct separation and integration, and it gives y = Cx. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-105",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Linear DEs dy/dx + py = q and dx/dy + px = q",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The integrating factor of \\(x\\frac{dy}{dx}\\) + 2y = x³, x > 0, is \\(e^{2x}\\). Reason (R): The standard form is \\(\\frac{dy}{dx} + \\frac{2}{x}y\\) = x², and its I.F. is \\(e^{\\int \\frac{2}{x}\\,dx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true, and it gives I.F. = \\(e^{2\\log x}\\) = x², not \\(e^{2x}\\). Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-106",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): y = 0 is a solution of the differential equation \\(\\frac{dy}{dx}\\) + y = 0. Reason (R): A differential equation of order 1 has exactly one solution.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] y = 0 gives 0 + 0 = 0, so Assertion (A) is true. Reason (R) is false: every y = \\(Ce^{-x}\\) is a solution. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-107",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The order and the degree of \\(\\frac{dy}{dx}\\) + 3y = 0 are both 1. Reason (R): y = \\(e^{-3x}\\) satisfies \\(\\frac{dy}{dx}\\) + 3y = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Only the first derivative occurs, to the power 1, so Assertion (A) is true. Reason (R) is true, since \\(-3e^{-3x} + 3e^{-3x} = 0\\), but a solution does not decide order or degree. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-108",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Easy",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): y = x² is a solution of the differential equation \\(x\\frac{dy}{dx}\\) = 2y. Reason (R): For y = x², \\(\\frac{dy}{dx}\\) = 2x, so \\(x\\frac{dy}{dx}\\) = 2x² = 2y.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is the substitution that verifies Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-109",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Putting y = vx in \\(\\frac{dy}{dx} = \\frac{x^{2} + y^{2}}{xy}\\) reduces it to \\(x\\frac{dv}{dx}\\) = 1 + v. Reason (R): If y = vx, then \\(\\frac{dy}{dx} = v + x\\frac{dv}{dx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true. Using it, \\(v + x\\frac{dv}{dx} = \\frac{1 + v^{2}}{v}\\), so \\(x\\frac{dv}{dx} = \\frac{1}{v}\\), not 1 + v. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  },
  {
    "id": "C12M-LT-DE-110",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Definition, order and degree, general and particular solutions",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): The degree of the differential equation \\(\\left(\\frac{d^{2}y}{dx^{2}}\\right)^{2} + \\frac{dy}{dx}\\) = x is 2. Reason (R): The order of this differential equation is 2.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The highest order derivative is \\(\\frac{d^{2}y}{dx^{2}}\\), with power 2, so the degree is 2 and Assertion (A) is true. Reason (R) is also true, but the order and the degree are equal here only by coincidence. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-3-1-19",
    "modelledOn": "C12M-PYQ-2026-65-3-1-19"
  },
  {
    "id": "C12M-LT-DE-111",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-differential-equations",
    "subtopic": "Variables separable; homogeneous first order first degree",
    "section": "A",
    "marks": 1,
    "format": "Assertion-Reasoning",
    "difficulty": "Hard",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): For x > −1, the general solution of \\(\\frac{dy}{dx} = \\frac{y + 1}{x + 1}\\) is y + 1 = C(x + 1). Reason (R): When a separable equation is divided by a factor of the form g(y), no solution of the equation is ever lost.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] Separating gives log|y + 1| = log(x + 1) + c, i.e. y + 1 = C(x + 1); the solution y = −1, lost on dividing by y + 1, is recovered with C = 0. So Assertion (A) is true. Reason (R) is false: dividing by g(y) can lose the constant solutions where g(y) = 0 (for \\(\\frac{dy}{dx}\\) = (y + 1)², y = −1 is lost from the family −1/(y + 1) = x + c). Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  }
];
