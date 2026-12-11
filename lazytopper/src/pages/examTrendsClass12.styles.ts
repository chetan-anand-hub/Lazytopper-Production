// src/pages/examTrendsClass12.styles.ts
//
// Stylesheet for the Class 12 Maths Exam Trends page (C12-TRENDS-PAGE-1).
//
// The `lt-et-*` rules are a VERBATIM copy of the STYLES block in ExamTrendsRanked.tsx (brand look unchanged),
// with its theme tokens. They are copied rather than imported because ExamTrendsRanked.tsx does not export them
// and this lane may not change that file (Class 10 output must stay byte-identical). If the Class 10 look is
// ever retuned, re-copy this block. Additions at the end (`lt-et-w-*` bar widths, `lt-et-note*`, `lt-et-basis`)
// are Class 12 only; the bar widths exist so the marks bar needs no inline style object.

const PRIMARY_GREEN = "hsl(152, 55%, 45%)";
const PRIMARY_GREEN_DEEP = "hsl(152, 60%, 38%)";
const TEXT_FG = "hsl(220, 25%, 12%)";
const TEXT_MUTED = "hsl(220, 15%, 42%)";
const TEXT_TERTIARY = "hsl(220, 14%, 55%)";
const BORDER = "hsl(220, 18%, 90%)";
const CARD_BG = "#ffffff";
const CAUTION_FG = "hsl(35, 75%, 32%)";
const CAUTION_BG = "hsl(43, 90%, 95%)";
const CAUTION_LINE = "hsl(40, 60%, 84%)";
const FONT_DISPLAY =
  '"Fraunces", "Source Serif Pro", Georgia, "Times New Roman", serif';
const FONT_BODY =
  '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

