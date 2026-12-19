// src/data/predictionTypes.ts
// Canonical prediction + question types for LazyTopper.
//
// This file defines the core enums and interfaces used across the
// prediction engine, practice generator and TopicHub integration.  It is
// extracted from the full LazyTopper code base and can be extended as
// needed.  By centralising these types here, we avoid circular imports
// and make it easy to import a consistent `CanonicalQuestion` shape.

// Subjects covered in LazyTopper v1
export type LTSubjectKey = "Maths" | "Science";

/**
 * Class 11/12 independent subjects (owner ruling 19 Dec 2026, CHEM-INFRA-1): in Classes 11 and 12, Chemistry, Physics and
 * Biology are separate subjects, not a "Science" cluster. Kept OUT of LTSubjectKey on purpose, so every Class 10 Record, switch
 * and filter keyed on LTSubjectKey stays exhaustive and unchanged; only CanonicalQuestion.subject is widened.
 */
export type C12SubjectKey = "Chemistry" | "Physics" | "Biology";

/** Narrow a row's subject to the Class 10 key for Class 10-only engines; a Class 11/12 science subject there is a wiring bug. */
export function asLTSubjectKey(subject: LTSubjectKey | C12SubjectKey): LTSubjectKey {
  if (subject === "Maths" || subject === "Science") return subject;
  throw new Error(`asLTSubjectKey: ${subject} is a Class 11/12 subject and never reaches a Class 10 engine`);
}

// Difficulty buckets (aligned with existing DifficultyKey)
export type DifficultyLevel = "Easy" | "Medium" | "Hard";

// Bloom taxonomy skill level
export type BloomLevel =
  | "Remembering"
  | "Understanding"
  | "Applying"
  | "Analysing"
  | "Evaluating"
  | "Creating";

// Question format / style
export type QuestionFormat =
  | "MCQ"
  | "Short"
  | "Assertion-Reasoning"
  | "Case-Based"
  | "Long"
  | "VSA";

// Canonical question model
//
// CanonicalQuestion represents a unified view of Maths and Science
// practice questions.  In the full code base each question also maps to
// blueprint slots, prediction scores and variant cluster IDs.  For this
// phase we include only the core fields required by PracticePage and the
// practice engine.  Additional metadata can be added later as needed.
export interface CanonicalQuestion {
  id: string;
  /** "Maths" | "Science" for Class 10 (and Class 12 Maths / Applied Maths); a C12SubjectKey only on Class 11/12 science rows. */
  subject: LTSubjectKey | C12SubjectKey;
  topicKey: string;
  subtopic: string;
  section: string;
  marks: number;
  format: QuestionFormat;
  difficulty: DifficultyLevel;
  bloomSkill: BloomLevel;
  questionText: string;
  options?: string[];
  answer?: string;
  explanation?: string;
  solutionSteps?: string[];
  finalAnswer?: string;
  strategyHint?: string;
  // Future predictive metadata (optional)
  predictionScore?: number;
  predictionStrength?: string;

