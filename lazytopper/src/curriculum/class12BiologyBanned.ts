// Class 12 Biology (044), 2026-27: sub-topics NOT assessed (BIO-INFRA-1, 26 Dec 2026).
// Source: the official CBSE curriculum Biology_SecP2_2026-27.pdf. Its Class XII content list (pp.9-11) is the whole of what a paper
// assesses. Two kinds of support, given for each entry:
//   [printed]  p.11 says the Environmental Issues topics are "assessed only formatively ... without adding to summative assessments";
//   [absent]   a topic of the older Class 12 syllabus that pp.9-11 do NOT name; the place it would sit is given. The only support is
//              that absence, so the list keeps to well-known removed topics; a doubtful row goes to EXCLUDED_ROWS.md with its reason.
// NOT listed, on purpose: "Tissue culture" (absent from pp.9-11, but asked in the official SQP 2026-27, Q16).
// Match semantics = scripts/src/syllabusGuard.ts: EXACT, full-string match on a row's `subtopic`. That guard is Class 10 only and is
// NOT changed; Evolution, heredity and sex determination are IN for Class 12 (p.10).

export const CLASS12_BIOLOGY_BANNED_SUBTOPICS: readonly string[] = [
  // [absent] p.9, Unit VI starts at Sexual Reproduction in Flowering Plants: the old first chapter, Reproduction in Organisms, is gone.
  "Reproduction in organisms",
  "Asexual reproduction",
  "Vegetative propagation",
  // [absent] p.10, Unit VIII has two chapters: the old Strategies for Enhancement in Food Production is gone.
  "Strategies for enhancement in food production",
  "Animal husbandry",
  "Plant breeding",
  "Single cell protein",
  "Biofortification",
  "Apiculture and fisheries",
  // [absent] p.11, Organisms and Populations names only population interactions and population attributes.
  "Organism and its environment",
  "Abiotic factors",
  "Responses to abiotic factors",
  "Adaptations",
  // [absent] p.11, Ecosystem names patterns, components, productivity, decomposition, energy flow and pyramids only.
  "Ecological succession",
  "Nutrient cycling",
  "Carbon cycle",
  "Phosphorus cycle",
  "Ecosystem services",
  // [printed] p.11, Environmental Issues: formative assessment only.
  "Environmental issues",
  "Air pollution and its control",
  "Water pollution and its control",
  "Solid wastes",
  "Agro-chemicals and their effects",
  "Radioactive wastes",
  "Greenhouse effect and global warming",
  "Ozone depletion in the stratosphere",
  "Degradation by improper resource utilisation and maintenance",
  "Deforestation",
];
