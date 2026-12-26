import { CLASS10_MATHS, CLASS10_SCIENCE } from "./class10";
import { CLASS12_MATHS } from "./class12Maths";
import { CLASS12_CHEMISTRY } from "./class12Chemistry";
import { CLASS12_PHYSICS } from "./class12Physics";
import { CLASS12_BIOLOGY } from "./class12Biology";
import type { CurriculumEntry, CurriculumKey } from "./types";

export type { CurriculumEntry, CurriculumKey } from "./types";

const ENTRIES: readonly CurriculumEntry[] = [CLASS10_MATHS, CLASS10_SCIENCE, CLASS12_MATHS, CLASS12_CHEMISTRY, CLASS12_PHYSICS, CLASS12_BIOLOGY];

/** The registry entry for a (class, subject, session) key. Throws on an unknown key. */
export function getCurriculum(key: CurriculumKey): CurriculumEntry {
  const hit = ENTRIES.find(
    (e) => e.key.classLevel === key.classLevel && e.key.subject === key.subject && e.key.session === key.session,
  );
  if (!hit) throw new Error(`getCurriculum: no curriculum for class ${key.classLevel} / ${key.subject} / ${key.session}`);
  return hit;
}
