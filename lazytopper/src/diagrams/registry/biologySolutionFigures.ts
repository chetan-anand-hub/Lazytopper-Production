/**
 * BIO-SOLUTION-FIGURES-1 - reference drawings bound to Class 12 Biology model solutions (the "Diagram:" steps CBSE marks).
 *
 * D holds each distinct drawing once: [caption, alt text]. ROWS binds bank rows to them, "step:drawing" per "Diagram:" step. One
 * drawing may serve many rows; each row gets its own committed file, which solutionFigureAssets.guard.test.ts regenerates byte for
 * byte and checks against the row (kit "biology", drawn by biologyFigures/). The drawings are our own; NCERT was the reference for
 * the biology only.
 */
import type { AssetFigureBinding } from "./computedFigureTypes";

const D: Record<string, readonly [string, string]> = {
  "embryo-sac": ["Mature embryo sac of an angiosperm: 7 cells, 8 nuclei", "Oval mature embryo sac. Three antipodals lie at the chalazal end. The large central cell has two polar nuclei. At the micropylar end is the egg apparatus: the egg, and two synergids with the finger-like filiform apparatus at their tips."],
  "embryo-sac-fertilised": ["Fertilised embryo sac", "Oval embryo sac after double fertilisation. The zygote (2n) and two degenerating synergids are at the micropylar end, the primary endosperm nucleus (3n) is in the primary endosperm cell, and the degenerating antipodals are at the chalazal end."],
  "pollen-2-celled": ["Two-celled male gametophyte (pollen grain)", "Round pollen grain. The thick exine is broken at the germ pores; the thin intine is continuous. Inside, the large vegetative cell has an irregular nucleus, and a small spindle-shaped generative cell with its own nucleus floats in it."],
  "pollen-3-celled": ["Three-celled male gametophyte (pollen grain)", "Round pollen grain. The thick exine is broken at the germ pores; the thin intine is continuous. Inside, the vegetative cell with its nucleus holds two spindle-shaped male gametes."],
  "pistil-pollen-tube": ["L.S. of a pistil showing the growth of the pollen tube", "Longitudinal section of a pistil. Pollen grains germinate on the stigma. One pollen tube grows down through the style into the ovary, passes round the ovule, enters by the micropyle and ends in a synergid of the embryo sac."],
  "dicot-embryo-stages": ["Stages of embryo development (embryogeny) in a dicot", "Six stages in order: zygote; two-celled proembryo; proembryo of several cells; globular embryo on its suspensor; heart-shaped embryo; mature embryo with radicle, plumule and two cotyledons."],
  microsporangium: ["T.S. of one microsporangium of a young anther", "Rings from outside to inside: epidermis, endothecium, two middle layers, and the tapetum of dense cells, some with two nuclei. The centre is filled with sporogenous tissue, the microspore mother cells."],
  ovule: ["L.S. of an anatropous ovule (megasporangium)", "The ovule hangs from the funicle, joined to it at the hilum. Outer and inner integuments surround the nucellus and leave a passage, the micropyle, at the top. The embryo sac lies in the nucellus. The chalaza is at the opposite end."],
  "ovule-embryo-sac": ["L.S. of an anatropous ovule", "The ovule hangs from the funicle, joined to it at the hilum. Outer and inner integuments surround the nucellus and leave the micropyle at the top. In the embryo sac the egg apparatus is near the micropyle, two polar nuclei are in the middle and three antipodal cells are at the chalazal end."],
  "maize-grain": ["L.S. of a maize grain", "Longitudinal section of a maize grain. Under the fused seed coat and fruit wall lies the aleurone layer, one row of cells, round the endosperm. The embryo is at the lower side: the shield-like scutellum, the plumule in its sheath the coleoptile, and the radicle in its sheath the coleorhiza."],
  "anther-ts": ["T.S. of a bilobed, dithecous anther", "Four-cornered anther with two lobes joined by the connective. Each lobe has two thecae, with a pollen sac full of pollen grains at each corner. A line of dehiscence runs in the groove between the two pollen sacs of each lobe."],
  // Human Reproduction
  "foetus-uterus": ["The human foetus within the uterus", "Section of a uterus with the embryo in its sac. Placental villi join the sac to the uterine wall at the top. The umbilical cord with its vessels runs from the placenta to the embryo, the yolk sac lies beside it, and a plug of mucus closes the cervix below the cavity of the uterus."],
  "ovary-section": ["Diagrammatic section view of the ovary", "Oval section of an ovary. Blood vessels enter at the left. Follicles in order of growth: primary follicle, secondary follicle, tertiary follicle showing the antrum, large Graafian follicle, then a ruptured follicle with the released ovum (secondary oocyte) outside, and the corpus luteum."],
  sperm: ["Structure of a human sperm", "A sperm enclosed by the plasma membrane. The head has a cap-like acrosome over the nucleus; a short neck follows; the middle piece is packed with mitochondria; the tail is long."],
  "seminiferous-tubule": ["Section of a seminiferous tubule", "Round section of a tubule. From the wall inwards: spermatogonia, primary spermatocytes, secondary spermatocytes, spermatids, and spermatozoa with their tails in the lumen. Tall Sertoli cells stand between the germ cells. Interstitial cells lie outside the tubule."],
  "graafian-follicle": ["Graafian follicle", "Round follicle with a layered wall and a large fluid-filled antrum. The secondary oocyte sits in a group of cells that projects into the antrum from one side."],
  "graafian-follicle-layers": ["Graafian follicle", "Round follicle. From outside inwards: theca externa, theca interna, granulosa cells and the fluid-filled antrum. The secondary oocyte, surrounded by the zona pellucida, sits in a group of granulosa cells on one side."],
  "male-hormones": ["Flow chart: hormonal control of the human male reproductive system", "The hypothalamus releases GnRH, which acts on the anterior pituitary. It releases LH and FSH. LH acts on Leydig cells, which secrete testosterone, which stimulates spermatogenesis. FSH acts on Sertoli cells, which secrete factors that help in spermiogenesis."],
  blastocyst: ["Blastocyst", "Hollow ball of cells. The outer layer is the trophoblast. The inner cell mass is attached to it at one side, and the cavity is the blastocoel."],
  "male-system": ["Male reproductive system", "Front view. Each testis lies in the scrotum with the epididymis on its outer edge. The vas deferens climbs, loops over the ureter and passes behind the urinary bladder, where the seminal vesicle joins it. The urethra runs from the bladder through the prostate, past the bulbourethral glands and through the penis to the glans penis, which the foreskin covers."],
  "female-system": ["Female reproductive system", "Sectional front view. An ovary lies on each side. Each fallopian tube has fimbriae, a funnel-shaped infundibulum, a wide ampulla and a narrow isthmus that joins the uterus. The uterus wall has perimetrium, myometrium and endometrium. The cervix, with its cervical canal, opens into the vagina."],
  "female-system-functions": ["Female reproductive system with the parts for each function", "Sectional front view. The ovary produces the gamete. Fertilisation takes place at the ampullary-isthmic junction of the fallopian tube, implantation in the endometrium of the uterus, and the cervical canal with the vagina forms the birth canal. Fimbriae, infundibulum, ampulla, isthmus, myometrium, perimetrium and cervix are also labelled."],
  "mammary-gland": ["Sectional view of a mammary gland", "Side view. Lobes of alveoli lie in fat. Alveoli open into mammary tubules, the tubules of a lobe join into a mammary duct, which widens into an ampulla and continues as a lactiferous duct to the nipple. The areola is the dark skin round the nipple."],
  "zygote-to-implantation": ["Development of the zygote till implantation", "In order: zygote, 2-celled, 4-celled and 8-celled stages made of blastomeres, morula, then the blastocyst with trophoblast and inner cell mass, and the blastocyst implanted in the endometrium."],
  oogenesis: ["Schematic flow chart of oogenesis", "In foetal life oogonia multiply by mitosis and become primary oocytes, arrested in prophase I. At puberty meiosis I is completed in the tertiary follicle, giving a secondary oocyte and the first polar body. At fertilisation meiosis II is completed, giving the ovum and the second polar body."],
};

