/**
 * PHYS-AUTHORED-INFRA-1 (20 Dec 2026): the rules for LazyTopper-AUTHORED Class 12 Physics rows (id C12P-LT-<CH>-NNN[A|B]) as PURE
 * functions, used by ./authoredOriginality.guard.test.ts and ./authoredKeyBalance.guard.test.ts. Not imported by served code; exports
 * no row arrays (scripts/src/validateQuestionBanks.ts imports every .ts file under questionBanks/). Rules in words: ./AUTHORING_RULES.md.
 *
 * Three groups:
 *   1. authoredRowErrors  - the generator's authored-row rules (scripts/c12phys/authored.mjs), re-checked on the stored bank: worked
 *                           solution, step minimum per marks (CLAUDE.md §13), no standard-derivation ask, Diagram / Labels steps and a
 *                           solution-figure spec on a draw ask (rays and arrows on a ray diagram), a bound question figure;
 *   2. findCopies          - ORIGINALITY: every C12P-LT row against every official row (board, SQP, CBSE booklet, NCERT, Exemplar)
 *                           and the NCERT / Exemplar reference fixture, by TEXT and by physics DATA (below), and against the other
 *                           authored rows for duplicates only;
 *   3. keyBalance          - MCQ keys of an authored file do not bunch on one letter (the Maths rule: no letter keys more than
 *                           round(0.4 n) of n >= 8 four-option MCQs).
 *
 * TEXT (norm = lower-cased, whitespace and punctuation removed; mask = norm with every number "#"):
 *   exact     norm equal (>= 20 characters);
 *   near      ratio(norm) >= 96 (a word or two changed);
 *   oneconst  mask equal and at most ONE number differs (the owner's one-constant rule);
 *   mask      official only: mask equal (>= 40 characters), several numbers changed - the official text and story with new numbers;
 *   story     official only: ratio(mask) >= 95 (>= 60 characters) - the official narrative lightly re-worded, numbers changed;
 *   axes      the same graph with its axes relabelled ("V versus I" <-> "I versus V", x-axis <-> y-axis).
 * DATA (atoms extracted from questionText + diagramDescription): every number WITH a unit becomes an SI quantity (dimension, |value| to
 *   4 significant figures: 20 cm = 0.2 m, 2 μF = 2e-6 F, 1 eV = 1.602e-19 J), plus refractive indices and coil turns; the SET-UP is
 *   the physics apparatus named (convex lens, concave mirror, parallel, potentiometer, solenoid, prism ...).
 *   data       the same quantity multiset (>= 2): the same data in any words, for any task, in any units;
 *   data-1     same chapter, same dimensions, ONE quantity changed (with only two quantities, the same named set-up too): one resistor,
 *              one distance, one constant changed;
 *   data-scaled same chapter, same dimensions (>= 3 quantities), one kind of quantity rescaled by one factor (all resistances x 2);
 *   data-sub   official only: the authored data (>= 3 quantities, >= 2 distinct; >= 4 or the same set-up) is a proper part of an
 *              official row's (a sub-task of its data). Angles alone never count as data (45°, 60°, 90° are everywhere).
 *   Between two AUTHORED rows only exact, data and data-scaled fire (owner ruling 11 Dec 2026, "similar practice": variants on one
 *   template are intended; duplicates are not). Rows sharing a `variantFamily` are still checked.
 * A clean result means "not found", never "original": figures carry data the text does not, and AUTHORING_RULES.md keeps those checks.
 */
import type { C12PRow } from "./chapters";

export interface PhysReferenceEntry {
  readonly src: string;
  readonly topicKey: string | null;
  readonly kind: "ncert" | "exemplar";
  readonly text: string;
}

