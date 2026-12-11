/** Class 12 Applied Mathematics (241) chapter keys and syllabus sub-topics, 2026-27 (C12-AMATH-OFFICIAL-1).
 *  Local to this bank until src/curriculum carries an applied-maths entry [FU-C12-AMATH-CURRICULUM]. Plain data; no array export
 *  of question rows (validateQuestionBanks imports this file). */
export interface AmathChapter { key: string; title: string; unit: string; subtopics: readonly string[] }
export const C12_AMATH_CHAPTERS: Readonly<Record<string, AmathChapter>> = {
  "c12-amath-modulo-arithmetic": { key: "c12-amath-modulo-arithmetic", title: "Modulo Arithmetic", unit: "I", subtopics: ["Modulo arithmetic: modulus of an integer, modular addition and subtraction", "Congruence modulo and equivalence classes"] },
  "c12-amath-alligation-and-mixture": { key: "c12-amath-alligation-and-mixture", title: "Alligation and Mixture", unit: "I", subtopics: ["Rule of alligation and mean price of a mixture"] },
  "c12-amath-numerical-problems": { key: "c12-amath-numerical-problems", title: "Numerical Problems", unit: "I", subtopics: ["Boats and streams", "Pipes and cisterns", "Races and games"] },
  "c12-amath-numerical-inequalities": { key: "c12-amath-numerical-inequalities", title: "Numerical Inequalities", unit: "I", subtopics: ["Numerical inequalities and algebraic inequations"] },
  "c12-amath-matrices": { key: "c12-amath-matrices", title: "Matrices", unit: "II", subtopics: ["Types of matrices, order and equality", "Transpose, symmetric and skew-symmetric matrices", "Operations on matrices"] },
  "c12-amath-determinants": { key: "c12-amath-determinants", title: "Determinants", unit: "II", subtopics: ["Value of a determinant, singular and non-singular matrices", "Inverse of a matrix using cofactors", "Solving systems of equations by Cramer's rule and the inverse method"] },
  "c12-amath-differentiation": { key: "c12-amath-differentiation", title: "Higher Order Derivatives", unit: "III", subtopics: ["Derivatives up to second order: parametric and implicit functions"] },
  "c12-amath-applications-of-derivatives": { key: "c12-amath-applications-of-derivatives", title: "Applications of Derivatives", unit: "III", subtopics: ["Rate of change of quantities", "Marginal cost and marginal revenue", "Increasing and decreasing functions", "Maxima and minima: first and second derivative tests", "Optimisation of cost, revenue and profit"] },
  "c12-amath-integration": { key: "c12-amath-integration", title: "Integration", unit: "III", subtopics: ["Indefinite integrals: substitution, partial fractions and by parts", "Definite integrals by the fundamental theorem of calculus"] },
  "c12-amath-applications-of-integration": { key: "c12-amath-applications-of-integration", title: "Applications of Integration", unit: "III", subtopics: ["Area under simple algebraic curves", "Consumer and producer surplus", "Cost and revenue functions from marginal functions"] },
  "c12-amath-differential-equations": { key: "c12-amath-differential-equations", title: "Differential Equations and Modeling", unit: "III", subtopics: ["Order and degree of a differential equation", "Formation of differential equations", "Variable separable method and growth and decay models"] },
  "c12-amath-probability-distributions": { key: "c12-amath-probability-distributions", title: "Probability Distributions", unit: "IV", subtopics: ["Random variables and probability distributions", "Expectation, variance and standard deviation"] },
  "c12-amath-binomial-distribution": { key: "c12-amath-binomial-distribution", title: "Binomial Distribution", unit: "IV", subtopics: ["Binomial distribution: probability, mean and variance"] },
  "c12-amath-poisson-distribution": { key: "c12-amath-poisson-distribution", title: "Poisson Distribution", unit: "IV", subtopics: ["Poisson distribution: probability, mean and variance"] },
  "c12-amath-normal-distribution": { key: "c12-amath-normal-distribution", title: "Normal Distribution", unit: "IV", subtopics: ["Normal distribution and the standard normal variate"] },
  "c12-amath-inferential-statistics": { key: "c12-amath-inferential-statistics", title: "Inferential Statistics", unit: "V", subtopics: ["Population, sample and sampling methods", "Parameter, statistic and statistical inference", "Central limit theorem and confidence intervals (conceptual)", "Hypothesis testing and the one-sample t-test"] },
  "c12-amath-time-series": { key: "c12-amath-time-series", title: "Time-Based Data", unit: "VI", subtopics: ["Components of a time series", "Moving averages", "Method of least squares and trend estimation"] },
  "c12-amath-perpetuity-and-sinking-fund": { key: "c12-amath-perpetuity-and-sinking-fund", title: "Perpetuity and Sinking Fund", unit: "VII", subtopics: ["Perpetuity", "Sinking fund"] },
  "c12-amath-bond-valuation": { key: "c12-amath-bond-valuation", title: "Valuation of Bonds", unit: "VII", subtopics: ["Bond valuation: present value approach"] },
  "c12-amath-emi": { key: "c12-amath-emi", title: "Calculation of EMI", unit: "VII", subtopics: ["EMI: flat-rate method", "EMI: reducing-balance method"] },
  "c12-amath-cagr": { key: "c12-amath-cagr", title: "Compound Annual Growth Rate", unit: "VII", subtopics: ["Compound annual growth rate"] },
  "c12-amath-linear-depreciation": { key: "c12-amath-linear-depreciation", title: "Linear Method of Depreciation", unit: "VII", subtopics: ["Linear method of depreciation"] },
  "c12-amath-linear-programming": { key: "c12-amath-linear-programming", title: "Linear Programming", unit: "VIII", subtopics: ["Formulation of linear programming problems", "Graphical method: corner points, feasible and unbounded regions"] },
};
