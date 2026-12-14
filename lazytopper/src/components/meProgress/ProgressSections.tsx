// src/components/meProgress/ProgressSections.tsx
//
// ME-PROGRESS-3 - the presentation of /me Progress, rebuilt to the owner's final mock-up (14 Dec 2026): ONE navy "Where you
// stand" card (predicted board score + score trend + every graded test), the awaiting-answer-sheets strip, "Fix these first",
// "Easy marks", "Left blank", "Chapter coverage", "This week", the Board Pass offer and the folded "How do we count these marks?".
// Display only: every figure arrives from progressModel.ts / fixModel.ts (real saved records and the shared read model).
// CARD STYLE = the Practice Hub mode-card system (white gradient, tinted 1px border, 16px radius, 5px left stripe, 40px icon tile).
// Static styling is class-driven (PROGRESS_CSS); the only inline styles are DATA-DRIVEN geometry (a bar's position / width, a
// chart point), per the CLAUDE.md section 7 ruling for this page.
import { useState, type MouseEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  boardEstimateLockedLine,
  barPercent,
  DAY_TONE_COLOUR,
  noStudyLine,
  studyHoursText,
  awaitingParts,
  type AwaitingCounts,
  type BoardPrediction,
  type CoverageRow,
  type DayBar,
  type Effort,
  type LastTest,
  type TestPoint,
} from "./progressModel";
import type { FixConcept, RedoPlan } from "./fixModel";
import { ME_RESULT_LABEL } from "../meResults/meResultsModel";

const dayLabel = (ms: number) =>
  new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** The back-nav `state` every outbound link carries (with `?source=me&returnTo=/me` in its href). */
export interface NavState {
  back: string;
  backLabel: string;
}

/** A link; in the first-run example (`example`) the same look, but inert - never a live link on a made-up number. */
function A({
  to,
  state,
  onClick,
  className,
  example,
  testId,
  children,
}: {
  to: string;
  state: NavState;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  className: string;
  example?: boolean;
  testId?: string;
  children: ReactNode;
}) {
  if (example) return <span className={className} data-testid={testId}>{children}</span>;
  return (
    <Link to={to} state={state} className={className} onClick={onClick} data-testid={testId}>
      {children}
    </Link>
  );
}

export const EXAMPLE_TAG = "Example \u2014 not your marks";
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const marksText = (n: number) => `${n} mark${n === 1 ? "" : "s"}`;
const numText = (n: number) => String(n);

/* ---------------------------------------------------------------- icons */