// ── 1. Authored-row rules (equal to scripts/c12phys/authored.mjs; the guard test pins them) ──
export const AUTHORED_ID = /^C12P-LT-(?:DGM-)?([A-Z]{3})-\d{3}[AB]?$/;
export const STEP_MINIMUM: Readonly<Record<number, number>> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };
export const DERIVATION_ASK = /\bderiv(?:e|es|ing|ation)\b|\b(?:obtain|deduce|establish|arrive at)\s+(?:an?\s+|the\s+)?(?:general\s+)?(?:expression|relation|formula|equation)\b/i;
export const LABELLED_ASK = /\blabell?ed\b/i;
export const RAY_ASK = /\bray\s+diagram\b|\btrace the path\b/i;
export const LABELS_STEP = /^\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*Labels\s*:/i;
const DRAW_ASK = /\b(?:draw|sketch|plot|redraw|trace the path)\b|\bshow graphically\b|\b(?:with the help of|using|on the basis of)\s+(?:a\s+|an\s+)?(?:neat\s+|labell?ed\s+|circuit\s+|ray\s+|energy\s+band\s+|suitable\s+)*(?:diagrams?|graphs?)\b|\blabell?ed\s+(?:ray\s+)?diagram\b/i;
const DIAGRAM_STEP = /^\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*Diagram\s*:/i;

export const isAuthored = (q: Pick<C12PRow, "id">): boolean => /^C12P-LT-/.test(q.id);
type IsAuthored = (q: Pick<C12PRow, "id">) => boolean;
/** The subject side of the authored-row rules (BIO-AUTHOR-1: ../biology/authoredRules.ts passes its own; Physics is the default). */
export interface AuthoredSubject {
  readonly prefix: string;
  readonly id: RegExp;
  readonly derivation: RegExp | null;
  readonly drawAsk: RegExp;
}
const PHYSICS_AUTHORED: AuthoredSubject = { prefix: "C12P-LT-", id: AUTHORED_ID, derivation: DERIVATION_ASK, drawAsk: DRAW_ASK };

/** The authored-row rules on stored rows. `figureCount(id)` = question figures bound to the row. Empty = PASS. */
export function authoredRowErrors(rows: readonly C12PRow[], figureCount: (id: string) => number = () => 0, S: AuthoredSubject = PHYSICS_AUTHORED): string[] {
  const errs: string[] = [];
  for (const q of rows) {
    if (!q.id.startsWith(S.prefix)) continue;
    const at = q.id;
    if (!S.id.test(q.id)) errs.push(`${at}: an authored id is ${S.prefix}<CH>-NNN[A|B]`);
    if (!String(q.sourcePaper ?? "").startsWith("LazyTopper")) errs.push(`${at}: an authored row's sourcePaper starts "LazyTopper"`);
    if (typeof q.finalAnswer !== "string" || !q.finalAnswer.trim()) errs.push(`${at}: no finalAnswer (worked solution's result)`);
    const steps = q.solutionSteps ?? [];
    const min = STEP_MINIMUM[q.marks];
    if (min && steps.length < min) errs.push(`${at}: a ${q.marks}-mark row carries at least ${min} steps, has ${steps.length}`);
    if (S.derivation?.test(q.questionText ?? "")) errs.push(`${at}: asks a standard derivation (NCERT text; never an authored row)`);
    if (S.drawAsk.test(q.questionText ?? "")) {
      if (!steps.some((s) => DIAGRAM_STEP.test(s))) errs.push(`${at}: draw ask without a "[N mark] Diagram: ..." step`);
      if (LABELLED_ASK.test(q.questionText ?? "") && !steps.some((s) => LABELS_STEP.test(s))) errs.push(`${at}: labelled-diagram ask without a "[N mark] Labels: ..." step`);
      if (!q.solutionFigureSpec?.trim()) errs.push(`${at}: draw ask without solutionFigureSpec`);
      else if (RAY_ASK.test(q.questionText ?? "") && !(/\brays?\b/i.test(q.solutionFigureSpec) && /\barrows?\b/i.test(q.solutionFigureSpec)))
        errs.push(`${at}: a ray-diagram solutionFigureSpec names the rays and their arrows`);
    }
    if (q.requiresDiagram && figureCount(q.id) === 0) errs.push(`${at}: the question shows a figure and none is bound (an authored row ships its own SVG)`);
    if ((q as { pinNote?: string }).pinNote === "figure-missing" || (q as { pinNote?: string }).pinNote === "diagram-step-missing")
      errs.push(`${at}: an authored row is complete: never figure-missing / diagram-step-missing`);
  }
  return errs;
}