const EXAM_TRENDS_BASE_STYLES = `
.lt-et {
  --fg: ${TEXT_FG};
  --muted: ${TEXT_MUTED};
  --tert: ${TEXT_TERTIARY};
  --border: ${BORDER};
  --card: ${CARD_BG};
  --caution-fg: ${CAUTION_FG};
  --caution-bg: ${CAUTION_BG};
  --caution-line: ${CAUTION_LINE};
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  padding: 24px 16px 64px;
  box-sizing: border-box;
  font-family: ${FONT_BODY};
  color: var(--fg);
  min-width: 0;
}
.lt-et *, .lt-et *::before, .lt-et *::after { box-sizing: border-box; }

/* ── Hero — green→blue→violet wash previewing the three bands ─────────── */
.lt-et-hero {
  position: relative;
  overflow: hidden;
  background: linear-gradient(118deg, hsl(152,50%,96%), hsl(205,70%,96%) 52%, hsl(255,60%,96.5%));
  border: 1px solid hsl(152,42%,85%);
  border-radius: 18px;
  padding: 20px 22px;
  margin-bottom: 16px;
  box-shadow: 0 3px 14px -8px hsla(200,40%,35%,.3);
}
.lt-et-cred {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: var(--card);
  border: 1px solid hsl(152,42%,85%);
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 11px;
  font-weight: 750;
  color: hsl(152,60%,34%);
  margin-bottom: 10px;
}
.lt-et-hero h1 {
  font-family: ${FONT_DISPLAY};
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -0.015em;
  margin: 0 0 5px;
  line-height: 1.2;
}
.lt-et-hero p {
  margin: 0;
  max-width: 60ch;
  font-size: 13px;
  line-height: 1.6;
  color: hsl(220,20%,32%);
}
/* CBSE-PAGE-1 — the one contextual link out to the CBSE 2027 page. */
.lt-et-cbse {
  display: inline-block;
  margin-top: 9px;
  font-size: 12.5px;
  font-weight: 600;
  color: hsl(152, 60%, 28%);
  text-decoration: none;
}
.lt-et-cbse:hover { text-decoration: underline; }

/* ── Filters ──────────────────────────────────────────────────────────── */
.lt-et-filters {
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 15px;
}
.lt-et-seg {
  display: inline-flex;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 13px;
  padding: 3px;
  gap: 2px;
  box-shadow: 0 2px 8px -5px hsla(220,30%,40%,.3);
}
.lt-et-seg button {
  appearance: none;
  border: 0;
  background: transparent;
  border-radius: 10px;
  padding: 9px 18px;
  font-family: ${FONT_BODY};
  font-size: 13px;
  font-weight: 650;
  color: var(--muted);
  cursor: pointer;
  transition: background 150ms ease, color 150ms ease;
}
.lt-et-seg button[aria-pressed="true"] {
  background: linear-gradient(140deg, ${PRIMARY_GREEN}, hsl(152,60%,34%));
  color: #fff;
  box-shadow: 0 4px 12px -4px hsla(152,55%,30%,.6);
}
.lt-et-chip {
  appearance: none;
  border: 1px solid hsl(205,60%,84%);
  background: var(--card);
  border-radius: 999px;
  padding: 7px 13px;
  font-family: ${FONT_BODY};
  font-size: 12px;
  font-weight: 650;
  color: hsl(205,72%,36%);
  cursor: pointer;
  transition: background 150ms ease;
}
.lt-et-chip[aria-pressed="true"] { background: hsl(205,70%,96%); }
.lt-et-chip:disabled { opacity: .5; cursor: not-allowed; }

/* ── Band — the accent is a border-left, NOT a clipped spine element. That
      is precisely what lets us drop overflow:hidden, which would clip the
      ⋯ popover (§5 cause 1). ─────────────────────────────────────────── */
.lt-et-band {
  position: relative;
  border-radius: 18px;
  border: 1px solid var(--a-line);
  border-left: 5px solid var(--a);
  background: linear-gradient(175deg, var(--a-tint), var(--card) 34%);
  margin-bottom: 14px;
  box-shadow: 0 3px 12px -7px hsla(220,30%,40%,.22);
}
.lt-et-band--must-crack {
  --a: ${PRIMARY_GREEN};
  --a-tint: hsl(152,50%,96%);
  --a-line: hsl(152,42%,85%);
  --a-deep: hsl(152,60%,34%);
  --a-card-line: hsl(152,35%,90%);
  --a-shadow: hsla(152,55%,30%,.55);
  --a-bar: hsl(152,60%,58%);
}
.lt-et-band--high-roi {
  --a: hsl(205,70%,52%);
  --a-tint: hsl(205,70%,96%);
  --a-line: hsl(205,60%,84%);
  --a-deep: hsl(205,72%,36%);
  --a-card-line: hsl(205,45%,91%);
  --a-shadow: hsla(205,70%,32%,.5);
  --a-bar: hsl(205,72%,64%);
}
.lt-et-band--good-to-do {
  --a: hsl(255,50%,58%);
  --a-tint: hsl(255,60%,96.5%);
  --a-line: hsl(255,50%,87%);
  --a-deep: hsl(255,45%,45%);
  --a-card-line: hsl(255,35%,92%);
  --a-shadow: hsla(255,45%,40%,.5);
  --a-bar: hsl(255,58%,70%);
}
.lt-et-bandhead {
  appearance: none;
  width: 100%;
  text-align: left;
  background: transparent;
  border: 0;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 16px 18px;
  cursor: pointer;
  min-width: 0;
  font-family: ${FONT_BODY};
  border-radius: 13px;
}
.lt-et-bandnum {
  width: 34px;
  height: 34px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  flex: none;
  color: #fff;
  font-family: ${FONT_DISPLAY};
  font-weight: 800;
  font-size: 15px;
  background: linear-gradient(140deg, var(--a), var(--a-deep));
  box-shadow: 0 4px 11px -4px var(--a-shadow);
}
.lt-et-bandtxt { flex: 1; min-width: 0; }
.lt-et-bandtitle {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
  font-family: ${FONT_DISPLAY};
  font-weight: 700;
  font-size: 16.5px;
  letter-spacing: -0.015em;
  color: var(--fg);
  min-width: 0;
}
.lt-et-bandcount {
  font-family: ${FONT_BODY};
  font-size: 10.5px;
  font-weight: 750;
  border-radius: 999px;
  padding: 3px 10px;
  white-space: nowrap;
  background: var(--card);
  color: var(--a-deep);
  border: 1px solid var(--a-line);
}
.lt-et-banddef {
  display: block;
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--muted);
  min-width: 0;
}
.lt-et-bandchev { flex: none; display: inline-flex; color: var(--a-deep); }
.lt-et-rows { display: grid; gap: 10px; padding: 0 12px 12px; min-width: 0; }

/* ── Topic card ───────────────────────────────────────────────────────── */
.lt-et-card {
  position: relative;
  background: var(--card);
  border: 1px solid var(--a-card-line);
  border-radius: 15px;
  padding: 14px 15px;
  min-width: 0;
  box-shadow: 0 2px 8px -5px hsla(220,30%,40%,.18);
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease, background 160ms ease;
}
.lt-et-card:hover {
  border-color: var(--a);
  box-shadow: 0 11px 24px -13px var(--a-shadow);
  transform: translateY(-2px);
}
.lt-et-card.is-selected { background: var(--a-tint); border-color: var(--a); }
/* The card with an open menu must out-stack its siblings, or the popover
   slides underneath the next card. */
.lt-et-card.is-menuopen { z-index: 40; }
.lt-et-cardtop { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.lt-et-cardmain { flex: 1; min-width: 0; }
.lt-et-name {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
.lt-et-title {
  font-family: ${FONT_DISPLAY};
  font-size: 15px;
  font-weight: 700;
  color: var(--fg);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lt-et-tier {
  flex: none;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: .05em;
  border-radius: 999px;
  padding: 3px 9px;
  white-space: nowrap;
  border: 1px solid transparent;
}
/* Semantic mapping unchanged — only "low" moves off grey onto the band violet. */
.lt-et-tier--high { background: hsl(152,55%,94%); color: hsl(152,60%,30%); border-color: hsl(152,45%,86%); }
.lt-et-tier--medium { background: hsl(43,90%,93%); color: ${CAUTION_FG}; border-color: hsl(40,60%,84%); }
.lt-et-tier--low { background: hsl(255,55%,96%); color: hsl(255,45%,45%); border-color: hsl(255,50%,87%); }
.lt-et-hpq {
  flex: none;
  font-size: 9.5px;
  font-weight: 750;
  border-radius: 999px;
  padding: 3px 9px;
  white-space: nowrap;
  background: var(--card);
  color: var(--a-deep);
  border: 1px solid var(--a-line);
}
/* The chapter blurb — real catalogue content. Restyled, never removed: silence
   in a spec is not authorisation to delete rendered content. Single-line
   ellipsis exactly as trunk rendered it. */
.lt-et-blurb {
  margin-top: 4px;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--tert);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lt-et-weight { margin-top: 10px; display: flex; align-items: center; gap: 10px; min-width: 0; }
.lt-et-bar {
  flex: 1;
  min-width: 0;
  max-width: 220px;
  height: 8px;
  border-radius: 999px;
  background: hsl(220,16%,94%);
  overflow: hidden;
}
.lt-et-barfill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--a-bar), var(--a-deep));
}
.lt-et-marks {
  flex: none;
  font-size: 11px;
  font-weight: 750;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.lt-et-expect {
  margin-top: 11px;
  display: flex;
  gap: 9px;
  align-items: flex-start;
  border-radius: 12px;
  padding: 10px 12px;
  min-width: 0;
  background: var(--a-tint);
  border: 1px solid var(--a-line);
}
.lt-et-expect-lb {
  flex: none;
  margin-top: 2px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--a-deep);
}
.lt-et-expect-tx { min-width: 0; font-size: 12px; line-height: 1.5; color: hsl(220,22%,26%); }
.lt-et-caution {
  margin-top: 9px;
  display: flex;
  gap: 7px;
  align-items: flex-start;
  background: var(--caution-bg);
  border: 1px solid var(--caution-line);
  border-radius: 11px;
  padding: 8px 11px;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--caution-fg);
  min-width: 0;
}
.lt-et-caution svg { flex: none; margin-top: 1px; }

/* ── Actions ──────────────────────────────────────────────────────────── */
.lt-et-actions { display: flex; align-items: center; gap: 7px; flex: none; }
.lt-et-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 11px;
  padding: 9px 16px;
  font-family: ${FONT_BODY};
  font-size: 12.5px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  border: 1px solid transparent;
  text-decoration: none;
  transition: filter 150ms ease, border-color 150ms ease, color 150ms ease, background 150ms ease;
}
.lt-et-btn--primary {
  background: linear-gradient(140deg, var(--a), var(--a-deep));
  color: #fff;
  box-shadow: 0 4px 12px -4px var(--a-shadow);
}
.lt-et-btn--primary:hover { filter: brightness(1.08); }
.lt-et-btn--ghost {
  background: var(--card);
  border-color: var(--border);
  color: var(--muted);
  padding: 9px 12px;
}
.lt-et-btn--ghost:hover { border-color: var(--a); color: var(--a-deep); }
.lt-et-btn--ghost[aria-pressed="true"] {
  border-color: var(--a);
  color: var(--a-deep);
  background: var(--a-tint);
}

/* ── The ⋯ popover — anchored to ITS OWN button (§5 cause 2) ──────────── */
.lt-et-mwrap { position: relative; flex: none; display: inline-flex; }
.lt-et-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 210px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 18px 42px -14px hsla(220,40%,20%,.45);
  padding: 6px;
  z-index: 60;
}
.lt-et-menu.is-up { top: auto; bottom: calc(100% + 6px); }
.lt-et-menu button {
  appearance: none;
  display: flex;
  width: 100%;
  align-items: center;
  gap: 10px;
  border: 0;
  background: transparent;
  border-radius: 10px;
  padding: 10px 12px;
  font-family: ${FONT_BODY};
  font-size: 12.5px;
  font-weight: 600;
  color: var(--fg);
  text-align: left;
  cursor: pointer;
}
.lt-et-menu button:hover { background: var(--a-tint); color: var(--a-deep); }

/* ── Selected tray ────────────────────────────────────────────────────── */
.lt-et-tray {
  --a: ${PRIMARY_GREEN};
  --a-deep: ${PRIMARY_GREEN_DEEP};
  --a-tint: hsl(152,50%,96%);
  --a-shadow: hsla(152,55%,30%,.6);
  background: linear-gradient(160deg, var(--card), hsl(152,50%,96%));
  border: 1px solid hsl(152,42%,85%);
  border-radius: 18px;
  padding: 15px 17px;
  margin-bottom: 16px;
  box-shadow: 0 6px 20px -14px hsla(220,40%,25%,.4);
  min-width: 0;
}
.lt-et-tray-h {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: hsl(152,60%,34%);
  margin-bottom: 5px;
}
.lt-et-tray-n {
  font-family: ${FONT_DISPLAY};
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  margin-bottom: 12px;
  color: var(--fg);
}
.lt-et-tray-a { display: flex; gap: 8px; flex-wrap: wrap; }

.lt-et-empty {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 28px;
  text-align: center;
  color: var(--muted);
  font-size: 14px;
}
/* ── All chapters — a compact, VISIBLE directory of every chapter ─────── */
/* SEO-ALLCHAPTERS-RESTYLE-1 — styled as a page footer, not a fourth card: a hairline
   rule and space above, quiet type below the bands. Every link stays VISIBLE and
   AA-contrast — receding is allowed, hiding is not.
   SEO-ALLCHAPTERS-RESTYLE-2 — links rest in muted grey (green only on hover/focus),
   11px is the FLOOR for legibility, and the visible title is gone: the <nav> is
   named by aria-label, and MATHS / SCIENCE carry the visible labelling. */
.lt-et-all {
  margin-top: 40px;
  padding: 16px 2px 0;
  border-top: 1px solid var(--border);
}
.lt-et-all-group {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 10px;
  margin: 6px 0 0;
}
.lt-et-all-subject {
  margin: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--muted);
}
.lt-et-all-list {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 11px;
  line-height: 1.6;
}
.lt-et-all-list a { color: var(--muted); text-decoration: none; }
.lt-et-all-list a:hover,
.lt-et-all-list a:focus-visible { color: hsl(152,60%,30%); text-decoration: underline; }
.lt-et-all-list .lt-et-all-notes { margin-left: 4px; opacity: 0.85; }
.lt-et-notes {
  align-self: center;
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  text-decoration: none;
}
.lt-et-notes:hover,
.lt-et-notes:focus-visible { color: hsl(152,60%,30%); text-decoration: underline; }

.lt-et-foot {
  margin-top: 18px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--tert);
  text-align: center;
  padding: 0 10px;
}

/* ── Responsive — ONE component at every width, no breakpoint file-swap ─ */
@media (max-width: 640px) {
  .lt-et { padding: 16px 13px 56px; }
  .lt-et-hero { padding: 15px 14px; margin-bottom: 13px; }
  .lt-et-hero h1 { font-size: 20px; }
  .lt-et-hero p { font-size: 12.5px; }
  .lt-et-band { margin-bottom: 11px; }
  .lt-et-bandhead { padding: 12px 13px; gap: 10px; }
  .lt-et-bandnum { width: 30px; height: 30px; font-size: 13.5px; border-radius: 10px; }
  .lt-et-rows { padding: 0 9px 9px; gap: 8px; }
}
@media (max-width: 540px) {
  /* The action row wraps beneath the content; Learn stretches so the primary
     action stays thumb-sized. Never shrink it. */
  .lt-et-cardtop { flex-wrap: wrap; }
  .lt-et-actions { width: 100%; margin-top: 10px; }
  .lt-et-actions .lt-et-btn--primary { flex: 1; }
  .lt-et-menu { min-width: 186px; }
  /* NCERT-ENTRY-1 — the row now carries a 4th action (NCERT). Tighter gaps, and Learn may give up
     its spare width (min-width:0) so the ⋯ button stays inside the card down to 360px. Learn keeps
     its height and stays the widest control. */
  .lt-et-actions { gap: 5px; }
  .lt-et-actions .lt-et-btn--primary { min-width: 0; padding-left: 10px; padding-right: 10px; }
  .lt-et-actions .lt-et-notes { padding: 0 4px; }
}
@media (max-width: 520px) {
  .lt-et-card { padding: 11px 12px; border-radius: 13px; }
  .lt-et-title { font-size: 13.5px; }
  .lt-et-bandtitle { font-size: 14.5px; gap: 7px; }
  .lt-et-banddef { font-size: 11px; margin-top: 2px; }
  .lt-et-name { gap: 6px; }
  .lt-et-blurb { font-size: 11px; margin-top: 3px; }
  .lt-et-tier, .lt-et-hpq { font-size: 9px; padding: 2px 7px; }
  .lt-et-weight { margin-top: 8px; gap: 8px; }
  .lt-et-bar { height: 5px; }
  .lt-et-marks { font-size: 10px; }
  .lt-et-expect { margin-top: 9px; padding: 8px 10px; gap: 7px; border-radius: 10px; }
  .lt-et-expect-tx {
    font-size: 11px;
    line-height: 1.45;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .lt-et-caution { font-size: 10.5px; padding: 7px 9px; margin-top: 8px; border-radius: 9px; }
  .lt-et-btn { padding: 9px 14px; font-size: 12px; }
  .lt-et-tray-a { flex-direction: column; }
  .lt-et-tray-a .lt-et-btn { width: 100%; }
}
`;

