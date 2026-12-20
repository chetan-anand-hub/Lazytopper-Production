// Class 12 Physics (042), CBSE 2026-27, 70 marks theory (PHYS-INFRA-1, 20 Dec 2026).
// Source: the official CBSE curriculum "Physics (Code No. 042), Class XI-XII (2026-27)" (Physics_SecP2_2026-27.pdf):
//   p.12  COURSE STRUCTURE, Class XII theory: 9 units, 14 chapters; marks are printed per unit GROUP (Units I-II 16, III-IV 17,
//         V-VI 18, VII-VIII 12, IX 7; total 70), so `units` below are those five mark bands (a chapter's `unit` is its band).
//         CLASS12_PHYSICS_PRINTED_UNITS keeps the nine printed units.
//   pp.13-16  the content of each chapter; the `in` sub-topics are that text, split into the syllabus's own items and named
//         after it ("Combination of resistors" is the one label the list does not print separately: board papers assess it inside
//         Kirchhoff / Wheatstone networks, e.g. 2025 55/6/1 Q2). The syllabus's own limits ("no derivation, formulae only",
//         "qualitative treatment only") are in `limit`.
//   p.22  "The content indicated in NCERT textbooks as excluded for the year 2026-27 is not to be tested by schools and will not
//         be assessed in the Board examinations 2026-27."  -> class12PhysicsBanned.ts.
//   p.23  QUESTION PAPER DESIGN: 70 marks, 3 hours; typology 27 / 22 / 21 marks.
// Paper pattern (SQP 2026-27, 042, General Instructions (4)-(5)): A 16 x 1 (12 MCQ + 4 Assertion-Reason), B 5 x 2, C 7 x 3,
// D 2 x 4 case study, E 3 x 5 long answer; internal choice in two B, one C and all three E questions. The bank STORES the repo's
// slot letters (D = 5-mark, E = 4-mark case), as Chemistry does: see class12/physics/README.md and C12_PHYS_PRINTED_SECTION.
// A row's `subtopic` must be one of its chapter's `in` strings, exactly (class12/physics/index.test.ts).
import type { CurriculumEntry } from "./types";
import { CLASS12_PHYSICS_BANNED_SUBTOPICS } from "./class12PhysicsBanned";

/** The nine units as printed on p.12, each with its mark band (the curriculum prints marks per band, not per unit). */
export const CLASS12_PHYSICS_PRINTED_UNITS: readonly { unit: string; name: string; band: string }[] = [
  { unit: "I", name: "Electrostatics", band: "I-II" },
  { unit: "II", name: "Current Electricity", band: "I-II" },
  { unit: "III", name: "Magnetic Effects of Current and Magnetism", band: "III-IV" },
  { unit: "IV", name: "Electromagnetic Induction and Alternating Currents", band: "III-IV" },
  { unit: "V", name: "Electromagnetic Waves", band: "V-VI" },
  { unit: "VI", name: "Optics", band: "V-VI" },
  { unit: "VII", name: "Dual Nature of Radiation and Matter", band: "VII-VIII" },
  { unit: "VIII", name: "Atoms and Nuclei", band: "VII-VIII" },
  { unit: "IX", name: "Electronic Devices", band: "IX" },
];

