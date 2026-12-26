/**
 * C12-TS-PAPERS-1 - which Class 12 bank rows a Test Series paper may hold, and which rows count as ONE question family.
 *
 * Class 12 rows are read ONLY from src/data/questionBanks/class12/{maths,applied-maths}/index.ts (never canonicalQuestionBank, never
 * the Class 10 bank-chapter loaders). Pure: no bank import here; callers pass the rows in.
 */
import type { CanonicalQuestion } from "../../data/predictionTypes";
import { isAutoGradeableObjective, isMcqShaped } from "../../components/practice/autoGradeableObjective";
import { defaultHasBoundFigure } from "../../../scripts/seo/publishability";
import { needsMissingFigure } from "../figureSafe";
import { c12CaseSection, c12IsScienceProduct, c12SectionMarks, type C12Product } from "./c12Catalogue";

export type C12Section = "A" | "B" | "C" | "D" | "E";
/** The row's own section and marks, as the MATHS paper slots read them (CHEM-PRODUCT-1: per product, c12SectionMarks). */
export const SECTION_MARKS: Readonly<Record<C12Section, number>> = { A: 1, B: 2, C: 3, D: 5, E: 4 };

/**
 * CHEM-PAPERS-1: the Chemistry bank STORES the repo's slot letters (D = 5-mark long answer, E = 4-mark case-based; bank README
 * "Sections: stored letters differ from the printed paper", the deploy-time validator's A1 B2 C3 D5 E4), while the 043 paper PRINTS
 * D = 2 x 4-mark case-based and E = 3 x 5-mark long answer. This is the bank's own C12_CHEM_PRINTED_SECTION (chapters.ts; the guard
 * pins the two equal), kept here so this pure module imports nothing from the bank.
 */
const CHEM_PRINTED_SECTION: Readonly<Record<string, C12Section>> = { A: "A", B: "B", C: "C", D: "E", E: "D" };
export { CHEM_PRINTED_SECTION as C12_CHEM_PRINTED_SECTION_OF_STORED };

/** The section a row takes on a product's PAPER: Maths = the stored letter; Chemistry = the printed 043 letter (D <-> E). PURE.
 *  PHYS-PRODUCT-1: Physics too - its bank stores the same slot letters and the 042 paper prints the same D / E as 043
 *  (C12_PHYS_PRINTED_SECTION in src/data/questionBanks/class12/physics/chapters.ts is the same map). */
export function c12RowSection(q: CanonicalQuestion, product: C12Product = "standard"): C12Section {
  const stored = String(q.section);
  return (c12IsScienceProduct(product) ? CHEM_PRINTED_SECTION[stored] : undefined) ?? (stored as C12Section);
}

/** A Challenge row (owner ruling 10-11 Dec: never on a board-pattern paper). Ids `C12M-CH-...` / any `-CH-` segment, or a flag. */
export function isChallengeRow(q: CanonicalQuestion): boolean {
  const flagged = (q as CanonicalQuestion & { challenge?: unknown }).challenge === true;
  return flagged || /(^|-)CH-/.test(String(q.id));
}

/** Student-visible text (stem + options). */
function visibleText(q: CanonicalQuestion): string {
  return [q.questionText ?? "", ...(Array.isArray(q.options) ? q.options : [])].join("\n");
}

/**
 * Why a row can never be on a C12 Test Series paper, or null when it can. Reasons are stable strings (the report counts them).
 *   challenge       - a Challenge row.
 *   figure-tag      - stem or options print "[Figure" (Class 12 figures are not wired into the served binder,
 *                     class12MathsFigureVisuals.ts:5-9, so no bound figure renders).
 *   figure-missing  - publishability Rule 5 (figureSafe.needsMissingFigure): the stem demands a supplied figure and none is bound.
 *   objective-key   - an MCQ / A-R row whose key does not resolve to one of its options (would score a right pick 0).
 *   shape           - section / marks / format do not match the product's 2026-27 slot (Maths: A 1 objective, B 2, C 3, D 5, E 4 case;
 *                     CHEM-PRODUCT-1 Chemistry: A 1 objective, B 2, C 3, D 4 case, E 5 - read on the PRINTED letter,
 *                     c12RowSection, since the bank stores D 5 / E 4 case).
 *   no-text         - empty stem.
 *   internal-choice - (Chemistry) the stem prints an "OR" alternative; papers launch without internal choices (owner, 19 Dec).
 *   cross-reference - (Physics, Biology) the stem points at a question, example or section the paper does not print.
 *   stray-label     - (Physics, Biology) the stem opens with the old paper's question number, or with "(b)" / "(II)" and no part before it.
 *   lone-part       - (Physics, Biology) the stem opens with "(a)" (or "(A)", "(i)", "(I)") and prints no next part.
 *   vector-glyph    - (Physics, Biology) the question or its answer key uses the combining arrow U+20D7, which printed as an empty box.
 *   held-row        - (Physics) C12_PHYS_HELD_ROWS: the printed question or its official key is not sound.
 *   pin-ineligible  - the bank vetoes the row for pinned papers (`pinEligible: false`, CHEM-CONTENT-2).
 */