const ROWS: Record<string, Record<string, string>> = {
  "sexual-reproduction-in-flowering-plants": {
    "PYQ-2023-57-5-1-31": "7:embryo-sac",
    "PYQ-2024-57-1-1-31": "6:pollen-3-celled",
    "PYQ-2024-57-3-1-22": "1:pistil-pollen-tube",
    "PYQ-2024-57-4-1-22": "1:pollen-2-celled",
    "PYQ-2024-57-5-1-32B": "1:dicot-embryo-stages",
    "PYQ-2024-COMPTT-57-S-1-31": "1:embryo-sac-fertilised",
    "PYQ-2025-57-2-1-31": "2:embryo-sac",
    "PYQ-2025-COMPTT-57-S-1-33": "1:microsporangium",
    "PYQ-2026-57-1-1-25": "1:ovule",
    "PYQ-2026-57-2-1-24": "1:microsporangium",
    "PYQ-2026-57-3-1-26": "1:maize-grain",
    "PYQ-2026-57-3-1-33B": "1:pollen-2-celled",
    "PYQ-2026-57-4-1-31B": "1:maize-grain",
    "PYQ-2026-COMPTT-57-7-1-22": "1:ovule-embryo-sac",
    "CFPQ1-032": "1:anther-ts",
    "NCERT-01-ex-4": "1:ovule",
    "NCERT-01-ex-6": "1:embryo-sac",
    "EXEMP-01-la-1": "1:dicot-embryo-stages",
    "EXEMP-01-la-3": "1:embryo-sac",
    "EXEMP-01-la-4": "1:microsporangium",
    "EXEMP-01-mqp-la-1": "1:embryo-sac",
    "EXEMP-01-vsa-13": "1:embryo-sac",
  },
  "human-reproduction": {
    "PYQ-2023-57-5-1-31B": "4:foetus-uterus",
    "PYQ-2024-57-1-1-31B": "1:ovary-section",
    "PYQ-2024-57-5-1-32": "1:sperm",
    "PYQ-2024-COMPTT-57-S-1-31B": "1:seminiferous-tubule",
    "PYQ-2026-57-2-1-31B": "4:graafian-follicle",
    "PYQ-2026-COMPTT-57-7-1-31": "1:male-hormones",
    "CFPQ1-057": "1:blastocyst",
    "NCERT-02-ex-2": "1:male-system",
    "NCERT-02-ex-3": "1:female-system",
    "NCERT-02-ex-9": "1:sperm",
    "NCERT-02-ex-13": "1:ovary-section",
    "NCERT-02-ex-14": "1:graafian-follicle-layers",
    "EXEMP-02-la-3": "1:zygote-to-implantation",
    "EXEMP-02-la-4": "1:female-system-functions",
    "EXEMP-02-la-5": "1:mammary-gland",
    "EXEMP-02-sa-9": "1:oogenesis",
  },
};

