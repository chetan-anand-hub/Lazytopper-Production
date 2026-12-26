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

/**
 * CHEM-PRODUCT-1: Chemistry's launch flags, read here as the literal expressions Vite rewrites (the same reading as
 * lib/testSeriesC12/c12Flag c12ChemEnabled; registry.test pins the two together). Not imported from c12Flag: that module is its own
 * chunk, and a new dependency of this lazy Class 12 chunk would add an entry to the ENTRY chunk's preload map (PERF-3).
 */
function c12ChemEnabled(): boolean {
  try {
    const ts: unknown = import.meta.env.VITE_TS_C12_ENABLED;
    const chem: unknown = import.meta.env.VITE_C12_CHEM;
    return typeof ts === "string" && ts.trim() === "1" && typeof chem === "string" && chem.trim() === "1";
  } catch {
    return false;
  }
}

/** PHYS-PRODUCT-1: Physics's launch flags, read the same way as Chemistry's above (lib/testSeriesC12/c12Flag c12PhysEnabled). */
function c12PhysEnabled(): boolean {
  try {
    const ts: unknown = import.meta.env.VITE_TS_C12_ENABLED;
    const phys: unknown = import.meta.env.VITE_C12_PHYS;
    return typeof ts === "string" && ts.trim() === "1" && typeof phys === "string" && phys.trim() === "1";
  } catch {
    return false;
  }
}

/** BIO-PRODUCT-1: Biology's launch flags, read the same way (lib/testSeriesC12/c12Flag c12BioEnabled). */
function c12BioEnabled(): boolean {
  try {
    const ts: unknown = import.meta.env.VITE_TS_C12_ENABLED;
    const bio: unknown = import.meta.env.VITE_C12_BIO;
    return typeof ts === "string" && ts.trim() === "1" && typeof bio === "string" && bio.trim() === "1";
  } catch {
    return false;
  }
}

export type OtherClassLevel = "12";
export type Class12SubjectKey = "maths" | "physics" | "chemistry" | "biology";
export type SubjectStatus = "live" | "coming-soon" | "hidden";

/** A page a subject can have under `/class-12/<subject>/<surface>`. */
export type Class12SurfaceKey = "exam-trends" | "test-series";

export interface Class12Surface {
  key: Class12SurfaceKey;
  label: string;
  /** One honest sentence for the subject home's card. */
  blurb: string;
}

/** One CBSE paper of a subject that has more than one (Class 12 Maths: Standard 041, Applied 241). Each paper is a
 *  separate product: a pass for one does not cover the other (owner ruling 11 Dec 2026). */
export interface Class12Paper {
  slug: "standard" | "applied";
  label: string;
  shortLabel: string;
  code: string;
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
  topicKeyPrefix: "c12-math-" | "c12-phys-" | "c12-chem-" | "c12-bio-";
  /** The surfaces this subject serves today, in display order. Empty for a coming-soon subject. */
  surfaces: readonly Class12SurfaceKey[];
  /** Separate papers the student chooses between (`/class-12/<slug>/<paper>/...`). Absent for a one-paper subject. */
  papers?: readonly Class12Paper[];
}

