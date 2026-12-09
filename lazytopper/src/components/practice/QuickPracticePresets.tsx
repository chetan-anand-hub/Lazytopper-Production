// src/components/practice/QuickPracticePresets.tsx
//
// The Quick Practice progressive-disclosure preset picker (owner-approved prototype v4).
// PRESENTATION-ONLY: a preset is a bundle of the EXISTING PracticePage setCommitted*
// setters + setIsBuilt(true) (see PracticePage.applyPreset) — same shape as
// WorksheetGenerator's PRESETS. PracticePage owns the setter bundle and the build. No
// engine, no filter logic, no persistence, no MI here.
//
// QP-CARDS-1 (owner, 9 Dec: "the cards are still not clickable"): a tap on a card STARTS that
// set — the same `onStart(key)` the Start button sends for the selected card — so the card is
// never a silent select whose Start sits below the fold. One start per tap: a latch drops the
// second tap of a double tap. "Start practising" stays for the keyboard / Customise path.
//
// ONE responsive component — the 2-col grid becomes a mobile swipe carousel purely in CSS
// (QP_ENTRY_CSS @media 640px), no useIsDesktop. Class-driven styling (§7): every value
// string below is a REAL PracticeControls.tsx filter value ("1" | "23" | "5" | "4" |
// "all" | "case" ...), verified against its MARKS/STYLE/SOURCE/DIFFICULTY options and the
// STYLE_COMPAT / DIFF_COMPAT_BY_MARKS matrices — never an invented mode.

import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { DifficultyChoice } from "./practiceQuestionBuilder";
import { conceptSetClick } from "../../lib/desktop/conceptSetPath";
import { PAPER_DESIGN } from "../../config/syllabus2026-27";
import {
  WEAK_AREAS_ELSEWHERE_COPY,
  WEAK_AREAS_LOCKED_COPY,
  type WeakAreasCard,
  type WeakAreasOpen,
} from "./weakAreasCard";

/** The committed-filter bundle a preset applies. Every field is a real PracticeControls
 *  value. `committedDifficulty` is intentionally "all" on every preset: the coarse
 *  single-select cannot express a 2-level band (Easy-Medium / Medium-Hard), and an exact
 *  match risks starving a thin topic bank — the MARKS bucket already carries the band
 *  (DIFF_COMPAT_BY_MARKS: "1"->Easy/Medium, "4" & "5"->Medium/Hard). `engineDifficulty`
 *  stays "All" so the adaptive draw / board blueprint keeps a healthy, board-shaped mix. */
export interface QpPresetFilters {
  /** committed marks token — single bucket or comma SET ("23,5"). */
  marks: string;
  /** committed style — "all" | "proof" | "ar" | "hots" | "case" | "cbq". */
  style: string;
  /** committed source — "all" | "pyq" | "ncert" | "others". */
  source: string;
  /** committed (client) difficulty — "all" on every preset (see interface note). */
  committedDifficulty: string;
  /** engine difficulty — "All" on every preset (keeps the adaptive / blueprint mix). */
  engineDifficulty: DifficultyChoice;
  /** how many questions the set commits to. */
  count: number;
}

export interface QpPresetConfig {
  key: string;
  label: string;
  icon: string;
  accentClass: string; // qp-quick | qp-board | qp-comp | qp-high
  desc: string;
  chips: Array<{ text: string; accent?: boolean }>;
  cbse: string;
  startNote: string;
  /** Absent on the gated "My weak areas" card (no build). */
  filters?: QpPresetFilters;
  /** Always-gated card (the 5th, [FU-QP-WEAK-AREAS-PRESET] stays gated). */
  gated?: boolean;
}

/**
 * Owner ruling 5 (2026-10-05): a paper-share claim must cite the 2026-27 curriculum PDF's
 * own typology, or be removed. The numbers are READ from the one reference
 * (src/config/syllabus2026-27.ts PAPER_DESIGN) — Maths Standard p8 (applying +
 * analysing/evaluating/creating), Science p9 (application + formulate/analyse/evaluate/
 * create) — never a hand-typed "half the paper".
 */
const COMPETENCY_CBSE_LINE = (() => {
  const m = PAPER_DESIGN.maths.standard041;
  const s = PAPER_DESIGN.science;
  const mathsPct = m.applying.pct + m.analysingEvaluatingCreating.pct;
  const sciencePct = s.application + s.formulateAnalyzeEvaluateCreate;
  return (
    `CBSE's 2026-27 syllabus puts ${mathsPct}% of Maths marks (p${m.page}) and ` +
    `${sciencePct}% of Science marks (p${s.page}) on applying and analysing.`
  );
})();