export function ineligibleReason(q: CanonicalQuestion, product: C12Product = "standard", atDraw = false): string | null {
  const marksOf = c12SectionMarks(product);
  if (isChallengeRow(q)) return "challenge";
  // CHEM-PAPERS-1: the bank's own pin veto (CHEM-CONTENT-2: "any N" internal choice inside one slot, 5-mark case studies with no
  // 2026-27 slot). The row stays in the bank for practice; it never goes on a pinned paper.
  if ((q as CanonicalQuestion & { pinEligible?: unknown }).pinEligible === false) return "pin-ineligible";
  if (!String(q.questionText ?? "").trim()) return "no-text";
  if (/\[Figure/i.test(visibleText(q))) return "figure-tag";
  if (needsMissingFigure(q)) return "figure-missing";
  if (product === "physics" && Object.prototype.hasOwnProperty.call(C12_PHYS_HELD_ROWS, String(q.id)) && !(atDraw && C12_PHYS_HELD_AFTER_DRAW.has(String(q.id)))) return "held-row";
  // BIO-PRODUCT-1: Biology takes Physics's text rules (the held rows are Physics's own list).
  if (product === "physics" || product === "biology") {
    if (C12_PHYS_CROSS_REF.test(String(q.questionText))) return "cross-reference";
    if (C12_PHYS_STRAY_LABEL.test(String(q.questionText))) return "stray-label";
    if (opensWithLonePart(String(q.questionText))) return "lone-part";
    if (printsVectorArrow(q)) return "vector-glyph";
  }
  const sec = c12RowSection(q, product);
  if (!(sec in marksOf) || Number(q.marks) !== marksOf[sec]) return "shape";
  if (sec === "A") {
    if (!isMcqShaped(q)) return "shape";
    if (!isAutoGradeableObjective(q)) return "objective-key";
    if (q.format !== "MCQ" && q.format !== "Assertion-Reasoning") return "shape";
  } else {
    if (isMcqShaped(q)) return "shape";
    if (sec === c12CaseSection(product) && q.format !== "Case-Based") return "shape";
    // CHEM-PAPERS-1 (owner ruling 19 Dec 13:04: launch WITHOUT internal choices): a Chemistry stem that prints an "OR" alternative
    // (e.g. a case study's part (iii) "... OR ...") is not pinned - its key marks one alternative only, so a student who answers
    // the other would be graded against the wrong key. The row stays in the bank for practice.
    // PHYS-PRODUCT-1: Physics launches on the same rule (owner ruling 20 Dec 2026: same as Chemistry).
    if (c12IsScienceProduct(product) && C12_CHEM_OR_CHOICE.test(String(q.questionText ?? ""))) return "internal-choice";
    // CHEM-PAPERS-1: Chemistry E is the LONG-answer section; a case study never prints there (Maths E is its case section). Physics too.
    if (c12IsScienceProduct(product) && sec === "E" && q.format === "Case-Based") return "shape";
  }
  return null;
}

/**
 * PHYS-PAPERS-1: a stem that points outside itself - "the coin of Question 1.20", "Example 3.1", "the previous problem", "For question
 * numbers 13 to 16 ..." (a 2026 board direction carried into the row). It cannot stand on a paper; the row stays for practice.
 */
export const C12_PHYS_CROSS_REF =
  /\bquestion (?:numbers?|nos?\.?)\s*\d+|(?<!cross[- ])\b(?:questions?|exercise|example|problem|section|table)\s+\d+\.\d+|\b(?:previous|preceding|earlier)\s+(?:question|problem|exercise|example)\b|\bgiven in the text\b/i;

/** PHYS-PAPERS-1: "22. (a) ..." (the board paper's own number) or "(b) ..." / "(II) ..." (the second half of an internal choice): on our
 *  paper it reads as a wrong number or a missing part (a). */
export const C12_PHYS_STRAY_LABEL = /^\s*(?:\d{1,2}\.\s|\((?:b|B|c|ii|II|iii|III)\))/;

/** PHYS-PAPERS-1: "(a) ..." with no "(b)" anywhere - the first half of an internal choice; it reads as if part (b) is missing. */
function opensWithLonePart(text: string): boolean {
  const m = /^\s*\((a|A|i|I)\)/.exec(text);
  if (!m) return false;
  const next = { a: "b", A: "B", i: "ii", I: "II" }[m[1] as "a"];
  return !new RegExp(`\\(\\s*${next}\\s*\\)|(?:^|\\s)${next}[.)]`).test(text.slice(m[0].length));
}

/** PHYS-PAPERS-1: "E⃗" typed as a letter + U+20D7 printed as "E" and an empty box in the paper PDF (Inter has no such glyph, and the
 *  fallback failed). Rows typeset with \vec{} are fine. */
function printsVectorArrow(q: CanonicalQuestion): boolean {
  return [visibleText(q), String(q.answer ?? ""), String(q.finalAnswer ?? ""), ...(q.solutionSteps ?? [])].some((t) => String(t).includes("\u20d7"));
}

/**
 * PHYS-PAPERS-1: Physics rows held off every pinned paper because the printed question, its figure, or the official key the row stores, is not sound
 * (read one by one, 21 Dec 2026). Rows are not edited here (the bank lane owns them); once a row is fixed, or the bank sets its own
 * `pinEligible: false`, its line goes.
 */
export const C12_PHYS_HELD_ROWS: Readonly<Record<string, string>> = {
  "C12P-PYQ-2023-55-4-1-11": "stem misprints 'refracted' for 'reflected' wavefront (CBSE gave the mark to everyone)",
  "C12P-PYQ-2023-55-4-1-32A": "image height keyed 0.25 cm; the two magnifications (-2)(-2) give 4 cm",
  "C12P-APQ-2022-23-29A": "stem prints 10^-10 W/m^2, key uses 10^-11 (6028 photons/s; the printed data give about 60000)",
  "C12P-PYQ-2019-55-3-1-08B": "asks for the emf but prints no time interval",
  "C12P-PYQ-2020-55-1-2-08": "keyed 'always a force and a torque'; a dipole along the field feels no torque",
  "C12P-PYQ-2019-55-5-3-11": "over-specified: 6 uC on C3 gives 18 uC on C1, the 10 V battery gives 16.4 uC",
  "C12P-CFPQ2-121": "statement III (neutron separation energy = BE per nucleon) is keyed true",
  "C12P-APQ-2023-24-S2-09": "dopant carriers keyed as depending on temperature, not doping level",
  "C12P-APQ-2023-24-S1-22": "key prints a wrong mass sum (8.12328 amu) beside the right one",
  "C12P-APQ-2022-23-33A": "key and marking scheme disagree on when the stone is visible",
  "C12P-CFPQ1-219": "filed under Semiconductor Electronics but asks only capacitor energy, power and resistance",
  "C12P-CFPQ1-179": "A-R option (b) lacks 'not' ('but reason is the correct explanation')",
  "C12P-PYQ-2019-55-3-3-14": "infrared range keyed 10^-4 to 10^-5 m only (NCERT: 1 mm to 700 nm)",
  // Independent review of #2224 (21 Dec 2026).
  "C12P-PYQ-2020-55-3-1-31": "the -8 MeV minimum of the potential-energy curve is wrong",
  "C12P-PYQ-2025-55-6-3-23": "the -40 MeV value is doubtful",
  "C12P-LT-ACC-072": "the solution figure's spec contradicts the steps",
  "C12P-CFPQ1-181": "asks for ascending ease of removing a nucleon; the key gives the descending order",
  "C12P-SQP-2025-26-15": "the Reason is true, so no option fits (keyed both false)",
  "C12P-CFPQ1-150": "asks for frequency, the key gives wavelengths (and 5.45 against 5.71)",
  "C12P-CFPQ1-171": "36, 72 and 100 nm cannot all come from three levels",
  "C12P-PYQ-2026-55-1-1-15": "the stem prints 'Reason (A)' for 'Assertion (A)'",
  "C12P-PYQ-2026-55-1-1-16": "the stem prints 'Reason (A)' for 'Assertion (A)'",
  "C12P-CFPQ2-125": "contradicts C12P-LT-NUC-101",
  "C12P-LT-ACC-022": "the currents given are impossible",
  "C12P-APQ-2022-23-33B": "y, D, d and O are not defined and no figure shows them",
  "C12P-CFPQ2-097": "output power exceeds input power",
  "C12P-CFPQ2-060": "mixes relative permeability and susceptibility",
  "C12P-SQP-2020-21-14": "the key is arguable",
  // finalAnswer is worded or valued differently from its option, so the printed key ticks none (correctOptionIndex, after ANSWER-KEY-TICK-1).
  "C12P-APQ-2023-24-S1-04": "the printed key ticks no option (finalAnswer is not the option text)",
  "C12P-APQ-2023-24-S2-14": "the printed key ticks no option (finalAnswer is not the option text)",
  "C12P-APQ-2023-24-S2-15": "the printed key ticks no option (finalAnswer is not the option text)",
  "C12P-PYQ-2025-55-6-1-11": "the printed key ticks no option (finalAnswer is not the option text)",
  "C12P-APQ-2023-24-S2-16": "the printed key ticks no option (finalAnswer is not the option text)",
  "C12P-CFPQ2-088": "the printed key ticks no option (finalAnswer is not the option text)",
  "C12P-CFPQ2-090": "the printed key ticks no option (finalAnswer is not the option text)",
  "C12P-PYQ-2024-55-2-2-01": "finalAnswer C/4 is not the keyed option",
  "C12P-APQ-2023-24-S2-13": "the printed key ticks no option (finalAnswer is not the option text)",
  "C12P-CFPQ2-054": "the key gives 2 x 10^-6 T, the option prints 2 pi x 10^-6 T",
  "C12P-PYQ-2025-55-4-1-15": "the printed key ticks no option (finalAnswer is not the option text)",
  // The crop prints a stray or cut line of the source page (stem, caption or margin). A re-crop lifts these.
  "C12P-EXEMP-4-la-29": "the crop prints stray or cut text",
  "C12P-EXEMP-9-mcq1-8": "the crop prints stray or cut text",
  "C12P-PYQ-2024-55-2-2-24": "the crop prints stray or cut text",
  "C12P-PYQ-2019-55-3-3-17": "the crop prints stray or cut text",
  "C12P-PYQ-2019-55-1-1-14A": "the crop prints stray or cut text",
  "C12P-EXEMP-7-vsa-16": "the crop prints stray or cut text",
  "C12P-EXEMP-7-vsa-19": "the crop prints stray or cut text",
  "C12P-PYQ-2023-55-5-1-10": "the crop prints stray or cut text",
  "C12P-PYQ-2020-55-4-1-01": "the crop prints stray or cut text",
  "C12P-PYQ-2024-55-4-2-20": "the crop prints stray or cut text",
  "C12P-PYQ-2023-COMPTT-55-C-1-24": "the crop prints stray or cut text",
  "C12P-EXEMP-11-la-27": "the crop prints stray or cut text",
  "C12P-EXEMP-1-mcq1-4": "the crop prints stray or cut text",
  "C12P-EXEMP-1-vsa-19": "the crop prints stray or cut text",
  "C12P-PYQ-2024-55-2-2-03": "the crop prints stray or cut text",
  "C12P-EXEMP-6-la-25": "the crop prints stray or cut text",
  "C12P-EXEMP-6-la-29": "the crop prints stray or cut text",
  "C12P-EXEMP-6-vsa-11": "the crop prints stray or cut text",
  "C12P-EXEMP-2-mcq1-1": "the crop prints stray or cut text",
  "C12P-PYQ-2023-55-3-1-04": "the crop prints stray or cut text",
  "C12P-EXEMP-9-mcq1-11": "the crop prints stray or cut text",
  "C12P-EXEMP-14-mcq1-4": "the crop prints stray or cut text",
  "C12P-PYQ-2024-55-4-1-09": "the crop prints stray or cut text",
  // Figures (every bound crop of an eligible row was looked at): the wrong picture, a cut one, or one that shows the answer.
  "C12P-APQ-2021-22T2-04B": "two diode circuits of another question are bound to it",
  "C12P-APQ-2021-22T2-06": "the photoelectric graph of another question is bound to it",
  "C12P-SQP-2021-22T1-50": "a power-transmission picture is bound to a charged-pendulum question",
  "C12P-SQP-2021-22T1-51": "a power-transmission picture is bound to an electron-and-proton question",
  "C12P-PYQ-2020-55-2-1-28B": "a dipole picture (28A's) is bound to a capacitor-network question",
  "C12P-PYQ-2020-55-5-1-23B": "a polaroid picture (23A's) is bound to a wavefront question",
  "C12P-PYQ-2019-55-4-1-26B": "a lens picture (27A's) is bound to an ac-generator question",
  "C12P-SQP-2019-20-35B": "the sliding-rod figure of question 36 is bound to it",
  "C12P-EXEMP-14-vsa-20": "the input waveform (+1 V, -1 V) is missing from the figure and the stem",
  "C12P-PYQ-2020-55-3-3-28": "the battery's 10 V is cut off the figure and is not in the stem",
  "C12P-SQP-2021-22T1-14": "resistor values are not legible",
  "C12P-APQ-2022-23-28A": "both circuits are cut on the left",
  "C12P-EXEMP-4-sa-21": "R1-R3 and 200 V labels are cut",
  "C12P-EXEMP-4-la-28": "range labels are cut",
  "C12P-PYQ-2026-55-2-1-09": "the crop prints cut options",
  "C12P-PYQ-2024-COMPTT-55-S-3-04": "the crop prints cut options",
  "C12P-PYQ-2026-COMPTT-55-7-1-12": "the crop prints two of the options",
  "C12P-EXEMP-2-mcq1-6": "both thicknesses are labelled d1 in the figure",
  "C12P-EXEMP-7-vsa-18": "the crop prints a cut line of text",
  "C12P-EXEMP-14-mcq1-2": "the crop prints a cut line of text",
  "C12P-EXEMP-9-la-31": "the crop prints parts of the next column",
  "C12P-PYQ-2024-55-1-3-02": "the crop prints cut options",
  "C12P-PYQ-2026-55-5-3-09": "the crop prints cut options",
  "C12P-SQP-2022-23-20": "the crop prints the question again",
  "C12P-NCERT-1-eg-5": "the figure draws the forces asked for",
  "C12P-NCERT-1-eg-6": "the figure prints the answer (F, F, root 3 F)",
  "C12P-NCERT-1-eg-8": "the figure draws the field directions asked for",
  "C12P-NCERT-2-eg-10": "the figure prints the shared charge Q/2",
  "C12P-NCERT-3-eg-5": "the figure prints the edge currents asked for",
  "C12P-NCERT-9-eg-2": "the figure is the ray diagram asked for",
  "C12P-EXEMP-9-sa-23": "the figure is the worked solution's (angles marked)",
  // Second independent review (21 Dec 2026, all 1,840 pinned rows). Drawn, then swapped out (C12_PHYS_HELD_AFTER_DRAW, c12PhysSwaps.json).
  "C12P-SQP-2025-26-27A": "q(v x B) points up (+y), so the particle never crosses the x-axis the key sends it to",
  "C12P-EXEMP-4-la-23": "the coil has 100 turns; the key uses one (1 g instead of 100 g)",
  "C12P-EXEMP-12-la-26": "(ii) the key gives -3.83 eV; its own formula gives about -1.8 eV",
  "C12P-LT-CUR-055": "the balance-condition step is garbled ('so P S', 'P/Q = Q R')",
  "C12P-CFPQ1-070": "the step says the induced current is opposite to A's; for coplanar loops side by side it is in the same sense",
  "C12P-CFPQ2-033": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-EXEMP-10-la-21": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2026-55-5-1-03": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2024-55-4-1-07": "asks the ammeter's full-scale current (1 A); the key gives the galvanometer's (1 mA)",
  "C12P-PYQ-2020-55-3-1-28": "random (thermal) speed keyed 10^2 m/s; it is about 10^5 m/s",
  "C12P-CFPQ1-136": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2019-55-4-1-13": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2023-55-2-2-02": "the stem is garbled ('transition of electron in the wavelength of the line')",
  "C12P-LT-MCM-097": "(d) says the proton leaves the field, (e) asks about it after a full turn",
  "C12P-CFPQ1-001": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-CFPQ2-030": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2026-COMPTT-55-7-1-22": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2020-55-4-1-27": "part (a) is asked but no step marks it",
  "C12P-CFPQ1-191": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-LT-MAM-095": "the susceptibilities do not follow from the printed 1.257 mT",
  "C12P-PYQ-2023-COMPTT-55-C-1-09": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2026-55-1-2-27": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-SQP-2025-26-33B": "the official scheme's power (50 W) and phase sign are wrong and both versions are printed",
  "C12P-PYQ-2026-55-1-1-24": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-SQP-2021-22T1-29": "the centroid is equidistant only in an equilateral triangle, which the stem does not say",
  "C12P-EXEMP-1-la-28": "the charge Q on the third plate is not in the stem, only in the figure",
  "C12P-EXEMP-1-sa-22": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2020-55-2-1-30": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-CFPQ1-015": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-APQ-2022-23-18": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-LT-ACC-071": "a step prints V_R = V_R/Z",
  "C12P-APQ-2022-23-28B": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-SQP-2025-26-05": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-EXEMP-13-sa-23": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-EXEMP-13-la-26": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-EXEMP-11-la-25": "sodium's density is printed as 0.97 kg/m^3 (it is 970)",
  "C12P-LT-NUC-006": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-SQP-2026-27-24": "subtracts an ATOMIC mass from bare proton and neutron masses; the oxygen symbol is printed upside down",
  "C12P-LT-ROP-141": "a step equates n sin(theta) = sin r and then uses sin r = sin(theta)/n",
  "C12P-PYQ-2025-55-5-1-18A": "the key's |v| > R holds only for n > 2",
  "C12P-PYQ-2022-55-3-1-08B": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-PYQ-2026-55-4-1-08": "two options are right: the saturation current also decreases",
  "C12P-SQP-2025-26-30": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-EXEMP-9-mcq2-13": "held by an independent reviewer (21 Dec 2026); the reviewer's own words were not passed to this lane",
  "C12P-LT-DUA-084": "(e) says a 1.23 nm electron wave is diffracted by a 0.30 nm lattice; 1.23 nm is more than 2d, so it cannot be",
};
/**
 * Rows held AFTER the 80 papers were reviewed (6fe849b4): the draw still sees them, so every other pin stays where the reviewers read it, and
 * c12PhysSwaps.json then replaces them. Adding a hold here needs a swap for each paper that has the row; a new hold on a row that is not
 * pinned needs neither.
 */
export const C12_PHYS_HELD_AFTER_DRAW: ReadonlySet<string> = new Set([
  "C12P-SQP-2025-26-27A",
  "C12P-EXEMP-4-la-23",
  "C12P-EXEMP-12-la-26",
  "C12P-LT-CUR-055",
  "C12P-CFPQ1-070",
  "C12P-CFPQ2-033",
  "C12P-EXEMP-10-la-21",
  "C12P-PYQ-2026-55-5-1-03",
  "C12P-PYQ-2024-55-4-1-07",
  "C12P-PYQ-2020-55-3-1-28",
  "C12P-CFPQ1-136",
  "C12P-PYQ-2019-55-4-1-13",
  "C12P-PYQ-2023-55-2-2-02",
  "C12P-LT-MCM-097",
  "C12P-CFPQ1-001",
  "C12P-CFPQ2-030",
  "C12P-PYQ-2026-COMPTT-55-7-1-22",
  "C12P-PYQ-2020-55-4-1-27",
  "C12P-CFPQ1-191",
  "C12P-LT-MAM-095",
  "C12P-PYQ-2023-COMPTT-55-C-1-09",
  "C12P-PYQ-2026-55-1-2-27",
  "C12P-SQP-2025-26-33B",
  "C12P-PYQ-2026-55-1-1-24",
  "C12P-SQP-2021-22T1-29",
  "C12P-EXEMP-1-la-28",
  "C12P-EXEMP-1-sa-22",
  "C12P-PYQ-2020-55-2-1-30",
  "C12P-CFPQ1-015",
  "C12P-APQ-2022-23-18",
  "C12P-LT-ACC-071",
  "C12P-APQ-2022-23-28B",
  "C12P-SQP-2025-26-05",
  "C12P-EXEMP-13-sa-23",
  "C12P-EXEMP-13-la-26",
  "C12P-EXEMP-11-la-25",
  "C12P-LT-NUC-006",
  "C12P-SQP-2026-27-24",
  "C12P-LT-ROP-141",
  "C12P-PYQ-2025-55-5-1-18A",
  "C12P-PYQ-2022-55-3-1-08B",
  "C12P-PYQ-2026-55-4-1-08",
  "C12P-SQP-2025-26-30",
  "C12P-EXEMP-9-mcq2-13",
  "C12P-LT-DUA-084",
]);

/** CHEM-PAPERS-1: a standalone "OR" between two alternatives in a stem (an internal choice printed inside one question). */
export const C12_CHEM_OR_CHOICE = /(^|\s)OR(\s|$)/;

export const isAssertionReason = (q: CanonicalQuestion): boolean => q.format === "Assertion-Reasoning";
export const isCbqRow = (q: CanonicalQuestion): boolean => q.isCompetencyBased === true;

/**
 * PHYS-PAPERS-1 (owner ruling 20 Dec 2026) - what every Class 12 PHYSICS full paper must also hold: at least two DIAGRAM-BASED questions
 * and rows from at least five of the six source kinds. The assembler retries a draw that misses either; the guard re-checks the pins.
 */
export const C12_PHYS_FM_MIN_DIAGRAM_QUESTIONS = 2;
export const C12_PHYS_FM_MIN_SOURCES = 5;
/** PHYS-PAPERS-1 (decision of 21 Dec 2026): questions per full paper whose marking scheme gives marks for a drawing the student makes (ray
 *  diagram, circuit, graph, field lines, wavefront, labelled device), and the chapters the 50 full papers cover with them. */
export const C12_PHYS_FM_MIN_DRAWING_QUESTIONS = 2;
export const C12_PHYS_FM_MIN_DRAWING_CHAPTERS = 8;
/** A marked "Diagram:" step (the buildPool rule makes sure its reference drawing is bound). */
export function isDrawingRow(q: CanonicalQuestion): boolean {
  return (q.solutionSteps ?? []).some((s) => /^\s*\[[^\]]*[\d½][^\]]*\].*\bDiagram:/.test(String(s).replace(/\n/g, " ")));
}
/** BIO-PRODUCT-1 - what every Class 12 BIOLOGY full paper must also hold: at least two questions that SHOW a figure (one is bound to the row,
 *  so it prints) and at least two whose marking scheme pays for a drawing the student makes (isDrawingRow). */
