// Class 12 Physics (042), 2026-27: sub-topics NOT assessed (PHYS-INFRA-1, 20 Dec 2026).
// Source: the official CBSE curriculum Physics_SecP2_2026-27.pdf. Its Class XII content list (pp.13-16) is the whole of what is
// assessed, and p.22 adds that "the content indicated in NCERT textbooks as excluded for the year 2026-27 is not to be tested by
// schools and will not be assessed in the Board examinations 2026-27". Every entry below is a topic of the pre-rationalisation
// Class 12 syllabus that the 2026-27 list (pp.13-16) does NOT name; the page it would sit on is given. Exclusion by absence, so the
// list is kept to well-known removed topics; a doubtful row goes to class12/physics/EXCLUDED_ROWS.md with its reason instead.
// Match semantics = scripts/src/syllabusGuard.ts: EXACT, full-string match on a row's `subtopic`. Physics rows can only carry one of
// the fourteen c12-phys-* topicKeys and an IN sub-topic (the bank guard enforces both), so this list is a second lock.
// scripts/src/syllabusGuard.ts is NOT changed by this lane (it is globally forbidden and is Class 10 only).

export const CLASS12_PHYSICS_BANNED_SUBTOPICS: readonly string[] = [
  // p.13, Current Electricity: no potentiometer, no metre bridge in theory (the metre bridge is a practical, p.17).
  "Potentiometer",
  "Metre bridge",
  // p.13-14, Moving Charges and Magnetism: no cyclotron, no toroid (Ampere's law: straight wire and qualitative solenoid only).
  "Cyclotron",
  "Toroid",
  // p.14, Magnetism and Matter: no Earth's magnetism, no hysteresis.
  "Earth's magnetism",
  "Magnetic elements of the Earth",
  "Hysteresis",
  // p.14, Electromagnetic Induction and Alternating Current: no eddy currents, no LC oscillations.
  "Eddy currents",
  "LC oscillations",
  // p.15, Optics: no polarisation, no resolving power, no scattering of light, no Doppler effect.
  "Polarisation",
  "Resolving power of optical instruments",
  "Scattering of light",
  "Doppler effect",
  // p.15, Dual Nature: no Davisson-Germer experiment.
  "Davisson and Germer experiment",
  // p.15, Nuclei: no radioactivity.
  "Radioactivity",
  "Alpha, beta and gamma decay",
  "Law of radioactive decay and half-life",
  // p.16, Semiconductor Electronics: diode and rectifier only - no special-purpose diodes, transistors or logic gates.
  "Zener diode",
  "Special purpose p-n junction diodes",
  "Optoelectronic junction devices",
  "Junction transistor",
  "Logic gates",
  // Not in the 2026-27 list at all (removed unit).
  "Communication systems",
];
