import ExamTrendsClass12Maths, { type C12TrendTopicView, type C12TrendsConfig, type ExamTrendsClass12MathsProps } from "./ExamTrendsClass12Maths";
import data from "../lib/testSeriesC12/c12PhysTopicTrends.json";

/**
 * PHYS-LAUNCH-1 - Class 12 Physics (042) Exam Trends: the SAME component as Class 12 Maths and Chemistry, fed by
 * c12PhysTopicTrends.json, which scripts/c12phys/buildExamTrends.ts computes from the Physics bank's board rows (8 board exams
 * 2018-2026, in-syllabus marks scaled to the 70-mark theory paper; chapter weightage scaled inside CBSE's printed unit-band marks).
 * Generated data only; nothing hand-written per chapter. Lazy: loaded only on /class-12/physics/exam-trends.
 */
type PhysTopic = C12TrendTopicView & {
  unitName: string;
  cbseMarks: number;
  evidence: C12TrendTopicView["evidence"] & { term2_2022_of35: number | null };
};

const PHYS = data as unknown as { examYears: string[]; topics: Record<string, PhysTopic> };

const fmt1 = (n: number) => (Math.round(n * 10) / 10).toString();

export const PHYSICS_TRENDS_CONFIG: C12TrendsConfig = {
  dataAttr: "class12-physics",
  heroChip: `${PHYS.examYears.length} CBSE board exams, ${PHYS.examYears[0]} to ${PHYS.examYears[PHYS.examYears.length - 1]}`,
  examYears: PHYS.examYears,
  scaleLabel: "a 70-mark scale",
  // Physics chapters swing more from paper to paper than the default wording ("consistent") allows: say what the band means here.
  bandDefinitions: {
    "must-crack": "The biggest weights: the most marks in past papers. Prepare deep.",
    "high-roi": "Solid weight in past papers and formula-driven; some chapters swing from paper to paper, and each card says so.",
  },
  expectedMarks: (t) => Math.round(t.weightagePercent * 0.7 * 10) / 10,
  unitLine: (t) => {
    const p = t as PhysTopic & { unit: string };
    return `Unit${p.unit.includes("-") ? "s" : ""} ${p.unit} (${p.unitName}): ${p.cbseMarks} marks in CBSE's 2026-27 paper design, shared by the chapters of that group.`;
  },
  yearCell: (y, t) => {
    if (y === "2022") {
      const t2 = (t as PhysTopic).evidence.term2_2022_of35;
      return `2022 (Term II, out of 35) ${t2 === null || t2 === undefined ? "not assessed" : fmt1(t2)}`;
    }
    const v = t.evidence.perYear[y];
    return `${y} ${v === null || v === undefined ? "not assessed" : fmt1(v)}`;
  },
};

export const class12PhysicsTopicTrends: Readonly<Record<string, C12TrendTopicView>> = PHYS.topics;

export default function ExamTrendsClass12Physics(props: ExamTrendsClass12MathsProps) {
  return <ExamTrendsClass12Maths {...props} topics={class12PhysicsTopicTrends} config={PHYSICS_TRENDS_CONFIG} />;
}