export const C12_BIO_FM_MIN_FIGURE_QUESTIONS = 2;
export const C12_BIO_FM_MIN_DRAWING_QUESTIONS = 2;
export const showsFigure = (q: CanonicalQuestion): boolean => defaultHasBoundFigure(String(q.id));
/** The 12 MCQ answers use every option letter, none more than half the time. */
export const C12_PHYS_FM_MAX_SAME_KEY = 6;
export function mcqKeysBalanced(mcqs: readonly CanonicalQuestion[]): boolean {
  const n = [0, 0, 0, 0];
  for (const q of mcqs) n[(q.options ?? []).indexOf(String(q.answer))] += 1;
  return n.reduce((x, y) => x + y, 0) === mcqs.length && n.every((k) => k >= 1 && k <= C12_PHYS_FM_MAX_SAME_KEY);
}
/** A marked diagram step ("[1 mark] Diagram: ..."). Restated from the bank's DIAGRAM_STEP (physics/guards.ts), since this pure module
 *  imports nothing from the bank; the papers guard pins the two equal. */
export const C12_PHYS_DIAGRAM_STEP = /^\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*Diagram\s*:/i;
/** A diagram-based question: a figure is bound to the row (it prints on the paper), or its marking scheme marks a drawn diagram. */
export function isDiagramRow(q: CanonicalQuestion): boolean {
  return defaultHasBoundFigure(String(q.id)) || (q.solutionSteps ?? []).some((s) => C12_PHYS_DIAGRAM_STEP.test(String(s)));
}
/** The source kind of a Physics row, read from its id (`C12P-<source>-...`, bank README); a prefix this list does not know is null. */
const PHYS_SOURCE_KIND: Readonly<Record<string, string>> = {
  PYQ: "pyq", SQP: "sqp", APQ: "cbse-practice", CFPQ: "cbse-practice", CBQ: "cbse-practice", CASE: "cbse-practice", PQ: "cbse-practice", NCERT: "ncert", EXEMP: "exemplar", LT: "authored",
};
export function c12PhysSourceKind(id: string): string | null {
  const m = /^C12P-([A-Z]+)/.exec(id);
  return (m && PHYS_SOURCE_KIND[m[1]]) ?? null;
}

