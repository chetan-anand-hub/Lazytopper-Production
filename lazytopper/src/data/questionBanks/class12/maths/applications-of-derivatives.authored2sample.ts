// C12-AUTHORED-2C (11 Dec 2026): the owner-approved sample row(s) for applications-of-derivatives, corrected per sample15/EXAMINER_REVIEW.md.
// Kept in this separate `.authored2sample.ts` file so lanes A and B can write `applications-of-derivatives.authored2.ts` at the same time.
// Ids are renumbered 901/902 (not the sample's 031/032) so they cannot clash with the lane that writes this chapter.
// Every number and answer was checked with sympy (authored2/C/sample). Provenance fields are internal and never rendered.

import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_APPLICATIONS_OF_DERIVATIVES_AUTHORED2_SAMPLE: CanonicalQuestion[] = [
  {
    "id": "C12M-LT-AD-901",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-applications-of-derivatives",
    "subtopic": "Maxima and minima (first and second derivative tests), real-life problems",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A dairy cooperative in Anand is building a closed cold-storage chamber in the shape of a cuboid. Its base is a square of side x m, its height is h m and its volume must be 54 m³. The insulated floor costs ₹500 per m², the roof costs ₹300 per m² and the four walls cost ₹200 per m². [Figure: a closed cuboid with a square base; both visible base edges are labelled x m and one vertical edge h m; the floor is labelled ₹500 per m², the top face ₹300 per m² and the front face ₹200 per m².] Based on the above information, answer the following questions: (i) Express h in terms of x. (ii) Express the total cost C (in ₹) of the floor, the roof and the four walls as a function of x only, x > 0. (iii) Find the dimensions of the chamber for which the total cost is minimum, and find this minimum cost. Justify that the cost is minimum.",
    "answer": "(i) h = 54/x² (ii) C(x) = 800x² + 43200/x, x > 0 (iii) base 3 m × 3 m, height 6 m; minimum cost ₹21,600",
    "solutionSteps": [
      "[1 mark] (i) Volume = x²h = 54, so h = 54/x².",
      "[1 mark] (ii) Floor and roof together cost (500 + 300)x² = 800x². The four walls have area 4xh, so they cost 200 × 4xh = 800x × (54/x²) = 43200/x. Hence C(x) = 800x² + 43200/x, x > 0.",
      "[0.5 mark] (iii) \\(\\frac{dC}{dx} = 1600x - \\frac{43200}{x^{2}}\\); \\(\\frac{dC}{dx}\\) = 0 gives x³ = 27.",
      "[0.5 mark] So x = 3 m and h = 54/9 = 6 m.",
      "[0.5 mark] \\(\\frac{d^{2}C}{dx^{2}} = 1600 + \\frac{86400}{x^{3}}\\) = 1600 + 3200 = 4800 > 0 at x = 3, so C is minimum there.",
      "[0.5 mark] The chamber is 3 m × 3 m at the base and 6 m high, and the minimum cost is C(3) = 800(9) + 43200/3 = 7200 + 14400 = ₹21,600."
    ],
    "finalAnswer": "(i) h = 54/x² (ii) C(x) = 800x² + 43200/x, x > 0 (iii) base 3 m × 3 m, height 6 m; minimum cost ₹21,600",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2026-65-7-1-37a",
    "modelledOn": "C12M-PYQ-2026-65-7-1-37a"
  },
  {
    "id": "C12M-LT-AD-902",
    "classLevel": "12",
    "subject": "Maths",
    "topicKey": "c12-math-applications-of-derivatives",
    "subtopic": "Maxima and minima (first and second derivative tests), real-life problems",
    "section": "E",
    "marks": 4,
    "format": "Case-Based",
    "difficulty": "Medium",
    "bloomSkill": "Applying",
    "questionText": "A survey drone is launched from a 10 m high platform beside a paddy field in Thanjavur. For the first 6 minutes of its flight, its height above the ground t minutes after launch is h(t) = 2t³ − 21t² + 60t + 10 metres, 0 ≤ t ≤ 6. Based on the above information, answer the following questions: (i) Find the critical points of h. (ii) Find the intervals in which the height of the drone is strictly increasing and the intervals in which it is strictly decreasing. (iii) Using the second derivative test, find the local maximum and the local minimum heights of the drone and the times at which they occur.",
    "answer": "(i) t = 2 and t = 5 (ii) strictly increasing on [0, 2] and [5, 6], strictly decreasing on [2, 5] (iii) local maximum height 62 m at t = 2 min; local minimum height 35 m at t = 5 min",
    "solutionSteps": [
      "[1 mark] (i) h′(t) = 6t² − 42t + 60 = 6(t − 2)(t − 5). h′(t) = 0 gives t = 2 and t = 5.",
      "[1 mark] (ii) h′(t) > 0 on (0, 2) and (5, 6), and h′(t) < 0 on (2, 5). So the height is strictly increasing on [0, 2] and [5, 6], and strictly decreasing on [2, 5]. The open intervals (0, 2), (5, 6) and (2, 5) are equally correct.",
      "[1 mark] (iii) h″(t) = 12t − 42. h″(2) = −18 < 0, so t = 2 gives a local maximum: h(2) = 16 − 84 + 120 + 10 = 62 m.",
      "[1 mark] h″(5) = 18 > 0, so t = 5 gives a local minimum: h(5) = 250 − 525 + 300 + 10 = 35 m."
    ],
    "finalAnswer": "(i) t = 2 and t = 5 (ii) strictly increasing on [0, 2] and [5, 6], strictly decreasing on [2, 5] (iii) local maximum height 62 m at t = 2 min; local minimum height 35 m at t = 5 min",
    "isCompetencyBased": true,
    "origin": "lt-generated",
    "questionProvenance": "authored",
    "shapedFrom": "C12M-PYQ-2025-65-2-1-38",
    "modelledOn": "C12M-PYQ-2025-65-2-1-38"
  },
];
