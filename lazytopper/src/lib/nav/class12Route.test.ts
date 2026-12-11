import { describe, expect, it } from "vitest";

import { isClass12Route } from "./class12Route";

describe("C12 S1 · isClass12Route", () => {
  it.each(["/class-12", "/class-12/", "/class-12/maths", "/class-12/maths/exam-trends"])("%s is Class 12", (p) => {
    expect(isClass12Route(p)).toBe(true);
  });
  it.each(["/class-12x", "/class-1", "/class-120", "/class-10", "/x/class-12", "/", "/cbse/class-10", "/class-10-crash-course-2027"])(
    "%s is not Class 12",
    (p) => {
      expect(isClass12Route(p)).toBe(false);
    },
  );
});