const norm = (s: string): string => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/**
 * The keys that tie a row to its siblings. Two rows sharing ANY key are one family (union-find in `familyIndex`):
 *   vf:   the row's `variantFamily` (authored practice variants of one template; owner ruling 11 Dec).
 *   id:   the id without a trailing OR letter (`...-24a` / `...-24b`, `...-37A` / `...-37B`).
 *   tx:   the whole stem, normalised (the same question transcribed from two sources).
 *   stem: a case / OR stem: the normalised text before the first "(i)" or "(a)" part marker, when it is at least 100 characters
 *         (the same case printed with "(iii)(a)" vs "(iii)(b)").
 */
export function familyKeysOf(q: CanonicalQuestion): string[] {
  const keys: string[] = [];
  const vf = (q as CanonicalQuestion & { variantFamily?: unknown }).variantFamily;
  if (typeof vf === "string" && vf.trim()) keys.push(`vf:${vf.trim()}`);
  keys.push(`id:${String(q.id).replace(/(\d)[a-zA-Z]$/, "$1")}`);
  const text = String(q.questionText ?? "");
  keys.push(`tx:${norm(text)}`);
  const cut = text.search(/\(\s*(i|a)\s*\)/);
  if (cut > 0) {
    const stem = norm(text.slice(0, cut));
    if (stem.length >= 100) keys.push(`stem:${stem}`);
  }
  return keys;
}

