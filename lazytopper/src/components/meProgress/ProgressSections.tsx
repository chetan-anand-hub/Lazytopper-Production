// src/components/meProgress/ProgressSections.tsx
//
// ME-PROGRESS-2 - the presentation of Progress's new blocks, built to the owner-approved mock-up (13 Dec 2026): the summary card,
// the score trend, chapter coverage and this-week effort. Display only: every figure arrives from progressModel.ts. Static styling
// is class-driven (PROGRESS_CSS); the only inline styles are DATA-DRIVEN values (a bar's width).
import { useState } from "react";
import type { Effort, CoverageRow, LastTest, TestPoint } from "./progressModel";
import { ME_RESULT_LABEL } from "../meResults/meResultsModel";

const dayLabel = (ms: number) =>
  new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/* ------------------------------------------------------------ summary */

export interface SummaryProps {
  paper: string;
  last: LastTest | null;
  /** Up to three chapter names to fix first (Mistake Intelligence's own ranking). */
  fixNext: string[];
  /** The one next step; null hides the button (nothing honest to point at yet). */
  next: { label: string; onClick: () => void } | null;
  share: React.ReactNode;
}

export function SummaryCard({ paper, last, fixNext, next, share }: SummaryProps) {
  const t = last?.test;
  const ch = last?.change;
  return (
    <section className="lt-mp__summary" aria-label="Summary" data-testid="me-summary">
      <div className="lt-mp__summary-top">
        <span className="lt-mp__kicker">{t ? `Last test · ${dayLabel(t.at)}` : "Last test"}</span>
        <span className="lt-mp__share">{share}</span>
      </div>
      {t ? (
        <div className="lt-mp__summary-main">
          <div>
            <div className="lt-mp__summary-name">
              {t.kind === "full-mock" ? "Full paper" : ME_RESULT_LABEL[t.kind]} · {paper}
            </div>
            <div className="lt-mp__score" data-testid="me-summary-score">
              {t.awarded}
              <span>/{t.total}</span>
            </div>
          </div>
          {ch ? (
            <div className={`lt-mp__delta lt-mp__delta--${ch.direction}`} data-testid="me-summary-change">
              {ch.direction === "same"
                ? "Same as last"
                : `${ch.direction === "up" ? "▲" : "▼"} ${ch.amount} ${ch.unit === "marks" ? "marks" : "pts"} vs last ${
                    t.kind === "full-mock" ? "paper" : "chapter test"
                  }`}
            </div>
          ) : null}
        </div>
      ) : (
        <p className="lt-mp__summary-empty" data-testid="me-summary-empty">
          No graded {paper} test yet.
        </p>
      )}
      {fixNext.length > 0 ? (
        <div>
          <div className="lt-mp__summary-sub">Fix next</div>
          <ul className="lt-mp__chips" data-testid="me-summary-fix">
            {fixNext.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {next ? (
        <button type="button" className="lt-mp__next" data-testid="me-summary-next" onClick={next.onClick}>
          {next.label} →
        </button>
      ) : null}
    </section>
  );
}

/* -------------------------------------------------------------- trend */

const W = 326;
const H = 130;
const PAD_X = 18;
const TOP = 26;
const BASE = 108;
const MAX_POINTS = 8;

/** `example` = the first-run preview: the SAME chart, but labelled in marks (never a %), with no list and no toggle. */
export function ScoreTrend({ paper, points, example = false }: { paper: string; points: TestPoint[]; example?: boolean }) {
  const [showList, setShowList] = useState(false);
  const shown = points.slice(-MAX_POINTS);
  const xy = shown.map((p, i) => ({
    p,
    x: shown.length === 1 ? W / 2 : PAD_X + (i * (W - 2 * PAD_X)) / (shown.length - 1),
    y: BASE - (p.pct / 100) * (BASE - TOP),
  }));
  const first = shown[0];
  const lastP = shown[shown.length - 1];
  return (
    <section className="lt-mp__card" aria-label="Score trend" data-testid="me-trend">
      <div className="lt-mp__cardhead">
        <h2>Score trend</h2>
        <span>{shown.length > 0 ? `${example ? "marks" : "% of marks"}, last ${shown.length} test${shown.length === 1 ? "" : "s"}` : paper}</span>
      </div>
      {shown.length === 0 ? (
        <p className="lt-mp__empty" data-testid="me-trend-empty">
          Your graded {paper} papers will chart here.
        </p>
      ) : (
        <>
          <svg
            className="lt-mp__svg"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`${paper} scores over ${shown.length} test${shown.length === 1 ? "" : "s"}: ${shown
              .map((p) => (example ? `${p.awarded} of ${p.total}` : `${p.pct}%`))
              .join(", ")}`}
          >
            <line x1="0" y1={BASE} x2={W} y2={BASE} className="lt-mp__axis" />
            <line x1="0" y1={(BASE + TOP) / 2} x2={W} y2={(BASE + TOP) / 2} className="lt-mp__axis lt-mp__axis--dash" />
            {xy.length > 1 ? (
              <polyline points={xy.map((q) => `${q.x},${q.y}`).join(" ")} className="lt-mp__line" />
            ) : null}
            {xy.map((q, i) => (
              <circle
                key={q.p.id}
                cx={q.x}
                cy={q.y}
                r={i === xy.length - 1 ? 6 : 5}
                className={`lt-mp__dot lt-mp__dot--${q.p.kind}${i === xy.length - 1 ? " lt-mp__dot--last" : ""}`}
              />
            ))}
            <text x={xy[xy.length - 1].x} y={xy[xy.length - 1].y - 11} textAnchor="middle" className="lt-mp__val">
              {example ? `${lastP.awarded}/${lastP.total}` : `${lastP.pct}%`}
            </text>
            <text x={Math.max(PAD_X, xy[0].x)} y={H - 4} textAnchor={shown.length === 1 ? "middle" : "start"} className="lt-mp__tick">
              {dayLabel(first.at)}
            </text>
            {shown.length > 1 ? (
              <text x={xy[xy.length - 1].x} y={H - 4} textAnchor="end" className="lt-mp__tick">
                {dayLabel(lastP.at)}
              </text>
            ) : null}
          </svg>
          <div className="lt-mp__legend2">
            <span>
              <i className="lt-mp__key lt-mp__key--full" aria-hidden="true" /> Full paper
            </span>
            <span>
              <i className="lt-mp__key" aria-hidden="true" /> Chapter test
            </span>
            {example ? null : (
            <button type="button" className="lt-mp__link" aria-expanded={showList} data-testid="me-trend-list-toggle" onClick={() => setShowList((v) => !v)}>
              {showList ? "Hide list" : "See list"}
            </button>
            )}
          </div>
          {showList ? (
            <ol className="lt-mp__list" data-testid="me-trend-list">
              {shown
                .slice()
                .reverse()
                .map((p) => (
                  <li key={p.id}>
                    <span>
                      {dayLabel(p.at)} · {p.kind === "full-mock" ? "Full paper" : "Chapter test"}
                    </span>
                    <b>
                      {p.awarded}/{p.total} · {p.pct}%
                    </b>
                  </li>
                ))}
            </ol>
          ) : null}
          {shown.length === 1 ? <p className="lt-mp__empty">One more test and the line appears.</p> : null}
        </>
      )}
    </section>
  );
}

/* ----------------------------------------------------------- coverage */

const TONE_WORD = { good: "Strong", mid: "Getting there", low: "Needs work", none: "Not practised" } as const;

export function ChapterCoverage({ paper, rows, windowPhrase, example = false }: { paper: string; rows: CoverageRow[]; windowPhrase: string; example?: boolean }) {
  const practised = rows.filter((r) => r.practised).length;
  return (
    <section className="lt-mp__card" aria-label="Chapter coverage" data-testid="me-coverage">
      <div className="lt-mp__cardhead">
        <h2>Chapter coverage</h2>
        <span data-testid="me-coverage-count">
          {practised} of {rows.length} practised
        </span>
      </div>
      <ul className="lt-mp__tiles">
        {rows.map((r) => (
          <li key={r.key} className="lt-mp__tile" data-tone={r.tone} data-testid={`me-coverage-${r.key}`}>
            <b>{r.label}</b>
            <span>{example ? TONE_WORD[r.tone] : r.practised ? `${r.pct}%` : "Not practised"}</span>
          </li>
        ))}
      </ul>
      {example ? null : (
        <p className="lt-mp__fine">
          {paper} · {windowPhrase}
        </p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------- effort */

function Delta({ now, before }: { now: number; before: number }) {
  if (now === 0 && before === 0) return <span className="lt-mp__d lt-mp__d--none">&nbsp;</span>;
  if (now === before) return <span className="lt-mp__d lt-mp__d--same">Same</span>;
  const up = now > before;
  return (
    <span className={`lt-mp__d lt-mp__d--${up ? "up" : "down"}`}>
      {up ? "▲" : "▼"} {Math.abs(now - before)}
    </span>
  );
}

export function WeekEffort({ thisWeek, lastWeek }: { thisWeek: Effort; lastWeek: Effort }) {
  const cells: Array<{ key: keyof Effort; label: string; of?: string }> = [
    { key: "days", label: "days practised", of: "/7" },
    { key: "tests", label: "tests taken" },
    { key: "answers", label: "answers checked" },
  ];
  return (
    <section className="lt-mp__card" aria-label="This week" data-testid="me-effort">
      <div className="lt-mp__cardhead">
        <h2>This week</h2>
        <span>last 7 days vs the 7 before</span>
      </div>
      <ul className="lt-mp__stats">
        {cells.map((c) => (
          <li key={c.key} data-testid={`me-effort-${c.key}`}>
            <div className="lt-mp__big">
              {thisWeek[c.key]}
              {c.of ? <small>{c.of}</small> : null}
            </div>
            <div className="lt-mp__lab">{c.label}</div>
            <Delta now={thisWeek[c.key]} before={lastWeek[c.key]} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- css */

export const PROGRESS_CSS = `
.lt-mp__summary { background: var(--me-navy); color: #fff; border-radius: 20px; padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.lt-mp__summary-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.lt-mp__kicker { font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: hsl(215, 40%, 78%); }
.lt-mp__share:empty { display: none; }
.lt-mp__summary-main { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.lt-mp__summary-name { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
.lt-mp__score { font-family: var(--me-display); font-size: 44px; font-weight: 700; line-height: 1; }
.lt-mp__score span { font-size: 22px; color: hsl(215, 40%, 78%); }
.lt-mp__delta { font-weight: 700; font-size: 14px; border-radius: 999px; padding: 6px 12px; background: rgba(255,255,255,.12); }
.lt-mp__delta--up { background: rgba(52,179,122,.2); color: hsl(152, 65%, 72%); }
.lt-mp__delta--down { background: rgba(240,150,110,.2); color: hsl(20, 90%, 82%); }
.lt-mp__summary-empty { margin: 0; font-size: 15px; color: hsl(215, 40%, 84%); }
.lt-mp__summary-sub { font-size: 12px; color: hsl(215, 40%, 78%); margin-bottom: 8px; }
.lt-mp__chips { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.lt-mp__chips li { background: rgba(255,255,255,.12); border-radius: 999px; padding: 6px 10px; font-size: 13px; }
.lt-mp__next { font: inherit; font-weight: 700; font-size: 15px; background: hsl(152, 55%, 45%); color: hsl(150, 50%, 8%); border: 0; border-radius: 14px; padding: 14px; min-height: 48px; cursor: pointer; }
.lt-mp__next:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }

.lt-mp__card { background: var(--me-card); border: 1px solid var(--me-border); border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.lt-mp__cardhead { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.lt-mp__cardhead h2 { margin: 0; font-size: 16px; font-weight: 700; }
.lt-mp__cardhead span, .lt-mp__fine { font-size: 12px; color: var(--me-muted); margin: 0; }
.lt-mp__empty { margin: 0; font-size: 13px; color: var(--me-muted); }
.lt-mp__svg { width: 100%; height: auto; display: block; }
.lt-mp__axis { stroke: hsl(215, 25%, 90%); }
.lt-mp__axis--dash { stroke-dasharray: 3 4; }
.lt-mp__line { fill: none; stroke: var(--me-navy); stroke-width: 3; stroke-linejoin: round; }
.lt-mp__dot { fill: var(--me-navy); stroke: var(--me-navy); stroke-width: 2; }
.lt-mp__dot--chapter-test { fill: #fff; }
.lt-mp__dot--last { fill: hsl(152, 55%, 45%); stroke: var(--me-navy); }
.lt-mp__val { font-size: 12px; font-weight: 700; fill: var(--me-fg); }
.lt-mp__tick { font-size: 10px; fill: var(--me-muted); }
.lt-mp__legend2 { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; font-size: 12px; color: var(--me-muted); }
.lt-mp__key { display: inline-block; width: 10px; height: 10px; border-radius: 50%; border: 2px solid var(--me-navy); background: #fff; vertical-align: -1px; }
.lt-mp__key--full { background: var(--me-navy); }
.lt-mp__link { margin-left: auto; font: inherit; font-size: 13px; font-weight: 700; color: var(--me-navy); background: none; border: 0; min-height: 44px; padding: 0 4px; cursor: pointer; text-decoration: underline; }
.lt-mp__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.lt-mp__list li { display: flex; justify-content: space-between; gap: 10px; padding: 9px 0; border-top: 1px solid hsl(215, 25%, 94%); font-size: 13px; }

.lt-mp__tiles { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.lt-mp__tile { border-radius: 12px; padding: 10px; font-size: 12px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.lt-mp__tile b { font-weight: 600; overflow-wrap: anywhere; }
.lt-mp__tile[data-tone="good"] { background: hsl(150, 45%, 91%); color: hsl(155, 60%, 21%); }
.lt-mp__tile[data-tone="mid"] { background: hsl(42, 100%, 91%); color: hsl(38, 100%, 24%); }
.lt-mp__tile[data-tone="low"] { background: hsl(15, 80%, 91%); color: hsl(15, 75%, 29%); }
.lt-mp__tile[data-tone="none"] { background: hsl(215, 25%, 96%); border: 1px dashed hsl(215, 20%, 78%); color: var(--me-muted); }

.lt-mp__stats { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.lt-mp__stats li { background: hsl(210, 30%, 96%); border-radius: 14px; padding: 12px 10px; }
.lt-mp__big { font-family: var(--me-display); font-size: 26px; font-weight: 700; }
.lt-mp__big small { font-size: 14px; color: var(--me-muted); }
.lt-mp__lab { font-size: 12px; color: var(--me-muted); }
.lt-mp__d { font-size: 12px; font-weight: 700; display: block; }
.lt-mp__d--up { color: hsl(152, 65%, 30%); }
.lt-mp__d--down { color: hsl(15, 75%, 38%); }
.lt-mp__d--same { color: var(--me-muted); }

.lt-me--desktop .lt-mp__tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.lt-me--desktop .lt-mp__pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 20px; align-items: start; }
.lt-mp__pair { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.lt-mp__fold:not([data-open]) .lt-mp__hide { display: none; }
.lt-mp__link--left { margin-left: 0; align-self: flex-start; }
.lt-me__controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.lt-me--mobile .lt-me__controls .lt-me__papers { width: auto; }
.lt-me--mobile .lt-me__paper small { display: none; }
.lt-mp__acc { display: flex; justify-content: space-between; align-items: center; width: 100%; font: inherit; font-size: 15px; font-weight: 700; color: var(--me-fg); background: var(--me-card); border: 1px solid var(--me-border); border-radius: 16px; padding: 14px 16px; min-height: 52px; cursor: pointer; }
.lt-mp__acc:focus-visible, .lt-mp__link:focus-visible { outline: 3px solid var(--me-navy); outline-offset: 2px; }
.lt-mp__about { font-size: 12px; color: var(--me-muted); text-align: center; }
.lt-mp__about summary { cursor: pointer; min-height: 44px; display: flex; align-items: center; justify-content: center; }
.lt-me__easy-sub { margin: 0; font-size: 13px; color: var(--me-muted); }
@media (prefers-reduced-motion: reduce) { .lt-mp__next { transition: none; } }
`;