// ── 2. Originality ──
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺";
const SUB_FROM = "₀₁₂₃₄₅₆₇₈₉";
const LATEX: Array<[RegExp, string]> = [
  [/\\[()[\]]/g, ""], [/\\(?:left|right|displaystyle|,|;|!|quad|qquad)/g, " "], [/\\(?:mathrm|text|mathbf|vec|hat|operatorname)\s*/g, ""],
  [/\\times/g, "×"], [/\\cdot/g, "·"], [/\\mu/g, "μ"], [/\\Omega/g, "Ω"], [/\\omega/g, "ω"], [/\\lambda/g, "λ"], [/\\theta/g, "θ"],
  [/\\pi/g, "π"], [/\\epsilon|\\varepsilon/g, "ε"], [/\\phi/g, "φ"], [/\\circ/g, "°"], [/\\AA/g, "Å"], [/\\d?frac/g, ""], [/[{}]/g, ""],
];
/** Text with LaTeX unwrapped, superscript runs as ^(-6), subscripts as digits, "µ" as "μ", minus signs as "-". */
export function plainText(s: string): string {
  let t = String(s ?? "");
  for (const [re, to] of LATEX) t = t.replace(re, to);
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (run) => `^(${Array.from(run, (c) => "0123456789-+"[SUP.indexOf(c)]).join("")})`);
  t = Array.from(t, (c) => (SUB_FROM.includes(c) ? String(SUB_FROM.indexOf(c)) : c)).join("");
  return t.replace(/µ/g, "μ").replace(/[−–]/g, "-").replace(/\^\s*(-?\d+)/g, "^($1)");
}
export const norm = (s: string): string => plainText(s).toLowerCase().replace(/[\s{}()[\],.:;?!'"`’‘“”]/gu, "");
export const maskOf = (n: string): string => n.replace(/\d+/g, "#");

/** rapidfuzz `fuzz.ratio` on code points (Indel similarity, 0-100). */
export function ratio(a: string, b: string): number {
  const A = Array.from(a), B = Array.from(b);
  if (A.length + B.length === 0) return 100;
  let prev = new Array<number>(B.length + 1).fill(0);
  for (let i = 1; i <= A.length; i++) {
    const cur = new Array<number>(B.length + 1).fill(0);
    for (let j = 1; j <= B.length; j++) cur[j] = A[i - 1] === B[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return (200 * prev[B.length]) / (A.length + B.length);
}
const hist = (s: string) => {
  const m = new Map<string, number>();
  for (const c of Array.from(s)) m.set(c, (m.get(c) ?? 0) + 1);
  return m;
};
function histBound(ha: Map<string, number>, la: number, hb: Map<string, number>, lb: number): number {
  let common = 0;
  for (const [c, k] of ha) common += Math.min(k, hb.get(c) ?? 0);
  return la + lb === 0 ? 100 : (200 * common) / (la + lb);
}

/** Units -> [dimension, SI factor]. Longest spelling wins (the regex is built longest-first). */
const PREFIX: Record<string, number> = { "": 1, k: 1e3, M: 1e6, G: 1e9, m: 1e-3, "μ": 1e-6, u: 1e-6, n: 1e-9, p: 1e-12 };
const UNITS: Record<string, [string, number]> = {};
const unit = (dim: string, base: string, prefixes: string, factor = 1) => {
  for (const p of ["", ...Array.from(prefixes)]) UNITS[p + base] = [dim, factor * PREFIX[p]];
};
unit("L", "m", "kmμnpc");
UNITS["cm"] = ["L", 1e-2];
UNITS["Å"] = ["L", 1e-10];
UNITS["fm"] = ["L", 1e-15];
unit("M", "g", "km", 1e-3);
unit("T", "s", "mμn");
UNITS["min"] = ["T", 60];
unit("f", "Hz", "kMG");
unit("V", "V", "kMmμ");
unit("I", "A", "kmμ");
unit("R", "Ω", "kM");
UNITS["ohm"] = ["R", 1];
UNITS["ohms"] = ["R", 1];
unit("Cap", "F", "mμnp");
unit("Q", "C", "mμnp");
unit("B", "T", "mμ");
unit("Phi", "Wb", "m");
unit("Ind", "H", "mμ");
unit("E", "J", "km");
unit("E", "eV", "kMG", 1.602e-19);
unit("P", "W", "kmM");
unit("F", "N", "km");
UNITS["K"] = ["Temp", 1];
UNITS["°C"] = ["TempC", 1];
UNITS["°"] = ["Ang", 1];
UNITS["degrees"] = ["Ang", 1];
UNITS["D"] = ["LensP", 1];
UNITS["N/C"] = ["Efield", 1];
UNITS["V/m"] = ["Efield", 1];
UNITS["N C^(-1)"] = ["Efield", 1];
UNITS["V m^(-1)"] = ["Efield", 1];
UNITS["m/s"] = ["Speed", 1];
UNITS["m s^(-1)"] = ["Speed", 1];
UNITS["km/h"] = ["Speed", 1 / 3.6];
UNITS["rad/s"] = ["AngF", 1];
UNITS["rad s^(-1)"] = ["AngF", 1];
UNITS["C/m^(2)"] = ["Sigma", 1];
UNITS["C m^(-2)"] = ["Sigma", 1];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const UNIT_RE = Object.keys(UNITS).sort((a, b) => b.length - a.length).map(esc).join("|");
const QTY = new RegExp(String.raw`(?<![A-Za-z\d.^])(?:(-?\d+(?:\.\d+)?|\.\d+)(?:\s*[×x*]\s*10\s*\^\((-?\+?\d+)\))?|10\s*\^\((-?\+?\d+)\))\s*(${UNIT_RE})(?![A-Za-z\d])`, "g");
const SETUPS = [
  "convex lens", "concave lens", "convex mirror", "concave mirror", "plane mirror", "plano-convex", "planoconvex", "plano-concave", "prism", "glass slab",
  "microscope", "telescope", "optical fibre", "optical fiber", "series", "parallel", "wheatstone", "metre bridge", "meter bridge", "potentiometer",
  "galvanometer", "ammeter", "voltmeter", "solenoid", "toroid", "circular coil", "circular loop", "rectangular loop", "straight wire", "straight conductor",
  "cyclotron", "capacitor", "dielectric", "inductor", "lcr", "lc circuit", "transformer", "generator", "rod", "young", "double slit", "double-slit",
  "single slit", "polaroid", "photoelectric", "photocell", "hydrogen atom", "nucleus", "nuclei", "decay", "fission", "fusion", "diode", "zener",
  "rectifier", "p-n junction", "pn junction", "dipole", "sphere", "shell", "ring", "plate", "electron", "proton", "alpha particle", "neutron",
];

export interface PhysFeat {
  n: string; nm: string; nums: string[]; nl: number; nh: Map<string, number>; mh: Map<string, number>; ml: number;
  q: string[]; dims: string; setups: Set<string>; axes: string | null; chapter: string | null;
}
/** Every quantity of a text as "dim:|value| in SI to 4 s.f.", sorted (a multiset). */
export function quantities(text: string): string[] {
  const t = plainText(text);
  const out: string[] = [];
  for (const m of t.matchAll(QTY)) {
    const [dim, f] = UNITS[m[4]];
    const v = Math.abs((m[1] !== undefined ? Number(m[1]) * (m[2] ? 10 ** Number(m[2]) : 1) : 10 ** Number(m[3])) * f);
    if (!Number.isFinite(v) || v === 0) continue;
    out.push(`${dim}:${v.toExponential(3)}`);
  }
  for (const m of t.matchAll(/refractive index(?:\s+of\s+[a-z ]{1,20}?)?\s*(?:\(?\s*[nμ]\s*\)?\s*)?(?:=|is|of)?\s*(\d+\.\d+)/gi)) out.push(`n:${Number(m[1]).toExponential(3)}`);
  for (const m of t.matchAll(/(\d+)\s+turns\b/gi)) out.push(`N:${Number(m[1]).toExponential(3)}`);
  return out.sort();
}
/** The text with "X versus / vs / against Y" swapped and x-axis <-> y-axis (normalised), or null when it has neither. */
function axesSwap(text: string): string | null {
  const t = plainText(text).toLowerCase();
  let hit = false;
  const END = String.raw`(?=\s+(?:is|are|for|when|shows?|was|were|in|at|obtained|drawn|as|plotted|given)\b|[,.;:?\n]|$)`;
  let s = t.replace(new RegExp(String.raw`\b(graph|plot|curve|variation)\s+of\s+(.{1,40}?)\s+(versus|vs\.?|against|with)\s+(.{1,40}?)${END}`, "g"), (_m, g: string, x: string, w: string, y: string) => {
    hit = true;
    return `${g} of ${y} ${w} ${x}`;
  });
  s = s.replace(new RegExp(String.raw`\b(graph|plot)\s+between\s+(.{1,40}?)\s+and\s+(.{1,40}?)${END}`, "g"), (_m, g: string, x: string, y: string) => {
    hit = true;
    return `${g} between ${y} and ${x}`;
  });
  if (/[xy]-axis/.test(s)) {
    hit = true;
    s = s.replace(/x-axis/g, "\u0001").replace(/y-axis/g, "x-axis").replace(/\u0001/g, "y-axis");
  }
  return hit ? norm(s) : null;
}
export function physFeatures(text: string, chapter: string | null = null, extra = ""): PhysFeat {
  const n = norm(text), nm = maskOf(n);
  const q = quantities(`${text}\n${extra}`);
  const low = plainText(`${text} ${extra}`).toLowerCase();
  return {
    n, nm, nums: n.match(/\d+/g) ?? [], nl: Array.from(n).length, nh: hist(n), mh: hist(nm), ml: Array.from(nm).length,
    q, dims: q.map((k) => k.split(":")[0]).sort().join(","), setups: new Set(SETUPS.filter((w) => low.includes(w))), axes: axesSwap(text), chapter,
  };
}

export const EXACT_MIN = 20, NEAR = 96, MASK_MIN = 40, STORY = 95, STORY_MIN = 60;
const multisetMinus = (a: readonly string[], b: readonly string[]) => {
  const left = [...b];
  const rest: string[] = [];
  for (const x of a) {
    const i = left.indexOf(x);
    if (i >= 0) left.splice(i, 1);
    else rest.push(x);
  }
  return { rest, left };
};
const sameChapter = (a: PhysFeat, b: PhysFeat) => a.chapter === null || b.chapter === null || a.chapter === b.chapter;
const sharedSetup = (a: PhysFeat, b: PhysFeat) => [...a.setups].some((w) => b.setups.has(w));
/** Angles alone (45°, 60°, 90°) are commonplace data: they never make a data atom on their own. */
const onlyAngles = (f: PhysFeat) => f.dims.split(",").every((d) => d === "Ang");
/** One kind of quantity rescaled by one factor, everything else equal (>= 3 quantities, that kind >= 2 values). */
function scaled(a: PhysFeat, b: PhysFeat): boolean {
  if (a.q.length < 3 || a.dims !== b.dims) return false;
  const by = (f: PhysFeat) => {
    const m = new Map<string, number[]>();
    for (const k of f.q) {
      const [d, v] = k.split(":");
      m.set(d, [...(m.get(d) ?? []), Number(v)].sort((x, y) => x - y));
    }
    return m;
  };
  const A = by(a), B = by(b);
  let changed = 0;
  for (const [d, xs] of A) {
    const ys = B.get(d) ?? [];
    if (xs.length !== ys.length) return false;
    const k = xs[0] / ys[0];
    if (!xs.every((x, i) => Math.abs(x / ys[i] - k) <= 1e-3 * Math.abs(k))) return false;
    if (Math.abs(k - 1) > 1e-3) {
      if (xs.length < 2) return false;
      changed++;
    }
  }
  return changed === 1;
}

/** The rules that fire for an authored row `a` against `b`. `official`: b is an official row or a reference entry. */
export function judgePhys(a: PhysFeat, b: PhysFeat, official: boolean): string[] {
  const why: string[] = [];
  if (a.n === b.n && a.nl >= EXACT_MIN) why.push("exact");
  else if (official) {
    const minN = Math.min(a.nl, b.nl), maxN = Math.max(a.nl, b.nl);
    if (minN >= 30 && (200 * minN) / (minN + maxN) >= NEAR && histBound(a.nh, a.nl, b.nh, b.nl) >= NEAR) {
      const r = ratio(a.n, b.n);
      if (r >= NEAR) why.push(`near${r.toFixed(0)}`);
    }
    if (a.nm === b.nm && a.ml >= EXACT_MIN) {
      const diff = a.nums.filter((v, k) => v !== b.nums[k]).length;
      if (diff <= 1) why.push("oneconst");
      else if (a.ml >= MASK_MIN) why.push("mask");
    } else {
      const minM = Math.min(a.ml, b.ml), maxM = Math.max(a.ml, b.ml);
      if (minM >= STORY_MIN && (200 * minM) / (minM + maxM) >= STORY && histBound(a.mh, a.ml, b.mh, b.ml) >= STORY) {
        const r = ratio(a.nm, b.nm);
        if (r >= STORY) why.push(`story${r.toFixed(0)}`);
      }
    }
    if ((a.axes !== null && (a.axes === b.n || maskOf(a.axes) === b.nm)) || (b.axes !== null && (b.axes === a.n || maskOf(b.axes) === a.nm))) {
      if (a.n !== b.n && a.ml >= EXACT_MIN) why.push("axes");
    }
  }
  if (a.q.length >= 2 && !onlyAngles(a) && a.q.join("|") === b.q.join("|")) why.push("data");
  else if (sameChapter(a, b)) {
    // one changed: with two quantities the one kept must sit in the same named set-up (a capacitor, a concave mirror ...)
    if (official && a.q.length >= 2 && a.dims === b.dims && !onlyAngles(a) && (a.q.length >= 3 || sharedSetup(a, b))) {
      const { rest } = multisetMinus(a.q, b.q);
      if (rest.length === 1) why.push("data-1");
    }
    if (scaled(a, b)) why.push("data-scaled");
    if (official && a.q.length >= 3 && b.q.length > a.q.length && !onlyAngles(a) && new Set(a.q).size >= 2 && (a.q.length >= 4 || sharedSetup(a, b)) && multisetMinus(a.q, b.q).rest.length === 0)
      why.push("data-sub");
  }
  return why;
}

/** Reference entries read straight off the bank's NCERT (`C12P-NCERT-`) and NCERT Exemplar (`C12P-EXEMP-`) rows: cannot go stale. */
export function referenceFromBank(rows: readonly C12PRow[]): PhysReferenceEntry[] {
  const out: PhysReferenceEntry[] = [];
  for (const q of rows) {
    const kind = q.id.startsWith("C12P-NCERT-") ? "ncert" : q.id.startsWith("C12P-EXEMP-") ? "exemplar" : null;
    if (kind && (q.questionText ?? "").trim()) out.push({ src: q.id, topicKey: q.topicKey ?? null, kind, text: q.questionText.replace(/\s+/g, " ").trim() });
  }
  return out;
}
/** The full reference set: the bank's NCERT / Exemplar rows plus the fixture entries the bank does not hold (out-of-syllabus / merged rows), by src. */
export function fullReference(rows: readonly C12PRow[], fixture: readonly PhysReferenceEntry[]): PhysReferenceEntry[] {
  const bank = referenceFromBank(rows);
  const have = new Set(bank.map((e) => e.src));
  return [...bank, ...fixture.filter((e) => !have.has(e.src))];
}

export interface PhysHit { authored: string; other: string; rules: string[] }
type RowLike = Pick<C12PRow, "id" | "questionText" | "topicKey"> & { diagramDescription?: string };
/** Every flagged (authored row, other row / reference entry) pair; an authored pair is reported once. */
export function findCopies(rows: readonly RowLike[], reference: readonly PhysReferenceEntry[] = [], authored: IsAuthored = isAuthored): PhysHit[] {
  const F = rows.map((q) => physFeatures(q.questionText ?? "", q.topicKey, q.diagramDescription ?? ""));
  const R = reference.map((r) => physFeatures(r.text, r.topicKey));
  const hits: PhysHit[] = [];
  const auth = rows.map((q) => authored(q as Pick<C12PRow, "id">));
  for (let i = 0; i < rows.length; i++) {
    if (!auth[i]) continue;
    for (let j = 0; j < R.length; j++) {
      const rules = judgePhys(F[i], R[j], true);
      if (rules.length) hits.push({ authored: rows[i].id, other: reference[j].src, rules });
    }
    for (let j = 0; j < rows.length; j++) {
      if (j === i || (auth[j] && j < i)) continue;
      // internal-choice siblings (…-012A / …-012B) of one authored question are one item
      if (auth[j] && rows[i].id.replace(/[AB]$/, "") === rows[j].id.replace(/[AB]$/, "")) continue;
      const rules = judgePhys(F[i], F[j], !auth[j]);
      if (rules.length) hits.push({ authored: rows[i].id, other: rows[j].id, rules });
    }
  }
  return hits;
}

// ── 3. MCQ key balance (the Maths rule, C12-GUARDS-2) ──
export const MIN_MCQS = 8;
export const SHARE = 0.4;
export const limitFor = (n: number): number => Math.round(SHARE * n);
const LETTERS = ["A", "B", "C", "D"] as const;
export const isAssertionReason = (q: Pick<C12PRow, "format" | "questionText" | "options">): boolean =>
  q.format === "Assertion-Reasoning" || /^\s*Assertion/.test(q.questionText ?? "") || (q.options ?? []).some((o) => /\(R\)|Reason/.test(o));
export const isFourOptionMcq = (q: C12PRow): boolean => q.format === "MCQ" && (q.options ?? []).length === 4 && !isAssertionReason(q);
export const keyLetter = (q: C12PRow): string | null => {
  const i = (q.options ?? []).indexOf(q.answer ?? "");
  return i >= 0 ? LETTERS[i] : null;
};
export function keyBalance(rows: readonly C12PRow[]) {
  const mcqs = rows.filter(isFourOptionMcq);
  const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  for (const q of mcqs) {
    const L = keyLetter(q);
    if (L) counts[L]++;
  }
  const max = Math.max(...Object.values(counts));
  return { n: mcqs.length, counts, max, ok: mcqs.length < MIN_MCQS || max <= limitFor(mcqs.length) };
}
/** Every authored MCQ / A-R names one key: the answer is an option, and a "(X)" finalAnswer or "Correct option: (X)" step names it. */
export function keyReferenceErrors(rows: readonly C12PRow[], authored: IsAuthored = isAuthored): string[] {
  const bad: string[] = [];
  for (const q of rows) {
    if (!authored(q) || !(q.format === "MCQ" || q.format === "Assertion-Reasoning")) continue;
    const L = keyLetter(q);
    if (!L) { bad.push(`${q.id}: answer is not an option`); continue; }
    const fl = /^\s*\(([A-D])\)/.exec(q.finalAnswer ?? "");
    if (fl && fl[1] !== L) bad.push(`${q.id}: finalAnswer names (${fl[1]}) but the key is (${L})`);
    if (!fl && q.finalAnswer !== q.answer) bad.push(`${q.id}: finalAnswer is neither "(${L}) ..." nor the key's text`);
    const named = (q.solutionSteps ?? []).flatMap((s) => [...s.matchAll(/Correct option:\s*\(([A-D])\)/g)].map((m) => m[1]));
    if (named.some((x) => x !== L)) bad.push(`${q.id}: a step says Correct option (${named.join(", ")}) but the key is (${L})`);
  }
  return bad;
}
