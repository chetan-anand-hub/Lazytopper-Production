import ExamTrendsClass12Maths, { type C12TrendTopicView, type C12TrendsConfig, type ExamTrendsClass12MathsProps } from "./ExamTrendsClass12Maths";
import data from "../lib/testSeriesC12/c12AmathTopicTrends.json";

/**
 * C12-AMATH-TRENDS-1 - Class 12 Applied Mathematics (241) Exam Trends: the SAME component as Class 12 Standard Maths, fed by
 * c12AmathTopicTrends.json, which scripts/c12amath/buildExamTrends.ts computes from the Applied Maths bank's board rows. 241 was
 * first examined in 2022, so five board exams (2022 Term II, 2023-2026) are all there are, and the page says so. Generated data only; nothing hand-written per chapter.
 * Lazy: loaded only on /class-12/maths/applied/exam-trends.
 */
type AmathTopic = C12TrendTopicView & {
  unitName: string;
  cbseMarks: number;
  evidence: C12TrendTopicView["evidence"] & { term2_2022_of40: number | null };
};

const AMATH = data as unknown as { examYears: string[]; topics: Record<string, AmathTopic> };

const fmt1 = (n: number) => (Math.round(n * 10) / 10).toString();

export const APPLIED_MATHS_TRENDS_CONFIG: C12TrendsConfig = {
  dataAttr: "class12-applied-maths",
  heroChip: `${AMATH.examYears.length} CBSE board exams, ${AMATH.examYears[0]} to ${AMATH.examYears[AMATH.examYears.length - 1]}`,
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
  yearCell: (y, t) => {
    if (y === "2022") {
      const t2 = (t as AmathTopic).evidence.term2_2022_of40;
      return `2022 (Term II, out of 40) ${t2 === null ? "not assessed" : fmt1(t2)}`;
    }
    return `${y} ${fmt1(t.evidence.perYear[y] ?? 0)}`;
  },
};

export const class12AppliedMathsTopicTrends: Readonly<Record<string, C12TrendTopicView>> = AMATH.topics;

export default function ExamTrendsClass12AppliedMaths(props: ExamTrendsClass12MathsProps) {
  return <ExamTrendsClass12Maths {...props} topics={class12AppliedMathsTopicTrends} config={APPLIED_MATHS_TRENDS_CONFIG} />;
}
