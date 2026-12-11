import React, { useMemo, useState } from "react";

import {
  CLASS12_TRENDS_EVIDENCE_LINE,
  CLASS12_TRENDS_EXAM_COUNT,
  CLASS12_TRENDS_EXAM_YEARS,
  CLASS12_TRENDS_FOOTNOTE,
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
 *   - The evidence line is the owner-approved sentence for the 10-exam analysis (2016-2026, no exam in 2021), word for
 *     word from EXAM_TRENDS_10Y.md, with a footnote on the thin years (2017, 2018, 2022).
 *   - No competency-based share is claimed (unconfirmed from CBSE documents).
 */

type Band = Class12TopicTier;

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
  high: "Evidence: High",
  medium: "Evidence: Medium",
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
}: {
  topic: Class12TopicTrend;
  maxMarks: number;
  actions?: React.ReactNode;
}) {
  const marks = class12ExpectedMarks(topic);
  const ev = topic.evidence;
  const unit = class12UnitMarks[topic.unit];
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
          <div className="lt-et-unit">
            Unit {topic.unit}: {unit.name} ({unit.cbseMarks} marks in CBSE&apos;s paper design)
          </div>

          <div className="lt-et-blurb">{topic.summary}</div>

          <div className="lt-et-weight">
            <span className="lt-et-bar">
              <span className={`lt-et-barfill ${barClass((marks / maxMarks) * 100)}`} />
            </span>
            <span className="lt-et-marks">~{fmt1(marks)} marks</span>
          </div>

          <div className="lt-et-evidence">
            Over the 10 exams it averaged {fmt1(ev.avgMarks10y)} marks a paper (recent exams counted more) and
            carried 5 or more marks in about {ev.papersWith5PlusMarksPct}% of them.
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
            <p>
              Marks in each exam (on an 80-mark scale, syllabus-adjusted):{" "}
              {CLASS12_TRENDS_EXAM_YEARS.map((y) => {
                const v = ev.perYear[y];
                const tag = y === "2017" ? "†" : y === "2018" ? "†" : y === "2022" ? " (Term II)" : "";
                return `${y}${tag} ${v === null ? "not assessed" : fmt1(v)}`;
              }).join(", ")}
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
}: {
  band: Band;
  topics: Class12TopicTrend[];
  open: boolean;
  maxMarks: number;
  onToggleOpen: () => void;
  renderActions?: (topic: Class12TopicTrend) => React.ReactNode;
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
          <span className="lt-et-banddef">{display.definition}</span>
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
            />
          ))}
        </div>
      )}
    </section>
  );
}

export interface ExamTrendsClass12MathsProps {
  /** Override the data (tests, previews). Defaults to the real Class 12 trends. */
  topics?: Record<string, Class12TopicTrend>;
  /** Per-chapter action buttons (Learn, Practice ...), supplied by the routing lane. Renders nothing when absent. */
  renderActions?: (topic: Class12TopicTrend) => React.ReactNode;
  /** C12 S2: the page's toolbar (subject toggle, paper switch), drawn first inside the view, as Class 10 draws its
   *  Maths | Science toggle inside its Exam Trends page. Renders nothing when absent. */
  toolbar?: React.ReactNode;
}

export default function ExamTrendsClass12Maths({
  topics = class12MathTopicTrends.topics,
  renderActions,
  toolbar,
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
    () => sorted.reduce((m, t) => Math.max(m, class12ExpectedMarks(t)), 1),
    [sorted],
  );
  const banded = useMemo(() => {
    const groups: Record<Band, Class12TopicTrend[]> = { "must-crack": [], "high-roi": [], "good-to-do": [] };
    sorted.forEach((t) => groups[t.tier].push(t));
    return groups;
  }, [sorted]);

  const hasTopics = sorted.length > 0;

  return (
    <div className="lt-et" data-exam-trends="class12-maths">
      <style>{EXAM_TRENDS_CLASS12_STYLES}</style>
      {toolbar}

      <header className="lt-et-hero">
        <span className="lt-et-cred">
          <IconAward />
          {CLASS12_TRENDS_EXAM_COUNT} CBSE board exams, 2016 to 2026
        </span>
        <h1>Exam Trends</h1>
        <p>
          Class 12 Standard Mathematics (041). Every chapter ranked into three priority bands. Start at the top: the band is the
          verdict, so you never have to weigh marks against frequency yourself.
        </p>
      </header>

      <div className="lt-et-basis">
        <p>
          <strong>What this is built from.</strong> {CLASS12_TRENDS_EVIDENCE_LINE}
        </p>
        <p>
          CBSE gives marks for each unit, never for each chapter. The marks shown for a chapter are an estimate
          from these real papers, scaled so the chapters of each unit add up to CBSE&apos;s 2026-27 unit marks.
          They are not CBSE figures, and any one paper can differ.
        </p>
        <p>
          † {CLASS12_TRENDS_FOOTNOTE} Recent exams carry more weight.
        </p>
      </div>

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
