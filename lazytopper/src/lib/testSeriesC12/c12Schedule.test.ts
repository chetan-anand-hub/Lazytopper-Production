import { describe, expect, it } from "vitest";
import { C12_BIO_BOARD_DATE, C12_CHEM_BOARD_DATE, C12_MATHS_BOARD_DATE, C12_PHYS_BOARD_DATE, c12CurrentRow, c12Schedule } from "./c12Schedule";

describe("C12-TS-UI-REVAMP-1 - the Class 12 Maths pre-boards calendar", () => {
  it("the board date is CBSE's 9 Mar 2027 (date sheet of 6 Nov 2026), the same for Standard and Applied", () => {
    expect(C12_MATHS_BOARD_DATE).toBe("2027-03-09");
    expect(c12Schedule("standard")).toEqual(c12Schedule("applied"));
  });

  it("four rows ending the day before the board, the 50 full-length papers split 17 / 17 / 16", () => {
    const rows = c12Schedule("standard")!;
    expect(rows.map((r) => r.id)).toEqual(["chapters", "round1", "round2", "final"]);
    expect(rows[1]).toMatchObject({ when: "December 2026", body: "Full-length papers 1–17.", from: "2026-12-01", to: "2026-12-31" });
    expect(rows[2]).toMatchObject({ when: "January 2027", body: "Full-length papers 18–34." });
    expect(rows[3]).toMatchObject({ when: "1 Feb – 8 Mar 2027", from: "2027-02-01", to: "2027-03-08" });
    expect(rows[3].body).toBe("Full-length papers 35–50, then re-attempt your two lowest. Board exam on 9 Mar 2027.");
  });

  it("marks Now by date, and no row after the board", () => {
    const rows = c12Schedule("applied")!;
    expect(c12CurrentRow(rows, "2026-11-10")).toBe("chapters");
    expect(c12CurrentRow(rows, "2026-12-12")).toBe("round1");
    expect(c12CurrentRow(rows, "2027-01-20")).toBe("round2");
    expect(c12CurrentRow(rows, "2027-03-08")).toBe("final");
    expect(c12CurrentRow(rows, "2027-03-09")).toBeNull();
  });

  it("an unreadable date gives no calendar (never an invented one)", () => {
    expect(c12Schedule("standard", "9 March")).toBeNull();
  });

  it("CHEM-PRODUCT-1: Chemistry (043) runs to its own board date, Sat 27 Feb 2027", () => {
    expect(C12_CHEM_BOARD_DATE).toBe("2027-02-27");
    const rows = c12Schedule("chemistry")!;
    expect(rows[3].to).toBe("2027-02-26");
    expect(rows[3].body).toContain("Board exam on 27 Feb 2027.");
  });

  it("PHYS-PRODUCT-1: Physics (042) runs to its own board date, Tue 16 Feb 2027 (the first Class 12 theory exam)", () => {
    expect(C12_PHYS_BOARD_DATE).toBe("2027-02-16");
    const rows = c12Schedule("physics")!;
    expect(rows[3]).toMatchObject({ when: "1 Feb – 15 Feb 2027", from: "2027-02-01", to: "2027-02-15" });
    expect(rows[3].body).toContain("Board exam expected on 16 Feb 2027, until CBSE's final date sheet confirms it.");
  });

  it("BIO-PRODUCT-1: Biology (044) runs to its own board date, Thu 25 Mar 2027, called the expected date", () => {
    expect(C12_BIO_BOARD_DATE).toBe("2027-03-25");
    const rows = c12Schedule("biology")!;
    expect(rows[3]).toMatchObject({ from: "2027-02-01", to: "2027-03-24" });
    expect(rows[3].body).toContain("Board exam expected on 25 Mar 2027, until CBSE's final date sheet confirms it.");
  });
});
