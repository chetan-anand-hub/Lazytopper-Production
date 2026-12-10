/**
 * Class 12 Maths question bank (C12-PYQ-BANK-1: chapter-wise board PYQs, set 65/1/1).
 * RULES: every row MUST set `classLevel: "12"`, `id` prefixed `C12M-`, `topicKey` a c12-math-* registry key.
 * NEVER spread this array into `canonicalQuestionBank` and never import it from a served code path.
 */
import type { CanonicalQuestion } from "../../../predictionTypes";
import { C12_MATHS_RELATIONS_AND_FUNCTIONS_PYQ } from "./relations-and-functions.pyq";
import { C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_PYQ } from "./continuity-and-differentiability.pyq";
import { C12_MATHS_INVERSE_TRIG_PYQ } from "./inverse-trigonometric-functions.pyq";
import { C12_MATHS_MATRICES_PYQ } from "./matrices.pyq";
import { C12_MATHS_DETERMINANTS_PYQ } from "./determinants.pyq";
import { C12_MATHS_APPLICATIONS_OF_DERIVATIVES_PYQ } from "./applications-of-derivatives.pyq";
import { C12_MATHS_INTEGRALS_PYQ } from "./integrals.pyq";
import { C12_MATHS_APPLICATION_OF_INTEGRALS_PYQ } from "./application-of-integrals.pyq";
import { C12_MATHS_DIFFERENTIAL_EQUATIONS_PYQ } from "./differential-equations.pyq";
import { C12_MATHS_VECTORS_PYQ } from "./vectors.pyq";
import { C12_MATHS_THREE_D_GEOMETRY_PYQ } from "./three-dimensional-geometry.pyq";
import { C12_MATHS_LINEAR_PROGRAMMING_PYQ } from "./linear-programming.pyq";
import { C12_MATHS_PROBABILITY_PYQ } from "./probability.pyq";
// C12-NIGHT-NCERT-1
import { C12_MATHS_NCERT_RELATIONS_AND_FUNCTIONS } from "./relations-and-functions.ncert";
import { C12_MATHS_NCERT_INVERSE_TRIG } from "./inverse-trigonometric-functions.ncert";
import { C12_MATHS_NCERT_MATRICES } from "./matrices.ncert";
import { C12_MATHS_NCERT_DETERMINANTS } from "./determinants.ncert";
import { C12_MATHS_NCERT_CONTINUITY_AND_DIFFERENTIABILITY } from "./continuity-and-differentiability.ncert";
import { C12_MATHS_NCERT_APPLICATIONS_OF_DERIVATIVES } from "./applications-of-derivatives.ncert";

// C12-NIGHT-EXEMP-1 imports
import { C12_MATHS_RELATIONS_AND_FUNCTIONS_EXEMPLAR } from "./relations-and-functions.exemplar";
import { C12_MATHS_INVERSE_TRIG_EXEMPLAR } from "./inverse-trigonometric-functions.exemplar";
import { C12_MATHS_MATRICES_EXEMPLAR } from "./matrices.exemplar";
import { C12_MATHS_DETERMINANTS_EXEMPLAR } from "./determinants.exemplar";
import { C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_EXEMPLAR } from "./continuity-and-differentiability.exemplar";
import { C12_MATHS_APPLICATIONS_OF_DERIVATIVES_EXEMPLAR } from "./applications-of-derivatives.exemplar";
import { C12_MATHS_INTEGRALS_EXEMPLAR } from "./integrals.exemplar";
import { C12_MATHS_APPLICATION_OF_INTEGRALS_EXEMPLAR } from "./application-of-integrals.exemplar";
// C12-NIGHT-EXEMP-2
import { C12_MATHS_DIFFERENTIAL_EQUATIONS_EXEMPLAR2 } from "./differential-equations.exemplar2";
import { C12_MATHS_VECTORS_EXEMPLAR2 } from "./vectors.exemplar2";
import { C12_MATHS_THREE_D_GEOMETRY_EXEMPLAR2 } from "./three-dimensional-geometry.exemplar2";
import { C12_MATHS_LINEAR_PROGRAMMING_EXEMPLAR2 } from "./linear-programming.exemplar2";
import { C12_MATHS_PROBABILITY_EXEMPLAR2 } from "./probability.exemplar2";
// C12-NIGHT-BOARD
import { C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD } from "./relations-and-functions.board";
import { C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD } from "./continuity-and-differentiability.board";
import { C12_MATHS_INVERSE_TRIG_BOARD } from "./inverse-trigonometric-functions.board";
import { C12_MATHS_MATRICES_BOARD } from "./matrices.board";
import { C12_MATHS_DETERMINANTS_BOARD } from "./determinants.board";
import { C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD } from "./applications-of-derivatives.board";
import { C12_MATHS_INTEGRALS_BOARD } from "./integrals.board";
import { C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD } from "./application-of-integrals.board";
import { C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD } from "./differential-equations.board";
import { C12_MATHS_VECTORS_BOARD } from "./vectors.board";
import { C12_MATHS_THREE_D_GEOMETRY_BOARD } from "./three-dimensional-geometry.board";
import { C12_MATHS_LINEAR_PROGRAMMING_BOARD } from "./linear-programming.board";
import { C12_MATHS_PROBABILITY_BOARD } from "./probability.board";

