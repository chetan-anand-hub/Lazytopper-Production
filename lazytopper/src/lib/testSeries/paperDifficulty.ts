/**
 * TS-DIFF-1 (owner, 23 Nov 2026) - an honest "Easier / Standard / Harder" label on each Test Series paper.
 *
 * PURE and import-light: the kill switch, the labelling RULES and the copy live here; the VALUES live in paperDifficulty.json (a
 * separate lazy chunk, never the entry chunk), generated from the pinned papers by paperDifficulty.guard.test.ts. The papers
 * themselves are pinned and never change; this only describes them.
 *
 * Method. Every bank row carries a difficulty tag (Easy / Medium / Hard). A paper's score is its Hard share of MARKS (not the
 * marks-weighted mean, which barely moves because every paper has the same A-E blueprint). The label is RELATIVE, never absolute:
 *   - Full-length (25 per subject): tertiles of Hard% within the subject (Science runs a little harder than Maths, so never compare
 *     across subjects). Lowest third Easier, middle Standard, top third Harder; ties broken by paper number.
 *   - Chapter tests (5 per chapter, ~32 marks) - TS-DIFF-2 (owner, 9 Dec 2026: "every paper gets a label"). Every chapter paper is
 *     labelled RELATIVE TO ITS OWN CHAPTER, by where its Hard% sits in the chapter's range [lo, hi]:
 *       Easier   when hard - lo <  (hi - lo) / 3    (the bottom third of the range)
 *       Harder   when hi - hard <  (hi - lo) / 3    (the top third of the range)
 *       Standard otherwise (the middle third, or exactly on a boundary).
 *     Equal Hard% always gets the same label (the label is a function of the value alone, never of paper number or order). A FLAT
 *     chapter - spread hi - lo below CHAPTER_FLAT_SPREAD points - is all Standard: its papers differ by at most about one 3-mark
 *     question's worth of Hard marks, and naming a difference there would be inventing one. Thirds of the RANGE rather than thirds by
 *     COUNT, because with 5 papers a count split names a paper near the top "Easier" whenever the others crowd above it (Science
 *     ch.4: 15.2 / 37.5 / 39.4 / 43.8 / 46.9 - by count 37.5 would be "Easier"; by range it is Harder, with 15.2 the one Easier paper).
 *     TS-DIFF-1's rule (extremes only, gap >= 15) is retired.
 * The tags are author/generator-assigned, not measured on students; the copy says "based on how many marks come from harder questions".
 *
 * Kill switch: VITE_TS_DIFFICULTY_DISABLED (any value but "", "0", "false") -> no chip, no filter, no caption; today's pickers.
 */

export type PaperDifficultyLabel = "Easier" | "Standard" | "Harder";
export interface PaperDifficultyEntry {
  label: PaperDifficultyLabel;
  /** Hard share of the paper's marks, percent, one decimal. Stored for audit; the UI never shows a number. */
  hardPct: number;
}
export type PaperDifficultyMap = Record<string, PaperDifficultyEntry>;

export const DIFFICULTY_LABELS: readonly PaperDifficultyLabel[] = ["Easier", "Standard", "Harder"];

/**
 * TS-DIFF-2 - chapter tests: a chapter whose highest and lowest Hard% differ by LESS than this many points is FLAT (all Standard).
 * Why 10: a chapter paper is ~31-33 marks, so 1 mark is ~3 points and 10 points is ~one 3-mark question of Hard marks - the smallest
 * difference a student would plausibly feel. On the pinned papers (9 Dec 2026) the measured spreads are 3.6 (Maths ch.11) and then
 * 15.1 upward, so any threshold from 4 to 15 gives the same labels; 10 sits in the middle of that empty band.
 */
export const CHAPTER_FLAT_SPREAD = 10;

export const DIFFICULTY_EXPLAINER = "Based on how many marks come from harder questions. Every paper follows the CBSE pattern.";

/** Kill switch: VITE_TS_DIFFICULTY_DISABLED (any value but "", "0", "false"). */
export function tsDifficultyDisabled(): boolean {
  const v = import.meta.env?.VITE_TS_DIFFICULTY_DISABLED;
  if (typeof v !== "string") return false;
  const t = v.trim().toLowerCase();
  return t !== "" && t !== "0" && t !== "false";
}

/** One question of a paper: its marks and its bank difficulty tag. */
export interface DifficultyQuestion {
  marks: number;
  difficulty: "Easy" | "Medium" | "Hard";
}
export interface DifficultyPaperInput {
  /** "TS-CT-M01-3" / "TS-FM-S7". */
  key: string;
  kind: "chapter" | "mock";
  subject: "Maths" | "Science";
  /** Chapter: the board chapter key. Mock: ignored. */
  topicKey: string | null;
  /** The paper's number within its chapter (1..5) or within its subject (1..25): the deterministic tie-breaker. */
  number: number;
  questions: readonly DifficultyQuestion[];
}

