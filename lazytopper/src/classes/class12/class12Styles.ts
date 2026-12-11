/**
 * Class 12 page styles (C12 design parity, owner ruling 11 Dec 2026: Class 10 is the north star). Injected only by
 * Class 12 pages (Class12Page / the picker), so nothing here can reach a Class 10 page.
 *
 * HOME_TILE_CSS is a VERBATIM copy of DesktopHome.tsx's HOME_CSS (the Class 10 "Start here" tiles), with the same two
 * tokens; class12Styles.test.ts pins the text and the token values byte-for-byte. It is copied, not imported, because
 * DesktopHome does not export it and importing across chunks re-homes shared modules (a Class 10 chunk would change).
 */
const CARD_BG = "hsl(0, 0%, 100%)";
const FONT_DISPLAY = "'Fraunces', Georgia, serif";

export const HOME_TILE_CSS = `
  .lt-home-sect {
    font-size: 10.5px; font-weight: 800; letter-spacing: 0.09em;
    text-transform: uppercase; color: hsl(220, 15%, 60%); margin: 0;
  }
  /* NCERT-HUB-1: five cards. One row of five where the column fits them (1280 px with the rail),
     else they wrap to an even grid; the cards' own geometry is unchanged. */
  .lt-home-heroes {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(168px, 1fr)); gap: 14px;
  }
  /* Grid children default to min-width:auto, which is what let a card push past
     the viewport. Pin it to 0 so the grid can actually shrink. */
  .lt-home-heroes > * { min-width: 0; }
  /* ── Card colour: the practice-hub "side and edge" treatment ──────────
     Pattern + values from DesktopPracticePage's lt-mode-card (MODE_ACCENT
     {accent, tint, line}). Colour lives in the SPINE (side) and the BORDER
     (edge); the body stays a neutral vertical gradient, so four accents can sit
     side by side without the page becoming a paintbox.

     Per-card tones arrive as CSS custom properties set inline — that is what
     lets :hover swap the border with no JS hover handler.

     NOTE: #520 declared this ::before spine but never gave it a background, so
     HOME_ACCENTS.spine was defined and never consumed — the accent side has
     never actually rendered. That is why the cards read lifeless.

     ★ GEOMETRY IS UNCHANGED from c8dab29 — border-radius 18px, padding 17px
     deliberately identical. Colour only; a resized card is a regression. */
  .lt-home-card {
    position: relative; overflow: hidden; min-width: 0;
    border: 1px solid var(--lt-line); border-radius: 18px; padding: 17px;
    display: flex; flex-direction: column; text-align: left;
    text-decoration: none; cursor: pointer; font: inherit;
    background: linear-gradient(180deg, ${CARD_BG}, hsl(220, 25%, 99%));
    box-shadow: 0 2px 8px -4px hsla(220, 30%, 40%, 0.10);
    transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
  }
  .lt-home-card:hover {
    transform: translateY(-2px);
    border-color: var(--lt-accent);
    box-shadow: 0 8px 22px rgba(20, 40, 80, 0.09);
  }
  .lt-home-card::before {
    content: ""; position: absolute; top: 0; left: 0; width: 5px; height: 100%;
    background: var(--lt-spine);
  }
  .lt-home-card .lt-ic {
    width: 37px; height: 37px; border-radius: 12px; background: #fff;
    display: grid; place-items: center; margin-bottom: 10px;
  }
  .lt-home-card .lt-lb {
    font-family: ${FONT_DISPLAY}; font-size: 15.5px; font-weight: 700;
    margin: 0 0 3px; color: hsl(220, 25%, 14%);
  }
  .lt-home-card .lt-sb {
    font-size: 12.5px; color: hsl(220, 15%, 42%); line-height: 1.5; margin: 0; flex: 1;
  }
  .lt-home-card .lt-go { margin-top: 11px; font-size: 11.5px; font-weight: 750; }


`;

/**
 * Class 12 additions on top of the Class 10 copies:
 *   - the Must-crack green accent for Class 12 pages outside a priority band (picker, homes, coming-soon), so the
 *     Class 10 primary button reads as on Exam Trends;
 *   - tile accents as classes (Class 10 sets them as inline custom properties; inline style objects are barred here);
 *   - the mobile brand bar, the Class 10 /browse one (MobileHome's header values: logo 26px r7, Fraunces 600 15px,
 *     padding 11px 14px, white with an hsl(220,18%,90%) rule);
 *   - the subject toggle sized to fit four subjects at 360px, scrolling inside its pill below that.
 * Selectors carry the base class too (.lt-et-seg.lt-c12-seg, .lt-ss.lt-c12-ss): on Exam Trends the base sheet is
 * injected AFTER this one, so equal specificity would lose.
 */
export const CLASS12_PAGE_CSS = `
.lt-c12-accent { --a: hsl(152, 55%, 45%); --a-deep: hsl(152,60%,34%); --a-shadow: hsla(152,55%,30%,.55); }
.lt-c12-tile--green { --lt-spine: hsl(152, 55%, 45%); --lt-line: hsl(152, 42%, 86%); --lt-accent: hsl(152, 55%, 45%); }
.lt-c12-tile--green .lt-ic, .lt-c12-tile--green .lt-go { color: hsl(152, 60%, 30%); }
.lt-c12-tile--navy { --lt-spine: hsl(222, 47%, 24%); --lt-line: hsl(222, 35%, 84%); --lt-accent: hsl(222, 47%, 24%); }
.lt-c12-tile--navy .lt-ic, .lt-c12-tile--navy .lt-go { color: hsl(222, 47%, 24%); }
.lt-c12-tiles { margin-top: 10px; }
.lt-c12-brandbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 11px 14px; background: #ffffff; border-bottom: 1px solid hsl(220, 18%, 90%);
}
.lt-c12-brandbar__brand {
  display: flex; align-items: center; gap: 8px; color: hsl(220, 25%, 12%); text-decoration: none;
  font-family: "Fraunces", Georgia, serif; font-weight: 600; font-size: 15px;
}
.lt-c12-brandbar__brand img { border-radius: 7px; display: block; }
.lt-c12-brandbar__right { flex-shrink: 0; display: flex; align-items: center; gap: 8px; }
.lt-c12-underbar { padding-bottom: 96px; }
.lt-et-seg.lt-c12-seg { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.lt-et-seg.lt-c12-seg::-webkit-scrollbar { display: none; }
.lt-et-seg.lt-c12-seg button { flex-shrink: 0; }
@media (max-width: 420px) {
  .lt-et-seg.lt-c12-seg button { padding-left: 8px; padding-right: 8px; }
}
/* S2: the Standard / Applied paper switch as a compact pill in the hero (the Class 10 lt-ss radiogroup, sized down). */
.lt-ss.lt-c12-ss { display: inline-grid; grid-template-columns: repeat(2, auto); margin-top: 10px; padding: 3px; border-radius: 13px; }
.lt-ss.lt-c12-ss .lt-ss__opt { min-height: 40px; padding: 0 14px; font-size: 13px; white-space: nowrap; }
`;
