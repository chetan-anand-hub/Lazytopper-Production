// Class 12 Maths — CBSE practice papers / question bank / competency booklet (C12-NIGHT-SQP). Ids C12M-CBSEPP-/CBSEQB-/CBSECB-.
// Transcribed from the page IMAGES. NOTE: CBSE publishes NO answer key for the 'Additional Practice Questions' papers, so those answers and step marks are lane-derived (solved and re-checked), not copied from a marking scheme. ncertRef deliberately unset.
// Chapter: Probability
import type { CanonicalQuestion } from "../../../predictionTypes";

export const C12_MATHS_PROBABILITY_CBSE: CanonicalQuestion[] = [
  { id: "C12M-CBSEPP-2023-24-18", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Conditional probability, multiplication theorem, independent events", section: "A", marks: 1, format: "MCQ", difficulty: "Medium", bloomSkill: "Applying",
    questionText: "M and N are two events such that P(M ∩ N) = 0. Which of the following is equal to P(M | (M ∪ N))?",
    options: ["P(M)/P(N)", "P(M ∪ N)/P(M ∪ N)", "P(M)/(P(M) + P(N))", "P(M)/(P(M) × P(N))"],
    answer: "P(M)/(P(M) + P(N))",
    solutionSteps: ["[1 mark] P(M | M ∪ N) = P(M ∩ (M ∪ N))/P(M ∪ N) = P(M)/P(M ∪ N), and P(M ∪ N) = P(M) + P(N) − P(M ∩ N) = P(M) + P(N)."],
    finalAnswer: "(C) P(M)/(P(M) + P(N))",
    isCompetencyBased: false,
  },
  { id: "C12M-CBSEPP-2023-24-31", classLevel: "12", subject: "Maths", topicKey: "c12-math-probability", subtopic: "Total probability and Bayes' theorem", section: "C", marks: 3, format: "Short", difficulty: "Hard", bloomSkill: "Analysing",
    questionText: "A company follows a model of bifurcating tasks into the categories urgent and important (urgent and important, not urgent but important, urgent but not important, not urgent and not important). At the beginning of a financial year it was noticed that 40% of the total tasks were urgent and the rest were not, half of the urgent tasks were important, and 30% of the tasks that were not urgent were not important. What is the probability that a randomly selected task that is not important is urgent? Use Bayes' theorem and show your steps.",
    answer: "10/19",
    solutionSteps: ["[1 mark] Let U = task is urgent, I = task is important. P(U) = 2/5, P(U′) = 3/5, P(I′|U) = 1/2, P(I′|U′) = 3/10.", "[1 mark] P(I′) = P(U)P(I′|U) + P(U′)P(I′|U′) = (2/5)(1/2) + (3/5)(3/10) = 1/5 + 9/50 = 19/50.", "[1 mark] By Bayes' theorem, P(U|I′) = P(U)P(I′|U)/P(I′) = (1/5)/(19/50) = 10/19."],
    finalAnswer: "10/19",
    isCompetencyBased: false,
  },
];
