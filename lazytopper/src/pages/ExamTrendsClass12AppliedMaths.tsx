import ExamTrendsClass12Maths, { type C12TrendTopicView, type C12TrendsConfig, type ExamTrendsClass12MathsProps } from "./ExamTrendsClass12Maths";
import data from "../lib/testSeriesC12/c12AmathTopicTrends.json";

/**
 * C12-AMATH-TRENDS-1 - Class 12 Applied Mathematics (241) Exam Trends: the SAME component as Class 12 Standard Maths, fed by
 * c12AmathTopicTrends.json, which scripts/c12amath/buildExamTrends.ts computes from the Applied Maths bank's board rows. 241 has only
 * four full 80-mark board papers so far (2023-2026), and the page says so. Generated data only; nothing hand-written per chapter.
 * Lazy: loaded only on /class-12/maths/applied/exam-trends.
 */
type AmathTopic = C12TrendTopicView & { unitName: string; cbseMarks: number };

const AMATH = data as unknown as { examYears: string[]; topics: Record<string, AmathTopic> };

const fmt1 = (n: number) => (Math.round(n * 10) / 10).toString();

export const APPLIED_MATHS_TRENDS_CONFIG: C12TrendsConfig = {
  dataAttr: "class12-applied-maths",
  heroChip: `${AMATH.examYears.length} full CBSE board papers, ${AMATH.examYears[0]} to ${AMATH.examYears[AMATH.examYears.length - 1]}`,
  examYears: AMATH.examYears,
  scaleLabel: "an 80-mark scale",
  bandDefinitions: {
    "must-crack": "The biggest weights: the most marks in past papers. Prepare deep.",
    "high-roi": "Solid weight in past papers; some chapters swing from paper to paper, and each card says so.",
  },
  expectedMarks: (t) => Math.round(t.weightagePercent * 0.8 * 10) / 10,
  unitLine: (t) => {
    const a = t as AmathTopic;
    return `Unit ${a.unit}: ${a.unitName} (${a.cbseMarks} marks in CBSE's 2026-27 paper design).`;
  },
  yearCell: (y, t) => `${y} ${fmt1(t.evidence.perYear[y] ?? 0)}`,
};

export const class12AppliedMathsTopicTrends: Readonly<Record<string, C12TrendTopicView>> = AMATH.topics;

export default function ExamTrendsClass12AppliedMaths(props: ExamTrendsClass12MathsProps) {
  return <ExamTrendsClass12Maths {...props} topics={class12AppliedMathsTopicTrends} config={APPLIED_MATHS_TRENDS_CONFIG} />;
}
