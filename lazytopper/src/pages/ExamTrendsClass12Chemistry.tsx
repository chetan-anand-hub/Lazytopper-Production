import ExamTrendsClass12Maths, { type C12TrendTopicView, type C12TrendsConfig, type ExamTrendsClass12MathsProps } from "./ExamTrendsClass12Maths";
import data from "../lib/testSeriesC12/c12ChemTopicTrends.json";

/**
 * CHIPS-2027-1 - Class 12 Chemistry (043) Exam Trends: the SAME component as Class 12 Maths, fed by the Chemistry trends lane
 * (c12chem/trends/trends.json, CHEM-TRENDS-1: 8 board exams 2018-2026, in-syllabus marks scaled to the 70-mark theory paper,
 * chapter weightage = CBSE's own 2026-27 chapter marks). Generated data only (c12ChemTopicTrends.json); nothing hand-written per chapter.
 * Lazy: loaded only on /class-12/chemistry/exam-trends.
 */
type ChemTopic = C12TrendTopicView & { cbseMarks: number; evidence: C12TrendTopicView["evidence"] & { term2_2022_of35: number | null } };

const CHEM = data as unknown as { examYears: string[]; topics: Record<string, ChemTopic> };

const fmt1 = (n: number) => (Math.round(n * 10) / 10).toString();

export const CHEMISTRY_TRENDS_CONFIG: C12TrendsConfig = {
  dataAttr: "class12-chemistry",
  heroChip: `${CHEM.examYears.length} CBSE board exams, ${CHEM.examYears[0]} to ${CHEM.examYears[CHEM.examYears.length - 1]}`,
  examYears: CHEM.examYears,
  scaleLabel: "a 70-mark scale",
  expectedMarks: (t) => Math.round(t.weightagePercent * 0.7 * 10) / 10,
  unitLine: (t) => `${(t as ChemTopic).cbseMarks} marks in CBSE's 2026-27 paper design.`,
  yearCell: (y, t) => {
    if (y === "2022") {
      const t2 = (t as ChemTopic).evidence.term2_2022_of35;
      return `2022 (Term II, out of 35) ${t2 === null || t2 === undefined ? "not assessed" : fmt1(t2)}`;
    }
    const v = t.evidence.perYear[y];
    return `${y} ${v === null || v === undefined ? "not assessed" : fmt1(v)}`;
  },
};

export const class12ChemTopicTrends: Readonly<Record<string, C12TrendTopicView>> = CHEM.topics;

export default function ExamTrendsClass12Chemistry(props: ExamTrendsClass12MathsProps) {
  return <ExamTrendsClass12Maths {...props} topics={class12ChemTopicTrends} config={CHEMISTRY_TRENDS_CONFIG} />;
}