/**
 * The four live presets + the gated 5th. Each `filters` bundle maps to REAL
 * PracticeControls.tsx value strings (verified vs its option arrays + compat matrices):
 *
 *  · Quick drill — marks "1" (Section A, the objective MCQ+AR one-markers). style "all":
 *    there is no "MCQ"/"objective" STYLE value, and the 1-mark bucket IS the objective
 *    tier (STYLE_COMPAT["1"] = {all, ar}). difficulty "all" == Easy-Medium here, because
 *    DIFF_COMPAT_BY_MARKS["1"] = {Easy, Medium} (a 1-mark set has no Hard to admit).
 *  · Board mix (default) — marks "all" triggers PracticePage's board blueprint fan-out
 *    (A30/B20/C20/D20/E10 — LazyTopper's section mix; it makes NO paper-share claim). engine "All"
 *    keeps the real paper's difficulty spread; a Medium-exact filter would GUT the
 *    blueprint by dropping the Easy Section-A and Hard Section-D items.
 *  · Competency — CBQ-1 PR-1 (ruling 2, closes FU-CBQ-CHOOSER-ALL-MARKS): marks "all" +
 *    style "cbq" — the topic's competency-based questions (CBQs) of EVERY mark value, as
 *    the one classifier `isCbq` (src/lib/cbq/cbqClassification.ts) decides. CBSE: a CBQ
 *    can be 1, 2, 3, 4 or 5 marks (Circular Acad-30/2024). It replaced marks "4" + style
 *    "case" (Section-E case studies only). PracticePage serves a "cbq" set from the
 *    topic's CBQ pool, interleaved by mark. Gated per topic: 0 CBQs → "coming soon".
 *  · High-marks — marks "23,5" (the comma SET: 2-3-mark short + 5-mark long — the
 *    descriptive questions). style "all": there is no "long-answer" STYLE value; the 5+23
 *    buckets carry the descriptive character (STYLE_COMPAT of both admits {all,proof,hots}).
 */
export const QP_PRESETS: QpPresetConfig[] = [
  {
    key: "quick",
    label: "Quick drill",
    icon: "⚡",
    accentClass: "qp-quick",
    desc: "Five fast one-markers to warm up and build momentum.",
    chips: [{ text: "5 questions", accent: true }, { text: "1 mark" }, { text: "Objective" }],
    cbse: "Section A one-markers — the easiest marks to secure.",
    startNote: "Quick drill · 5 one-mark questions",
    filters: { marks: "1", style: "all", source: "all", committedDifficulty: "all", engineDifficulty: "All", count: 5 },
  },
  {
    key: "board",
    label: "Board mix",
    icon: "📋",
    accentClass: "qp-board",
    desc: "A realistic cross-section — objective, competency and long-answer, in the proportion the real paper uses.",
    chips: [{ text: "8 questions", accent: true }, { text: "Mixed marks" }, { text: "Includes competency", accent: true }],
    cbse: "Mirrors the actual board blueprint — competency, objective and descriptive in the real proportion.",
    startNote: "Board mix · 8 questions across all tiers",
    filters: { marks: "all", style: "all", source: "all", committedDifficulty: "all", engineDifficulty: "All", count: 8 },
  },
  {
    key: "comp",
    label: "Competency",
    icon: "🧩",
    accentClass: "qp-comp",
    desc: "Competency-based questions (CBQs) — applying ideas to real-life, data and case contexts, at every mark value.",
    chips: [{ text: "CBQs only", accent: true }, { text: "All marks" }, { text: "5 questions" }],
    cbse: COMPETENCY_CBSE_LINE,
    startNote: "Competency · 5 CBQs, mixed marks",
    filters: { marks: "all", style: "cbq", source: "all", committedDifficulty: "all", engineDifficulty: "All", count: 5 },
  },
  {
    key: "high",
    label: "High-marks",
    icon: "🎯",
    accentClass: "qp-high",
    desc: "Heavier short- and long-answer questions — where method and presentation marks are won or lost.",
    chips: [{ text: "4 questions", accent: true }, { text: "2-3 & 5 marks" }, { text: "Descriptive" }],
    cbse: "Short and long answers — step-wise marking rewards clear method.",
    startNote: "High-marks · 4 descriptive questions",
    filters: { marks: "23,5", style: "all", source: "all", committedDifficulty: "all", engineDifficulty: "All", count: 4 },
  },
  {
    key: "weak",
    label: "My weak areas",
    icon: "📊",
    accentClass: "qp-comp",
    desc: "Questions targeted at the concepts you've been losing marks on.",
    chips: [{ text: "Personalised" }],
    cbse: WEAK_AREAS_LOCKED_COPY,
    startNote: "",
    gated: true,
  },
];

const marksWord = (n: number): string => `${n} mark${n === 1 ? "" : "s"}`;

