import React, { useMemo, useState } from "react";

import {
  CLASS12_TRENDS_EXAM_COUNT,
  CLASS12_TRENDS_EXAM_YEARS,
  class12ExpectedMarks,
  class12MathTopicTrends,
  class12UnitMarks,
  type Class12TopicTrend,
  type Class12TopicTier,
} from "../data/class12MathTopicTrends";
import { EXAM_TRENDS_CLASS12_STYLES } from "./examTrendsClass12.styles";

/**
 * ExamTrendsClass12Maths - the Class 12 Maths Exam Trends view (C12-TRENDS-PAGE-1).
 *
 * Mirrors the Class 10 page (ExamTrendsRanked.tsx): the same three collapsible priority bands (Must-crack open by
 * default, High-ROI and Good-to-do collapsed), the same card design and `lt-et-*` classes, the same honest-copy rules.
 * It is a SEPARATE component on purpose: the Class 10 page is wired to the Class 10 topic registry, Topic Hub, practice
 * routes and HPQ data, and must not change by a single output byte.
 *
 * NOT WIRED YET. This component is pure presentation: it has no router, no navigation and no Class 12 question-bank
 * import. The route, the shell (MobileShell / DesktopShell) and the per-chapter actions (Learn, Practice ...) belong to the
 * Class 12 plumbing lane; per-chapter actions plug in through `renderActions`.
 *
 * Honest-copy rules kept from Class 10:
 *   - No fake data: every figure comes from class12MathTopicTrends (real 2023-26 board papers).
 *   - The chip shows how solid the evidence is (High / Medium), never an invented percentage.
 *   - "Expect" is a SHAPE (usual question forms), never "the paper will ask X".
 *   - The marks label is "~N marks", the unit-scaled estimate; the bar is for shape only and its ratio is never printed.
 * Class 12 specifics:
 *   - The hero's evidence chip says the page rests on the 10-exam analysis (2016-2026), as Class 10's "Ten years of real
 *     CBSE papers" chip does. Owner ruling 11 Dec 2026 (21:01): no separate "What this is built from" block; the hero
 *     matches the Class 10 hero's structure (chip, title, one line, the subject toggle).
 *   - No competency-based share is claimed (unconfirmed from CBSE documents).
 */

type Band = Class12TopicTier;

/**
 * CHIPS-2027-1 (Chemistry exam trends): the card's data shape, read structurally so a subject other than Maths can feed the SAME
 * component. Class12TopicTrend (Maths) fits it unchanged.
 */
export interface C12TrendTopicView {
  topicKey: string;
  name: string;
  unit?: string;
  weightagePercent: number;
  tier: Class12TopicTier;
  volatile: boolean;
  summary: string;
  description: string;
  subPattern: string;
  conceptWeightage: Record<string, number>;
  evidence: {
    avgMarks10y: number;
    perYear: Record<string, number | null>;
    papersWith5PlusMarksPct: number;
    singlePaperRange: [number, number] | readonly number[];
    confidence: Class12TopicTrend["evidence"]["confidence"];
    note?: string;
    bankIncompleteNote?: string;
  };
}

/** The subject's own figures and the few sentences that name them. MATHS_TRENDS_CONFIG reproduces the Maths page exactly. */
export interface C12TrendsConfig {
  /** data-exam-trends attribute value. */
  dataAttr: string;
  /** The hero's evidence chip ("10 CBSE board exams, 2016 to 2026"). */
  heroChip: string;
  examYears: readonly string[];
  /** The scale every per-exam figure is on ("an 80-mark scale"). */
  scaleLabel: string;
  expectedMarks: (t: C12TrendTopicView) => number;
  /** The first line of the card's detail ("Unit III: Calculus (35 marks in CBSE's paper design)."). */
  unitLine: (t: C12TrendTopicView) => string;
  /** One exam's entry in "Marks in each exam": "2018 (one paper set) 12.9", "2022 (Term II) not assessed". */
  yearCell: (year: string, t: C12TrendTopicView) => string;
  /** PHYS-LAUNCH-1: a subject's own wording for a band's one-line definition, where the default would not be true of its members. */
  bandDefinitions?: Partial<Record<"must-crack" | "high-roi" | "good-to-do", string>>;
}

export const MATHS_TRENDS_CONFIG: C12TrendsConfig = {
  dataAttr: "class12-maths",
  heroChip: `${CLASS12_TRENDS_EXAM_COUNT} CBSE board exams, 2016 to 2026`,
  examYears: CLASS12_TRENDS_EXAM_YEARS,
  scaleLabel: "an 80-mark scale",
  expectedMarks: (t) => class12ExpectedMarks(t),
  unitLine: (t) => {
    const unit = class12UnitMarks[t.unit as keyof typeof class12UnitMarks];
    return `Unit ${t.unit}: ${unit.name} (${unit.cbseMarks} marks in CBSE's paper design).`;
  },
  yearCell: (y, t) => {
    const v = t.evidence.perYear[y];
    const tag = y === "2017" ? " (published collection)" : y === "2018" ? " (one paper set)" : y === "2022" ? " (Term II)" : "";
    return `${y}${tag} ${v === null || v === undefined ? "not assessed" : fmt1(v)}`;
  },
};

