/**
 * C10-FREEZE-1 · PART A — CLASS 10 ROUTE TABLE (+ PART E, the Mentor redirect's grade default).
 *
 * P9: src/App.routing.contract.test.tsx pins three PROPERTIES (exactly one Router; /practice/:grade/:subject
 * and /check-improve mount their page with no props). It does not pin the list of route paths, so this
 * file does.
 *
 * METHOD — the rendered route config, never the source text. App is rendered (react-dom/server
 * renderToString, so no mount effect runs) inside the contract test's provider stack; `Routes` from react-router-dom is wrapped so that every <Route> element App hands it
 * is recorded (fragments and nested routes walked, nested paths joined) before the real `Routes` runs.
 *
 * FIXTURE: ./fixtures/routes.json. SERIALIZATION RECIPE (also in its "_recipe"):
 *   routePathsSorted = every recorded `path` prop of App's <Routes> (index routes recorded as "(index)"),
 *                      nested paths joined with "/", duplicates KEPT, default JS sort.
 *
 * PART E (P1): the element App registers for "/mentor/:grade/:subject" is rendered at a path with NO
 * :grade param and must redirect to /topic-hub/10/<subject> (MentorRedirect's `grade || "10"`).
 *
 * C10-FREEZE-UPDATE (S0, owner approval 11 Dec 2026): the live list is PARTITIONED (src/test/classPartition.ts).
 * Paths under /class-(9|11|12)/ are set aside; the remainder must equal the fixture byte for byte, and
 * every path not in the fixture must sit under one of those trees. The fixture itself is unchanged.
 *
 * FIXTURE UPDATE RULE: a fixture under src/class10Freeze/fixtures may change ONLY in a PR whose
 * title contains `C10-FREEZE-UPDATE` and whose body states the owner approved that Class 10 change.
 */
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToString } from "react-dom/server";
import { setMatchMediaMatches } from "../test/setup";
import fixture from "./fixtures/routes.json";
import { class10Only, strayNewPaths } from "../test/classPartition";

const rec = vi.hoisted(() => ({
  lists: [] as { path: string; element: unknown }[][],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ActualRoutes: null as any,
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  const React = await import("react");
  rec.ActualRoutes = actual.Routes;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function walk(children: ReactNode, prefix: string, out: { path: string; element: unknown }[]) {
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const props = child.props as any;
      if (child.type === React.Fragment) return walk(props.children, prefix, out);
      if (child.type === actual.Route) {
        const own = props.index ? "(index)" : String(props.path ?? "");
        const full = prefix && own ? `${prefix.replace(/\/$/, "")}/${own.replace(/^\//, "")}` : own || prefix;
        out.push({ path: full, element: props.element });
        if (props.children) walk(props.children, props.index ? prefix : full, out);
      }
    });
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function RecordingRoutes(props: any) {
    const out: { path: string; element: unknown }[] = [];
    walk(props.children, "", out);
    rec.lists.push(out);
    return null;
  }
  return { ...actual, Routes: RecordingRoutes };
});

/* Signed-in auth, exactly as the routing contract test stubs it. */
vi.mock("../context/AuthContext", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../context/AuthContext")>();
  return {
    ...actual,
    useAuth: () =>
      ({
        user: { uid: "c10-freeze-uid", email: "c10-freeze@example.test", phoneNumber: null, displayName: "C10 Freeze", providerIds: ["password"] },
        loading: false,
      }) as unknown as ReturnType<typeof actual.useAuth>,
  };
});

const { MemoryRouter, Route, useLocation } = await import("react-router-dom");
const { default: App } = await import("../App");
const { AuthProvider } = await import("../context/AuthContext");
const { ProfileProvider } = await import("../context/ProfileContext");
const { SmartLearningProvider } = await import("../engine/smartLearningStore");
const { VibeProvider } = await import("../context/vibeModeContext");
const { ThemeProvider } = await import("../context/ThemeContext");

const RULE =
  "C10-FREEZE: live Class 10 behaviour no longer matches the committed fixture. A fixture under " +
  "src/class10Freeze/fixtures may change ONLY in a PR whose title contains C10-FREEZE-UPDATE and whose " +
  "body states the owner approved this Class 10 change.";

let appRoutes: { path: string; element: unknown }[] = [];

