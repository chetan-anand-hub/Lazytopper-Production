// Class 12 Chemistry (043), 2026-27: sub-topics OUT of summative assessment (CHEM-INFRA-1, 19 Dec 2026).
// Source: plan of record C12_CHEM_PLAN_v1.0_2026-12-19 ("OUT of summative assessment (never a row)"): the six chapters CBSE
// dropped from the 043 theory paper, written as the chapter names and their sub-topic names. Chemistry rows can only carry one
// of the ten c12-chem-* topicKeys (the bank guard enforces it), so an OUT chapter cannot enter by its topicKey; this list stops
// it entering as a sub-topic. Rationalised NCERT deletions inside an IN chapter go to class12/chemistry/EXCLUDED_ROWS.md, row
// by row, with the reason; the coordinator rules.
// Match semantics = scripts/src/syllabusGuard.ts: EXACT, full-string match on a row's `subtopic`.

export const CLASS12_CHEMISTRY_BANNED_SUBTOPICS: readonly string[] = [
  // Solid State
  "Solid State",
  "Crystal lattices and unit cells",
  "Packing efficiency",
  "Imperfections in solids",
  "Electrical and magnetic properties of solids",
  // Surface Chemistry
  "Surface Chemistry",
  "Adsorption",
  "Catalysis",
  "Colloids",
  "Emulsions",
  // General Principles and Processes of Isolation of Elements
  "General Principles and Processes of Isolation of Elements",
  "Metallurgy",
  "Concentration of ores",
  "Refining of metals",
  // p-Block Elements
  "p-Block Elements",
  "Group 15 elements",
  "Group 16 elements",
  "Group 17 elements",
  "Group 18 elements",
  "Interhalogen compounds",
  "Oxoacids of phosphorus",
  "Oxoacids of sulphur",
  // Polymers
  "Polymers",
  "Polymerisation",
  "Biodegradable polymers",
  // Chemistry in Everyday Life
  "Chemistry in Everyday Life",
  "Drugs and their classification",
  "Chemicals in food",
  "Cleansing agents",
];
