/**
 * HUB-UX-1 (owner, 9 Dec 2026) — the Practice hub's "How to practise" cards, in a REAL browser at
 * 360x740 (touch) and 1280x800, signed out, against the production build:
 *   - the global input rule no longer reaches checkboxes: a checkbox renders at its intrinsic size
 *     with its native look, while a text input keeps the global padding / width (control);
 *   - "Add a timer" is a switch: 44 px tall, flips on tap and on the keyboard, and tapping it does
 *     not open the card; the locked mistake-focus switch shows its reason as visible text;
 *   - the WHOLE card opens it: a tap on the card's description (not its button) navigates;
 *   - with no topic chosen, a tap on the card brings step 1's topic list into view with focus, and
 *     picking a topic opens the card that was tapped;
 *   - the card's descriptive words are plain text (a <p>, not a control);
 *   - Important Questions opens on the chapter chosen in step 1.
 * The signed-in half (step 1 opens on the last practised subject) is signed-in.hub-ux.spec.ts.
 */
import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./support/fixtures";

/** The hub is prerendered (createRoot replaces it): wait for the live React tree before tapping. */
async function openHub(page: Page, path = "/practice-hub") {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await expect(page.locator('.lt-mode-card[data-mode="quick"] [data-testid="hub-switch-timer"]')).toBeVisible({ timeout: 20_000 });
}
const modeCard = (page: Page, mode: string): Locator => page.locator(`.lt-mode-card[data-mode="${mode}"]`);

/**
 * Tap the page where `target` is drawn — a real pointer/touch at those coordinates, so what receives
 * it is whatever is on top there (Playwright's locator.click refuses when another element — here, by
 * design, the card's stretched button — covers the target).
 */