/** row id -> family id (the smallest row id of its family, so the value is stable and readable). */
export function familyIndex(rows: readonly CanonicalQuestion[]): Map<string, string> {
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r) as string;
    let c = x;
    while (parent.get(c) !== r) {
      const n = parent.get(c) as string;
      parent.set(c, r);
      c = n;
    }
    return r;
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra < rb ? rb : ra, ra < rb ? ra : rb);
  };
  const ownerOfKey = new Map<string, string>();
  for (const q of rows) parent.set(String(q.id), String(q.id));
  for (const q of rows) {
    const id = String(q.id);
    for (const k of familyKeysOf(q)) {
      const other = ownerOfKey.get(k);
      if (other) union(id, other);
      else ownerOfKey.set(k, id);
    }
  }
  const out = new Map<string, string>();
  for (const q of rows) out.set(String(q.id), find(String(q.id)));
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------------
// CHEM-PAPERS-1 - near-duplicate stems (the paper reviewer's test): two rows whose stems share >= 50% of their word tokens (Jaccard)
// AND whose normalised stems match >= 60% by character (2 x LCS / (|a| + |b|), at least as strict as difflib's ratio) are one
// question asked twice. CHEM-CONTENT-2 already clusters the near-duplicates it found into one variantFamily; this check is the
// per-paper backstop the assembler avoids and the guard re-checks. Rows are compared on stem + options (A-R: stem).
// ------------------------------------------------------------------------------------------------------------------------------