beforeAll(() => {
  setMatchMediaMatches(false);
  // renderToString, not render: the render phase builds App's <Routes> tree (all this file needs) while
  // effects never run, so App's mount effects that read the wall clock (e.g. its daily pace check) do not.
  renderToString(
    <MemoryRouter initialEntries={["/legal/terms"]}>
      <AuthProvider>
        <ProfileProvider>
          <SmartLearningProvider>
            <VibeProvider>
              <ThemeProvider>
                <App />
              </ThemeProvider>
            </VibeProvider>
          </SmartLearningProvider>
        </ProfileProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
  // App's own <Routes> is the one that registers the catch-all.
  appRoutes = rec.lists.find((l) => l.some((r) => r.path === "*") && l.some((r) => r.path === "/")) ?? [];
  if (process.env.C10_FREEZE_WRITE === "1") {
    const out = {
      _recipe:
        "routePathsSorted = every recorded path prop of App's <Routes> (index routes as \"(index)\"), nested paths joined with \"/\", " +
        "duplicates kept, default JS sort. Re-derive with C10_FREEZE_WRITE=1 pnpm --filter lazytopper exec vitest run src/class10Freeze/routes.freeze.test.tsx.",
      _updateRule:
        "May change ONLY in a PR whose title contains C10-FREEZE-UPDATE and whose body states the owner approved that Class 10 change.",
      routePathsSorted: class10Only(appRoutes.map((r) => r.path).sort()),
    };
    writeFileSync(resolve(process.cwd(), "src/class10Freeze/fixtures/routes.json"), JSON.stringify(out, null, 2) + "\n");
  }
});
afterEach(cleanup);

describe("C10-FREEZE Part A · the route table App registers", () => {
  it("the sorted list of Class 10 route paths is pinned (other-class trees set aside)", () => {
    const live = appRoutes.map((r) => r.path).sort();
    expect(class10Only(live), `${RULE} [App route paths]`).toEqual(fixture.routePathsSorted);
  });

  it("every route path outside the Class 10 fixture sits under /class-(9|11|12)/", () => {
    const live = appRoutes.map((r) => r.path);
    expect(strayNewPaths(live, fixture.routePathsSorted), `${RULE} [new route outside a class tree]`).toEqual([]);
  });

  it("non-vacuous: real routes were recorded", () => {
    expect(fixture.routePathsSorted.length).toBeGreaterThan(50);
    expect(fixture.routePathsSorted).toContain("/chapter-test/:grade/:subject/:topicKey");
  });
});

function LocationProbe() {
  const loc = useLocation();
  return <p data-testid="c10-freeze-location">{loc.pathname}</p>;
}
function elementFor(path: string): ReactElement {
  const hit = appRoutes.find((r) => r.path === path);
  if (!hit) throw new Error(`App registers no route ${path}`);
  return hit.element as ReactElement;
}
function renderAt(pattern: string, url: string, element: ReactElement) {
  const ActualRoutes = rec.ActualRoutes;
  render(
    <MemoryRouter initialEntries={[url]}>
      <ActualRoutes>
        <Route path={pattern} element={element} />
        <Route path="*" element={<LocationProbe />} />
      </ActualRoutes>
    </MemoryRouter>,
  );
}

describe("C10-FREEZE Part E · Mentor redirect grade default (App.tsx MentorRedirect)", () => {
  it("with NO grade param, /mentor resolves to grade 10", async () => {
    renderAt("/c10-freeze-mentor/:subject", "/c10-freeze-mentor/Science", elementFor("/mentor/:grade/:subject"));
    expect((await screen.findByTestId("c10-freeze-location")).textContent, `${RULE} [Mentor default grade]`).toBe("/topic-hub/10/Science");
  });

  it("with neither grade nor subject, it resolves to /topic-hub/10/Maths", async () => {
    renderAt("/c10-freeze-mentor", "/c10-freeze-mentor", elementFor("/ai-mentor/:grade/:subject"));
    expect((await screen.findByTestId("c10-freeze-location")).textContent, `${RULE} [Mentor default grade+subject]`).toBe("/topic-hub/10/Maths");
  });

  it("control (not a pin): a grade param IS read, so the two tests above are not testing a constant", async () => {
    renderAt("/c10-freeze-mentor/:grade/:subject", "/c10-freeze-mentor/12/Maths", elementFor("/mentor/:grade/:subject"));
    expect((await screen.findByTestId("c10-freeze-location")).textContent).toBe("/topic-hub/12/Maths");
  });
});