export interface QuickPracticePresetsProps {
  presets: QpPresetConfig[];
  selectedKey: string;
  onSelect: (key: string) => void;
  /** false → the Competency card renders gated ("coming soon for this chapter"). */
  competencyAvailable: boolean;
  /** Start a set: a card tap passes its own key; the Start button passes none (the selected one). */
  onStart: (presetKey?: string) => void;
  onCustomise: () => void;
  timerEnabled: boolean;
  onToggleTimer: () => void;
  /** MI-HOME-SYNC (B) — the "My weak areas" card state (absent → locked). */
  weakAreas?: WeakAreasCard;
}

/** WEAK-AREA-DIRECT: the live card's Link. Its click resolves the concept's EXACT set (lazy bank
 *  index) and navigates; `to` is the honest fallback. Its own component so useNavigate is only
 *  called where a Link (and so a router) already is. QP-CARDS-1: `claim` is the picker's
 *  one-start latch — a second tap while the first is resolving is dropped (one navigation). */
function WeakAreasLink({
  open,
  claim,
  ...props
}: ComponentProps<typeof Link> & { open?: WeakAreasOpen; claim: () => boolean }) {
  const navigate = useNavigate();
  const go = open ? conceptSetClick(navigate, open.paper, open.concept, open.ctx) : null;
  return (
    <Link
      {...props}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab: the href
        if (!claim()) {
          e.preventDefault();
          return;
        }
        go?.(e);
      }}
    />
  );
}

/** How long the one-start latch holds. Long enough to swallow a double tap; short enough that a
 *  start the page refused (it never left the picker) does not leave the cards dead. */
const START_LATCH_MS = 1200;