export const class12MathsBank: CanonicalQuestion[] = [
  ...C12_MATHS_RELATIONS_AND_FUNCTIONS_PYQ,
  ...C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_PYQ,
  ...C12_MATHS_INVERSE_TRIG_PYQ,
  ...C12_MATHS_MATRICES_PYQ,
  ...C12_MATHS_DETERMINANTS_PYQ,
  ...C12_MATHS_APPLICATIONS_OF_DERIVATIVES_PYQ,
  ...C12_MATHS_INTEGRALS_PYQ,
  ...C12_MATHS_APPLICATION_OF_INTEGRALS_PYQ,
  ...C12_MATHS_DIFFERENTIAL_EQUATIONS_PYQ,
  ...C12_MATHS_VECTORS_PYQ,
  ...C12_MATHS_THREE_D_GEOMETRY_PYQ,
  ...C12_MATHS_LINEAR_PROGRAMMING_PYQ,
  ...C12_MATHS_PROBABILITY_PYQ,
  // C12-NIGHT-EXEMP-1
  ...C12_MATHS_RELATIONS_AND_FUNCTIONS_EXEMPLAR,
  ...C12_MATHS_INVERSE_TRIG_EXEMPLAR,
  ...C12_MATHS_MATRICES_EXEMPLAR,
  ...C12_MATHS_DETERMINANTS_EXEMPLAR,
  ...C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_EXEMPLAR,
  ...C12_MATHS_APPLICATIONS_OF_DERIVATIVES_EXEMPLAR,
  ...C12_MATHS_INTEGRALS_EXEMPLAR,
  ...C12_MATHS_APPLICATION_OF_INTEGRALS_EXEMPLAR,
  // C12-NIGHT-EXEMP-2
  ...C12_MATHS_DIFFERENTIAL_EQUATIONS_EXEMPLAR2,
  ...C12_MATHS_VECTORS_EXEMPLAR2,
  ...C12_MATHS_THREE_D_GEOMETRY_EXEMPLAR2,
  ...C12_MATHS_LINEAR_PROGRAMMING_EXEMPLAR2,
  ...C12_MATHS_PROBABILITY_EXEMPLAR2,
  // C12-NIGHT-BOARD
  ...C12_MATHS_RELATIONS_AND_FUNCTIONS_BOARD,
  ...C12_MATHS_CONTINUITY_AND_DIFFERENTIABILITY_BOARD,
  ...C12_MATHS_INVERSE_TRIG_BOARD,
  ...C12_MATHS_MATRICES_BOARD,
  ...C12_MATHS_DETERMINANTS_BOARD,
  ...C12_MATHS_APPLICATIONS_OF_DERIVATIVES_BOARD,
  ...C12_MATHS_INTEGRALS_BOARD,
  ...C12_MATHS_APPLICATION_OF_INTEGRALS_BOARD,
  ...C12_MATHS_DIFFERENTIAL_EQUATIONS_BOARD,
  ...C12_MATHS_VECTORS_BOARD,
  ...C12_MATHS_THREE_D_GEOMETRY_BOARD,
  ...C12_MATHS_LINEAR_PROGRAMMING_BOARD,
  ...C12_MATHS_PROBABILITY_BOARD,
  // C12-NIGHT-NCERT-1
  ...C12_MATHS_NCERT_RELATIONS_AND_FUNCTIONS,
  ...C12_MATHS_NCERT_INVERSE_TRIG,
  ...C12_MATHS_NCERT_MATRICES,
  ...C12_MATHS_NCERT_DETERMINANTS,
  ...C12_MATHS_NCERT_CONTINUITY_AND_DIFFERENTIABILITY,
  ...C12_MATHS_NCERT_APPLICATIONS_OF_DERIVATIVES,
];
