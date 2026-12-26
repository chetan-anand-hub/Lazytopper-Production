// Class 12 Biology (044), CBSE 2026-27, 70 marks theory (BIO-INFRA-1, 26 Dec 2026).
// Source: the official CBSE curriculum "Biology (Code No. 044), Class XI-XII (2026-27)" (Biology_SecP2_2026-27.pdf):
//   p.9       COURSE STRUCTURE, Class XII theory: Units VI-X with marks 16 / 20 / 12 / 12 / 10 = 70; Unit VI (chapters 1-3).
//   p.10      Units VII (chapters 4-6), VIII (7-8) and IX (9). p.11 chapter 10 and Unit X (chapters 11-13).
//   p.11      Environmental Issues "will be assessed only formatively": OUT of every paper -> class12BiologyBanned.ts.
//   p.15      QUESTION PAPER DESIGN: knowledge and understanding 50%, application 30%, analyse / evaluate / create 20%.
// The `in` sub-topics are the syllabus's own items, split and named after its text. Where the syllabus prints one line for a whole
// chapter or area, the split is ours, inside the printed item, and says so in a comment. Evolution, heredity and sex determination
// are IN for Class 12: scripts/src/syllabusGuard.ts is Class 10 only and is not used or changed here.
// Paper pattern (SQP 2026-27, 044, General Instructions (ii)-(iii); the same as Physics and Chemistry): A 16 x 1 (12 MCQ + 4
// Assertion-Reason), B 5 x 2, C 7 x 3, D 2 x 4 case-based, E 3 x 5. The bank STORES the repo's slot letters (D = 5-mark, E = 4-mark
// case): see class12/biology/README.md and C12_BIO_PRINTED_SECTION.
// A row's `subtopic` must be one of its chapter's `in` strings, exactly (class12/biology/index.test.ts).
import type { CurriculumEntry } from "./types";
import { CLASS12_BIOLOGY_BANNED_SUBTOPICS } from "./class12BiologyBanned";