export const CLASS12_SURFACES: Readonly<Record<Class12SurfaceKey, Class12Surface>> = {
  "exam-trends": {
    key: "exam-trends",
    label: "Exam Trends",
    blurb: "Every chapter ranked into three priority bands from ten CBSE board exams.",
  },
  // C12-TS-UI-1: the Class 12 Maths Test Series (one per paper: Standard 041, Applied 241). Dark until VITE_TS_C12_ENABLED=1
  // (the page then says "Coming soon").
  "test-series": {
    key: "test-series",
    label: "Test Series",
    blurb: "30 chapter tests and 50 full board papers, your written answers marked step by step like a CBSE examiner.",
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
    codeLine: "Standard Mathematics (041) or Applied Mathematics (241)",
    idPrefix: "C12M",
    topicKeyPrefix: "c12-math-",
    surfaces: ["exam-trends", "test-series"],
    papers: [
      { slug: "standard", label: "Standard Mathematics", shortLabel: "Standard", code: "041" },
      { slug: "applied", label: "Applied Mathematics", shortLabel: "Applied", code: "241" },
    ],
  },
  {
    classLevel: "12",
    subject: "physics",
    slug: "physics",
    label: "Physics",
    // PHYS-PRODUCT-1 (owner ruling 20 Dec 2026): live with its Test Series once VITE_C12_PHYS=1 (and VITE_TS_C12_ENABLED=1); until then the
    // honest coming-soon page, exactly as before. PHYS-LAUNCH-1: Exam Trends (computed from the bank's board rows) goes live with it.
    get status(): SubjectStatus {
      return c12PhysEnabled() ? "live" : "coming-soon";
    },
    cbseCode: "042",
    codeLine: "CBSE subject code 042",
    idPrefix: "C12P",
    // PHYS-PRODUCT-1: was "c12-phy-", which no Physics row carries; the bank's topicKeys are c12-phys-* (curriculum/class12Physics.ts).
    topicKeyPrefix: "c12-phys-",
    get surfaces(): readonly Class12SurfaceKey[] {
      return c12PhysEnabled() ? ["exam-trends", "test-series"] : [];
    },
  },
  {
    classLevel: "12",
    subject: "chemistry",
    slug: "chemistry",
    label: "Chemistry",
    // CHEM-PRODUCT-1 (owner ruling 19 Dec 2026): live with its Test Series once VITE_C12_CHEM=1 (and VITE_TS_C12_ENABLED=1); until then
    // the honest coming-soon page, exactly as before. Getters read the build-time flag on each look (tests stub it per case).
    get status(): SubjectStatus {
      return c12ChemEnabled() ? "live" : "coming-soon";
    },
    cbseCode: "043",
    codeLine: "CBSE subject code 043",
    idPrefix: "C12C",
    topicKeyPrefix: "c12-chem-",
    get surfaces(): readonly Class12SurfaceKey[] {
      // CHIPS-2027-1: Chemistry Exam Trends (/class-12/chemistry/exam-trends) goes live with the rest of Chemistry.
      return c12ChemEnabled() ? ["exam-trends", "test-series"] : [];
    },
  },
  {
    classLevel: "12",
    subject: "biology",
    slug: "biology",
    label: "Biology",
    // BIO-PRODUCT-1: live with its Test Series once VITE_C12_BIO=1 (and VITE_TS_C12_ENABLED=1); until then the honest coming-soon page,
    // exactly as before. It has no Exam Trends page yet.
    get status(): SubjectStatus {
      return c12BioEnabled() ? "live" : "coming-soon";
    },
    cbseCode: "044",
    codeLine: "CBSE subject code 044",
    idPrefix: "C12B",
    topicKeyPrefix: "c12-bio-",
    get surfaces(): readonly Class12SurfaceKey[] {
      return c12BioEnabled() ? ["test-series"] : [];
    },
  },
];

/** The subjects a class shows (live and coming-soon; never hidden), in registry order. */
export function visibleSubjects(classLevel: OtherClassLevel): ClassSubjectEntry[] {
  const list = CLASS_SUBJECTS.filter((s) => s.classLevel === classLevel && s.status !== "hidden");
  // PHYS-LAUNCH-1: one subject order everywhere, Maths, Chemistry, Physics (the tabs and pricing cards already read so). The registry
  // lists Physics first for history; it is swapped only once Physics is live, so a flag-off build lists exactly what it listed before.
  if (!list.some((s) => s.subject === "physics" && s.status === "live")) return list;
  const rank: Record<string, number> = { maths: 0, chemistry: 1, physics: 2, biology: 3 };
  return [...list].sort((a, b) => (rank[a.subject] ?? 9) - (rank[b.subject] ?? 9));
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

export function findPaper(entry: ClassSubjectEntry, slug: string | null | undefined): Class12Paper | null {
  if (!slug || !entry.papers) return null;
  return entry.papers.find((p) => p.slug === slug) ?? null;
}

export function class12PaperPath(slug: string, paper: string): string {
  return `/class-12/${slug}/${paper}`;
}

/** A surface's address: `/class-12/<subject>/<surface>`, or `/class-12/<subject>/<paper>/<surface>` for a paper subject. */
export function class12SurfacePath(slug: string, surface: Class12SurfaceKey, paper?: string): string {
  return paper ? `/class-12/${slug}/${paper}/${surface}` : `/class-12/${slug}/${surface}`;
}

/**
 * Where the subject switcher sends a student who is on `currentSurface` and taps `target` (plan §2.2): the same
 * surface where the target serves it, otherwise the target's home. A paper subject goes to its paper chooser unless
 * the student's remembered paper is given, in which case that paper's page (and surface) opens directly.
 */
export function switchTargetPath(target: ClassSubjectEntry, currentSurface: string | undefined, rememberedPaper?: string | null): string {
  if (target.papers) {
    const paper = findPaper(target, rememberedPaper);
    if (!paper) return class12SubjectPath(target.slug);
    if (currentSurface && servesSurface(target, currentSurface)) return class12SurfacePath(target.slug, currentSurface, paper.slug);
    return class12PaperPath(target.slug, paper.slug);
  }
  if (currentSurface && servesSurface(target, currentSurface)) return class12SurfacePath(target.slug, currentSurface);
  return class12SubjectPath(target.slug);
}