const Ic = ({ children }: { children: ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const ICONS = {
  target: (
    <Ic>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </Ic>
  ),
  bolt: (
    <Ic>
      <polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" />
    </Ic>
  ),
  clock: (
    <Ic>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </Ic>
  ),
  grid: (
    <Ic>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </Ic>
  ),
  calendar: (
    <Ic>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="8" y1="3" x2="8" y2="7" />
      <line x1="16" y1="3" x2="16" y2="7" />
    </Ic>
  ),
} as const;

/** One mode-card: stripe, icon tile, title + sub, body. */
function Card({
  tone,
  icon,
  title,
  sub,
  label,
  testId,
  example,
  children,
}: {
  example?: boolean;
  tone: "green" | "blue" | "purple" | "amber";
  icon: keyof typeof ICONS;
  title: string;
  sub: string;
  label: string;
  testId: string;
  children: ReactNode;
}) {
  return (
    <section className="lt-pr__card" id={testId} data-tone={tone} aria-label={label} data-testid={testId}>
      <span className="lt-pr__stripe" aria-hidden="true" />
      <div className="lt-pr__head">
        <span className="lt-pr__tile" aria-hidden="true">
          {ICONS[icon]}
        </span>
        <div className="lt-pr__headtext">
          <h2 className="lt-pr__h">{title}</h2>
          <div className="lt-pr__sub">{sub}</div>
        </div>
        {example ? <span className="lt-pr__extag">{EXAMPLE_TAG}</span> : null}
      </div>
      {children}
    </section>
  );
}

/* -------------------------------------------------------- where you stand */

const TW = 320;
const TH = 140;
const TX0 = 28;
const TX1 = 312;
const TY_TOP = 14;
const TY_BASE = 120;
const MAX_POINTS = 8;

/**
 * Where the "N% now" label sits. Candidates around the last point are tried in order; the first whose text box touches NO marker
 * and NO line segment (and stays inside the chart) wins. When none is clear the label is not drawn on the chart at all: the
 * caller prints it as a line under the chart instead, so it can never overlap the line or a point.
 */
export interface NowLabel {
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
}
const LABEL_W = 46;
const LABEL_H = 13;

export function placeNowLabel(xy: ReadonlyArray<{ x: number; y: number }>): NowLabel | null {
  const last = xy[xy.length - 1];
  const gap = 9;
  const cands: NowLabel[] = [
    { x: last.x, y: last.y - gap - 3, anchor: "middle" },
    { x: last.x, y: last.y + gap + LABEL_H, anchor: "middle" },
    { x: last.x - gap, y: last.y - gap - 3, anchor: "end" },
    { x: last.x - gap, y: last.y + gap + LABEL_H, anchor: "end" },
    { x: last.x + gap, y: last.y - gap - 3, anchor: "start" },
    { x: last.x + gap, y: last.y + gap + LABEL_H, anchor: "start" },
  ];
  const box = (c: NowLabel) => {
    const x0 = c.anchor === "middle" ? c.x - LABEL_W / 2 : c.anchor === "end" ? c.x - LABEL_W : c.x;
    return { x0, x1: x0 + LABEL_W, y0: c.y - LABEL_H + 2, y1: c.y + 3 };
  };
  const hits = (b: { x0: number; x1: number; y0: number; y1: number }): boolean => {
    for (let k = 0; k < xy.length; k += 1) {
      const p = xy[k];
      if (p.x > b.x0 - 6 && p.x < b.x1 + 6 && p.y > b.y0 - 6 && p.y < b.y1 + 6) return true;
      if (k > 0) {
        const q = xy[k - 1];
        for (let t = 0; t <= 24; t += 1) {
          const x = q.x + ((p.x - q.x) * t) / 24;
          const y = q.y + ((p.y - q.y) * t) / 24;
          if (x >= b.x0 - 2 && x <= b.x1 + 2 && y >= b.y0 - 2 && y <= b.y1 + 2) return true;
        }
      }
    }
    return false;
  };
  for (const c of cands) {
    const b = box(c);
    if (b.x0 < 0 || b.x1 > TW || b.y0 < 0 || b.y1 > TH) continue;
    if (!hits(b)) return c;
  }
  return null;
}

function TrendChart({ paper, points }: { paper: string; points: TestPoint[] }) {
  const shown = points.slice(-MAX_POINTS);
  if (shown.length === 0) {
    return (
      <p className="lt-pr__navyfine" data-testid="me-trend-empty">
        Your graded {paper} papers will chart here.
      </p>
    );
  }
  const xy = shown.map((p, i) => ({
    p,
    x: shown.length === 1 ? (TX0 + TX1) / 2 : TX0 + 8 + (i * (TX1 - TX0 - 16)) / (shown.length - 1),
    y: TY_BASE - (p.pct / 100) * (TY_BASE - TY_TOP),
  }));
  const last = xy[xy.length - 1];
  const label = placeNowLabel(xy);
  return (
    <>
    <svg
      className="lt-pr__svg"
      viewBox={`0 0 ${TW} ${TH}`}
      role="img"
      aria-label={`${paper} scores over ${shown.length} test${shown.length === 1 ? "" : "s"}: ${shown.map((p) => `${p.pct}%`).join(", ")}`}
    >
      <line x1={TX0} y1={TY_TOP} x2={TX1} y2={TY_TOP} className="lt-pr__grid" />
      <line x1={TX0} y1={TY_TOP + (TY_BASE - TY_TOP) * 0.4} x2={TX1} y2={TY_TOP + (TY_BASE - TY_TOP) * 0.4} className="lt-pr__grid" />
      <line x1={TX0} y1={TY_BASE} x2={TX1} y2={TY_BASE} className="lt-pr__grid lt-pr__grid--base" />
      <text x={0} y={TY_TOP + 4} className="lt-pr__axis">100%</text>
      <text x={4} y={TY_TOP + (TY_BASE - TY_TOP) * 0.4 + 4} className="lt-pr__axis">60%</text>
      <text x={10} y={TY_BASE + 4} className="lt-pr__axis">0</text>
      {xy.length > 1 ? <polyline fill="none" points={xy.map((q) => `${q.x},${q.y}`).join(" ")} className="lt-pr__line" /> : null}
      {xy.map((q, i) =>
        q.p.mostlyBlank ? (
          <rect key={q.p.id} x={q.x - 4} y={q.y - 4} width={8} height={8} className="lt-pr__blankmark" />
        ) : (
          <circle
            key={q.p.id}
            cx={q.x}
            cy={q.y}
            r={i === xy.length - 1 ? 5 : 4}
            className={`lt-pr__pt${q.p.kind === "chapter-test" ? " lt-pr__pt--ct" : ""}${i === xy.length - 1 ? " lt-pr__pt--last" : ""}`}
          />
        ),
      )}
      {label ? (
        <text x={label.x} y={label.y} textAnchor={label.anchor} className="lt-pr__nowtxt" data-testid="me-trend-now">
          {last.p.pct}% now
        </text>
      ) : null}
    </svg>
    {label ? null : (
      <p className="lt-pr__nowline" data-testid="me-trend-now-line">
        {last.p.pct}% now
      </p>
    )}
    </>
  );
}

export interface DoNext {
  label: string;
  marks: number;
  to: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
}

export interface WhereYouStandProps {
  paper: string;
  windowWord: string;
  prediction: BoardPrediction;
  /** Every graded test of the paper, oldest first (the trend). */
  points: TestPoint[];
  /** The tests inside the window, newest first (the "See every test" list). */
  windowTests: TestPoint[];
  testName: (p: TestPoint) => string;
  onOpenTest: (id: string) => void;
  last: LastTest | null;
  doNext: DoNext | null;
  mockPath: string;
  share: ReactNode;
  state: NavState;
  example?: boolean;
}

export function WhereYouStand(props: WhereYouStandProps) {
  const { paper, windowWord, prediction, points, windowTests, testName, onOpenTest, last, doNext, mockPath, share, state, example } = props;
  const [listOpen, setListOpen] = useState(false);
  const t = last?.test;
  const ch = last?.change;
  const anyBlank = points.some((p) => p.mostlyBlank);
  return (
    <section className="lt-pr__navy" aria-label="Where you stand" data-testid="me-summary">
      <div className="lt-pr__navyhead">
        <div>
          <div className="lt-pr__navytitle">
            {paper} · {windowWord}
          </div>
          <div className="lt-pr__navysub">Board estimate and every graded test, in one view</div>
        </div>
        {example ? <span className="lt-pr__extag lt-pr__extag--navy">{EXAMPLE_TAG}</span> : null}
        {share}
      </div>

      <div className="lt-pr__navycol">
        <div className="lt-pr__eyebrow">Where you stand</div>
        {prediction.state === "ready" ? (
          <div className="lt-pr__est" data-testid="me-estimate">
            <div className="lt-pr__navytext">Predicted board score (theory, out of 80)</div>
            <div className="lt-pr__bignum">
              <span data-testid="me-estimate-range">
                {prediction.low}–{prediction.high}
              </span>
              <span className="lt-pr__of">/ 80</span>
            </div>
            <div className="lt-pr__scale">
              {prediction.lastMock !== null ? (
                <div className="lt-pr__lastlabel" style={{ left: `${barPercent(prediction.lastMock)}%` }}>
                  Last mock: {prediction.lastMock}
                </div>
              ) : null}
              <div className="lt-pr__track" />
              <div
                className="lt-pr__band"
                data-testid="me-estimate-band"
                style={{ left: `${barPercent(prediction.low)}%`, width: `${Math.max(1.5, barPercent(prediction.high) - barPercent(prediction.low))}%` }}
              />
              {prediction.lastMock !== null ? <div className="lt-pr__marker" style={{ left: `${barPercent(prediction.lastMock)}%` }} /> : null}
              <div className="lt-pr__ticks">
                {[0, 20, 40, 60, 80].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
            </div>
            <div className="lt-pr__keys">
              <span>
                <i className="lt-pr__key lt-pr__key--g" /> Predicted: {prediction.low}–{prediction.high}
              </span>
              {prediction.lastMock !== null ? (
                <span>
                  <i className="lt-pr__key lt-pr__key--a" /> Last mock: {prediction.lastMock}
                </span>
              ) : null}
            </div>
            <div className="lt-pr__navyfine">
              From your last {prediction.n} fully graded full mocks; recent ones count more.
              {prediction.leftOut > 0
                ? ` ${plural(prediction.leftOut, "mock is", "mocks are")} left out (more than half blank).`
                : ""}
            </div>
          </div>
        ) : prediction.state === "loading" ? (
          <p className="lt-pr__navyfine" data-testid="me-estimate-loading">Reading your saved results&hellip;</p>
        ) : (
          <div className="lt-pr__est" data-testid="me-estimate-locked">
            <div className="lt-pr__navytext">Predicted board score</div>
            <div className="lt-pr__lockedline">{prediction.state === "off" ? "Your board estimate is not shown right now" : boardEstimateLockedLine(prediction.n)}</div>
            {prediction.state === "locked" ? (
              <A to={mockPath} state={state} className="lt-pr__btn" example={example} testId="me-estimate-cta">
                Take a full mock →
              </A>
            ) : null}
          </div>
        )}
      </div>

      <div className="lt-pr__navycol lt-pr__navycol--trend">
        <div className="lt-pr__trendhead">
          <div className="lt-pr__eyebrow">Score trend · every graded test</div>
          {ch && ch.direction !== "same" ? (
            <span className={`lt-pr__chg lt-pr__chg--${ch.direction}`} data-testid="me-summary-change">
              {ch.direction === "up" ? "▲" : "▼"} {ch.amount} {ch.unit === "marks" ? "marks" : "percentage points"} since last test
            </span>
          ) : ch ? (
            <span className="lt-pr__chg" data-testid="me-summary-change">Same as last</span>
          ) : null}
        </div>
        <div data-testid="me-trend">
          <TrendChart paper={paper} points={points} />
        </div>
        <div className="lt-pr__navygrid">
          <div>
            <div className="lt-pr__navyfine">{t ? `Last test · ${dayLabel(t.at)}` : "Last test"}</div>
            {t ? (
              <div className="lt-pr__lasttest" data-testid="me-summary-score">
                {t.kind === "full-mock" ? "Full paper" : ME_RESULT_LABEL[t.kind]} · {t.awarded}/{t.total}
              </div>
            ) : (
              <div className="lt-pr__lasttest lt-pr__lasttest--none" data-testid="me-summary-empty">
                No graded {paper} test yet.
              </div>
            )}
          </div>
          {doNext ? (
            <div>
              <div className="lt-pr__navyfine">Do next</div>
              <A to={doNext.to} state={state} onClick={doNext.onClick} className="lt-pr__donext" example={example} testId="me-summary-next">
                {doNext.label} · {marksText(doNext.marks)} →
              </A>
            </div>
          ) : null}
        </div>
        <div className="lt-pr__trendfoot">
          <span>{anyBlank ? <><span className="lt-pr__blanksq">□</span> mostly left blank</> : null}</span>
          {example || windowTests.length === 0 ? null : (
            <button type="button" className="lt-pr__linkbtn" aria-expanded={listOpen} data-testid="me-trend-list-toggle" onClick={() => setListOpen((v) => !v)}>
              {listOpen ? "Hide tests" : `See every test (${windowTests.length}) →`}
            </button>
          )}
        </div>
        {listOpen ? (
          <ol className="lt-pr__tests" data-testid="me-trend-list">
            {windowTests.map((p) => (
              <li key={p.id}>
                <button type="button" className="lt-pr__testrow" data-testid={`me-test-${p.id}`} onClick={() => onOpenTest(p.id)}>
                  <span className="lt-pr__tdate">{dayLabel(p.at)}</span>
                  <span className="lt-pr__tname">{testName(p)}</span>
                  <b>
                    {p.awarded}/{p.total} · {p.pct}%
                  </b>
                </button>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ awaiting */

export function AwaitingStrip({ counts, to, state, example }: { counts: AwaitingCounts; to: string; state: NavState; example?: boolean }) {
  if (counts.total <= 0) return null;
  const parts = awaitingParts(counts);
  return (
    <A to={to} state={state} className="lt-pr__strip" example={example} testId="me-awaiting">
      <span className="lt-pr__stripe lt-pr__stripe--amber" aria-hidden="true" />
      <span className="lt-pr__striptext">
        <b>{plural(counts.total, "answer sheet", "answer sheets")} waiting to be graded</b>
        {parts.length > 0 ? <span className="lt-pr__stripmuted"> · {parts.join(" · ")}</span> : null}
      </span>
      {example ? <span className="lt-pr__extag">{EXAMPLE_TAG}</span> : null}
      <span className="lt-pr__btn lt-pr__btn--inline">Upload now →</span>
    </A>
  );
}

/* ---------------------------------------------------------- fix these first */

export const FIX_VISIBLE = 3;

export interface FixFirstProps {
  concepts: FixConcept[];
  fixHref: (c: FixConcept) => string;
  onFix: (c: FixConcept) => ((e: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  tutorHref: (c: FixConcept) => string | null;
  state: NavState;
  windowPhrase: string;
  example?: boolean;
}

/** Below the weakness-naming gate (too few graded answers): Me names nothing, and says so - the same sentence the MI card carries. */
export const FIX_WITHHELD = "We will not name a weakness from one or two questions.";
export function FixHeld() {
  return (
    <Card tone="purple" icon="target" title="Fix these first" sub="Real concept gaps · biggest first" label="Fix these first" testId="me-fix-held">
      <div className="lt-pr__body">{FIX_WITHHELD}</div>
    </Card>
  );
}

export function FixFirst({ concepts, fixHref, onFix, tutorHref, state, windowPhrase, example }: FixFirstProps) {
  const [all, setAll] = useState(false);
  const shown = all ? concepts : concepts.slice(0, FIX_VISIBLE);
  return (
    <Card tone="purple" icon="target" title="Fix these first" sub={`${concepts.length} weak area${concepts.length === 1 ? "" : "s"} ${windowPhrase} · open marks, biggest first`} label="Fix these first" testId="me-fix" example={example}>
      <ul className={`lt-pr__concepts${all ? " lt-pr__concepts--all" : ""}`} data-testid="me-fix-list">
        {shown.map((c) => {
          const tutor = tutorHref(c);
          return (
            <li key={c.key} className="lt-pr__concept" data-testid={`me-fix-${c.key}`}>
              <div className="lt-pr__conceptmain">
                <div className="lt-pr__conceptline">
                  <span className="lt-pr__conceptname">{c.label}</span>
                  <span className="lt-pr__conceptmarks">{marksText(c.marks)}</span>
                </div>
                <div className="lt-pr__muted">
                  {c.chapterLabel ? `${c.chapterLabel} · ` : ""}
                  <span className="lt-pr__gap">Concept gap</span>
                  {c.wonBack && c.wonBack > 0 ? <span className="lt-pr__won"> · {marksText(c.wonBack)} won back</span> : null}
                </div>
                {c.concepts && c.concepts.length > 0 ? <div className="lt-pr__muted">Weakest: {c.concepts.join(", ")}</div> : null}
                {c.last ? <div className="lt-pr__muted">{c.last}</div> : null}
              </div>
              <div className="lt-pr__btns">
                <A to={fixHref(c)} state={state} onClick={onFix(c)} className="lt-pr__btn" example={example} testId={`me-fix-go-${c.key}`}>
                  Fix this →
                </A>
                {tutor ? (
                  <A to={tutor} state={state} className="lt-pr__btn2" example={example} testId={`me-fix-tutor-${c.key}`}>
                    Ask tutor
                  </A>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      {concepts.length > FIX_VISIBLE ? (
        <div className="lt-pr__morerow">
          <button type="button" className="lt-pr__linkbtn lt-pr__linkbtn--purple" data-testid="me-show-more" aria-expanded={all} onClick={() => setAll((v) => !v)}>
            {all ? "Show fewer" : `Show all ${concepts.length}`}
          </button>
        </div>
      ) : null}
    </Card>
  );
}

/* ----------------------------------------------------------- easy marks */

export function EasyMarks({
  marks,
  calculation,
  silly,
  plan,
  state,
  example,
}: {
  marks: number;
  calculation: number;
  silly: number;
  plan: RedoPlan;
  state: NavState;
  example?: boolean;
}) {
  const others = plan.fallbacks.filter((g) => g.path).slice(0, 3);
  return (
    <Card tone="amber" icon="bolt" title="Easy marks" sub="Marks you already knew" label="Easy marks" testId="me-easy-marks" example={example}>
      <div className="lt-pr__bignum2">{marksText(marks)}</div>
      <div className="lt-pr__bignote" data-testid="me-easy-split">
        {numText(calculation)} calculation · {numText(silly)} silly
      </div>
      <div className="lt-pr__body">Re-do the exact questions you slipped on. Where we can&rsquo;t find one, you get one just like it.</div>
      {plan.path ? (
        <A to={plan.path} state={state} className="lt-pr__btn lt-pr__btn--push" example={example} testId="me-easy-cta">
          Re-do these {plan.included.length <= 1 && others.length === 0 ? marks : plan.marks} →
        </A>
      ) : null}
      {others.length > 0 ? (
        <div className="lt-pr__also">
          Also, one just like it:{" "}
          {others.map((g, i) => (
            <span key={g.chapterKey}>
              {i > 0 ? " · " : ""}
              <A to={g.path ?? ""} state={state} className="lt-pr__inlink" example={example} testId={`me-easy-more-${g.chapterKey}`}>
                {g.chapterLabel} ({marksText(g.marks)})
              </A>
            </span>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------- exam technique */

/** Exam technique = presentation + wrong MCQ taps (its own group, never a concept gap). Real actions only: the Answer Checker's
 *  step marking for presentation, Quick Practice MCQs (with the "add working" nudge) for wrong taps. */
export function ExamTechnique({
  presentation,
  wrongTaps,
  checkerPath,
  mcqPath,
  state,
  example,
}: {
  presentation: number;
  wrongTaps: number;
  checkerPath: string;
  mcqPath: string;
  state: NavState;
  example?: boolean;
}) {
  return (
    <Card tone="blue" icon="target" title="Exam technique" sub="Format and careless taps · not concept gaps" label="Exam technique" testId="me-technique" example={example}>
      <div className="lt-pr__bignum2">{marksText(Math.round((presentation + wrongTaps) * 10) / 10)}</div>
      <div className="lt-pr__bignote" data-testid="me-technique-split">
        {numText(presentation)} presentation · {numText(wrongTaps)} wrong MCQ taps
      </div>
      {presentation > 0 ? (
        <>
          <div className="lt-pr__body">Formula, units and conclusion: write them every time. Step marking shows where the format marks went.</div>
          <A to={checkerPath} state={state} className="lt-pr__btn lt-pr__btn--push" example={example} testId="me-technique-checker">
            Check an answer step by step →
          </A>
        </>
      ) : null}
      {wrongTaps > 0 ? (
        <>
          <div className="lt-pr__body">Wrong MCQ taps: add working to one and we&rsquo;ll tell you why.</div>
          <A to={mcqPath} state={state} className="lt-pr__btn2 lt-pr__btn--push" example={example} testId="me-technique-mcq">
            Practise MCQs →
          </A>
        </>
      ) : null}
    </Card>
  );
}

/* ----------------------------------------------------------- left blank */

export function LeftBlank({ marks, to, label, state, example }: { marks: number; to: string; label: string; state: NavState; example?: boolean }) {
  return (
    <Card tone="blue" icon="clock" title="Left blank" sub="Not attempted · never counted as weak" label="Left blank" testId="me-left-blank" example={example}>
      <div className="lt-pr__bignum2">{marksText(marks)}</div>
      <div className="lt-pr__body">This is time and exam strategy, not a concept problem.</div>
      <A to={to} state={state} className="lt-pr__btn2 lt-pr__btn--push" example={example} testId="me-blank-cta">
        {label}
      </A>
    </Card>
  );
}

/* ------------------------------------------------------------ coverage */

export const COVERAGE_WORD = { good: "Strong", mid: "Needs work", low: "Needs work", none: "Not started" } as const;

export function ChapterCoverage({
  rows,
  hrefFor,
  state,
  example,
}: {
  rows: CoverageRow[];
  hrefFor: (r: CoverageRow) => string;
  state: NavState;
  example?: boolean;
}) {
  const practised = rows.filter((r) => r.practised).length;
  return (
    <Card tone="green" icon="grid" title="Chapter coverage" sub={`${practised} of ${rows.length} practised · tap a chapter`} label="Chapter coverage" testId="me-coverage" example={example}>
      <span className="lt-pr__srcount" data-testid="me-coverage-count">
        {practised} of {rows.length} practised
      </span>
      <ul className="lt-pr__tiles" data-testid="me-coverage-tiles">
        {rows.map((r) => (
          <li key={r.key}>
            <A to={hrefFor(r)} state={state} className="lt-pr__covtile" example={example} testId={`me-coverage-${r.key}`}>
              <span data-tone={r.tone} className="lt-pr__covin">
                {r.label}
                <span className="lt-pr__sr"> — {COVERAGE_WORD[r.tone]}</span>
              </span>
            </A>
          </li>
        ))}
      </ul>
      <div className="lt-pr__covkey">
        <span className="lt-pr__covkey--good">■ Strong</span>
        <span className="lt-pr__covkey--mid">■ Needs work</span>
        <span>□ Not started</span>
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------- this week */

function Delta({ now, before, unit }: { now: number; before: number; unit?: "h" }) {
  if (now === 0 && before === 0) return <span className="lt-pr__d">&nbsp;</span>;
  if (now === before) return <span className="lt-pr__d">same</span>;
  const up = now > before;
  return (
    <span className={`lt-pr__d lt-pr__d--${up ? "up" : "down"}`}>
      {up ? "▲" : "▼"} {unit === "h" ? studyHoursText(Math.abs(now - before) * 360) : Math.abs(now - before)}
    </span>
  );
}

/** A day bar's height as a % of the fixed chart height: proportional to its questions, a visible stub for 0 (still red). */
export const DAY_BAR_STUB_PCT = 8;
export function dayBarHeightPct(questions: number, maxQuestions: number): number {
  if (!(questions > 0) || !(maxQuestions > 0)) return DAY_BAR_STUB_PCT;
  return Math.max(DAY_BAR_STUB_PCT, Math.round((questions / maxQuestions) * 100));
}

export function WeekEffort({ thisWeek, lastWeek, bars, example }: { thisWeek: Effort; lastWeek: Effort; bars: DayBar[]; example?: boolean }) {
  // "study time" ONLY when a recorded duration exists in the window; otherwise the honest "days practised". Never an estimate.
  const timed = thisWeek.recordedDays >= 1;
  const cells: Array<{ key: string; label: string; value: string; delta: ReactNode }> = [
    { key: "questions", label: "questions", value: String(thisWeek.questions), delta: <Delta now={thisWeek.questions} before={lastWeek.questions} /> },
    { key: "tests", label: "tests graded", value: String(thisWeek.tests), delta: <Delta now={thisWeek.tests} before={lastWeek.tests} /> },
    timed
      ? {
          key: "time",
          label: "study time",
          value: studyHoursText(thisWeek.studySeconds),
          delta: lastWeek.recordedDays >= 1 ? <Delta now={Math.round(thisWeek.studySeconds / 360)} before={Math.round(lastWeek.studySeconds / 360)} unit="h" /> : <span className="lt-pr__d">&nbsp;</span>,
        }
      : { key: "days", label: "days practised", value: String(thisWeek.days), delta: <Delta now={thisWeek.days} before={lastWeek.days} /> },
  ];
  const none = noStudyLine(bars);
  const maxQ = Math.max(1, ...bars.map((b) => b.questions));
  return (
    <Card tone="green" icon="calendar" title="This week" sub="Effort vs last week" label="This week" testId="me-effort" example={example}>
      <ul className="lt-pr__stats">
        {cells.map((c) => (
          <li key={c.key} data-testid={`me-effort-${c.key}`}>
            <div className="lt-pr__stat">{c.value}</div>
            <div className="lt-pr__muted">{c.label}</div>
            {c.delta}
          </li>
        ))}
      </ul>
      <ul className="lt-pr__days" data-testid="me-week-bars">
        {bars.map((b) => (
          <li key={b.day} className="lt-pr__day">
            <span className="lt-pr__daytrack">
              <span className="lt-pr__daycount">{b.questions}</span>
              <span
                className={`lt-pr__daybar lt-pr__daybar--${b.tone}`}
                data-testid={`me-day-${b.day}`}
                data-tone={b.tone}
                data-color={DAY_TONE_COLOUR[b.tone]}
                data-height={dayBarHeightPct(b.questions, maxQ)}
                style={{ background: DAY_TONE_COLOUR[b.tone], height: `${dayBarHeightPct(b.questions, maxQ)}%` }}
                aria-label={`${b.label}: ${plural(b.questions, "question", "questions")}`}
              />
            </span>
            <span className="lt-pr__daylabel">{b.label}</span>
          </li>
        ))}
      </ul>
      <div className="lt-pr__daykeys">
        <span><i className="lt-pr__key" style={{ background: DAY_TONE_COLOUR.none }} /> No study</span>
        <span><i className="lt-pr__key" style={{ background: DAY_TONE_COLOUR.light }} /> Light (under 10 questions)</span>
        <span><i className="lt-pr__key" style={{ background: DAY_TONE_COLOUR.active }} /> Active</span>
      </div>
      {none ? (
        <div className="lt-pr__nostudy" data-testid="me-no-study">
          {none}
        </div>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------- board pass + fold */

export function BoardPassOffer({ priceLine, to, state }: { priceLine: string; to: string; state: NavState }) {
  return (
    <section className="lt-pr__offer" aria-label="Board Pass" data-testid="me-board-pass-offer">
      <span className="lt-pr__stripe" aria-hidden="true" />
      <div className="lt-pr__offertext">
        <div className="lt-pr__offerh">Unlock every concept fix and unlimited grading</div>
        <div className="lt-pr__muted">Board Pass · {priceLine}</div>
      </div>
      <Link to={to} state={state} className="lt-pr__btn" data-testid="me-board-pass-cta">
        See Board Pass →
      </Link>
    </section>
  );
}

export function HowWeCount() {
  return (
    <details className="lt-pr__fold" data-testid="me-footer">
      <summary>How do we count these marks?</summary>
      <p>
        Every lost mark goes into one bucket. <b>Fix these first</b>: mistakes in attempted work that show a real concept gap.{" "}
        <b>Easy marks</b>: calculation or silly slips. <b>Left blank</b>: not attempted, never counted as a weakness. The board estimate uses only
        fully graded 80-mark mocks. Every number here comes from your saved attempts and graded answers; an empty card means there is no data yet,
        never a sample number.
      </p>
    </details>
  );
}

/* ---------------------------------------------------------------- css */

export const PROGRESS_CSS = `
.lt-pr__header { flex-direction: row; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.lt-pr__header .lt-me__results, .lt-pr__header .lt-mer__row, .lt-pr__header .lt-sesbtn { margin: 0; }
.lt-pr__exstack { display: flex; flex-direction: column; gap: 16px; }
.lt-pr__firstcta { align-items: flex-start; gap: 10px; }
.lt-pr__btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; box-sizing: border-box; padding: 10px 15px; border-radius: 13px; border: 1px solid #115a3d; background: linear-gradient(#268257, #186d49); box-shadow: inset 0 1px 0 rgba(255,255,255,.3); color: #fff; font: inherit; font-weight: 700; font-size: 14px; text-decoration: none; cursor: pointer; align-self: flex-start; }
.lt-pr__btn--inline { align-self: auto; }
.lt-pr__btn--push { margin-top: auto; }
.lt-pr__btn2 { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; box-sizing: border-box; padding: 10px 14px; border-radius: 10px; border: 1px solid #c8d0e4; background: #fff; color: #2a3346; font: inherit; font-weight: 600; font-size: 14px; text-decoration: none; cursor: pointer; align-self: flex-start; }
.lt-pr__btn:focus-visible, .lt-pr__btn2:focus-visible, .lt-pr__linkbtn:focus-visible, .lt-pr__testrow:focus-visible, .lt-pr__covtile:focus-visible, .lt-pr__strip:focus-visible, .lt-pr__donext:focus-visible { outline: 3px solid #16213c; outline-offset: 2px; }
.lt-pr__linkbtn { font: inherit; font-size: 13px; font-weight: 600; background: none; border: 0; color: #a5d8ff; cursor: pointer; min-height: 44px; padding: 0 4px; }
.lt-pr__linkbtn--purple { color: #533b9b; }
.lt-pr__muted { font-size: 12.5px; color: #5b667b; }
.lt-pr__sr, .lt-pr__srcount { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.lt-pr__navy { background: #16213c; color: #fff; border-radius: 16px; padding: 22px; display: flex; flex-wrap: wrap; gap: 18px 24px; }
.lt-pr__navyhead { flex: 1 1 100%; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; border-bottom: 1px solid #dc2626; padding-bottom: 14px; }
.lt-pr__navytitle { font-size: 20px; font-weight: 800; }
.lt-pr__navysub { font-size: 13px; color: #c7d2fe; }
.lt-pr__navycol { flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
.lt-pr__navycol--trend { flex-basis: 320px; gap: 10px; border-left: 2px solid #dc2626; padding-left: 22px; }
.lt-pr__eyebrow { font-size: 12px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: #c7d2fe; }
.lt-pr__est { display: flex; flex-direction: column; gap: 8px; }
.lt-pr__navytext { font-size: 14px; color: #e0e7ff; }
.lt-pr__navyfine { font-size: 12.5px; color: #c7d2fe; line-height: 1.5; margin: 0; }
.lt-pr__bignum { display: flex; align-items: baseline; gap: 8px; font-size: 46px; font-weight: 800; line-height: 1; }
.lt-pr__of { font-size: 18px; font-weight: 500; color: #c7d2fe; }
.lt-pr__lockedline { font-size: 22px; font-weight: 700; line-height: 1.3; }
.lt-pr__scale { position: relative; height: 54px; margin-top: 4px; }
.lt-pr__lastlabel { position: absolute; top: 0; transform: translateX(-50%); font-size: 12px; font-weight: 700; color: #fbbf24; white-space: nowrap; }
.lt-pr__track { position: absolute; left: 0; right: 0; top: 20px; height: 12px; background: #2c3b63; border-radius: 999px; }
.lt-pr__band { position: absolute; top: 20px; height: 12px; background: #34b277; border-radius: 999px; }
.lt-pr__marker { position: absolute; top: 16px; width: 3px; height: 20px; background: #fbbf24; border-radius: 2px; transform: translateX(-50%); }
.lt-pr__ticks { position: absolute; left: 0; right: 0; top: 38px; display: flex; justify-content: space-between; font-size: 11.5px; color: #c7d2fe; }
.lt-pr__keys, .lt-pr__daykeys, .lt-pr__covkey { display: flex; gap: 12px 14px; flex-wrap: wrap; font-size: 12.5px; }
.lt-pr__keys { color: #e0e7ff; }
.lt-pr__key { display: inline-block; width: 10px; height: 10px; border-radius: 3px; vertical-align: -1px; }
.lt-pr__key--g { background: #34b277; }
.lt-pr__key--a { background: #fbbf24; }
.lt-pr__trendhead { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.lt-pr__chg { font-size: 13px; font-weight: 700; color: #c7d2fe; }
.lt-pr__chg--up { color: #6ee7b7; }
.lt-pr__chg--down { color: #fdba74; }
.lt-pr__svg { width: 100%; height: auto; display: block; }
.lt-pr__grid { stroke: #2c3b63; }
.lt-pr__grid--base { stroke: #3b4c78; }
.lt-pr__axis { font-size: 11px; fill: #c7d2fe; }
.lt-pr__line { stroke: #7cc4f5; stroke-width: 2.5; stroke-linejoin: round; }
.lt-pr__pt { fill: #7cc4f5; }
.lt-pr__pt--ct { fill: #16213c; stroke: #7cc4f5; stroke-width: 2; }
.lt-pr__pt--last { fill: #34b277; stroke: #34b277; }
.lt-pr__blankmark { fill: #16213c; stroke: #fbbf24; stroke-width: 2; }
.lt-pr__nowtxt { font-size: 12px; font-weight: 700; fill: #6ee7b7; }
.lt-pr__nowline { margin: 4px 0 0; font-size: 13px; font-weight: 700; color: #6ee7b7; }
.lt-pr__navygrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; border-top: 1px solid #2c3b63; padding-top: 12px; }
.lt-pr__lasttest { font-size: 18px; font-weight: 700; }
.lt-pr__lasttest--none { font-size: 14px; font-weight: 500; color: #e0e7ff; }
.lt-pr__donext { display: inline-flex; align-items: center; min-height: 44px; color: #fff; font-size: 14px; font-weight: 600; }
.lt-pr__trendfoot { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12.5px; color: #c7d2fe; }
.lt-pr__blanksq { color: #fbbf24; }
.lt-pr__tests { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border-top: 1px solid #2c3b63; }
.lt-pr__tests li { border-bottom: 1px solid #2c3b63; }
.lt-pr__testrow { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 8px; width: 100%; align-items: center; min-height: 44px; padding: 8px 0; background: none; border: 0; color: #fff; font: inherit; font-size: 13.5px; text-align: left; cursor: pointer; }
.lt-pr__tdate { color: #c7d2fe; }

.lt-pr__strip { position: relative; overflow: hidden; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; background: linear-gradient(180deg, #fff, #fcfcfd); border: 1px solid #f5d39e; border-radius: 16px; padding: 12px 16px 12px 22px; text-decoration: none; color: #171c26; }
.lt-pr__stripe { position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: var(--pr-hue, #34b277); }
.lt-pr__stripe--amber { background: #e8890c; }
.lt-pr__striptext { font-size: 14.5px; line-height: 1.4; }
.lt-pr__striptext b { color: #16213c; }
.lt-pr__stripmuted { color: #5b667b; }

.lt-pr__card { --pr-hue: #34b277; --pr-tint: #dff6eb; --pr-line: #b3e6ce; position: relative; height: 100%; box-sizing: border-box; min-width: 0; background: linear-gradient(180deg, #fff, #fcfcfd); border: 1px solid var(--pr-line); border-radius: 16px; box-shadow: 0 2px 8px -4px rgba(71,92,133,.1); padding: 18px 18px 18px 24px; overflow: hidden; display: flex; flex-direction: column; gap: 12px; }
.lt-pr__card[data-tone="blue"] { --pr-hue: #2f93da; --pr-tint: #dcedf9; --pr-line: #add1eb; }
.lt-pr__card[data-tone="purple"] { --pr-hue: #795ec9; --pr-tint: #e8e2f8; --pr-line: #c9bee9; }
.lt-pr__card[data-tone="amber"] { --pr-hue: #e8890c; --pr-tint: #fff1dc; --pr-line: #f5d39e; }
.lt-pr__head { display: flex; align-items: center; gap: 12px; }
.lt-pr__tile { width: 40px; height: 40px; border-radius: 11px; background: var(--pr-tint); color: var(--pr-hue); display: flex; align-items: center; justify-content: center; flex: none; }
.lt-pr__headtext { min-width: 0; }
.lt-pr__h { margin: 0; font-size: 17px; font-weight: 600; color: #16213c; }
.lt-pr__sub { font-size: 12.5px; color: #5b667b; }
.lt-pr__body { font-size: 13px; color: #5b667b; line-height: 1.5; }
.lt-pr__bignum2 { font-size: 26px; font-weight: 700; color: #16213c; }
.lt-pr__bignote { font-size: 14px; font-weight: 500; color: #5b667b; }
.lt-pr__bignum2 + .lt-pr__bignote { margin-top: -6px; }
.lt-pr__also { font-size: 12.5px; color: #5b667b; line-height: 1.6; }
.lt-pr__inlink { color: #9a5b00; font-weight: 600; display: inline-flex; align-items: center; min-height: 44px; }

.lt-pr__rows { display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch; }
.lt-pr__rows > .lt-pr__big { flex: 3 1 440px; min-width: 0; }
.lt-pr__rows > .lt-pr__small { flex: 2 1 320px; min-width: 0; }
.lt-pr__stack { display: flex; flex-direction: column; gap: 16px; }
.lt-pr__stack > * { flex: 1 1 auto; min-width: 0; }
.lt-pr__summary { margin: 0; font-size: 14.5px; font-weight: 600; color: #16213c; line-height: 1.5; }
.lt-pr__won { color: #186d49; font-weight: 600; }
.lt-pr__trio { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; align-items: start; }
.lt-pr__concepts { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 28px; align-items: start; }
.lt-pr__concept { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; border-top: 1px solid #eee9fb; padding: 12px 0; }
.lt-pr__conceptmain { flex: 1 1 220px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.lt-pr__conceptline { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
.lt-pr__conceptname { font-size: 15.5px; font-weight: 600; color: #16213c; min-width: 0; overflow-wrap: anywhere; }
.lt-pr__conceptmarks { font-size: 15px; font-weight: 700; color: #533b9b; white-space: nowrap; }
.lt-pr__gap { background: #e8e2f8; color: #533b9b; border-radius: 6px; padding: 1px 7px; font-weight: 600; }
.lt-pr__btns { display: flex; gap: 8px; flex-wrap: wrap; }
.lt-pr__morerow { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; align-items: center; }
.lt-pr__swipehint { display: none; font-size: 12.5px; color: #5b667b; }

.lt-pr__tiles { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 6px; }
.lt-pr__covtile { display: flex; min-height: 44px; text-decoration: none; }
.lt-pr__covin { flex: 1; display: flex; align-items: center; border-radius: 9px; padding: 8px 10px; font-size: 12.5px; font-weight: 600; background: #eef1f6; color: #5b667b; }
.lt-pr__covin[data-tone="good"] { background: #dff6eb; color: #14532d; }
.lt-pr__covin[data-tone="mid"], .lt-pr__covin[data-tone="low"] { background: #fff1dc; color: #7a4a00; }
.lt-pr__covkey { color: #5b667b; font-size: 12px; }
.lt-pr__covkey--good { color: #186d49; }
.lt-pr__covkey--mid { color: #9a5b00; }

.lt-pr__stats { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.lt-pr__stat { font-size: 22px; font-weight: 700; color: #16213c; }
.lt-pr__d { display: block; font-size: 12px; color: #5b667b; }
.lt-pr__d--up { color: #186d49; }
.lt-pr__d--down { color: #b91c1c; }
.lt-pr__days { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; align-items: end; }
.lt-pr__day { display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: #5b667b; text-align: center; }
.lt-pr__daytrack { height: 80px; display: flex; flex-direction: column; justify-content: flex-end; align-items: stretch; gap: 2px; }
.lt-pr__daycount { font-size: 12px; font-weight: 700; color: #16213c; line-height: 1.1; }
.lt-pr__daybar { display: block; flex: none; border-radius: 6px 6px 3px 3px; min-height: 6px; }
.lt-pr__daylabel { font-size: 12px; font-weight: 600; color: #5b667b; }
.lt-pr__daykeys { color: #5b667b; font-size: 12px; }
.lt-pr__nostudy { font-size: 12.5px; color: #b91c1c; font-weight: 600; }

.lt-pr__offer { position: relative; overflow: hidden; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; background: linear-gradient(180deg, #fff, #f6fcf9); border: 1px solid #b3e6ce; border-radius: 16px; padding: 16px 18px 16px 24px; }
.lt-pr__offertext { flex: 1 1 260px; }
.lt-pr__offerh { font-size: 16px; font-weight: 700; color: #16213c; }
.lt-pr__fold { background: #fff; border: 1px solid #c8d0e4; border-radius: 14px; padding: 12px 16px; font-size: 13.5px; color: #2a3346; }
.lt-pr__fold summary { font-weight: 600; cursor: pointer; min-height: 44px; display: flex; align-items: center; }
.lt-pr__fold p { line-height: 1.6; margin: 0 0 4px; }

.lt-pr__extag { margin-left: auto; font-size: 11.5px; font-weight: 700; color: #7a4a00; background: #fff1dc; border: 1px dashed #e8890c; border-radius: 999px; padding: 3px 9px; white-space: nowrap; }
.lt-pr__extag--navy { margin-left: 0; color: #fde68a; background: transparent; border-color: #fbbf24; }
@media (max-width: 640px) {
  .lt-pr__navy { padding: 18px; }
  .lt-pr__navycol--trend { border-left: 0; padding-left: 0; border-top: 2px solid #dc2626; padding-top: 16px; }
  .lt-pr__rows { flex-wrap: nowrap; overflow-x: auto; scroll-snap-type: x mandatory; margin: 0 -16px; padding: 0 16px 4px; scrollbar-width: none; align-items: stretch; }
  .lt-pr__rows::-webkit-scrollbar { display: none; }
  .lt-pr__rows > .lt-pr__big, .lt-pr__rows > .lt-pr__small { flex: 0 0 88%; scroll-snap-align: start; }
  .lt-pr__rows--top { flex-direction: column; overflow: visible; margin: 0; padding: 0; }
  .lt-pr__rows--top > .lt-pr__big { flex: 1 1 auto; }
  .lt-pr__stack { flex: 0 0 auto; flex-direction: row; overflow-x: auto; scroll-snap-type: x mandatory; margin: 0 -16px; padding: 0 16px 4px; scrollbar-width: none; align-items: stretch; }
  .lt-pr__stack::-webkit-scrollbar { display: none; }
  .lt-pr__stack > * { flex: 0 0 82%; scroll-snap-align: start; }
  .lt-pr__concepts { display: flex; flex-wrap: nowrap; overflow-x: auto; scroll-snap-type: x mandatory; margin: 0 -16px; padding: 0 16px 4px; gap: 10px; scrollbar-width: none; }
  .lt-pr__concepts::-webkit-scrollbar { display: none; }
  .lt-pr__concepts--all { flex-wrap: wrap; overflow: visible; margin: 0; padding: 0; }
  .lt-pr__concepts > .lt-pr__concept { flex: 0 0 85%; scroll-snap-align: start; min-width: 0; min-height: 0; flex-direction: column; align-items: stretch; gap: 10px; border: 1px solid #eee9fb; border-radius: 12px; padding: 12px; }
  .lt-pr__concepts--all > .lt-pr__concept { flex: 1 1 100%; }
  .lt-pr__concept > .lt-pr__conceptmain { flex: 0 0 auto; }
  .lt-pr__trio { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; margin: 0 -16px; padding: 0 16px 4px; scrollbar-width: none; align-items: flex-start; }
  .lt-pr__trio::-webkit-scrollbar { display: none; }
  .lt-pr__trio > * { flex: 0 0 82%; scroll-snap-align: start; min-width: 0; }
  .lt-pr__swipehint { display: inline; }
  /* Swipe rows: cards keep their OWN height (never stretched to the tallest sibling); buttons sit right under content. */
  .lt-pr__rows, .lt-pr__stack, .lt-pr__concepts, .lt-pr__trio { align-items: flex-start; }
  .lt-pr__rows--top { align-items: stretch; }
  .lt-pr__tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
  .lt-pr__covin { padding: 6px 8px; font-size: 12px; line-height: 1.25; }
}
@media (min-width: 641px) {
  .lt-pr__rows > .lt-pr__big, .lt-pr__rows > .lt-pr__small { display: flex; flex-direction: column; }
  .lt-pr__rows > .lt-pr__big > *, .lt-pr__rows > .lt-pr__small > * { flex: 1; }
  .lt-pr__stack > * { display: flex; flex-direction: column; }
  .lt-pr__stack > * > * { flex: 1; }
}
@media (prefers-reduced-motion: reduce) { .lt-pr__btn { transition: none; } }
`;
