/** Curriculum registry types (C12-CURRICULUM-1). Pure data + types; no React, no side effects. */
export type ClassLevel = "10" | "11" | "12";
export type CurriculumSubject = "maths" | "science" | "physics" | "chemistry" | "biology" | "applied-maths";

export interface CurriculumKey {
  classLevel: ClassLevel;
  subject: CurriculumSubject;
  session: "2026-27";
}

export interface CurriculumUnit {
  /** CBSE unit id as printed in the syllabus ("I", "II", ...). */
  unit: string;
  name: string;
  marks: number;
}

export interface ChapterSyllabus {
  in: string[];
  out: string[];
  limit: string[];
}

export interface CurriculumChapter {
  key: string;
  title: string;
  /** Unit id; must exist in `units`. */
  unit: string;
  /** NCERT chapter number, or null where the registry does not carry one. */
  ncertChapter: number | null;
  syllabus: ChapterSyllabus;
}

export interface CurriculumEntry {
  key: CurriculumKey;
  units: CurriculumUnit[];
  chapters: CurriculumChapter[];
  /** Paper design as published for the class (shape differs per class; carried as data). */
  paperDesign: unknown;
  /** Banned sub-topic strings: exact, full-string match on a row's `subtopic` (as scripts/src/syllabusGuard.ts). */
  bannedSubtopics: string[];
}