async function tapOn(page: Page, target: Locator, viewportName: string) {
  const b = await target.boundingBox();
  if (!b) throw new Error("tap target has no box");
  const x = b.x + Math.min(12, b.width / 2);
  const y = b.y + b.height / 2;
  if (viewportName === "mobile") await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

/** Bring a card into view (on a phone the cards are a sideways carousel). */
async function reveal(card: Locator) {
  await card.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" }));
  await card.page().waitForTimeout(400); // the carousel's scroll-snap settles
}

test.describe("HUB-UX-1 Practice hub cards", () => {
  test("global input rule: a checkbox keeps its intrinsic size and native look; a text input is unchanged (control)", async ({ page }) => {
    await openHub(page);
    const geo = await page.evaluate(() => {
      const host = document.querySelector("main") ?? document.body;
      const box = document.createElement("input");
      box.type = "checkbox";
      const radio = document.createElement("input");
      radio.type = "radio";
      const range = document.createElement("input");
      range.type = "range";
      const text = document.createElement("input");
      text.type = "text";
      for (const el of [box, radio, range, text]) host.appendChild(el);
      const cs = (el: Element) => getComputedStyle(el);
      const out = {
        box: { w: box.getBoundingClientRect().width, h: box.getBoundingClientRect().height, appearance: cs(box).appearance, pad: cs(box).paddingLeft, radius: cs(box).borderTopLeftRadius },
        radio: { w: radio.getBoundingClientRect().width, appearance: cs(radio).appearance },
        range: { appearance: cs(range).appearance, pad: cs(range).paddingLeft },
        text: { pad: cs(text).paddingLeft, radius: cs(text).borderTopLeftRadius, appearance: cs(text).appearance, w: text.getBoundingClientRect().width, hostW: host.getBoundingClientRect().width },
      };
      for (const el of [box, radio, range, text]) el.remove();
      return out;
    });
    expect(geo.box.w, "checkbox width").toBeLessThan(30);
    expect(geo.box.h, "checkbox height").toBeLessThan(30);
    expect(geo.box.appearance).not.toBe("none");
    expect(geo.box.pad).toBe("0px");
    expect(geo.radio.w, "radio width").toBeLessThan(30);
    expect(geo.radio.appearance).not.toBe("none");
    expect(geo.range.appearance).not.toBe("none");
    // CONTROL: text inputs still get the global rule (padding 12px 14px, radius 12px, full width).
    expect(geo.text.pad).toBe("14px");
    expect(geo.text.radius).toBe("12px");
    expect(geo.text.appearance).toBe("none");
    expect(geo.text.w).toBeGreaterThan(geo.text.hostW * 0.6);
  });

  test("the hub renders no checkbox; 'Add a timer' is a 44px switch that flips on tap and keyboard without opening the card", async ({ page }) => {
    await openHub(page, "/practice-hub?scope=topic&topic=real-numbers");
    await expect(page.locator("main input[type='checkbox']")).toHaveCount(0);
    const card = modeCard(page, "quick");
    await reveal(card);
    const sw = card.getByRole("switch", { name: /add a timer/i });
    const box = await sw.boundingBox();
    expect(box && box.height, "switch tap target").toBeGreaterThanOrEqual(44);
    await expect(sw).toHaveAttribute("aria-checked", "false");
    const track = sw.locator(".lt-hub-switch__track");
    const trackColour = () => track.evaluate((el) => getComputedStyle(el).backgroundColor);
    await expect.poll(trackColour).toBe("rgb(132, 139, 154)"); // off: hsl(220, 10%, 56%)
    await sw.click();
    await expect(sw).toHaveAttribute("aria-checked", "true");
    // On: the green track (after its 150 ms transition) — a visible state, not only an attribute.
    await expect.poll(trackColour).toBe("rgb(31, 122, 80)"); // hsl(152, 60%, 30%)
    await expect(page).toHaveURL(/\/practice-hub/);
    await sw.focus();
    await page.keyboard.press("Space");
    await expect(sw).toHaveAttribute("aria-checked", "false");
    await page.keyboard.press("Enter");
    await expect(sw).toHaveAttribute("aria-checked", "true");
    await expect(page).toHaveURL(/\/practice-hub/);

    // Locked mistake-focus switch: its reason is visible text on the card.
    const ws = modeCard(page, "worksheet");
    await reveal(ws);
    const locked = ws.getByRole("switch", { name: /mistake-focus/i });
    await expect(locked).toHaveAttribute("aria-disabled", "true");
    await expect(ws.getByTestId("hub-switch-mistake-mini-reason")).toBeVisible();
    await expect(ws.getByTestId("hub-switch-mistake-mini-reason")).toHaveText("Sign in to unlock — it needs a graded mistake");
    // aria-disabled (still focusable, so its reason is read out): Playwright counts it as not enabled,
    // so the deliberate tap on a locked control is forced. It must not flip, nor open the card.
    await locked.click({ force: true });
    await expect(locked).toHaveAttribute("aria-checked", "false");
    await expect(page).toHaveURL(/\/practice-hub/);

    // The timer rides along when the card is opened.
    await reveal(card);
    await card.getByRole("button", { name: /start quick practice/i }).click();
    await expect(page).toHaveURL(/\/practice\/10\/Maths\?topic=real-numbers&timed=1&/, { timeout: 15_000 });
  });

  test("a tap anywhere on the card (its description) opens it; the descriptive words are plain text", async ({ page, viewportName }) => {
    await openHub(page, "/practice-hub?scope=topic&topic=real-numbers");
    const card = modeCard(page, "worksheet");
    await reveal(card);
    const tags = card.getByTestId("hub-mode-tags-worksheet");
    await expect(tags).toHaveText("Printable · Sectioned");
    expect(await tags.evaluate((el) => el.tagName)).toBe("P");
    // What a tap on the words actually hits is the card's one button (the stretched CTA), not the words.
    const hit = await tags.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const h = document.elementFromPoint(r.left + 8, r.top + r.height / 2);
      return h ? `${h.tagName}.${h.className}` : "nothing";
    });
    expect(hit).toMatch(/^BUTTON\.lt-mode-card__cta/);
    await tapOn(page, card.getByText("A sectioned worksheet, ready for screen or print."), viewportName);
    await expect(page).toHaveURL(/\/practice\/worksheets\?/, { timeout: 15_000 });
    expect(page.url()).toMatch(/real-numbers/);
  });

  test("no topic chosen: tapping the card brings step 1's topic list into view with focus; the pick opens that card", async ({ page, viewportName }) => {
    await openHub(page);
    const card = modeCard(page, "quick");
    await reveal(card);
    const cta = card.getByTestId("hub-mode-cta-quick");
    await expect(cta).toHaveText(/Choose a topic first/);
    await tapOn(page, card.getByText("A short, focused set of real questions", { exact: false }), viewportName);
    const trigger = page.getByTestId("hub-topic-trigger");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toBeFocused();
    await expect(page.getByTestId("hub-pending-note")).toHaveText("Pick a topic — Quick Practice opens next.");
    await page.waitForTimeout(800); // smooth scroll
    const r = await trigger.evaluate((el) => {
      const b = el.getBoundingClientRect();
      return { top: b.top, bottom: b.bottom, vh: window.innerHeight };
    });
    expect(r.top, "step 1's topic button is on screen").toBeGreaterThanOrEqual(0);
    expect(r.bottom).toBeLessThanOrEqual(r.vh);
    await page.getByRole("listbox").getByRole("option", { name: "Polynomials" }).click();
    await expect(page).toHaveURL(/\/practice\/10\/Maths\?topic=polynomials&/, { timeout: 15_000 });
  });

  test("Important Questions opens on the chapter chosen in step 1", async ({ page }) => {
    await openHub(page, "/practice-hub?scope=topic&topic=quadratic-equations");
    const card = modeCard(page, "hpq");
    await reveal(card);
    await card.getByRole("button", { name: /open important questions/i }).click();
    await expect(page).toHaveURL(/\/highly-probable\/10\/Maths\?.*topic=quadratic-equations/, { timeout: 15_000 });
    await expect(page.locator("[data-hpq-chapter]").first()).toBeAttached({ timeout: 15_000 });
    const chapters = await page.locator("[data-hpq-chapter]").evaluateAll((els) => els.map((e) => e.getAttribute("data-hpq-chapter")));
    expect(chapters).toHaveLength(1);
    expect(chapters[0]).toMatch(/quadratic/i);
  });
});