export const CLASS12_PHYSICS: CurriculumEntry = {
  key: { classLevel: "12", subject: "physics", session: "2026-27" },
  units: [
    { unit: "I-II", name: "Electrostatics; Current Electricity", marks: 16 },
    { unit: "III-IV", name: "Magnetic Effects of Current and Magnetism; Electromagnetic Induction and Alternating Currents", marks: 17 },
    { unit: "V-VI", name: "Electromagnetic Waves; Optics", marks: 18 },
    { unit: "VII-VIII", name: "Dual Nature of Radiation and Matter; Atoms and Nuclei", marks: 12 },
    { unit: "IX", name: "Electronic Devices", marks: 7 },
  ],
  chapters: [
    {
      key: "c12-phys-electric-charges-and-fields",
      title: "Electric Charges and Fields",
      unit: "I-II", // printed Unit I
      ncertChapter: 1,
      syllabus: {
        in: [
          "Electric charges and conservation of charge",
          "Coulomb's law and forces between multiple charges",
          "Superposition principle and continuous charge distribution",
          "Electric field and force on a charge in a field",
          "Electric field lines",
          "Electric dipole and the field due to a dipole",
          "Torque on a dipole in a uniform electric field",
          "Electric flux",
          "Gauss's theorem and its applications",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-phys-electrostatic-potential-and-capacitance",
      title: "Electrostatic Potential and Capacitance",
      unit: "I-II", // printed Unit I
      ncertChapter: 2,
      syllabus: {
        in: [
          "Electric potential and potential difference",
          "Potential due to a point charge, a dipole and a system of charges",
          "Equipotential surfaces",
          "Potential energy of a system of charges and of a dipole in a field",
          "Conductors, free charges and bound charges",
          "Dielectrics and electric polarisation",
          "Capacitors and capacitance",
          "Combination of capacitors in series and in parallel",
          "Parallel plate capacitor with and without a dielectric",
          "Energy stored in a capacitor",
        ],
        out: [],
        limit: ["Energy stored in a capacitor: no derivation, formulae only"],
      },
    },
    {
      key: "c12-phys-current-electricity",
      title: "Current Electricity",
      unit: "I-II", // printed Unit II
      ncertChapter: 3,
      syllabus: {
        in: [
          "Electric current and flow of charges in a conductor",
          "Drift velocity, mobility and their relation with current",
          "Ohm's law and V-I characteristics",
          "Electrical energy and power",
          "Resistivity and conductivity",
          "Temperature dependence of resistance",
          "Combination of resistors",
          "Internal resistance, potential difference and emf of a cell",
          "Combination of cells in series and in parallel",
          "Kirchhoff's rules",
          "Wheatstone bridge",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-phys-moving-charges-and-magnetism",
      title: "Moving Charges and Magnetism",
      unit: "III-IV", // printed Unit III
      ncertChapter: 4,
      syllabus: {
        in: [
          "Magnetic field and Oersted's experiment",
          "Biot-Savart law and the circular current loop",
          "Ampere's law and the infinitely long straight wire",
          "Straight solenoid (qualitative)",
          "Force on a moving charge in magnetic and electric fields",
          "Force on a current-carrying conductor in a magnetic field",
          "Force between parallel currents and the ampere",
          "Torque on a current loop in a magnetic field",
          "Current loop as a magnetic dipole",
          "Moving coil galvanometer and its conversion to ammeter and voltmeter",
        ],
        out: [],
        limit: ["Straight solenoid: qualitative treatment only"],
      },
    },
    {
      key: "c12-phys-magnetism-and-matter",
      title: "Magnetism and Matter",
      unit: "III-IV", // printed Unit III
      ncertChapter: 5,
      syllabus: {
        in: [
          "Bar magnet and its equivalent solenoid (qualitative)",
          "Magnetic field of a magnetic dipole (qualitative)",
          "Torque on a bar magnet in a uniform field (qualitative)",
          "Magnetic field lines",
          "Para-, dia- and ferromagnetic substances",
          "Magnetisation and the effect of temperature",
        ],
        out: [],
        limit: ["Bar magnet as an equivalent solenoid, field of a magnetic dipole and torque on a bar magnet: qualitative treatment only"],
      },
    },
    {
      key: "c12-phys-electromagnetic-induction",
      title: "Electromagnetic Induction",
      unit: "III-IV", // printed Unit IV
      ncertChapter: 6,
      syllabus: {
        in: [
          "Magnetic flux",
          "Faraday's laws and induced emf",
          "Lenz's law",
          "Motional emf",
          "Self-induction",
          "Mutual induction",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-phys-alternating-current",
      title: "Alternating Current",
      unit: "III-IV", // printed Unit IV
      ncertChapter: 7,
      syllabus: {
        in: [
          "Peak and rms values",
          "Reactance and impedance",
          "Series LCR circuit (phasors)",
          "Resonance",
          "Power in ac circuits, power factor and wattless current",
          "AC generator",
          "Transformer",
        ],
        out: [],
        limit: ["LCR series circuit: phasors only"],
      },
    },
    {
      key: "c12-phys-electromagnetic-waves",
      title: "Electromagnetic Waves",
      unit: "V-VI", // printed Unit V
      ncertChapter: 8,
      syllabus: {
        in: [
          "Displacement current",
          "Electromagnetic waves and their characteristics",
          "Electromagnetic spectrum and uses",
        ],
        out: [],
        limit: ["Transverse nature of electromagnetic waves: qualitative idea only"],
      },
    },
    {
      key: "c12-phys-ray-optics",
      title: "Ray Optics and Optical Instruments",
      unit: "V-VI", // printed Unit VI
      ncertChapter: 9,
      syllabus: {
        in: [
          "Reflection by spherical mirrors and the mirror formula",
          "Refraction of light",
          "Total internal reflection and optical fibres",
          "Refraction at spherical surfaces",
          "Lenses, thin lens formula and lens maker's formula",
          "Magnification and power of a lens",
          "Combination of thin lenses in contact",
          "Refraction through a prism",
          "Microscopes",
          "Astronomical telescopes (refracting and reflecting)",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-phys-wave-optics",
      title: "Wave Optics",
      unit: "V-VI", // printed Unit VI
      ncertChapter: 10,
      syllabus: {
        in: [
          "Wavefront and Huygens' principle",
          "Reflection and refraction of a plane wave using wavefronts",
          "Interference, coherent sources and sustained interference",
          "Young's double slit experiment and fringe width",
          "Diffraction at a single slit (qualitative)",
        ],
        out: [],
        limit: ["Young's double slit fringe width: no derivation, final expression only", "Single-slit diffraction, width of central maxima: qualitative treatment only"],
      },
    },
    {
      key: "c12-phys-dual-nature",
      title: "Dual Nature of Radiation and Matter",
      unit: "VII-VIII", // printed Unit VII
      ncertChapter: 11,
      syllabus: {
        in: [
          "Photoelectric effect: Hertz's and Lenard's observations",
          "Experimental study of the photoelectric effect",
          "Einstein's photoelectric equation and the photon",
          "Matter waves and the de Broglie relation",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-phys-atoms",
      title: "Atoms",
      unit: "VII-VIII", // printed Unit VIII
      ncertChapter: 12,
      syllabus: {
        in: [
          "Alpha-particle scattering and Rutherford's model",
          "Bohr model of the hydrogen atom",
          "Hydrogen line spectra (qualitative)",
        ],
        out: [],
        limit: ["Hydrogen line spectra: qualitative treatment only"],
      },
    },
    {
      key: "c12-phys-nuclei",
      title: "Nuclei",
      unit: "VII-VIII", // printed Unit VIII
      ncertChapter: 13,
      syllabus: {
        in: [
          "Composition and size of the nucleus",
          "Nuclear force",
          "Mass-energy relation and mass defect",
          "Binding energy per nucleon",
          "Nuclear fission",
          "Nuclear fusion",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-phys-semiconductor-electronics",
      title: "Semiconductor Electronics: Materials, Devices and Simple Circuits",
      unit: "IX", // printed Unit IX
      ncertChapter: 14,
      syllabus: {
        in: [
          "Energy bands (qualitative)",
          "Intrinsic and extrinsic semiconductors",
          "p-n junction formation",
          "Diode I-V characteristics in forward and reverse bias",
          "Diode as a rectifier",
        ],
        out: [],
        limit: ["Energy bands: qualitative ideas only"],
      },
    },
  ],
  paperDesign: {
    marks: 70,
    durationMinutes: 180,
    sections: [
      { section: "A", count: 16, marks: 1, forms: ["MCQ", "Assertion-Reasoning"] },
      { section: "B", count: 5, marks: 2, forms: ["VSA"] },
      { section: "C", count: 7, marks: 3, forms: ["Short"] },
      { section: "D", count: 2, marks: 4, forms: ["Case-Based"] },
      { section: "E", count: 3, marks: 5, forms: ["Long"] },
    ],
    typologyMarks: { rememberUnderstand: 27, apply: 22, analyseEvaluateCreate: 21 },
    note: "SQP 2026-27 (042): 33 questions; internal choice in two B, one C and all three E questions; sections as printed on the paper. Typology: curriculum p.23.",
  },
  bannedSubtopics: [...CLASS12_PHYSICS_BANNED_SUBTOPICS],
};
