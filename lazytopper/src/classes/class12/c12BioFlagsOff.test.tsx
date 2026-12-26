/**
 * BIO-PRODUCT-1 - with VITE_C12_BIO off, every Class 12 page renders exactly what it rendered before Biology was a product.
 *   1. always: the pages are byte-identical for every "off" value of the flag (unset, "", "0", "true"), and name no Biology product.
 *   2. against another checkout (trunk), on demand: copy this file into that checkout and run it with LT_BIO_OFF_WRITE=<file>, then here
 *      with LT_BIO_OFF_COMPARE=<file>. It compares the DOM, title and head tags of every page below under four flag sets.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { setMatchMediaMatches } from "../../test/setup";

vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: null, loading: false }) }));

import Class12App from "./Class12App";

const PAGES = [
  "/class-12",
  "/class-12/biology",
  "/class-12/biology/test-series",
  "/class-12/biology/test-series/fm/1",
  "/class-12/biology/exam-trends",
  "/class-12/pricing",
  "/class-12/physics",
  "/class-12/physics/test-series",
  "/class-12/chemistry/test-series",
  "/class-12/maths/standard/test-series",
];
const FLAG_SETS: ReadonlyArray<Readonly<Record<string, string>>> = [
  {},
  { VITE_TS_C12_ENABLED: "1" },
  { VITE_TS_C12_ENABLED: "1", VITE_C12_CHEM: "1" },
  { VITE_TS_C12_ENABLED: "1", VITE_C12_CHEM: "1", VITE_C12_PHYS: "1" },
];

/** React's useId values count up over a whole test file; they are not page content. */
const stable = (html: string) => html.replace(/«r[0-9a-z]+»|:r[0-9a-z]+:/g, "ID");

async function snapshot(flags: Readonly<Record<string, string>>, page: string): Promise<string> {
  vi.unstubAllEnvs();
  for (const [k, v] of Object.entries(flags)) vi.stubEnv(k, v);
  setMatchMediaMatches(true);
  const { container } = render(
    <MemoryRouter initialEntries={[page]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
        <Route path="*" element={<p>outside</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await vi.waitFor(() => expect(container.querySelector("main, [data-testid]")).not.toBeNull(), { timeout: 60000 });
  await new Promise((r) => setTimeout(r, 30));
  const head = [...document.head.querySelectorAll("title, meta, link[rel=canonical]")].map((e) => e.outerHTML).sort().join("");
  const out = stable(`${container.innerHTML}\n${document.title}\n${head}`);
  cleanup();
  return out;
}
const all = async (extra: Readonly<Record<string, string>> = {}) => {
  const out: Record<string, string> = {};
  for (const [i, flags] of FLAG_SETS.entries()) for (const page of PAGES) out[`${i} ${page}`] = await snapshot({ ...flags, ...extra }, page);
  return out;
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ packs: [], licensee: { name: "", email: "" } }), { status: 200 })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("flag off: every page is the same for each off value, and none sells or names the Biology Test Series", async () => {
  await all(); // warm the lazy page chunks, so every later pass renders the finished page
  const off = await all();
  for (const v of ["", "0", "true"]) expect(await all({ VITE_C12_BIO: v }), `VITE_C12_BIO=${JSON.stringify(v)}`).toEqual(off);
  for (const [k, html] of Object.entries(off)) expect(html, k).not.toMatch(/test_series_c12_bio|Biology Test Series|biology\/test-series/);
  // The check can fail: on, the pages do change.
  const live = { ...FLAG_SETS[3], VITE_C12_BIO: "1" };
  for (const page of ["/class-12/biology", "/class-12/pricing", "/class-12/physics/test-series"]) expect(await snapshot(live, page), page).not.toBe(off[`3 ${page}`]);
}, 240000);

it("on demand: the same pages as another checkout, byte for byte", async () => {
  const write = process.env.LT_BIO_OFF_WRITE;
  const compare = process.env.LT_BIO_OFF_COMPARE;
  if (write || compare) await all();
  if (write) writeFileSync(write, JSON.stringify(await all()));
  if (compare) expect(await all()).toEqual(JSON.parse(readFileSync(compare, "utf8")));
}, 240000);