/** Hard share of marks, in percent (exact float; rounded only when stored). */
export function hardPctOf(questions: readonly DifficultyQuestion[]): number {
  let hard = 0;
  let total = 0;
  for (const q of questions) {
    const m = Number(q.marks) || 0;
    total += m;
    if (q.difficulty === "Hard") hard += m;
  }
  return total > 0 ? (hard / total) * 100 : 0;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Compute every paper's label from the papers' own questions. Deterministic: same input, same output. */
/**
 * TS-DIFF-2 - the chapter rule on one chapter's Hard% values (same order out as in). Pure; see the header for the rule and why.
 */
export function chapterLabels(hardPcts: readonly number[]): PaperDifficultyLabel[] {
  if (hardPcts.length === 0) return [];
  const lo = Math.min(...hardPcts);
  const hi = Math.max(...hardPcts);
  const spread = hi - lo;
  if (spread < CHAPTER_FLAT_SPREAD) return hardPcts.map(() => "Standard");
  const third = spread / 3;
  return hardPcts.map((h) => (h - lo < third ? "Easier" : hi - h < third ? "Harder" : "Standard"));
}

export function computePaperDifficulty(papers: readonly DifficultyPaperInput[]): PaperDifficultyMap {
  const scored = papers.map((p) => ({ p, hard: hardPctOf(p.questions) }));
  const out: PaperDifficultyMap = {};
  const put = (key: string, label: PaperDifficultyLabel, hard: number) => {
    out[key] = { label, hardPct: round1(hard) };
  };

  // Full-length: tertiles within the subject.
  for (const subject of ["Maths", "Science"] as const) {
    const group = scored.filter((s) => s.p.kind === "mock" && s.p.subject === subject).sort((a, b) => a.hard - b.hard || a.p.number - b.p.number);
    const n = group.length;
    const low = Math.floor(n / 3);
    const high = Math.floor(n / 3);
    group.forEach((s, i) => put(s.p.key, i < low ? "Easier" : i >= n - high ? "Harder" : "Standard", s.hard));
  }

  // Chapter tests (TS-DIFF-2): every paper, by thirds of its chapter's own Hard% range; a flat chapter is all Standard.
  const byChapter = new Map<string, typeof scored>();
  for (const s of scored) {
    if (s.p.kind !== "chapter") continue;
    const k = `${s.p.subject}:${s.p.topicKey}`;
    byChapter.set(k, [...(byChapter.get(k) ?? []), s]);
  }
  for (const group of byChapter.values()) {
    const labels = chapterLabels(group.map((s) => s.hard));
    group.forEach((s, i) => put(s.p.key, labels[i], s.hard));
  }
  return out;
}

/**
 * Should a picker SHOW a chip for this entry? TS-DIFF-2: every labelled paper, chapter or full-length (the filters offer all three).
 * Kept as a function so the policy has one home; `kind` stays in the signature for the callers.
 */
export function showsChip(_kind: "chapter" | "mock", label: PaperDifficultyLabel | undefined): label is PaperDifficultyLabel {
  return label === "Easier" || label === "Standard" || label === "Harder";
}

/**
 * TS-DIFF-2 - the "All / Easier / Standard / Harder" filter, one rule for every picker: the items whose label matches. Null when
 * NONE match (a flat chapter has no Easier paper): the caller then keeps the whole list and says so honestly, never an empty picker.
 */
export type DifficultyFilter = "all" | PaperDifficultyLabel;
export function filterByDifficulty<T>(items: readonly T[], filter: DifficultyFilter, labelOf: (item: T) => PaperDifficultyLabel | undefined): T[] | null {
  if (filter === "all") return [...items];
  const out = items.filter((it) => labelOf(it) === filter);
  return out.length ? out : null;
}

/** The honest line when a chapter has no paper of the chosen label. */
export function noPaperOfLabelLine(label: PaperDifficultyLabel): string {
  return `No paper in this chapter is labelled ${label}, so all of them are shown.`;
}

let cached: Promise<PaperDifficultyMap | null> | null = null;
/** LAZY: the JSON is its own chunk, fetched only by a Test Series page. Null under the kill switch or on any load failure (no chip, never a blank page). */
export function loadPaperDifficulty(): Promise<PaperDifficultyMap | null> {
  if (tsDifficultyDisabled()) return Promise.resolve(null);
  cached ??= import("./paperDifficulty.json").then((m) => m.default as unknown as PaperDifficultyMap).catch(() => {
      cached = null;
      return null;
    });
  return cached;
}
