// Class 12 Applied Mathematics (241) - CBSE Class XII Applied Mathematics (241) Sample Question Papers 2021-22 to 2026-27 (C12A-SQP-<session>-<qno>[A|B]). Chapter: Valuation of Bonds (c12-amath-bond-valuation).
// C12-AMATH-OFFICIAL-1. Transcribed from the official question papers (cbse.gov.in / cbseacademic.nic.in); answers and "[N mark]" step splits
// from the official marking schemes and every numeric answer recomputed independently. The paper's own notation is kept (owner ruling).
// Rows whose scheme was written by LazyTopper (no official marking scheme staged) are listed in ../schemeProvenance.ts; corrected keys there too.
// Term-2 (2022, SQP 2021-22 T2) mapping as the 041 bank: 2-mark -> B, 3-mark -> C, 4-mark case -> E, 4-mark long answer -> 3-mark Section C.
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12A_BOND_VALUATION_SQP: CanonicalQuestion[] = [
  {
    id: "C12A-SQP-2021-22-Term2-13B",
    classLevel: "12",
    subject: "Maths",
    topicKey: "c12-amath-bond-valuation",
    subtopic: "Bond valuation: present value approach",
    section: "C",
    marks: 3,
    format: "Short",
    difficulty: "Medium",
    bloomSkill: "Applying",
    questionText: "A ₹2000, 8% bond is redeemable at the end of 10 years at ₹105. Find the purchase price to yield 10% effective rate. [Given \\((1.1)^{-10}\\) = 0.3855]",
    answer: "≈ ₹ 1,792.75",
    solutionSteps: ["[1 mark] Coupon R = 8% of 2000 = ₹ 160; redemption value C = 105% of 2000 = ₹ 2100; i = 0.10, n = 10.", "[1 mark] V = R[1 − (1 + i)⁻ⁿ]/i + C(1 + i)⁻ⁿ = 160 × 0.6145/0.1 + 2100 × 0.3855.", "[1 mark] = 983.20 + 809.55 = ₹ 1,792.75."],
    finalAnswer: "≈ ₹ 1,792.75",
    isCompetencyBased: true,
  },
  {
    id: "C12A-SQP-2025-26-28A",
    classLevel: "12",
    subject: "Maths",
    topicKey: "c12-amath-bond-valuation",
    subtopic: "Bond valuation: present value approach",
    section: "C",
    marks: 3,
    format: "Short",
    difficulty: "Medium",
    bloomSkill: "Applying",
    questionText: "A bond having a face or maturity value of ₹ 56,000, redeemable at par in 6 years carries a coupon rate of 7% p.a., to be paid quarterly. Find the purchase price of the bond if effective yield rate is to be 9% p.a., compounded quarterly. [Use \\((1.0225)^{-24}\\) = 0.58]",
    answer: "≈ ₹ 50,773.33",
    solutionSteps: ["[0.5 mark] C = ₹ 56,000, n = 4 × 6 = 24, i = 0.09/4 = 0.0225.", "[0.5 mark] Quarterly coupon R = 0.07 × 56000/4 = ₹ 980.", "[1 mark] V = R[1 − (1 + i)⁻ⁿ]/i + C(1 + i)⁻ⁿ = 980 × 0.42/0.0225 + 56000 × 0.58.", "[0.5 mark] = 18293.33 + 32480", "[0.5 mark] ≈ ₹ 50,773.33."],
    finalAnswer: "≈ ₹ 50,773.33",
    isCompetencyBased: true,
  },
  {
    id: "C12A-SQP-2026-27-27",
    classLevel: "12",
    subject: "Maths",
    topicKey: "c12-amath-bond-valuation",
    subtopic: "Bond valuation: present value approach",
    section: "C",
    marks: 3,
    format: "Short",
    difficulty: "Medium",
    bloomSkill: "Applying",
    questionText: "A ₹1000 bond with a 4% coupon rate is 5 years until maturity and pays quarterly interest. If the annual market yield to maturity is 6%, what is the purchase price of the bond? [Given: \\(1.015^{-20}\\) = 0.742]",
    answer: "₹ 914",
    solutionSteps: ["[0.5 mark] Quarterly coupon C = 1000 × 0.04/4 = ₹ 10, i = 0.06/4 = 0.015, n = 20.", "[0.5 mark] V = C[1 − (1 + i)⁻ⁿ]/i + F(1 + i)⁻ⁿ.", "[1 mark] = 10(1 − 0.742)/0.015 + 1000 × 0.742 = 172 + 742", "[1 mark] = ₹ 914."],
    finalAnswer: "₹ 914",
    isCompetencyBased: true,
  },
];
