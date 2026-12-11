/**
 * CLASS SUBJECT REGISTRY (C12 surface plan, slice S1): the one place a (class, subject) is defined.
 *
 * Every Class 12 page lives under `/class-12/<subject>/<surface>` and is served by ONE lazy route in App.tsx
 * (`/class-12/*` -> Class12App). The pages read this registry; they hold no per-subject code. Adding Physics,
 * Chemistry or Biology content later means changing an entry's `status` and `surfaces` here, not writing pages.
 *
 * Status gate (plan §2.1): a `coming-soon` subject renders an honest "coming soon" page and nothing else. No
 * Class 12 surface ever serves a subject the registry has not marked `live`.
 *
 * Pure data. It is imported only from the lazy Class 12 chunk, so the Class 10 entry gains nothing.
 * This slice carries NO question bank, grading, trial or pricing data (those are later slices).
 */

export type OtherClassLevel = "12";
export type Class12SubjectKey = "maths" | "physics" | "chemistry" | "biology";
export type SubjectStatus = "live" | "coming-soon" | "hidden";

/** A page a subject can have under `/class-12/<subject>/<surface>`. */
export type Class12SurfaceKey = "exam-trends";

export interface Class12Surface {
  key: Class12SurfaceKey;
  label: string;
  /** One honest sentence for the subject home's card. */
  blurb: string;
}

export interface ClassSubjectEntry {
  classLevel: OtherClassLevel;
  subject: Class12SubjectKey;
  /** URL segment: `/class-12/<slug>`. */
  slug: string;
  label: string;
  status: SubjectStatus;
  /** CBSE subject code for the 2026-27 senior-secondary scheme. */
  cbseCode: string;
  /** The one-line code description shown on the subject's card and home. */
  codeLine: string;
  /** Question-id prefix the subject's bank uses (plan §2.1). */
  idPrefix: "C12M" | "C12P" | "C12C" | "C12B";
  /** topicKey prefix, disjoint from every Class 10 slug (plan §2.4). */
  topicKeyPrefix: "c12-math-" | "c12-phy-" | "c12-chem-" | "c12-bio-";
  /** The surfaces this subject serves today, in display order. Empty for a coming-soon subject. */
  surfaces: readonly Class12SurfaceKey[];
}

export const CLASS12_SURFACES: Readonly<Record<Class12SurfaceKey, Class12Surface>> = {
  "exam-trends": {
    key: "exam-trends",
    label: "Exam Trends",
    blurb: "Every chapter ranked into three priority bands from ten CBSE board exams.",
  },
};

export const CLASS_SUBJECTS: readonly ClassSubjectEntry[] = [
  {
    classLevel: "12",
    subject: "maths",
    slug: "maths",
    label: "Maths",
    status: "live",
    cbseCode: "041",
    codeLine: "CBSE subject code 041",
    idPrefix: "C12M",
    topicKeyPrefix: "c12-math-",
    surfaces: ["exam-trends"],
  },
  {
    classLevel: "12",
    subject: "physics",
    slug: "physics",
    label: "Physics",
    status: "coming-soon",
    cbseCode: "042",
    codeLine: "CBSE subject code 042",
    idPrefix: "C12P",
    topicKeyPrefix: "c12-phy-",
    surfaces: [],
  },
  {
    classLevel: "12",
    subject: "chemistry",
    slug: "chemistry",
    label: "Chemistry",
    status: "coming-soon",
    cbseCode: "043",
    codeLine: "CBSE subject code 043",
    idPrefix: "C12C",
    topicKeyPrefix: "c12-chem-",
    surfaces: [],
  },
  {
    classLevel: "12",
    subject: "biology",
    slug: "biology",
    label: "Biology",
    status: "coming-soon",
    cbseCode: "044",
    codeLine: "CBSE subject code 044",
    idPrefix: "C12B",
    topicKeyPrefix: "c12-bio-",
    surfaces: [],
  },
];

/** The subjects a class shows (live and coming-soon; never hidden), in registry order. */
export function visibleSubjects(classLevel: OtherClassLevel): ClassSubjectEntry[] {
  return CLASS_SUBJECTS.filter((s) => s.classLevel === classLevel && s.status !== "hidden");
}

/** The entry for a URL slug, or null when the class has no visible subject by that slug. */
export function findSubject(classLevel: OtherClassLevel, slug: string | undefined): ClassSubjectEntry | null {
  if (!slug) return null;
  return visibleSubjects(classLevel).find((s) => s.slug === slug) ?? null;
}

/** True only for a live subject that serves this surface. A coming-soon subject serves none. */
export function servesSurface(entry: ClassSubjectEntry, surface: string): surface is Class12SurfaceKey {
  return entry.status === "live" && (entry.surfaces as readonly string[]).includes(surface);
}

export function class12SubjectPath(slug: string): string {
  return `/class-12/${slug}`;
}

export function class12SurfacePath(slug: string, surface: Class12SurfaceKey): string {
  return `/class-12/${slug}/${surface}`;
}

/**
 * Where the subject switcher sends a student who is on `currentSurface` and taps `target` (plan §2.2): the same
 * surface where the target serves it, otherwise the target's home.
 */
export function switchTargetPath(target: ClassSubjectEntry, currentSurface: string | undefined): string {
  if (currentSurface && servesSurface(target, currentSurface)) return class12SurfacePath(target.slug, currentSurface);
  return class12SubjectPath(target.slug);
}