// Marks-bar widths in 1% steps: a class per width, so the bar needs no inline style (CLAUDE.md section 7).
const BAR_WIDTHS = Array.from({ length: 101 }, (_, i) => `.lt-et-w-${i} { width: ${i}%; }`).join("\n");

const CLASS12_ADDITIONS = `
.lt-et-basis {
  margin: 0 0 14px; padding: 12px 14px; border-radius: 12px;
  background: ${CARD_BG}; border: 1px solid ${BORDER};
  font-family: ${FONT_BODY}; font-size: 12.5px; line-height: 1.55; color: ${TEXT_MUTED};
}
.lt-et-basis strong { color: ${TEXT_FG}; }
.lt-et-basis p { margin: 0 0 6px; }
.lt-et-basis p:last-child { margin-bottom: 0; }
.lt-et-evidence {
  margin-top: 6px; font-family: ${FONT_BODY}; font-size: 12px; line-height: 1.5; color: ${TEXT_MUTED};
}
.lt-et-unit {
  margin-top: 2px; font-family: ${FONT_BODY}; font-size: 11.5px; color: ${TEXT_TERTIARY};
}
.lt-et-note {
  margin-top: 8px; padding: 8px 10px; border-radius: 10px; font-family: ${FONT_BODY};
  font-size: 12px; line-height: 1.5; color: ${CAUTION_FG}; background: ${CAUTION_BG}; border: 1px solid ${CAUTION_LINE};
}
.lt-et-within { margin-top: 8px; font-family: ${FONT_BODY}; font-size: 12px; color: ${TEXT_MUTED}; }
.lt-et-within summary { cursor: pointer; color: ${TEXT_FG}; font-weight: 600; }
.lt-et-within ul { margin: 6px 0 0; padding-left: 18px; }
.lt-et-within li { margin: 2px 0; }
.lt-et-chev { transition: transform 180ms ease; }
.lt-et-chev.is-open { transform: rotate(90deg); }
.lt-et-actions-slot { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
/* C12 S2 review: Class 12 chapter summaries are full sentences ("In the current paper pattern, a paper has on average
   ..."), so they wrap instead of ending in an ellipsis at 360px. */
.lt-et-blurb { white-space: normal; overflow: visible; text-overflow: clip; }
/* C12 parity: Class 12 pages outside a priority band (picker, homes, coming-soon) use the Must-crack green as their
   accent, so the Class 10 primary button and ghost hover read as on Exam Trends. */
.lt-c12-accent {
  --a: ${PRIMARY_GREEN};
  --a-deep: hsl(152,60%,34%);
  --a-shadow: hsla(152,55%,30%,.55);
}
/* C12 parity: the subject toggle carries four subjects (Class 10's carries two), so at 360px it scrolls sideways
   inside its own pill instead of running off the screen. */
.lt-c12-seg { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.lt-c12-seg::-webkit-scrollbar { display: none; }
.lt-c12-seg button { flex-shrink: 0; }
/* C12 parity: the paper switch (lt-ss, the Class 10 /packs radiogroup) sits in the page's toolbar row. */
.lt-et .lt-ss { margin: 12px 0 14px; max-width: 520px; }
${BAR_WIDTHS}
`;

