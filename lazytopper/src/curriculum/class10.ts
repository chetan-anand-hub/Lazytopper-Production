/**
 * Class 10 2026-27 registry entries. POINTS AT the existing config modules by import; nothing is copied.
 * Banned sub-topics for Class 10 stay owned by scripts/src/syllabusGuard.ts (not importable from the app),
 * so `bannedSubtopics` is empty here by design.
 */
import { SYLLABUS_2026_27 } from "../config/syllabus2026-27";
import type { SyllabusSubject } from "../config/syllabus2026-27";
import type { CurriculumEntry } from "./types";

function fromSyllabus(subject: SyllabusSubject): CurriculumEntry {
  const ref = SYLLABUS_2026_27[subject];
  return {
    key: { classLevel: "10", subject, session: "2026-27" },
    units: ref.units.map((u) => ({ unit: u.unit, name: u.name, marks: u.marks })),
    chapters: ref.chapters.map((c) => ({
      key: c.key,
      title: c.key,
      unit: c.unit ?? "",
      ncertChapter: null,
      syllabus: {
        in: c.in.map((x) => x.item),
        out: c.out.map((x) => x.item),
        limit: c.limits.map((x) => x.rule),
      },
    })),
    paperDesign: ref.paperDesign,
    bannedSubtopics: [],
  };
}

export const CLASS10_MATHS: CurriculumEntry = fromSyllabus("maths");
export const CLASS10_SCIENCE: CurriculumEntry = fromSyllabus("science");
