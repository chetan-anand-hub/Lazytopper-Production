import type { CanonicalQuestion } from '../../../predictionTypes';

// Source: NCERT Class 10 Mathematics Exemplar — Chapter 13 (Statistics & Probability)
// PDF file used: jeep213.pdf — Statistics items only (Probability items used in probability.exemplar.ts)
// topicKey: "statistics"
// Extraction date: 2026-05-22
// Syllabus: CBSE 2026-27 (Ogive / Graph–Ogive excluded — no ogive-construction or
//           ogive-reading questions included; questions referring to ogives in the Exemplar
//           are SKIPPED, see report).
// Coverage: Exemplar Ex 13.1 MCQs (statistics part), 13.2 reasoning, 13.3 SA / LA.

export const STAT_EXEMPLAR: CanonicalQuestion[] = [
  // ===== Section A — MCQs (1 mark) =====
  { id: "STAT-N-EXEM-13-MCQ-001", subject: "Maths", topicKey: "statistics", subtopic: "Step-Deviation Variable", section: "A", marks: 1, format: "MCQ", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "In the formula x̄ = a + h(Σfᵢuᵢ/Σfᵢ) for the mean of grouped frequency distribution, uᵢ equals",
    options: ["(xᵢ + a)/h", "h(xᵢ − a)", "(xᵢ − a)/h", "(a − xᵢ)/h"],
    answer: "(xᵢ − a)/h",
    solutionSteps: ["By definition in the step-deviation method, uᵢ = (xᵢ − a)/h, where xᵢ is the class mark, a is the assumed mean and h is the class size."],
    finalAnswer: "(xᵢ − a)/h — option (c).",
    ncertRef: "Exemplar Ex 13.1 Q4", isCompetencyBased: false },

  { id: "STAT-N-EXEM-13-MCQ-002", subject: "Maths", topicKey: "statistics", subtopic: "Sum of Lower Limits", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "For the distribution Class 0-5 → 10, 5-10 → 15, 10-15 → 12, 15-20 → 20, 20-25 → 9, the sum of the lower limits of the median class and the modal class is",
    options: ["15", "25", "30", "35"],
    answer: "25",
    solutionSteps: ["n = 10 + 15 + 12 + 20 + 9 = 66, so n/2 = 33. Cumulative frequencies: 10, 25, 37, 57, 66. The first cf greater than 33 is 37, so the median class is 10-15 (lower limit 10).", "The highest frequency is 20, in the class 15-20, so the modal class is 15-20 (lower limit 15).", "Sum of lower limits = 10 + 15 = 25, option (b). Answer: (B)"],
    finalAnswer: "25",
    ncertRef: "Exemplar Ex 13.1 Q6", isCompetencyBased: true,
    strategyHint: "Identify median class via cumulative frequency; modal class via max frequency.",
    sourceOverride: "others" },

  { id: "STAT-N-EXEM-13-MCQ-003", subject: "Maths", topicKey: "statistics", subtopic: "Modal Class", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Given cumulative frequencies (less-than type): Below 10 → 3, Below 20 → 12, Below 30 → 27, Below 40 → 57, Below 50 → 75, Below 60 → 80. The modal class is",
    options: ["10-20", "20-30", "30-40", "50-60"],
    answer: "30-40",
    solutionSteps: ["Convert to class frequencies: 0-10 → 3, 10-20 → 9, 20-30 → 15, 30-40 → 30, 40-50 → 18, 50-60 → 5.", "Maximum frequency is 30 in the class 30-40 ⇒ modal class is 30-40."],
    finalAnswer: "30-40 — option (c).",
    ncertRef: "Exemplar Ex 13.1 Q8", isCompetencyBased: true },

  { id: "STAT-N-EXEM-13-MCQ-004", subject: "Maths", topicKey: "statistics", subtopic: "Class Frequency from Cumulative", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Given 'more-than-or-equal-to' cumulative frequencies: ≥0 → 63, ≥10 → 58, ≥20 → 55, ≥30 → 51, ≥40 → 48, ≥50 → 42, the frequency of the class 30-40 is",
    options: ["3", "4", "48", "51"],
    answer: "3",
    solutionSteps: ["Frequency of class 30-40 = (number with ≥30) − (number with ≥40) = 51 − 48 = 3."],
    finalAnswer: "3 — option (a).",
    ncertRef: "Exemplar Ex 13.1 Q11", isCompetencyBased: true },

  { id: "STAT-N-EXEM-13-MCQ-005", subject: "Maths", topicKey: "statistics", subtopic: "Sum of fᵢ(xᵢ − x̄)", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "If xᵢ are class marks, fᵢ are frequencies and x̄ is the mean, then Σ fᵢ(xᵢ − x̄) equals",
    options: ["0", "−1", "1", "2"],
    answer: "0",
    solutionSteps: ["Σ fᵢ(xᵢ − x̄) = Σ fᵢxᵢ − x̄ · Σ fᵢ.", "Since x̄ = Σ fᵢxᵢ / Σ fᵢ, the right side equals Σ fᵢxᵢ − Σ fᵢxᵢ = 0."],
    finalAnswer: "0 — option (a).",
    ncertRef: "Exemplar Ex 13.1 Q3", isCompetencyBased: true,
    strategyHint: "Algebraic identity — the deviations from the mean sum to zero." },

  { id: "STAT-N-EXEM-13-MCQ-006", subject: "Maths", topicKey: "statistics", subtopic: "Number of Families Range", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "In the distribution (more-than-type): >₹10000 → 100, >₹13000 → 85, >₹16000 → 69, >₹19000 → 50, >₹22000 → 33, >₹25000 → 15, the number of families having income in the range ₹16000-₹19000 is",
    options: ["15", "16", "17", "19"],
    answer: "19",
    solutionSteps: ["Number in 16000-19000 range = (>16000 count) − (>19000 count) = 69 − 50 = 19."],
    finalAnswer: "19 — option (d).",
    ncertRef: "Exemplar Sample Question 2", isCompetencyBased: true },

  // ===== Section A — Assertion-Reasoning (1 mark) =====
  { id: "STAT-N-EXEM-13-AR-001", subject: "Maths", topicKey: "statistics", subtopic: "Empirical Relationship", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Evaluating",
    questionText: "Assertion (A): For grouped data, mean, mode and median are always equal.\nReason (R): The empirical relationship 3·Median = Mode + 2·Mean only forces equality when the distribution is symmetric.",
    options: [
      "(A) Both Assertion and Reason are true and Reason is the correct explanation of Assertion.",
      "(B) Both Assertion and Reason are true but Reason is NOT the correct explanation of Assertion.",
      "(C) Assertion is true but Reason is false.",
      "(D) Assertion is false but Reason is true."
    ],
    answer: "(D) Assertion is false but Reason is true.",
    solutionSteps: ["A is false: for skewed distributions, mean ≠ mode ≠ median in general.", "R is the standard empirical relationship — correct. For a symmetric data set all three coincide; in general they need not."],
    finalAnswer: "Option (D).",
    ncertRef: "Exemplar Ex 13.2 Q3", isCompetencyBased: true },

  { id: "STAT-N-EXEM-13-AR-002", subject: "Maths", topicKey: "statistics", subtopic: "Grouped vs Ungrouped Mean", section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Medium", bloomSkill: "Evaluating",
    questionText: "Assertion (A): The mean of ungrouped data and the mean of the same data after grouping are always equal.\nReason (R): In the grouped-data formula we assume that the frequency of each class is concentrated at its mid-point, which is in general only an approximation.",
    options: [
      "(A) Both Assertion and Reason are true and Reason is the correct explanation of Assertion.",
      "(B) Both Assertion and Reason are true but Reason is NOT the correct explanation of Assertion.",
      "(C) Assertion is true but Reason is false.",
      "(D) Assertion is false but Reason is true."
    ],
    answer: "(D) Assertion is false but Reason is true.",
    solutionSteps: ["A is false (NCERT note in Section 14.2 says exact mean and grouped mean usually differ; e.g., 59.3 vs 62).", "R is the correct reason for the difference (the mid-point assumption)."],
    finalAnswer: "Option (D).",
    ncertRef: "Exemplar Sample Question 1 / NCERT Section 14.2", isCompetencyBased: true },

  // ===== Section B — Short Answer (2 marks) =====
  { id: "STAT-N-EXEM-13-VSA-001", subject: "Maths", topicKey: "statistics", subtopic: "Median Class & Modal Class", section: "B", marks: 2, format: "Short", difficulty: "Easy", bloomSkill: "Understanding",
    questionText: "Will the median class and modal class of a grouped data always be different? Justify your answer briefly.",
    solutionSteps: ["[1 mark] No — they can coincide.", "[1 mark] Example: a distribution with one class having both the maximum frequency and containing the (n/2)ᵗʰ observation will have the same class as median class and modal class."],
    finalAnswer: "Not always different — they can coincide.",
    ncertRef: "Exemplar Ex 13.2 Q4", isCompetencyBased: true },

  { id: "STAT-N-EXEM-13-VSA-002", subject: "Maths", topicKey: "statistics", subtopic: "Assumed Mean Choice", section: "B", marks: 2, format: "Short", difficulty: "Medium", bloomSkill: "Analysing",
    questionText: "In calculating the mean of grouped data using the assumed-mean method, must 'a' (the assumed mean) be one of the mid-points of the classes? Justify briefly.",
    solutionSteps: [
      "[1 mark] No. The assumed mean a can be any convenient number; the formula x̄ = a + (Σfᵢdᵢ/Σfᵢ), with dᵢ = xᵢ − a, gives the same mean for every choice of a.",
      "[1 mark] Choosing a as a class mark is conventional because it keeps deviations small, but it is NOT a requirement.",
    ],
    finalAnswer: "No — a can be any number; choosing a class mark is only a convenience.",
    ncertRef: "Exemplar Ex 13.2 Q2", isCompetencyBased: true },

  // ===== Section C — Short Answer (3 marks) =====
  { id: "STAT-N-EXEM-13-SA-001", subject: "Maths", topicKey: "statistics", subtopic: "Mean of Grouped Data", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Calculate the mean of: Marks 10-20 → 2 students, 20-30 → 4, 30-40 → 7, 40-50 → 6, 50-60 → 1.",
    solutionSteps: ["[1 mark] Class marks: 15, 25, 35, 45, 55. Σfᵢ = 20.", "[1 mark] Σfᵢxᵢ = 2×15 + 4×25 + 7×35 + 6×45 + 1×55 = 30 + 100 + 245 + 270 + 55 = 700.", "[1 mark] Mean = 700/20 = 35."],
    finalAnswer: "Mean = 35.",
    ncertRef: "Exemplar Ex 13.3 Q2", isCompetencyBased: true },

  { id: "STAT-N-EXEM-13-SA-002", subject: "Maths", topicKey: "statistics", subtopic: "Mean of Grouped Data", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the mean of: Class 1-3 → 9, 3-5 → 22, 5-7 → 27, 7-10 → 17. (Class widths are unequal.)",
    solutionSteps: ["[1 mark] Class marks: 2, 4, 6, 8.5. Σfᵢ = 9 + 22 + 27 + 17 = 75.", "[1 mark] Σfᵢxᵢ = 9×2 + 22×4 + 27×6 + 17×8.5 = 18 + 88 + 162 + 144.5 = 412.5.", "[1 mark] Mean = 412.5/75 = 5.5."],
    finalAnswer: "Mean = 5.5.",
    ncertRef: "Exemplar Ex 13.3 Q1", isCompetencyBased: true,
    strategyHint: "Direct method works for unequal class widths too." },

  { id: "STAT-N-EXEM-13-SA-003", subject: "Maths", topicKey: "statistics", subtopic: "Mean (Continuous Conversion)", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "Calculate the mean of: Class 4-7 → 5, 8-11 → 4, 12-15 → 9, 16-19 → 10 (data is in inclusive form; convert to continuous classes first).",
    solutionSteps: ["[1 mark] Convert to continuous form by subtracting 0.5 from lower and adding 0.5 to upper limits: 3.5-7.5, 7.5-11.5, 11.5-15.5, 15.5-19.5.", "[0.5 mark] Class marks: 5.5, 9.5, 13.5, 17.5. Σfᵢ = 28.", "[1 mark] Σfᵢxᵢ = 5×5.5 + 4×9.5 + 9×13.5 + 10×17.5 = 27.5 + 38 + 121.5 + 175 = 362.", "[0.5 mark] Mean = 362/28 ≈ 12.93."],
    finalAnswer: "Mean ≈ 12.93.",
    ncertRef: "Exemplar Ex 13.3 Q3", isCompetencyBased: true },

  { id: "STAT-N-EXEM-13-SA-004", subject: "Maths", topicKey: "statistics", subtopic: "Median of Grouped Data", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the median bowling speed (in km/h) from: 85-100 → 11 players, 100-115 → 9, 115-130 → 8, 130-145 → 5.",
    solutionSteps: ["[1 mark] n = 33; n/2 = 16.5. cf: 11, 20, 28, 33. Median class is 100-115 (cf 20 first ≥ 16.5).", "[0.5 mark] l = 100, cf = 11, f = 9, h = 15.", "[0.5 mark] Median = 100 + ((16.5 − 11)/9) × 15 = 100 + (5.5/9) × 15", "[1 mark] = 100 + 82.5/9 ≈ 100 + 9.17 ≈ 109.17 km/h."],
    finalAnswer: "Median speed ≈ 109.17 km/h.",
    ncertRef: "Exemplar Ex 13.3 Q16", isCompetencyBased: true },

  { id: "STAT-N-EXEM-13-SA-005", subject: "Maths", topicKey: "statistics", subtopic: "Mode of Grouped Data", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Calculate the modal weight of coffee (in g) from: 200-201 → 12 packets, 201-202 → 26, 202-203 → 20, 203-204 → 9, 204-205 → 2, 205-206 → 1.",
    solutionSteps: ["[0.5 mark] Modal class is 201-202 (max freq = 26).", "[0.5 mark] l = 201, h = 1, f₁ = 26, f₀ = 12, f₂ = 20.", "[1 mark] Mode = 201 + ((26 − 12)/(52 − 12 − 20)) × 1", "[1 mark] = 201 + (14/20) × 1 = 201 + 0.7 = 201.7 g."],
    finalAnswer: "Modal weight ≈ 201.7 g.",
    ncertRef: "Exemplar Ex 13.3 Q18", isCompetencyBased: true },

  { id: "STAT-N-EXEM-13-SA-006", subject: "Maths", topicKey: "statistics", subtopic: "Median of Grouped Data", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Find the median weekly income from: ₹0-1000 → 250 families, 1000-2000 → 190, 2000-3000 → 100, 3000-4000 → 40, 4000-5000 → 15, 5000-6000 → 5. (Total 600 families.)",
    solutionSteps: ["[1 mark] n = 600; n/2 = 300. cf: 250, 440, 540, 580, 595, 600. Median class is 1000-2000 (cf 440 first ≥ 300).", "[0.5 mark] l = 1000, cf = 250, f = 190, h = 1000.", "[0.5 mark] Median = 1000 + ((300 − 250)/190) × 1000", "[1 mark] = 1000 + (50/190) × 1000 ≈ 1000 + 263.16 ≈ ₹1263.16."],
    finalAnswer: "Median weekly income ≈ ₹1263.16.",
    ncertRef: "Exemplar Ex 13.3 Q15", isCompetencyBased: true },

  // ===== Section D — Long Answer (5 marks) =====
  { id: "STAT-N-EXEM-13-LA-001", subject: "Maths", topicKey: "statistics", subtopic: "Mean of Grouped Data", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "Daily wages (₹) of 110 workers are tabulated: 100-120 → 10, 120-140 → 15, 140-160 → 20, 160-180 → 22, 180-200 → 18, 200-220 → 12, 220-240 → 13. Compute the mean daily wage.",
    solutionSteps: ["[1 mark] Take the class mark (midpoint) of each class as xᵢ: 110, 130, 150, 170, 190, 210, 230; the frequencies fᵢ are 10, 15, 20, 22, 18, 12, 13 with Σfᵢ = 110.", "[1 mark] Direct-method formula: mean x̄ = Σfᵢxᵢ / Σfᵢ.", "[1 mark] Compute each fᵢxᵢ: 10×110 = 1100, 15×130 = 1950, 20×150 = 3000, 22×170 = 3740, 18×190 = 3420, 12×210 = 2520, 13×230 = 2990.", "[1 mark] Add them: Σfᵢxᵢ = 1100 + 1950 + 3000 + 3740 + 3420 + 2520 + 2990 = 18720.", "[1 mark] Mean = 18720/110 ≈ ₹170.18 (mean daily wage)."],
    finalAnswer: "Mean daily wage ≈ ₹170.18.",
    ncertRef: "Exemplar Sample Question 2 (page 163)", isCompetencyBased: true,
    strategyHint: "Direct method since class marks are not too large." },

  { id: "STAT-N-EXEM-13-LA-002", subject: "Maths", topicKey: "statistics", subtopic: "Median of Grouped Data", section: "D", marks: 5, format: "Long", difficulty: "Hard", bloomSkill: "Applying",
    questionText: "Determine the median percentage of marks from 100 students: 30-35 → 14, 35-40 → 16, 40-45 → 18, 45-50 → 23, 50-55 → 18, 55-60 → 8, 60-65 → 3.",
    solutionSteps: ["[1 mark] Here n = 100, so n/2 = 50.", "[1 mark] Cumulative frequencies (cf): 14, 30, 48, 71, 89, 97, 100.", "[1 mark] Median class is the first class whose cf ≥ 50, i.e. 45-50 (cf 71); so l = 45, cf (of preceding class) = 48, f = 23, h = 5.", "[1 mark] Median formula: Median = l + ((n/2 − cf)/f) × h = 45 + ((50 − 48)/23) × 5.", "[1 mark] = 45 + (2 × 5)/23 = 45 + 10/23 ≈ 45 + 0.43 = 45.4% (median percentage of marks)."],
    finalAnswer: "Median percentage ≈ 45.4%.",
    ncertRef: "Exemplar Sample Question 3 (page 164)", isCompetencyBased: true },

  // ===== Section E — Case-Based (4 marks) =====
  { id: "STAT-N-EXEM-13-CB-001", subject: "Maths", topicKey: "statistics", subtopic: "Mean Mode Median Comparison", section: "E", marks: 4, format: "Case-Based", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "Heights (in cm) of 60 students: 150-155 → 15, 155-160 → 13, 160-165 → 10, 165-170 → 8, 170-175 → 9, 175-180 → 5.\n(i) Find the modal class.\n(ii) Find the median class.\n(iii) Compute the mode.\n(iv) Compute the median.",
    solutionSteps: ["[1 mark] (i) Max freq is 15 ⇒ modal class is 150-155.", "[1 mark] (ii) n = 60; n/2 = 30. cf: 15, 28, 38, 46, 55, 60. Median class is 160-165 (cf 38 first ≥ 30).", "[1 mark] (iii) Mode in 150-155: l = 150, h = 5, f₁ = 15, f₀ = 0 (no preceding class) → take 0, f₂ = 13. Mode = 150 + ((15 − 0)/(30 − 0 − 13)) × 5 = 150 + (15/17) × 5 ≈ 150 + 4.41 = 154.41.", "[1 mark] (iv) Median in 160-165: l = 160, cf = 28, f = 10, h = 5. Median = 160 + ((30 − 28)/10) × 5 = 160 + 1 = 161."],
    finalAnswer: "(i) 150-155; (ii) 160-165; (iii) Mode ≈ 154.41; (iv) Median = 161.",
    ncertRef: "Exemplar Sample Question 3 (page 156)", isCompetencyBased: true },

  // ===== Creating-level question =====
  { id: "STAT-N-EXEM-13-CRE-001", subject: "Maths", topicKey: "statistics", subtopic: "Mode of Grouped Data", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Creating",
    questionText: "Design a grouped frequency distribution over four equal classes of width 10 (starting at 0) such that the mode is exactly 25. Specify the frequencies and verify using the mode formula.",
    solutionSteps: ["[0.5 mark] Choose modal class 20-30 (so l = 20, h = 10) and target mode = 25.", "[0.5 mark] Mode = l + ((f₁ − f₀)/(2f₁ − f₀ − f₂)) × h = 20 + ((f₁ − f₀)/(2f₁ − f₀ − f₂)) × 10 = 25.", "[0.5 mark] So (f₁ − f₀)/(2f₁ − f₀ − f₂) = 1/2 ⇒ 2(f₁ − f₀) = 2f₁ − f₀ − f₂ ⇒ f₂ = f₀.", "[0.5 mark] Pick f₀ = 5 (class 10-20), f₁ = 11 (class 20-30, the largest) and f₂ = 5 (class 30-40); give class 0-10 frequency 0. Distribution: 0-10 → 0, 10-20 → 5, 20-30 → 11, 30-40 → 5.", "[1 mark] Check: highest frequency 11 is in 20-30, so it is the modal class. Mode = 20 + ((11 − 5)/(22 − 5 − 5)) × 10 = 20 + (6/12) × 10 = 25. ✓"],
    finalAnswer: "Frequencies 0, 5, 11, 5 over classes 0-10, 10-20, 20-30, 30-40 give Mode = 25 exactly.",
    ncertRef: "Exemplar-style design task", isCompetencyBased: true,
    strategyHint: "Symmetric flanking frequencies (f₀ = f₂) place the mode at l + h/2.",
    sourceOverride: "others", },
];