export function QuickPracticePresets({
  presets: allPresets,
  selectedKey,
  onSelect,
  competencyAvailable,
  onStart,
  onCustomise,
  timerEnabled,
  onToggleTimer,
  weakAreas = { kind: "locked" },
}: QuickPracticePresetsProps) {
  const presets = weakAreas.kind === "hidden" ? allPresets.filter((p) => p.key !== "weak") : allPresets;
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeDot, setActiveDot] = useState(0);

  // Track the active carousel dot on mobile. No-op on desktop (the scroller doesn't
  // overflow and the dots are display:none via @media) — presentation-only.
  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || presets.length === 0) return;
    const idx = Math.round(el.scrollLeft / (el.scrollWidth / presets.length));
    setActiveDot(Math.max(0, Math.min(presets.length - 1, idx)));
  }, [presets.length]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // QP-CARDS-1 — one start per tap. The first start claims the latch; anything inside the window
  // (the second tap of a double tap, a key repeat) is dropped. Released on a timer and on unmount.
  const latchRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (latchRef.current !== null) window.clearTimeout(latchRef.current);
    },
    [],
  );
  const claimStart = useCallback((): boolean => {
    if (latchRef.current !== null) return false;
    latchRef.current = window.setTimeout(() => {
      latchRef.current = null;
    }, START_LATCH_MS);
    return true;
  }, []);
  const start = (presetKey?: string) => {
    if (!claimStart()) return;
    if (presetKey) onSelect(presetKey);
    onStart(presetKey);
  };

  const selected = presets.find((p) => p.key === selectedKey && !p.gated);
  const isGated = (p: QpPresetConfig) =>
    Boolean(p.gated) || (p.key === "comp" && !competencyAvailable);

  return (
    <section className="qp-entry" aria-label="Choose a practice set">
      <div className="qp-eyebrow">Quick Practice</div>
      <h2 className="qp-title">What shall we practise?</h2>
      <p className="qp-lede">
        Pick a set and start — or customise the details yourself. Each set reshuffles, so you
        never get the same questions twice.
      </p>

      <div className="qp-presets" ref={scrollerRef}>
        {presets.map((p) => {
          if (p.key === "weak" && weakAreas.kind === "live") {
            // MI-HOME-SYNC (B) — LIVE: Me's own concept-row Practise href for the top concept.
            // WEAK-AREA-DIRECT: the click resolves the concept's EXACT set (lazy bank index).
            const [top, ...rest] = weakAreas.concepts;
            return (
              <WeakAreasLink
                key={p.key}
                to={weakAreas.href}
                open={weakAreas.open}
                claim={claimStart}
                className={`qp-preset ${p.accentClass}`}
                data-testid="qp-weak-live"
                aria-label={`${p.label}: start a set on ${top.label}`}
              >
                <div className="qp-p-top">
                  <div className="qp-p-ic" aria-hidden="true">{p.icon}</div>
                  <div className="qp-p-name">{p.label}</div>
                </div>
                <p className="qp-p-desc" data-testid="qp-weak-top">
                  A set on {top.label} — {marksWord(top.lost)} lost there in the last month.
                </p>
                <div className="qp-p-meta">
                  <span className="qp-chip a">Personalised</span>
                  {rest.slice(0, 2).map((c) => (
                    <span key={c.label} className="qp-chip">{c.label} · {marksWord(c.lost)}</span>
                  ))}
                </div>
                <div className="qp-cbse">
                  One concept per set: your top one, from Me / Progress.
                </div>
                <span className="qp-p-go" aria-hidden="true">Start →</span>
              </WeakAreasLink>
            );
          }
          if (p.key === "weak" && weakAreas.kind === "elsewhere") {
            // QP-CARDS-1 — every named weak concept is in another chapter: the card does not start
            // a set here (it would leave the chapter the student chose). It says why, and the
            // switch link opens that concept's own set in its own chapter.
            const c = weakAreas.concept;
            return (
              <div
                key={p.key}
                className={`qp-preset ${p.accentClass} gated qp-weak-off`}
                data-testid="qp-weak-elsewhere"
              >
                <span className="qp-soon-tag">{WEAK_AREAS_ELSEWHERE_COPY}</span>
                <div className="qp-p-top">
                  <div className="qp-p-ic" aria-hidden="true">{p.icon}</div>
                  <div className="qp-p-name">{p.label}</div>
                </div>
                <p className="qp-p-desc" data-testid="qp-weak-reason">
                  Your top weak area is {c.label} ({marksWord(c.lost)} lost in the last month)
                  {weakAreas.chapterName
                    ? ` — it is in ${weakAreas.chapterName}, not this chapter.`
                    : " — it is not part of this chapter."}
                </p>
                <WeakAreasLink
                  to={weakAreas.href}
                  open={weakAreas.open}
                  claim={claimStart}
                  className="qp-weak-switch"
                  data-testid="qp-weak-switch"
                >
                  {weakAreas.chapterName ? `Practise it in ${weakAreas.chapterName} →` : "Practise it →"}
                </WeakAreasLink>
              </div>
            );
          }
          const gated = isGated(p);
          const selectedNow = !gated && p.key === selectedKey;
          const compComingSoon = p.key === "comp" && !competencyAvailable;
          return (
            <button
              type="button"
              key={p.key}
              className={`qp-preset ${p.accentClass}${gated ? " gated" : ""}${selectedNow ? " sel" : ""}`}
              aria-disabled={gated}
              disabled={gated}
              aria-label={gated ? undefined : `${p.label}: start this set`}
              onClick={() => { if (!gated) start(p.key); }}
            >
              {selectedNow && <span className="qp-sel-check" aria-hidden="true">✓</span>}
              {p.gated && p.key !== "weak" && <span className="qp-soon-tag">Soon</span>}
              {compComingSoon && <span className="qp-soon-tag">Soon</span>}
              <div className="qp-p-top">
                <div className="qp-p-ic" aria-hidden="true">{p.icon}</div>
                <div className="qp-p-name">{p.label}</div>
              </div>
              <p className="qp-p-desc">
                {compComingSoon
                  ? "Competency questions coming soon for this chapter."
                  : p.desc}
              </p>
              {!compComingSoon && (
                <div className="qp-p-meta">
                  {p.chips.map((c, i) => (
                    <span key={i} className={`qp-chip${c.accent ? " a" : ""}`}>{c.text}</span>
                  ))}
                </div>
              )}
              <div className="qp-cbse">{p.cbse}</div>
              {!gated && <span className="qp-p-go" aria-hidden="true">Start →</span>}
            </button>
          );
        })}
      </div>

      <div className="qp-dots" aria-hidden="true">
        {presets.map((_, i) => (
          <div key={i} className={`qp-dot${i === activeDot ? " on" : ""}`} />
        ))}
      </div>
      <div className="qp-swipe-hint" aria-hidden="true">← swipe to see all sets →</div>

      <div className="qp-optrow">
        <button type="button" className="qp-customise" onClick={onCustomise}>
          ⚙ Customise <span className="qp-cv">— set the details yourself</span>
        </button>
        <button
          type="button"
          className="qp-timer-toggle"
          aria-pressed={timerEnabled}
          onClick={onToggleTimer}
        >
          <span className={`qp-switch${timerEnabled ? " on" : ""}`} aria-hidden="true" />
          Timer <span className="qp-timer-muted">(optional)</span>
        </button>
      </div>

      <div className="qp-start">
        <button type="button" className="qp-start-btn" onClick={() => start()}>
          Start practising →
        </button>
        {selected?.startNote && <span className="qp-start-note">{selected.startNote}</span>}
      </div>
    </section>
  );
}

export default QuickPracticePresets;