export const CLASS12_BIOLOGY: CurriculumEntry = {
  key: { classLevel: "12", subject: "biology", session: "2026-27" },
  units: [
    { unit: "VI", name: "Reproduction", marks: 16 },
    { unit: "VII", name: "Genetics and Evolution", marks: 20 },
    { unit: "VIII", name: "Biology and Human Welfare", marks: 12 },
    { unit: "IX", name: "Biotechnology and its Applications", marks: 12 },
    { unit: "X", name: "Ecology and Environment", marks: 10 },
  ],
  chapters: [
    {
      key: "c12-bio-sexual-reproduction-in-flowering-plants",
      title: "Sexual Reproduction in Flowering Plants",
      unit: "VI", // p.9
      ncertChapter: 1,
      syllabus: {
        in: [
          "Flower structure",
          "Development of male and female gametophytes",
          "Pollination: types, agencies and examples",
          "Outbreeding devices",
          "Pollen-pistil interaction and artificial hybridisation", // artificial hybridisation: SQP 2025-26 Q17, SQP 2026-27 Q17
          "Double fertilisation",
          "Development of endosperm and embryo",
          "Development of seed and formation of fruit",
          "Apomixis, parthenocarpy and polyembryony",
          "Significance of seed dispersal and fruit formation",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-bio-human-reproduction",
      title: "Human Reproduction",
      unit: "VI", // p.9
      ncertChapter: 2,
      syllabus: {
        in: [
          "Male and female reproductive systems",
          "Microscopic anatomy of testis and ovary",
          "Spermatogenesis",
          "Oogenesis",
          "Menstrual cycle",
          "Fertilisation",
          "Embryo development up to blastocyst formation and implantation",
          "Pregnancy and placenta formation",
          "Parturition",
          "Lactation",
        ],
        out: [],
        limit: ["Pregnancy and placenta formation, parturition and lactation: elementary idea only"],
      },
    },
    {
      key: "c12-bio-reproductive-health",
      title: "Reproductive Health",
      unit: "VI", // p.9
      ncertChapter: 3,
      syllabus: {
        in: [
          "Need for reproductive health and prevention of sexually transmitted diseases",
          "Birth control: need and methods, contraception",
          "Medical termination of pregnancy (MTP)",
          "Amniocentesis",
          "Infertility and assisted reproductive technologies",
        ],
        out: [],
        limit: ["IVF, ZIFT and GIFT: elementary idea for general awareness"],
      },
    },
    {
      key: "c12-bio-principles-of-inheritance-and-variation",
      title: "Principles of Inheritance and Variation",
      unit: "VII", // p.10
      ncertChapter: 4,
      syllabus: {
        in: [
          "Mendelian inheritance",
          "Incomplete dominance",
          "Co-dominance",
          "Multiple alleles and inheritance of blood groups",
          "Pleiotropy",
          "Polygenic inheritance",
          "Chromosome theory of inheritance, chromosomes and genes",
          "Sex determination in humans, birds and honey bee",
          "Linkage and crossing over",
          "Sex linked inheritance: haemophilia and colour blindness",
          // The syllabus names thalassemia; official papers also assess sickle cell anaemia, albinism and pedigrees of such
          // disorders (SQP 2026-27 Q8, SQP 2025-26 Q7, SQP 2024-25 Q5).
          "Mendelian disorders in humans and pedigree analysis",
          "Chromosomal disorders in humans: Down's, Turner's and Klinefelter's syndromes",
        ],
        out: [],
        limit: ["Polygenic inheritance: elementary idea only"],
      },
    },
    {
      key: "c12-bio-molecular-basis-of-inheritance",
      title: "Molecular Basis of Inheritance",
      unit: "VII", // p.10
      ncertChapter: 5,
      syllabus: {
        in: [
          "Search for genetic material and DNA as genetic material",
          "Structure of DNA and RNA",
          "DNA packaging",
          "DNA replication",
          "Central Dogma",
          "Transcription",
          "Genetic code and mutations", // point and frameshift mutations are asked with the code: SQP 2026-27 Q31, SQP 2024-25 Q18
          "Translation",
          "Gene expression and regulation: lac operon",
          "Genome, Human and Rice Genome Projects",
          "DNA fingerprinting",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-bio-evolution",
      title: "Evolution",
      unit: "VII", // p.10
      ncertChapter: 6,
      syllabus: {
        in: [
          "Origin of life",
          "Biological evolution and its evidences",
          "Darwin's contribution and the modern synthetic theory",
          "Mechanism of evolution: variation and natural selection",
          "Types of natural selection",
          "Gene flow and genetic drift",
          "Hardy-Weinberg's principle",
          "Adaptive radiation",
          "Human evolution",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-bio-human-health-and-diseases",
      title: "Human Health and Diseases",
      unit: "VIII", // p.10
      ncertChapter: 7,
      syllabus: {
        in: [
          "Pathogens and parasites causing human diseases and their control",
          "Basic concepts of immunology",
          "Vaccines",
          "Cancer",
          "HIV and AIDS",
          "Adolescence, drug and alcohol abuse",
        ],
        out: [],
        limit: ["Diseases named: malaria, dengue, chikungunya, filariasis, ascariasis, typhoid, pneumonia, common cold, amoebiasis, ring worm"],
      },
    },
    {
      key: "c12-bio-microbes-in-human-welfare",
      title: "Microbes in Human Welfare",
      unit: "VIII", // p.10
      ncertChapter: 8,
      syllabus: {
        in: [
          "Microbes in food processing",
          "Microbes in industrial production",
          "Microbes in sewage treatment",
          "Microbes in energy generation",
          "Microbes as bio-control agents",
          "Microbes as bio-fertilisers",
          "Antibiotics: production and judicious use",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-bio-biotechnology-principles-and-processes",
      title: "Biotechnology - Principles and Processes",
      unit: "IX", // p.10
      ncertChapter: 9,
      syllabus: {
        // p.10 prints ONE item: "Genetic Engineering (Recombinant DNA Technology)". The rest split it into its tools and steps, as the
        // official papers ask them (SQP 2023-24 Q10, Q16, Q20, Q29; 2024-25 Q11, Q16, Q20, Q27; 2025-26 Q11, Q20, Q32; 2026-27 Q27, Q32).
        in: [
          "Genetic engineering (recombinant DNA technology)",
          "Restriction enzymes",
          "Cloning vectors",
          "Separation and isolation of DNA",
          "Polymerase chain reaction (PCR)",
          "Selection of recombinants",
          "Obtaining the foreign gene product: bioreactors and downstream processing",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-bio-biotechnology-and-its-applications",
      title: "Biotechnology and its Applications",
      unit: "IX", // p.11
      ncertChapter: 10,
      syllabus: {
        in: [
          "Human insulin and vaccine production",
          "Stem cell technology",
          "Gene therapy",
          "Biotechnology in health: molecular diagnosis", // within "application of biotechnology in health": SQP 2025-26 Q27, 2026-27 Q32
          "Biotechnology in agriculture: tissue culture", // within "application ... in agriculture": SQP 2026-27 Q16
          "Genetically modified organisms and Bt crops",
          "Transgenic animals",
          "Biosafety issues, biopiracy and patents",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-bio-organisms-and-populations",
      title: "Organisms and Populations",
      unit: "X", // p.11
      ncertChapter: 11,
      syllabus: {
        in: [
          "Population interactions: mutualism",
          "Population interactions: competition",
          "Population interactions: predation",
          "Population interactions: parasitism",
          "Population growth",
          "Population attributes: birth rate, death rate and age distribution",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-bio-ecosystem",
      title: "Ecosystem",
      unit: "X", // p.11
      ncertChapter: 12,
      syllabus: {
        in: [
          "Ecosystem patterns and components",
          "Productivity",
          "Decomposition",
          "Energy flow",
          "Ecological pyramids",
        ],
        out: [],
        limit: [],
      },
    },
    {
      key: "c12-bio-biodiversity-and-its-conservation",
      title: "Biodiversity and its Conservation",
      unit: "X", // p.11
      ncertChapter: 13,
      syllabus: {
        in: [
          "Concept of biodiversity",
          "Patterns of biodiversity",
          "Importance of biodiversity",
          "Loss of biodiversity",
          "Endangered organisms, extinction and the Red Data Book",
          "Biodiversity conservation: hotspots, reserves, parks, sanctuaries and Ramsar sites",
        ],
        out: [],
        limit: [],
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
    // p.15 prints percentages (50 / 30 / 20) of 70 marks.
    typologyMarks: { rememberUnderstand: 35, apply: 21, analyseEvaluateCreate: 14 },
    note: "SQP 2026-27 (044): 33 questions; internal choice in some questions; sections as printed on the paper. Typology: curriculum p.15.",
  },
  bannedSubtopics: [...CLASS12_BIOLOGY_BANNED_SUBTOPICS],
};
