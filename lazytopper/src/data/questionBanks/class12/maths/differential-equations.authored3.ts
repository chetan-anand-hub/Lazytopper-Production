// Class 12 Maths — LazyTopper-authored questions, chapter: Differential Equations (C12-AUTHORED-3 CALC, 11 Dec 2026; round 2 after the examiner reviews).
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
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Solve the differential equation y dx + (x − y cos y) dy = 0, y > 0, given that x = 0 when y = π/2.",
    "answer": "xy = y sin y + cos y − π/2",
    "solutionSteps": [
      "[1 mark] Dividing by y dy: \\(\\frac{dx}{dy} + \\frac{1}{y}x = \\cos y\\), which is linear in x with P = 1/y and Q = cos y.",
      "[1 mark] I.F. = \\(e^{\\int \\frac{1}{y}\\,dy} = e^{\\log y}\\) = y (y > 0).",
      "[1 mark] The solution is xy = \\(\\int y\\cos y\\,dy\\).",
      "[1 mark] By parts, \\(\\int y\\cos y\\,dy\\) = y sin y + cos y + C, so xy = y sin y + cos y + C.",
      "[0.5 mark] x = 0 when y = π/2: 0 = π/2 + 0 + C, so C = −π/2.",
      "[0.5 mark] The particular solution is xy = y sin y + cos y − π/2."
    ],
    "finalAnswer": "xy = y sin y + cos y − π/2",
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
    "isCompetencyBased": false,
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
    "questionText": "Find the particular solution of the differential equation \\(x\\frac{dy}{dx} - y = x^{3}\\sin x\\), x > 0, given that y = π when x = π/2.",
    "answer": "y = x(sin x − x cos x + 1)",
    "solutionSteps": [
      "[1 mark] Standard form: \\(\\frac{dy}{dx} - \\frac{1}{x}y = x^{2}\\sin x\\), so P = −1/x and Q = x² sin x.",
      "[1 mark] I.F. = \\(e^{-\\int \\frac{1}{x}\\,dx} = e^{-\\log x} = \\frac{1}{x}\\) (x > 0).",
      "[1 mark] The solution is \\(\\frac{y}{x} = \\int \\frac{1}{x} \\cdot x^{2}\\sin x\\,dx = \\int x\\sin x\\,dx\\).",
      "[1 mark] By parts, \\(\\int x\\sin x\\,dx\\) = −x cos x + sin x + C, so y/x = sin x − x cos x + C.",
      "[0.5 mark] At x = π/2, y = π: 2 = 1 − 0 + C, so C = 1.",
      "[0.5 mark] The particular solution is y = x(sin x − x cos x + 1)."
    ],
    "finalAnswer": "y = x(sin x − x cos x + 1)",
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
    "questionText": "A drug is fed into a patient's blood by a drip at a constant 3 mg per hour, and the body removes it at a rate proportional to the amount A (in mg) present. Which differential equation models A at time t hours (k > 0 a constant)?",
    "options": [
      "\\(\\frac{dA}{dt}\\) = 3 + kA",
      "\\(\\frac{dA}{dt}\\) = 3 − kA",
      "\\(\\frac{dA}{dt}\\) = −kA",
      "\\(\\frac{dA}{dt}\\) = 3kA"
    ],
    "answer": "\\(\\frac{dA}{dt}\\) = 3 − kA",
    "solutionSteps": [
      "[1 mark] Rate of change = rate in − rate out = 3 − kA, with k > 0 because removal is proportional to A. Correct option: (B)."
    ],
    "finalAnswer": "(B) \\(\\frac{dA}{dt}\\) = 3 − kA",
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
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A radioactive substance decays so that its mass m satisfies \\(\\frac{dm}{dt}\\) = −km, where t is in years and k > 0. If its half-life is 5 years, then k is:",
    "options": [
      "5 log 2 per year",
      "\\(\\frac{1}{10}\\) per year",
      "\\(\\frac{\\log 2}{5}\\) per year",
      "\\(\\frac{\\log 5}{2}\\) per year"
    ],
    "answer": "\\(\\frac{\\log 2}{5}\\) per year",
    "solutionSteps": [
      "[1 mark] Separating, m = m₀\\(e^{-kt}\\). Half-life 5 years: \\(e^{-5k}\\) = 1/2, so 5k = log 2 and k = (log 2)/5 per year. Correct option: (C)."
    ],
    "finalAnswer": "(C) \\(\\frac{\\log 2}{5}\\) per year",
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
    "questionText": "A skydiver's speed v (in m/s) t seconds after she jumps satisfies \\(\\frac{dv}{dt} = 10 - \\frac{v}{5}\\), with v = 0 at t = 0. Which statement about her speed is true?",
    "options": [
      "It increases without any limit",
      "It increases and approaches 50 m/s",
      "It increases and approaches 10 m/s",
      "It reaches 50 m/s at t = 5 s"
    ],
    "answer": "It increases and approaches 50 m/s",
    "solutionSteps": [
      "[1 mark] Separating, \\(\\int \\frac{dv}{50 - v} = \\int \\frac{dt}{5}\\) gives v = 50(1 − \\(e^{-t/5}\\)). This increases with t and approaches 50 m/s, but never reaches it. Correct option: (B)."
    ],
    "finalAnswer": "(B) It increases and approaches 50 m/s",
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
    "questionText": "A town's population grows at a rate proportional to the population. It was 20 000 in 2020 and 25 000 in 2024. In which year will it reach 31 250?",
    "options": [
      "2026",
      "2028",
      "2030",
      "2032"
    ],
    "answer": "2028",
    "solutionSteps": [
      "[1 mark] \\(\\frac{dP}{dt}\\) = kP gives P = 20 000 × \\(e^{kt}\\) (t in years from 2020). \\(e^{4k}\\) = 5/4, and 31 250/20 000 = 25/16 = (5/4)², so t = 8: the year 2028. Correct option: (B)."
    ],
    "finalAnswer": "(B) 2028",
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
    "questionText": "A motor boat's engine is switched off when its speed is 10 m/s. After that its speed v (in m/s) satisfies \\(\\frac{dv}{dt} = -\\frac{v^{2}}{100}\\), where t is the time in seconds. Its speed has halved after:",
    "options": [
      "5 s",
      "100 log 2 s",
      "20 s",
      "10 s"
    ],
    "answer": "10 s",
    "solutionSteps": [
      "[1 mark] Separating, \\(-\\int \\frac{dv}{v^{2}} = \\int \\frac{dt}{100}\\) gives \\(\\frac{1}{v} = \\frac{1}{10} + \\frac{t}{100}\\). v = 5 gives 1/5 = 1/10 + t/100, so t = 10 s. Correct option: (D)."
    ],
    "finalAnswer": "(D) 10 s",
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
      "750",
      "1000",
      "875",
      "600"
    ],
    "answer": "750",
    "solutionSteps": [
      "[1 mark] Separating, 1000 − N = \\(1000e^{-kt}\\). N(1) = 500 gives \\(e^{-k}\\) = 1/2. So N(2) = 1000(1 − 1/4) = 750. Correct option: (A)."
    ],
    "finalAnswer": "(A) 750",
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
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "Solve the differential equation (2x + y)\\(\\frac{dy}{dx}\\) = x + 2y, x > 0.",
    "answer": "x + y = C(x − y)³ (C an arbitrary constant)",
    "solutionSteps": [
      "[0.5 mark] The equation is homogeneous; put y = vx, so \\(\\frac{dy}{dx} = v + x\\frac{dv}{dx}\\) and \\(v + x\\frac{dv}{dx} = \\frac{1 + 2v}{2 + v}\\).",
      "[1 mark] \\(x\\frac{dv}{dx} = \\frac{1 - v^{2}}{2 + v}\\), so \\(\\int \\frac{2 + v}{(1 - v)(1 + v)}\\,dv = \\int \\frac{dx}{x}\\).",
      "[1 mark] \\(\\frac{2 + v}{(1 - v)(1 + v)} = \\frac{3/2}{1 - v} + \\frac{1/2}{1 + v}\\), so \\(-\\frac{3}{2}\\log|1 - v| + \\frac{1}{2}\\log|1 + v| = \\log x + \\log c\\).",
      "[0.5 mark] Hence \\(\\frac{1 + v}{(1 - v)^{3}}\\) = Cx², and with v = y/x: x + y = C(x − y)³."
    ],
    "finalAnswer": "x + y = C(x − y)³ (C an arbitrary constant)",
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
    "difficulty": "Easy",
    "bloomSkill": "Applying",
    "questionText": "Which of the following functions is a solution of the differential equation \\(\\frac{d^{2}y}{dx^{2}}\\) − 9y = 0?",
    "options": [
      "y = \\(e^{3x}\\)",
      "y = sin 3x",
      "y = \\(e^{9x}\\)",
      "y = cos 3x"
    ],
    "answer": "y = \\(e^{3x}\\)",
    "solutionSteps": [
      "[1 mark] For y = \\(e^{3x}\\), y″ = \\(9e^{3x}\\) = 9y. For sin 3x and cos 3x, y″ = −9y, and for \\(e^{9x}\\), y″ = 81y. Correct option: (A)."
    ],
    "finalAnswer": "(A) y = \\(e^{3x}\\)",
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
    "questionText": "Which of the following functions is a solution of the differential equation \\(\\frac{d^{2}y}{dx^{2}} - 4\\frac{dy}{dx}\\) + 3y = 0?",
    "options": [
      "y = \\(e^{-x}\\)",
      "y = \\(e^{2x}\\)",
      "y = \\(e^{-3x}\\)",
      "y = \\(e^{3x}\\)"
    ],
    "answer": "y = \\(e^{3x}\\)",
    "solutionSteps": [
      "[1 mark] For y = \\(e^{mx}\\), y″ − 4y′ + 3y = \\((m^{2} - 4m + 3)e^{mx}\\), which is 0 for m = 3 but equals \\(8e^{-x}\\), \\(-e^{2x}\\) and \\(24e^{-3x}\\) for the other three. Correct option: (D)."
    ],
    "finalAnswer": "(D) y = \\(e^{3x}\\)",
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
    "questionText": "Which of the following is the general solution of the differential equation \\(x\\frac{dy}{dx}\\) = y + x²?",
    "options": [
      "y = x² + C",
      "y = Cx²",
      "y = x² + Cx",
      "y = x² log x"
    ],
    "answer": "y = x² + Cx",
    "solutionSteps": [
      "[1 mark] For y = x² + Cx: \\(x\\frac{dy}{dx}\\) = x(2x + C) = 2x² + Cx, and y + x² = 2x² + Cx. The other three fail on substitution. Correct option: (C)."
    ],
    "finalAnswer": "(C) y = x² + Cx",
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
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "The general solution of the differential equation \\(\\frac{d^{2}y}{dx^{2}}\\) = 6x is (C₁, C₂ arbitrary constants):",
    "options": [
      "y = x³ + C₁",
      "y = 3x² + C₁",
      "y = x³ + C₁x + C₂",
      "y = x³ + C₁x² + C₂"
    ],
    "answer": "y = x³ + C₁x + C₂",
    "solutionSteps": [
      "[1 mark] y = x³ + C₁x + C₂ gives y″ = 6x and has two independent arbitrary constants, as the general solution of a second-order equation needs. y = x³ + C₁ satisfies the equation but has one constant only; y = x³ + C₁x² + C₂ gives y″ = 6x + 2C₁; y = 3x² + C₁ gives y″ = 6. Correct option: (C)."
    ],
    "finalAnswer": "(C) y = x³ + C₁x + C₂",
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
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Which of the following is a solution of the differential equation \\(\\left(\\frac{dy}{dx}\\right)^{2}\\) + y² = 1?",
    "options": [
      "y = sin(x + 2)",
      "y = 2 sin x",
      "y = sin x + 1",
      "y = \\(e^{x}\\)"
    ],
    "answer": "y = sin(x + 2)",
    "solutionSteps": [
      "[1 mark] For y = sin(x + 2): (y′)² + y² = cos²(x + 2) + sin²(x + 2) = 1. The others give 4 cos²x + 4 sin²x = 4, cos²x + (sin x + 1)² ≠ 1 in general, and \\(2e^{2x}\\). Correct option: (A)."
    ],
    "finalAnswer": "(A) y = sin(x + 2)",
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
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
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
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): y = \\(e^{2x}\\) is a solution of the differential equation \\(\\frac{dy}{dx}\\) = 2y. Reason (R): \\(\\frac{dy}{dx}\\) = 2y is a linear differential equation.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] y′ = \\(2e^{2x}\\) = 2y, so Assertion (A) is true. Reason (R) is true, but being linear does not show that this particular function satisfies it. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "difficulty": "Easy",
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
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): The integrating factor of \\(\\frac{dy}{dx}\\) − 4y = x is \\(e^{-4x}\\). Reason (R): Every first-order linear differential equation has an integrating factor that is never zero.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] P = −4, so I.F. = \\(e^{\\int -4\\,dx} = e^{-4x}\\): Assertion (A) is true. Reason (R) is true (an exponential is never zero), but it does not give this integrating factor. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): The integrating factor of \\(\\frac{dy}{dx}\\) − 3y tan x = cos x, −π/2 < x < π/2, is cos³x. Reason (R): The I.F. is \\(e^{\\int P\\,dx}\\), and \\(\\int (-3\\tan x)\\,dx\\) = 3 log cos x on (−π/2, π/2).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true, since cos x > 0 on (−π/2, π/2). Then I.F. = \\(e^{3\\log\\cos x}\\) = cos³x, which is Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): y = \\(Ce^{-x}\\) is the general solution of \\(\\frac{dy}{dx}\\) + y = 0. Reason (R): y = \\(e^{-x}\\) is a solution of \\(\\frac{dy}{dx}\\) + y = 0.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] y = C\\(e^{-x}\\) satisfies the equation for every C and has one arbitrary constant, as a first-order equation needs, so Assertion (A) is true. Reason (R) is true, but one particular solution does not show that C\\(e^{-x}\\) is the general solution. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): The particular solution of \\(\\frac{dy}{dx}\\) = 2x with y(0) = 3 is y = x² + 3. Reason (R): Every solution curve of \\(\\frac{dy}{dx}\\) = 2x is symmetric about the y-axis.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The general solution is y = x² + C, and y(0) = 3 gives C = 3, so Assertion (A) is true. Reason (R) is true, since every solution y = x² + C is an even function, but symmetry does not fix the constant C. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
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
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): The degree of the differential equation \\(\\left(\\frac{dy}{dx}\\right)^{2}\\) + y = x is 2. Reason (R): The degree of a differential equation is defined only when the equation is a polynomial equation in its derivatives.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The equation is a polynomial in \\(\\frac{dy}{dx}\\), and the highest power of the highest order derivative \\(\\frac{dy}{dx}\\) is 2, so Assertion (A) is true. Reason (R) is true, but it says only when a degree exists, not what it is. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): The integrating factor of \\(x\\frac{dy}{dx}\\) + 3y = x², x > 0, is \\(e^{3x}\\). Reason (R): The standard form is \\(\\frac{dy}{dx} + \\frac{3}{x}y\\) = x, and its I.F. is \\(e^{\\int \\frac{3}{x}\\,dx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true, and it gives I.F. = \\(e^{3\\log x}\\) = x³, not \\(e^{3x}\\). Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): y = 0 is a solution of the differential equation \\(\\frac{dy}{dx}\\) + y = 0. Reason (R): Every solution of \\(\\frac{dy}{dx}\\) + y = 0 is positive for all real x.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is true and Reason (R) is false.",
    "solutionSteps": [
      "[1 mark] y = 0 gives 0 + 0 = 0, so Assertion (A) is true. Reason (R) is false: y = 0 and y = \\(-e^{-x}\\) are solutions that are not positive. Assertion (A) is true and Reason (R) is false. Correct option: (C)."
    ],
    "finalAnswer": "(C) Assertion (A) is true and Reason (R) is false.",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): The order and the degree of \\(\\frac{dy}{dx}\\) + 3y = 0 are both 1. Reason (R): In this equation the highest order derivative is \\(\\frac{dy}{dx}\\), and it occurs only to the first power.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] Reason (R) is true. The order is the order of the highest derivative (1) and the degree is its power (1), so Reason (R) gives Assertion (A). Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): y = x² is a solution of the differential equation \\(x\\frac{dy}{dx}\\) = 2y. Reason (R): x\\(\\frac{dy}{dx}\\) = 2y is a differential equation in which the variables can be separated.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] For y = x², x y′ = 2x² = 2y, so Assertion (A) is true. Reason (R) is true, but being separable does not show that x² satisfies the equation. Both are true; Reason (R) does not explain Assertion (A). Correct option: (B)."
    ],
    "finalAnswer": "(B) Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "difficulty": "Medium",
    "bloomSkill": "Analysing",
    "questionText": "Assertion (A): Putting y = vx in \\(\\frac{dy}{dx} = \\frac{x^{2} + 2y^{2}}{xy}\\) reduces it to \\(x\\frac{dv}{dx}\\) = 1 + v. Reason (R): If y = vx, then \\(\\frac{dy}{dx} = v + x\\frac{dv}{dx}\\).",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Assertion (A) is false and Reason (R) is true.",
    "solutionSteps": [
      "[1 mark] Reason (R) is true. Using it, \\(v + x\\frac{dv}{dx} = \\frac{1 + 2v^{2}}{v}\\), so \\(x\\frac{dv}{dx} = \\frac{1 + v^{2}}{v}\\), not 1 + v. Assertion (A) is false and Reason (R) is true. Correct option: (D)."
    ],
    "finalAnswer": "(D) Assertion (A) is false and Reason (R) is true.",
    "isCompetencyBased": false,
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
    "questionText": "Assertion (A): The degree of the differential equation \\(\\left(\\frac{d^{2}y}{dx^{2}}\\right)^{2} + \\frac{dy}{dx}\\) = x is 2. Reason (R): The highest power of \\(\\frac{d^{2}y}{dx^{2}}\\) in this equation is 2.",
    "options": [
      "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
      "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
      "Assertion (A) is true and Reason (R) is false.",
      "Assertion (A) is false and Reason (R) is true."
    ],
    "answer": "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "solutionSteps": [
      "[1 mark] The equation is a polynomial in its derivatives, its highest order derivative is \\(\\frac{d^{2}y}{dx^{2}}\\), and Reason (R) is true; the degree is that power, 2. Both are true and Reason (R) explains Assertion (A). Correct option: (A)."
    ],
    "finalAnswer": "(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
    "isCompetencyBased": false,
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
    "isCompetencyBased": false,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-SQP-2026-27-20",
    "modelledOn": "C12M-SQP-2026-27-20"
  }
];