const VERIFIED = "kit:biology - regenerated byte for byte; every word the row's Diagram / Labels steps name is drawn, every number drawn is the row's (guard test); eye-checked against the row and the NCERT page, 2026-12-26";

export interface BiologyFigureBinding extends AssetFigureBinding {
  /** Key of the drawing in biologyFigures/. */
  drawing: string;
}

export const BIOLOGY_SOLUTION_FIGURES: readonly BiologyFigureBinding[] = Object.entries(ROWS).flatMap(([chapter, rows]) =>
  Object.entries(rows).flatMap(([row, spec]) =>
    spec.split(" ").map((s, i, all): BiologyFigureBinding => {
      const [step, drawing] = [Number(s.slice(0, s.indexOf(":"))), s.slice(s.indexOf(":") + 1)];
      return {
        kind: "asset",
        questionId: `C12B-${row}`,
        slot: "solution",
        filePath: `/figures/solutions/c12-biology/${chapter}/C12B-${row}${i ? `-${i + 1}` : ""}.svg`,
        alt: D[drawing]?.[1] ?? "",
        caption: D[drawing]?.[0] ?? "",
        source: { kind: "authored", kit: "biology" },
        step,
        ...(all.length > 1 ? { part: `Diagram ${i + 1}` } : {}),
        verifiedBy: VERIFIED,
        drawing,
      };
    }),
  ),
);

/** Row id -> every "Diagram:" step a bound drawing covers (for the guard: no step of a bound row is left without its drawing). */
export const BIOLOGY_COVERED_STEPS: ReadonlyMap<string, readonly number[]> = new Map(
  Object.values(ROWS).flatMap((rows) => Object.entries(rows).map(([row, spec]) => [`C12B-${row}`, spec.split(" ").map((s) => parseInt(s, 10))] as const)),
);