const BAND_ORDER: Band[] = ["must-crack", "high-roi", "good-to-do"];

const BAND_DISPLAY: Record<Band, { label: string; definition: string; defaultOpen: boolean }> = {
  "must-crack": {
    label: "Must-crack",
    definition: "The non-negotiables: big marks in almost every paper. Prepare deep.",
    defaultOpen: true,
  },
  "high-roi": {
    label: "High-ROI",
    definition: "Best marks-per-hour: scoreable, consistent, formula-driven.",
    defaultOpen: false,
  },
  "good-to-do": {
    label: "Good-to-do",
    definition: "Lower weight: do these if time permits.",
    defaultOpen: false,
  },
};

const BAND_INDEX: Record<Band, number> = { "must-crack": 1, "high-roi": 2, "good-to-do": 3 };

const CONFIDENCE_LABEL: Record<Class12TopicTrend["evidence"]["confidence"], string> = {
  high: "High",
  medium: "Medium",
};
const CONFIDENCE_CLASS: Record<Class12TopicTrend["evidence"]["confidence"], string> = {
  high: "lt-et-tier--high",
  medium: "lt-et-tier--medium",
};

function Svg({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}
function IconAward() {
  return (
    <Svg size={13}>
      <circle cx="12" cy="8" r="6" />
      <path d="M15.5 13.5L17 22l-5-3-5 3 1.5-8.5" />
    </Svg>
  );
}
function IconAlert() {
  return (
    <Svg size={13}>
      <path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </Svg>
  );
}
function IconChevron({ open }: { open: boolean }) {
  return (
    <span className={`lt-et-chev${open ? " is-open" : ""}`}>
      <Svg size={18}>
        <polyline points="9 6 15 12 9 18" />
      </Svg>
    </span>
  );
}

const fmt1 = (n: number) => (Math.round(n * 10) / 10).toString();

function barClass(pct: number): string {
  return `lt-et-w-${Math.max(0, Math.min(100, Math.round(pct)))}`;
}

function ChapterCard({
  topic,
  maxMarks,
  actions,
  config,
}: {
  topic: C12TrendTopicView;
  maxMarks: number;
  actions?: React.ReactNode;
  config: C12TrendsConfig;
}) {
  const marks = config.expectedMarks(topic);
  const ev = topic.evidence;
  const [lo, hi] = ev.singlePaperRange;
  const within = Object.entries(topic.conceptWeightage).sort((a, b) => b[1] - a[1]);
  return (
    <article className="lt-et-card" data-topic-key={topic.topicKey}>
      <div className="lt-et-cardtop">
        <div className="lt-et-cardmain">
          <div className="lt-et-name">
            <span className="lt-et-title">{topic.name}</span>
            <span className={`lt-et-tier ${CONFIDENCE_CLASS[ev.confidence]}`}>
              {CONFIDENCE_LABEL[ev.confidence]}
            </span>
          </div>
          {/* C12 parity: the closed card reads like Class 10's: title + chip, one line, marks bar, Expect, the note. */}
          <div className="lt-et-blurb">{topic.description}</div>

          <div className="lt-et-weight">
            <span className="lt-et-bar">
              <span className={`lt-et-barfill ${barClass((marks / maxMarks) * 100)}`} />
            </span>
            <span className="lt-et-marks">~{fmt1(marks)} marks</span>
          </div>

          <div className="lt-et-expect">
            <span className="lt-et-expect-lb">Expect</span>
            <span className="lt-et-expect-tx">{topic.subPattern}</span>
          </div>

          {topic.volatile && (
            <div className="lt-et-caution">
              <IconAlert />
              <span>
                Marks swing a lot from paper to paper (single papers of the current pattern ran from {fmt1(lo)} to{" "}
                {fmt1(hi)}): prepare deep, don&apos;t bank a fixed mark-total.
              </span>
            </div>
          )}

          {ev.note && <div className="lt-et-note">{ev.note}</div>}
          {ev.bankIncompleteNote && <div className="lt-et-note">{ev.bankIncompleteNote}</div>}

          <details className="lt-et-within">
            <summary>Marks by exam, and where they sit inside this chapter</summary>
            <p>{config.unitLine(topic)}</p>
            <p>{topic.summary}</p>
            <p>
              Over the {config.examYears.length} exams it averaged {fmt1(ev.avgMarks10y)} marks a paper (recent exams counted more) and
              carried 5 or more marks in about {ev.papersWith5PlusMarksPct}% of them.
            </p>
            <p>
              Marks in each exam (on {config.scaleLabel}, syllabus-adjusted):{" "}
              {config.examYears.map((y) => config.yearCell(y, topic)).join(", ")}
              .
            </p>
            <p>Inside the chapter, in the current paper pattern:</p>
            <ul>
              {within.map(([name, share]) => (
                <li key={name}>
                  {name}: about {share}% of the chapter
                </li>
              ))}
            </ul>
          </details>
        </div>

        {actions ? <div className="lt-et-actions">{actions}</div> : null}
      </div>
    </article>
  );
}

function PriorityBand({
  band,
  topics,
  open,
  maxMarks,
  onToggleOpen,
  renderActions,
  config,
}: {
  band: Band;
  topics: C12TrendTopicView[];
  open: boolean;
  maxMarks: number;
  onToggleOpen: () => void;
  renderActions?: (topic: C12TrendTopicView) => React.ReactNode;
  config: C12TrendsConfig;
}) {
  const display = BAND_DISPLAY[band];
  const count = topics.length;
  return (
    <section className={`lt-et-band lt-et-band--${band}`} data-band={band}>
      <button type="button" className="lt-et-bandhead" onClick={onToggleOpen} aria-expanded={open}>
        <span className="lt-et-bandnum" aria-hidden>
          {BAND_INDEX[band]}
        </span>
        <span className="lt-et-bandtxt">
          <span className="lt-et-bandtitle">
            {display.label}
            <span className="lt-et-bandcount">
              {count} chapter{count === 1 ? "" : "s"}
            </span>
          </span>
          <span className="lt-et-banddef">{config.bandDefinitions?.[band] ?? display.definition}</span>
        </span>
        <span className="lt-et-bandchev">
          <IconChevron open={open} />
        </span>
      </button>
      {open && (
        <div className="lt-et-rows">
          {topics.map((topic) => (
            <ChapterCard
              key={topic.topicKey}
              topic={topic}
              maxMarks={maxMarks}
              actions={renderActions?.(topic)}
              config={config}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export interface ExamTrendsClass12MathsProps {
  /** Override the data (tests, previews). Defaults to the real Class 12 trends. */
  topics?: Record<string, C12TrendTopicView>;
  /** Per-chapter action buttons (Learn, Practice ...), supplied by the routing lane. Renders nothing when absent. */
  renderActions?: (topic: C12TrendTopicView) => React.ReactNode;
  /** CHIPS-2027-1: the subject's figures and wording; defaults to Maths (the page renders exactly as before). */
  config?: C12TrendsConfig;
  /** C12 S2: the page's toolbar (subject toggle, paper switch), drawn at the foot of the hero, where Class 10 draws its
   *  Maths | Science toggle. Renders nothing when absent. */
  toolbar?: React.ReactNode;
}

export default function ExamTrendsClass12Maths({
  topics = class12MathTopicTrends.topics,
  renderActions,
  toolbar,
  config = MATHS_TRENDS_CONFIG,
}: ExamTrendsClass12MathsProps) {
  const [openBands, setOpenBands] = useState<Record<Band, boolean>>(() => ({
    "must-crack": BAND_DISPLAY["must-crack"].defaultOpen,
    "high-roi": BAND_DISPLAY["high-roi"].defaultOpen,
    "good-to-do": BAND_DISPLAY["good-to-do"].defaultOpen,
  }));

  const sorted = useMemo(
    () => [...Object.values(topics)].sort((a, b) => b.weightagePercent - a.weightagePercent),
    [topics],
  );
  const maxMarks = useMemo(
    () => sorted.reduce((m, t) => Math.max(m, config.expectedMarks(t)), 1),
    [sorted, config],
  );
  const banded = useMemo(() => {
    const groups: Record<Band, C12TrendTopicView[]> = { "must-crack": [], "high-roi": [], "good-to-do": [] };
    sorted.forEach((t) => groups[t.tier].push(t));
    return groups;
  }, [sorted]);

  const hasTopics = sorted.length > 0;

  return (
    <div className="lt-et" data-exam-trends={config.dataAttr}>
      <style>{EXAM_TRENDS_CLASS12_STYLES}</style>
      <header className="lt-et-hero">
        <span className="lt-et-cred">
          <IconAward />
          {config.heroChip}
        </span>
        <h1>Exam Trends</h1>
        <p>
          Every chapter ranked into three priority bands. Start at the top: the band is the verdict, so you never have to
          weigh marks against frequency yourself.
        </p>
        {/* C12 parity: the subject toggle and paper switch sit inside the hero, as Class 10's Maths | Science does. */}
        {toolbar}
      </header>

      {!hasTopics ? (
        <div className="lt-et-empty">No chapter trends to show yet.</div>
      ) : (
        BAND_ORDER.filter((band) => banded[band].length > 0).map((band) => (
          <PriorityBand
            key={band}
            band={band}
            topics={banded[band]}
            open={openBands[band]}
            maxMarks={maxMarks}
            onToggleOpen={() => setOpenBands((prev) => ({ ...prev, [band]: !prev[band] }))}
            renderActions={renderActions}
            config={config}
          />
        ))
      )}

      <p className="lt-et-foot">
        Evidence shows High or Medium for how solid the numbers are, never an invented percentage. The bands rank
        chapters by what past papers asked; they do not predict the 2027 paper.
      </p>
    </div>
  );
}