export const NEAR_DUP_JACCARD = 0.5;
export const NEAR_DUP_RATIO = 0.6;

/** The stem AND its options (a short "Which of the following ...?" stem carries its content in the options); an A-R row's four
 *  options are the same boilerplate everywhere, so it is compared on its Assertion + Reason stem alone. */
const nearText = (q: CanonicalQuestion): string =>
  [q.questionText ?? "", ...(Array.isArray(q.options) && !isAssertionReason(q) ? q.options : [])].join(" ").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const tokensOf = (t: string): Set<string> => new Set(t.split(" ").filter((w) => w.length > 1));

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let n = 0;
  for (const w of a) if (b.has(w)) n += 1;
  return n / (a.size + b.size - n);
}

/** 2 x LCS / (|a| + |b|) over at most the first 600 characters of each. PURE. */
function lcsRatio(a: string, b: string): number {
  const x = a.slice(0, 600);
  const y = b.slice(0, 600);
  if (!x.length || !y.length) return 0;
  let prev = new Uint16Array(y.length + 1);
  let cur = new Uint16Array(y.length + 1);
  for (let i = 1; i <= x.length; i += 1) {
    for (let j = 1; j <= y.length; j += 1) cur[j] = x[i - 1] === y[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    [prev, cur] = [cur, prev];
  }
  return (2 * prev[y.length]) / (x.length + y.length);
}

export interface NearDupKey {
  text: string;
  tokens: Set<string>;
}
export const nearDupKey = (q: CanonicalQuestion): NearDupKey => {
  const text = nearText(q);
  return { text, tokens: tokensOf(text) };
};
export function isNearDup(a: NearDupKey, b: NearDupKey): boolean {
  return jaccard(a.tokens, b.tokens) >= NEAR_DUP_JACCARD && lcsRatio(a.text, b.text) >= NEAR_DUP_RATIO;
}

/** row id -> the ids of the SAME chapter's rows it near-duplicates (rows of different chapters are never compared). PURE. */
export function nearDupIndex(rows: readonly CanonicalQuestion[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  const byChapter = new Map<string, Array<{ id: string; k: NearDupKey }>>();
  for (const q of rows) {
    const list = byChapter.get(q.topicKey) ?? [];
    list.push({ id: String(q.id), k: nearDupKey(q) });
    byChapter.set(q.topicKey, list);
  }
  for (const list of byChapter.values())
    for (let i = 0; i < list.length; i += 1)
      for (let j = i + 1; j < list.length; j += 1)
        if (isNearDup(list[i].k, list[j].k)) {
          (out.get(list[i].id) ?? out.set(list[i].id, new Set()).get(list[i].id)!).add(list[j].id);
          (out.get(list[j].id) ?? out.set(list[j].id, new Set()).get(list[j].id)!).add(list[i].id);
        }
  return out;
}

/**
 * PHYS-PAPERS-1 - the same question in other words: "ratio of nuclear densities for A = 1 : 27" and "... for A = 8 and 27", or two "explain
 * how the barrier potential forms" rows. isNearDup compares wording; this compares the rare words two rows of a chapter share (tf-idf
 * cosine of stem, plus an MCQ's options; the A-R / question boilerplate is dropped). Pairs at or above the limit never share a paper.
 */
export const C12_PHYS_SAME_IDEA_MIN = 0.45;
const IDEA_STOP = new Set(
  ("both assertion reason true false correct explanation statements given below labelled read carefully choose option two one other describes following " +
    "statement the and for with that this from are its has have which what when will find calculate explain how why your answer").split(" "),
);
export function sameIdeaIndex(rows: readonly CanonicalQuestion[]): Map<string, Set<string>> {
  const terms = rows.map((q) => {
    const text = [q.questionText ?? "", ...(Array.isArray(q.options) && !isAssertionReason(q) ? q.options : [])].join(" ").toLowerCase();
    const tf = new Map<string, number>();
    for (const w of text.match(/[a-zα-ω]{3,}/g) ?? []) if (!IDEA_STOP.has(w)) tf.set(w.replace(/s$/, ""), (tf.get(w.replace(/s$/, "")) ?? 0) + 1);
    return tf;
  });
  const df = new Map<string, number>();
  for (const tf of terms) for (const w of tf.keys()) df.set(w, (df.get(w) ?? 0) + 1);
  const vecs = terms.map((tf) => {
    const v = new Map([...tf].map(([w, c]) => [w, (1 + Math.log(c)) * Math.log(rows.length / (df.get(w) as number))]));
    const len = Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0)) || 1;
    for (const [w, x] of v) v.set(w, x / len);
    return v;
  });
  const out = new Map<string, Set<string>>();
  const link = (a: string, b: string) => (out.get(a) ?? out.set(a, new Set()).get(a)!).add(b);
  const byChapter = new Map<string, number[]>();
  rows.forEach((q, i) => byChapter.set(q.topicKey, [...(byChapter.get(q.topicKey) ?? []), i]));
  for (const list of byChapter.values())
    for (let a = 0; a < list.length; a += 1)
      for (let b = a + 1; b < list.length; b += 1) {
        const [x, y] = [vecs[list[a]], vecs[list[b]]];
        let cos = 0;
        for (const [w, v] of x) cos += v * (y.get(w) ?? 0);
        if (cos < C12_PHYS_SAME_IDEA_MIN) continue;
        link(String(rows[list[a]].id), String(rows[list[b]].id));
        link(String(rows[list[b]].id), String(rows[list[a]].id));
      }
  return out;
}
