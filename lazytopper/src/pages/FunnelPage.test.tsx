/**
 * TRACK-1B (FU-ADMIN-FUNNEL-STALE) - /admin/funnel reads THIS BROWSER's local telemetry, never the server. The page must say so, must not
 * print "0" for a step no code records, and `tracked` must stay in step with the senders.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import FunnelPage, { FUNNEL_STEPS } from "./FunnelPage";

const KEY = "lazytopper.ux.telemetry.v1";
const mount = () => render(<MemoryRouter><FunnelPage /></MemoryRouter>);

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("FunnelPage", () => {
  it("says it is this device only, names the newest event, and points to the real numbers", () => {
    window.localStorage.setItem(KEY, JSON.stringify([
      { name: "login_start", page: "login", ts: "2026-11-26T10:00:00.000Z" },
      { name: "login_start", page: "login", ts: "2026-11-26T11:00:00.000Z" },
      { name: "login_complete", page: "login", ts: "2026-11-26T11:01:00.000Z" },
      { name: "practice_regenerate_click", page: "practice", ts: "2026-11-27T09:00:00.000Z" },
    ]));
    mount();
    expect(screen.getByText(/This device only/)).toBeTruthy();
    expect(screen.getByText(/Newest event here: /).textContent).toContain(new Date("2026-11-26T11:01:00.000Z").toLocaleString());
    expect(screen.getByRole("link", { name: "Students" }).getAttribute("href")).toBe("/admin/students");
    expect(screen.getByTestId("funnel-count-login_start").textContent).toBe("2");
    expect(screen.getByTestId("funnel-count-login_complete").textContent).toBe("1");
    expect(screen.getByTestId("funnel-count-first_practice_start").textContent).toBe("0");
  });

  it("an empty device says none, and a step nothing records says 'not recorded', never 0", () => {
    mount();
    expect(screen.getByText(/Newest event here: none/)).toBeTruthy();
    for (const s of FUNNEL_STEPS.filter((x) => !x.tracked)) expect(screen.getByTestId(`funnel-count-${s.key}`).textContent).toBe("not recorded");
  });

  it("`tracked` matches the code: every tracked step has a trackUxEvent sender in src, every untracked step has none", () => {
    const root = resolve(__dirname, "..");
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n) && !p.endsWith("services/uxTelemetry.ts") && !p.endsWith("pages/FunnelPage.tsx")) files.push(p);
      }
    };
    walk(root);
    const src = files.map((f) => readFileSync(f, "utf-8")).join("\n");
    for (const s of FUNNEL_STEPS) expect(src.includes(`trackUxEvent("${s.key}"`), s.key).toBe(s.tracked);
  });
});