/**
 * C12 parity: the Class 10 segmented radiogroup (SubjectSwitch on /packs), used by the Class 12 paper switch.
 * A VERBATIM copy of src/components/packs/subjectSwitch.css (ExamTrendsClass12Maths.test.tsx pins it byte-for-byte),
 * copied rather than imported: importing the .css from the Class 12 chunk made Rollup re-home that stylesheet and
 * changed four Class 10 chunks (PacksPage, CbqPacksPage, CbqHubPage, SubjectSwitch).
 */
export const SUBJECT_SWITCH_STYLES = `/* SubjectSwitch (PACKS-TIDY-1): a two-option segmented control built on real radio inputs. Targets >= 44px; the selected option carries a check mark. */
.lt-ss { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 4px; border-radius: 14px; background: #e8edf3; border: 1px solid #c5cfdb; }
.lt-ss__opt { position: relative; display: flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 10px; cursor: pointer; font-size: 15px; font-weight: 700; color: #2f3e55; -webkit-tap-highlight-color: transparent; }
.lt-ss__in { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.lt-ss__txt { display: inline-flex; align-items: center; gap: 6px; pointer-events: none; }
.lt-ss__opt--on { background: #15233a; color: #fff; }
.lt-ss__tick { color: #6fe0a8; font-weight: 800; }
.lt-ss__opt:focus-within { outline: 3px solid #136b43; outline-offset: 2px; }
.lt-ss--dark { background: rgba(255, 255, 255, 0.08); border-color: #5a6f8f; }
.lt-ss--dark .lt-ss__opt { color: #dbe4f0; }
.lt-ss--dark .lt-ss__opt--on { background: #3fbf82; color: #07210f; }
.lt-ss--dark .lt-ss__tick { color: #07210f; }
.lt-ss--dark .lt-ss__opt:focus-within { outline-color: #e8b94a; }
`;

export const EXAM_TRENDS_CLASS12_STYLES = EXAM_TRENDS_BASE_STYLES + CLASS12_ADDITIONS + SUBJECT_SWITCH_STYLES;