  visualExplainerId?: string;
  /**
   * Blueprint slot identifier mapping this question to a specific slot in
   * the exam blueprint.  Optional because Phase 0 does not tag all
   * questions.
   */
  blueprintSlotId?: string;
  /**
   * CBSE/board year tag used for recency scoring (e.g. "2023", "2022").
   */
  pastBoardYear?: string;
  /**
   * Policy tag indicating the priority of this question (e.g. must‑crack,
   * high‑roi).  Used by the prediction engine to boost scores.
   */
  policyTag?: string;
  /** Class this row belongs to. ABSENT = "10" (every existing row). Never set on Class 10 rows. */
  classLevel?: "10" | "11" | "12";
  pyqYear?: string;
  pyqSet?: string;
  ncertRef?: string;
  isCompetencyBased?: boolean;
  /**
   * Set true when the question depends on a figure/diagram. `diagramDescription`
   * then carries enough detail (from question text + mark scheme) for a later
   * diagram-generation pass to recreate the figure. Additive optional metadata —
   * introduced for the Sprint 1 CBSE Official extraction (2026-05-29).
   */
  requiresDiagram?: boolean;
  diagramDescription?: string;
  /**
   * Question provenance (TIERMAP-1, 2026-09-11). Optional, additive.
   *   "transcribed" — the row is a verbatim transcription of a citable source
   *                   (board paper, NCERT, SQP, exemplar ...).
   *   "authored"    — a NEW question shaped on a named authentic template row;
   *                   `shapedFrom` MUST then name that template (bank id or citation)
   *                   and every `solutionSteps` entry MUST carry a leading
   *                   `[N mark]` prefix whose values sum to `marks`
   *                   (enforced by `questionProvenance.guard.test.ts`).
   * ABSENT means legacy / unclassified — it does NOT mean "authored".
   */
  questionProvenance?: "transcribed" | "authored";
  /**
   * For an "authored" row: the bank id of the authentic template row it was
   * shaped on, or a citation string (>= 12 chars) when the template is not in
   * the bank. Optional on other rows; when present it is held to the same shape.
   */
  shapedFrom?: string;
  /**
   * INTERNAL provenance for rows LazyTopper generated by owner ruling (GEN-THIN-1,
   * 2026-10-06): CBSE-shaped practice questions modelled on a cited real question.
   * Audit/filter metadata ONLY — never rendered to a student. An "lt-generated" row is
   * always `questionProvenance: "authored"`, carries no `pyqYear` / `isPYQ`, its
   * `shapedFrom` is the bank id of the real template row and its `modelledOn` names
   * that row's paper and question (enforced by ltGenerated.guard.test.ts).
   */
  origin?: "lt-generated";
  /** For an "lt-generated" row: the real question it was modelled on ("<paper> Q<n>"). */
  modelledOn?: string;
  /**
   * CBQ-1 (owner, 2026-10-07): THE single CBQ flag — a question is a CBQ iff this is true. Set
   * only where an independent blind solver reproduced the answer and step marks: (a) generated
   * competency rows (always with `isCompetencyBased`, GEN-THIN-1); (b) OFFICIAL CBSE-origin rows
   * that pass ruling 1, pinned per subject in `src/data/cbq/officialCbqTags.<subject>.ts`. The
   * legacy `isCompetencyBased` is NOT reliable and is not read for CBQ purposes.
   */
  competencyVerified?: true;
  /**
   * Source override (BANK-FIX-1, owner ruling 2, 2026-10-06). Optional, additive.
   *   "others" — the row's content was corrected by LazyTopper, or its claimed
   *              source (PYQ / board paper / NCERT / exemplar) could not be
   *              confirmed. It is then NEVER classified as PYQ or NCERT and never
   *              shown with a year (the Practice source filter files it under
   *              "Others"), but it is still served. The row id is unchanged, so
   *              Mistake Intelligence history keyed on it stays valid.
   * Rows carrying it have no `pyqYear` / `pyqSet`; the original provenance is
   * kept in `data/bankFix/bankFix1Ledger.ts`. Pinned by `data/bankFix/bankFix1.pr1.test.ts`.
   */
  sourceOverride?: "others";
}

// -----------------------------------------------------------------------------
// Additional blueprint and difficulty aliases
//
// A SectionKey groups questions into exam sections A–E.  DifficultyKey is
// exported for compatibility with legacy prediction types.  BlueprintSection
// enumerates the major sections used in the blueprint configuration, and
// BlueprintSlot describes a single slot in the exam blueprint.  These
// definitions live here so that consumers across the prediction and
// blueprint modules can import from a single location.

/** Exam paper section identifiers (A through E). */
export type SectionKey = "A" | "B" | "C" | "D" | "E";

/** Alias for DifficultyLevel used in older prediction modules. */
export type DifficultyKey = DifficultyLevel;

/** High-level section definitions used in blueprint configuration. */
export type BlueprintSection = SectionKey;

/**
 * A slot in the exam blueprint representing a specific question slot.  Slots
   * may be associated with topics/concepts in later phases but are empty in
   * Phase 0.
 */
export interface BlueprintSlot {
  id: string;
  /** Associated section (A–E) of the paper. */
  section: BlueprintSection;
  /** Marks assigned to this slot. */
  marks: number;
  /** Optional Bloom level for this slot. */
  bloomLevel?: BloomLevel;
  /** Optional difficulty expectation for this slot. */
  difficulty?: DifficultyLevel;
}
