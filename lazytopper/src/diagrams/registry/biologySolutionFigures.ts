/**
 * BIO-SOLUTION-FIGURES-1 - reference drawings bound to Class 12 Biology model solutions (the "Diagram:" steps CBSE marks).
 *
 * D holds each distinct drawing once: [caption, alt text]. ROWS binds bank rows to them, "step:drawing" per "Diagram:" step. One
 * drawing may serve many rows; each row gets its own committed file, which solutionFigureAssets.guard.test.ts regenerates byte for
 * byte and checks against the row (kit "biology", drawn by biologyFigures/). The drawings are our own; NCERT was the reference for
 * the biology only.
 *
 * HELP (BIO-SOLUTION-FIGURES-2) binds drawings to rows that do NOT ask for one, where a diagram makes the answer clearer. Display only:
 * no step number, no bank row change, and the caption says that it is not needed for marks. The table is separate from ROWS so the
 * "every marked Diagram: step" checks never count a help figure.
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
  // Molecular Basis of Inheritance
  "lac-on": ["The lac operon in the presence of inducer (switched on)", "Genes p, i, p, o, z, y and a in a row. The i gene gives repressor mRNA and the repressor. The inducer, lactose, fits the repressor and makes it inactive. RNA polymerase transcribes z, y and a into lac mRNA, which is translated into β-galactosidase, permease and transacetylase."],
  "lac-off": ["The lac operon in the absence of inducer (switched off)", "Genes p, i, p, o, z, y and a in a row. The i gene gives repressor mRNA and the repressor. The repressor binds the operator, so RNA polymerase cannot transcribe z, y and a and no lac mRNA is made."],
  "lac-off-on": ["The lac operon in the absence and in the presence of inducer", "Two panels with genes p, i, p, o, z, y and a. Without inducer the repressor binds the operator and stops RNA polymerase. With inducer the repressor is inactive, and lac mRNA gives β-galactosidase, permease and transacetylase."],
  "replication-fork": ["Replicating fork in DNA replication, with the polarity of each strand", "Y-shaped fork with two template strands. On the 3′→5′ template one new strand grows continuously towards the fork, the leading strand. On the 5′→3′ template the new strand is made in short Okazaki fragments away from the fork, the lagging strand. All new strands grow 5′→3′."],
  "trna-met": ["Clover leaf structure of the charged initiator tRNA", "Clover-leaf tRNA. Methionine is attached at the 3′ amino acid acceptor end, next to the 5′ end. The anticodon loop carries 3′-UAC-5′, paired with the codon 5′-AUG-3′ on the mRNA."],
  "trna-tyr": ["Clover leaf structure of tRNA for tyrosine", "Clover-leaf tRNA. Tyrosine is attached at the 3′ amino acid acceptor end, next to the 5′ end. The anticodon loop carries 3′-AUG-5′, paired with the codon 5′-UAC-3′ on the mRNA."],
  "trna-phe": ["tRNA, the adaptor molecule, for phenylalanine", "Clover-leaf tRNA. Phenylalanine is attached at the 3′ amino acid acceptor end, next to the 5′ end. The anticodon loop carries AAA, paired with the codon UUU on the mRNA."],
  "trna-arg": ["tRNA for the third codon, AGA", "Clover-leaf tRNA. Arginine is attached at the 3′ amino acid acceptor end, next to the 5′ end. The anticodon loop carries 3′-UCU-5′, paired with the codon 5′-AGA-3′ on the mRNA."],
  "polynucleotide-atg": ["Chemical structure of the polynucleotide chain A-T-G", "Vertical chain with a free phosphate at the 5′ end and a free OH at the 3′ end. Three deoxyribose sugars are joined through phosphate groups by phosphodiester bonds. Adenine, thymine and guanine are attached to the sugars by N-glycosidic bonds."],
  "transcription-unit-coding": ["Transcription unit with promoter and terminator", "Template strand 3′-TACGTACGTATC-5′ above and coding strand 5′-ATGCATGCATAG-3′ below. The promoter is at the 5′ end of the coding strand and the terminator at its 3′ end, with the structural gene between them."],
  "transcription-unit-template": ["Transcription unit with promoter and terminator", "Template strand 3′-ATGCATGCATAC-5′ above and coding strand 5′-TACGTACGTATG-3′ below. The promoter is at the 5′ end of the coding strand and the terminator at its 3′ end, with the structural gene between them."],
  "central-dogma": ["Central dogma in molecular biology", "DNA replicates (loop arrow). An arrow marked transcription leads from DNA to mRNA, and an arrow marked translation from mRNA to protein."],
  "mrna-processing": ["Post transcriptional processing of hnRNA to mRNA", "hnRNA with exons and introns first gets a cap at its 5′ end (capping), then a poly A tail at its 3′ end (tailing). Splicing removes the introns and joins the exons, giving the mature mRNA."],
  // Principles of Inheritance and Variation
  "punnett-mice": ["Punnett square: female Rrbb × male RrBb", "Four by four Punnett square. Male gametes RB, Rb, rB and rb are along the top; female gametes Rb, Rb, rb and rb are down the side. Rows for Rb: RRBb, RRbb, RrBb, Rrbb. Rows for rb: RrBb, Rrbb, rrBb, rrbb."],
  "punnett-maize": ["Punnett square: Pp × Pp", "Two by two Punnett square with gametes P and p on both sides. Cells: PP purple, Pp purple, Pp purple, pp yellow."],
  "punnett-abo": ["Cross of parents with blood groups A and B, all four groups in the children", "Two by two Punnett square. Gametes of the group B parent, Iᴮ and i, are along the top and those of the group A parent, Iᴬ and i, down the side. Cells: IᴬIᴮ group AB, Iᴬi group A, Iᴮi group B, ii group O."],
  "punnett-achoo": ["Punnett grid: father Aa × mother aa", "Two by two Punnett square. The father's gametes A and a are along the top and the mother's gametes a and a down the side. Cells: Aa affected, aa unaffected, Aa affected, aa unaffected."],
  "pedigree-achoo": ["Pedigree: affected father, unaffected mother", "The father, a filled square, is Aa. The mother, an open circle, is aa. Two of their children are affected (Aa, filled) and two are unaffected (aa, open)."],
  "pedigree-thalassemia": ["Pedigree of Mia's family over three generations", "Generation I: paternal grandfather and grandmother, open; maternal grandfather, open, and maternal grandmother, a filled circle. Generation II: father and mother, open, both carriers. Generation III: brother and sister, open, and Mia, a filled circle. A key explains the symbols."],
  "pedigree-colour-blind": ["Pedigree chart for colour blindness", "Generation I: colour-blind grandfather, a filled square, and grandmother with normal vision. Generation II: their daughter, an unaffected carrier, married to a normal man. Generation III: two unaffected daughters, one of them a carrier, one normal son and one affected son."],
  // Evolution
  "selection-stabilising": ["Stabilising selection", "Graph of number of individuals against phenotype. After selection the curve has one peak at the same mean, higher and narrower than the dashed curve before selection."],
  "selection-directional": ["Directional selection", "Graph of number of individuals against phenotype. After selection the peak has shifted to the right of the dashed curve before selection."],
  "selection-disruptive": ["Disruptive selection", "Graph of number of individuals against phenotype. After selection there are two peaks, one on each side of the mean of the dashed curve before selection."],
  "selection-three": ["Three ways in which natural selection operates", "Three graphs of number of individuals against phenotype, before selection dashed and after selection solid: (a) stabilising, a taller and narrower peak at the mean; (b) directional, the peak shifted to one side; (c) disruptive, two peaks."],
  // Organisms and Populations
  logistic: ["Logistic population growth curve", "Graph of population density N against time t. The S-shaped curve rises slowly, then fast, then slowly again and levels off at the dashed line K, the carrying capacity."],
  "logistic-phases": ["Logistic population growth curve with its phases", "Graph of population density N against time t. The S-shaped curve has a lag phase, an acceleration phase, a deceleration phase and an asymptote at the dashed line K, the carrying capacity."],
  exponential: ["Exponential population growth curve", "Graph of population density N against time t. The J-shaped curve rises ever more steeply without a limit."],
  "plot-bacteria": ["Growth curve of the bacteria", "Graph of population in 10⁶ cells per mL against time in days through the seven points of the table. The S-shaped curve levels off at the dashed line of the carrying capacity, about 5.3."],
  "plot-seals": ["Growth curve of the seal population", "Graph of the number of seals against the year through the eight points of the table: a steep rise from 1975 to 1990, then nearly level at about 7100."],
  "age-declining": ["Age pyramid of a declining population", "Age pyramid with bars split into two halves. The pre-reproductive base is narrow, the reproductive bars are wider and the post-reproductive bars are wide, so the pyramid is urn-shaped."],
  "age-stable": ["Age pyramid of a stable population (zero growth)", "Age pyramid with bars split into two halves. The pre-reproductive and reproductive bars are about equal and the post-reproductive bars narrow towards the top, so the pyramid is bell-shaped."],
  // Ecosystem
  "energy-1000000": ["Ideal pyramid of energy", "Upright pyramid above 10,00,000 J of sunlight. From the base: producer 10,000 J, primary consumer 1,000 J, secondary consumer 100 J, tertiary consumer 10 J. The bars are not to scale."],
  "energy-200000": ["Ideal pyramid of energy", "Upright pyramid above 200,000 J of sunlight. From the base: producer 2000 J, primary consumer 200 J, secondary consumer 20 J, tertiary consumer 2 J. The bars are not to scale."],
  "biomass-sea": ["Inverted pyramid of biomass in the sea", "Bars widening upwards. From the base: phytoplankton 40 (producer), zooplankton 90 (primary consumer), small fishes 120 (secondary consumer)."],
  "biomass-sqp": ["Inverted pyramid of biomass", "Bars widening upwards. From the base: phytoplankton 4 kg/m² (primary producer), zooplankton 11 kg/m² (primary consumer), small fishes 25 kg/m² (secondary consumer), large fishes 37 kg/m² (tertiary consumer)."],
  "numbers-banyan": ["Inverted pyramid of numbers", "Bars widening upwards. From the base: 1 banyan tree (producer), 20 insects (primary consumer), 32 birds (secondary consumer)."],
  "numbers-tree-insects": ["Inverted pyramid of numbers", "A narrow bar for the tree, the producer, below a broad bar for the large number of insects, the primary consumer."],
  "numbers-grass": ["(a) Pyramid of number: grass, animal, fleas", "From the base: a wide bar for grass (producer), a narrow bar for the animal (primary consumer) and a wider bar for the fleas (secondary consumer)."],
  "numbers-tree": ["(b) Pyramid of number: tree, insects, woodpecker", "From the base: a narrow bar for the tree (producer), a very wide bar for insects (primary consumer) and a narrower bar for the woodpecker (secondary consumer)."],
  // Biodiversity and its Conservation
  "species-area": ["Species-area relationship", "Graph of species richness against area: the curve S = CAᶻ rises steeply at first and then levels off, a rectangular hyperbola."],
  "species-area-log": ["Species-area relationship on a log-log scale", "Graph of log species richness against log area: a straight line with positive slope Z, log S = log C + Z log A, as for bats and fishes."],
  "species-area-both": ["Species-area relationship", "Graph of species richness against area: the solid curve S = CAᶻ rises and then levels off. The dashed straight line is the same relationship on a log-log scale, log S = log C + Z log A."],
  "vertebrate-pie": ["Global diversity of vertebrates", "Pie chart. Fishes fill about half. Clockwise from the top the other sectors are A mammals, B birds, C reptiles and D amphibians."],
  // Biotechnology: Principles and Processes
  "rdna-ecori": ["Formation of recombinant DNA by EcoRI and DNA ligase", "Step 1: vector DNA and foreign DNA, each with the sequence GAATTC, are cut by EcoRI between G and A on both strands. Step 2: the pieces have sticky ends, AATT. Step 3: the foreign DNA joins the vector at the sticky ends, DNA ligase seals them, and recombinant DNA is formed."],
  "rdna-bamhi": ["Formation of recombinant DNA using BamH1", "Step 1: vector DNA and foreign DNA, each with the sequence GGATCC, are cut by BamH1 between G and G on both strands. Step 2: the pieces have sticky ends, GATC. Step 3: the foreign DNA joins the vector at the sticky ends, DNA ligase seals them, and recombinant DNA is formed."],
  "action-ecori": ["Action of the restriction enzyme EcoRI on DNA", "Double-stranded DNA with 5′-GAATTC-3′ over 3′-CTTAAG-5′ is cut between G and A on each strand. The two fragments have single-stranded sticky ends, AATT."],
  "action-bamhi": ["Fragments produced by the restriction enzyme BamHI", "Double-stranded DNA with 5′-GGATCC-3′ over 3′-CCTAGG-5′ is cut between G and G on each strand. The left fragment is 5′-G-3′ over 3′-CCTAG-5′ and the right fragment is 5′-GATCC-3′ over 3′-G-5′."],
  pbr322: ["E. coli cloning vector pBR322", "Circular plasmid. Clockwise from the top: EcoR I, Cla I and Hind III sites; the tetracycline resistance gene with the BamH I and Sal I sites; rop with the Pvu II site; ori; the ampicillin resistance gene with the Pst I and Pvu I sites."],
  "vector-firefly": ["Possible vector carrying the three genes", "Circular recombinant vector with an origin of replication, a selectable marker and, at the restriction (cloning) site, three inserted genes: for luciferase, luciferin and co-enzyme A."],
  bioreactor: ["Stirred-tank bioreactor", "Closed tank of culture broth. A motor turns a shaft with a foam breaker above the broth and stirrer blades in it. Sterile air enters through a sparger at the base. Ports: acid or base for pH control, steam for sterilisation, sampling port and outlet."],
  "gh-synthesis": ["Producing human growth hormone outside the body", "Flow chart. The gene for growth hormone is synthesised chemically from the known amino acid sequence. The gene and the vector, within its lac gene, are cut with the same restriction enzyme and ligated. The recombinant vector is transformed into E. coli, which produces the hormone."],
  // Biotechnology and its Applications
  "gh-cloning": ["Cloning and expressing a human gene in E. coli", "Flow chart with small sketches: human DNA, gene for growth hormone isolated, plasmid cut with the same restriction enzyme, ligation, recombinant plasmid, transformation of E. coli, selection of recombinants, culture in a bioreactor, purified growth hormone."],
  "golden-rice": ["How golden rice can be made", "Flow chart. Genes psy and LCYB from daffodil and gene crtI from Erwinia uredovora are cut out. The Ti plasmid is cut with the same enzyme and the genes are ligated into it. The recombinant plasmid is introduced through Agrobacterium into rice embryos or cells, which are selected and grown into golden rice."],
  // Human Health and Diseases
  antibody: ["Structure of an antibody molecule", "Y-shaped molecule of two long heavy chains and two short light chains. Disulphide bonds join the two heavy chains and each light chain to a heavy chain. The two arm tips, at the N ends, are the antigen binding sites; the C ends are at the other ends of the chains."],
  "retrovirus-replication": ["Flow chart: replication of a retrovirus in an animal cell", "A retrovirus with a viral RNA core and protein coat infects a normal cell. Inside the animal cell viral RNA is introduced, viral DNA is produced by reverse transcriptase and joins the host genome in the nucleus, new viral RNA and then new viruses are produced. They are released and can infect other cells while the infected cell survives."],
  "plasmodium-life-cycle": ["Life cycle of the malarial parasite, Plasmodium", "Cycle between two hosts. Human host: a bite injects sporozoites; they multiply in liver cells, then in RBCs; gametocytes develop in RBCs. Female Anopheles mosquito: gametocytes are taken up with a blood meal; fertilisation and development take place in the gut; sporozoites migrate to the salivary glands and pass on with the next bite."],
  // Microbes in Human Welfare
  "biogas-plant": ["A typical biogas plant", "A digester tank sunk in the ground holds the slurry. A gas holder floats on it, with a gas outlet pipe at the top. Dung and water enter from a chamber on the left through a slanting pipe, and spent slurry leaves to the sludge chamber on the right."],
  bacteriophage: ["A bacteriophage", "Polyhedral head containing DNA, a collar, a long striped tail, and a plate with pins below it and six long bent prongs, the tail fibres."],
  // Flowering plants (help figures)
  "megaspore-to-embryo-sac": ["From the megaspore mother cell to the embryo sac", "The megaspore mother cell (2n) in the nucellus (2n) divides by meiosis into four megaspores (n). Three degenerate; the functional megaspore undergoes three free nuclear mitotic divisions, giving 2-, 4- and 8-nucleate stages, and then the mature embryo sac with 7 cells and 8 nuclei."],
  "pollen-development": ["Development of the male gametophyte", "The pollen (microspore) mother cell (2n) divides by meiosis into a microspore tetrad (n). A microspore separates and divides by mitosis into a two-celled pollen grain with a vegetative and a generative cell. When the generative cell divides, the pollen grain is three-celled with two male gametes."],
  "double-fertilisation": ["Double fertilisation", "Embryo sac with the pollen tube entering a synergid at the micropylar end and two male gametes set free. One arrow leads to the egg: syngamy, giving the zygote (2n). The other leads to the two polar nuclei in the central cell: triple fusion, giving the primary endosperm nucleus (3n)."],
  "grass-embryo": ["L.S. of an embryo of grass (monocot)", "One large cotyledon, the scutellum, lies at the side of the embryonal axis. At the top the shoot apex and leaf primordia are enclosed in the coleoptile; the epicotyl is below. The epiblast is on the side away from the scutellum. At the lower end the radicle with its root cap is enclosed in the coleorhiza."],
  "pollination-types": ["Autogamy, geitonogamy and xenogamy", "Two plants of one species. Arrows show pollen going from an anther to a stigma: within the same flower (autogamy), to another flower of the same plant (geitonogamy) and to a flower of the other plant (xenogamy)."],
  // Reproductive Health (help figures)
  "art-map": ["Assisted reproductive technologies: where each one works", "Top: in the laboratory an ovum and sperms form a zygote, then an embryo of up to 8 blastomeres, then one of more than 8 blastomeres; in ICSI one sperm is injected directly into the ovum. Below, the female reproductive system: ZIFT places the zygote or early embryo in the fallopian tube, IUT places the later embryo in the uterus, GIFT places a donor ovum in the fallopian tube, and IUI places semen in the vagina or uterus."],
  "ivf-et": ["In vitro fertilisation and embryo transfer", "In the laboratory an ovum and sperms form a zygote, then an embryo of up to 8 blastomeres, then one of more than 8 blastomeres. An arrow marked ZIFT leads to the fallopian tube and an arrow marked IUT to the uterus."],
  vasectomy: ["Vasectomy", "Front view of the male reproductive system. On each side the vas deferens is cut above the scrotum and both ends are tied, so sperms from the testis cannot pass."],
  amniocentesis: ["Amniocentesis", "Section of a pregnant uterus with the foetus in amniotic fluid. The needle of a syringe passes through the wall and draws some fluid. Boxes below: foetal cells and dissolved substances in the fluid are analysed, and genetic disorders are detected."],
  "copper-t": ["Copper T (CuT) in the uterus", "Sectional front view of the uterus. A T-shaped device with copper on its stem sits in the cavity and its threads pass through the cervix. Note: Cu ions suppress the motility and fertilising capacity of sperms, and IUDs increase phagocytosis of sperms."],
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
  "molecular-basis-of-inheritance": {
    "PYQ-2023-57-1-1-29": "4:lac-off-on",
    "PYQ-2024-57-2-1-32B": "1:lac-on",
    "PYQ-2024-57-5-1-26": "5:replication-fork",
    "PYQ-2024-COMPTT-57-S-1-24": "2:trna-met",
    "PYQ-2025-57-1-1-33B": "1:lac-on 2:lac-off",
    "PYQ-2025-57-4-1-24": "4:polynucleotide-atg",
    "PYQ-2025-COMPTT-57-S-1-24": "1:replication-fork",
    "PYQ-2025-COMPTT-57-S-1-32B": "6:trna-tyr",
    "PYQ-2026-57-4-1-23": "1:transcription-unit-coding",
    "PYQ-2026-57-5-1-23": "1:replication-fork",
    "PYQ-2026-COMPTT-57-7-1-19": "2:central-dogma",
    "PYQ-2026-COMPTT-57-7-1-32B": "2:lac-on",
    "SQP-2025-26-31": "1:transcription-unit-template",
    "SQP-2026-27-31B": "5:trna-phe",
    "APQ-2023-24-S1-32B": "2:trna-arg",
    "EXEMP-05-mqp-la-2-or": "1:mrna-processing",
  },
  "principles-of-inheritance-and-variation": {
    "SQP-2026-27-24": "1:punnett-mice",
    "APQ-2022-23-29": "4:punnett-maize",
    "APQ-2022-23-29B": "4:punnett-maize",
    "APQ-2023-24-S2-32B": "4:punnett-abo",
    "CFPQ1-075": "1:punnett-achoo 3:pedigree-achoo",
    "CFPQ2-094": "3:pedigree-thalassemia",
    "EXEMP-04-la-3": "1:pedigree-colour-blind",
  },
  evolution: {
    "PYQ-2025-57-2-1-25": "2:selection-stabilising 4:selection-directional 6:selection-disruptive",
    "PYQ-2026-57-4-1-24": "2:selection-three",
    "SQP-2023-24-25": "4:selection-stabilising 5:selection-directional 6:selection-disruptive",
  },
  "organisms-and-populations": {
    "PYQ-2025-57-2-1-28": "1:logistic 4:exponential",
    "PYQ-2025-57-4-1-33": "4:logistic",
    "PYQ-2025-57-5-1-32": "4:exponential",
    "PYQ-2025-57-6-1-33B": "2:logistic",
    "PYQ-2025-57-7-1-33B": "2:logistic 3:exponential",
    "APQ-2023-24-S2-30": "3:exponential",
    "APQ-2023-24-S2-30B": "4:logistic",
    "CFPQ1-225": "1:age-declining",
    "CFPQ1-230": "3:plot-bacteria",
    "CFPQ1-234": "3:plot-seals",
    "NCERT-11-ex-8": "1:logistic-phases",
    "EXEMP-11-la-5": "4:logistic",
    "EXEMP-11-sa-15": "2:age-stable",
  },
  ecosystem: {
    "PYQ-2025-57-2-1-21B": "1:energy-1000000",
    "PYQ-2025-57-4-1-21B": "1:biomass-sea",
    "PYQ-2025-57-5-1-21B": "2:numbers-banyan",
    "PYQ-2025-COMPTT-57-S-1-21": "1:numbers-tree-insects",
    "SQP-2023-24-21": "1:biomass-sqp",
    "SQP-2024-25-21B": "2:numbers-grass 3:numbers-tree",
    "SQP-2025-26-21": "3:energy-200000",
  },
  "biodiversity-and-its-conservation": {
    "PYQ-2024-57-2-1-27": "1:vertebrate-pie",
    "PYQ-2024-57-3-1-21B": "1:species-area-log",
    "PYQ-2025-57-2-1-33": "4:species-area-both",
    "PYQ-2025-57-4-1-33B": "2:species-area-both",
    "PYQ-2025-57-5-1-32B": "3:species-area-both",
    "PYQ-2025-57-6-1-33": "2:species-area",
    "PYQ-2025-COMPTT-57-S-1-30": "2:species-area",
  },
  "biotechnology-principles-and-processes": {
    "PYQ-2023-57-1-1-22": "1:rdna-ecori",
    "PYQ-2024-57-1-1-27B": "5:action-ecori",
    "PYQ-2024-57-5-1-31": "1:pbr322",
    "SQP-2025-26-32B": "2:rdna-bamhi",
    "APQ-2022-23-31B": "1:gh-synthesis",
    "CFPQ1-215": "6:vector-firefly",
    "CFPQ2-016": "5:action-bamhi",
    "NCERT-09-ex-2": "1:action-ecori",
    "EXEMP-09-la-3": "1:bioreactor",
  },
  "biotechnology-and-its-applications": {
    "CFPQ2-031": "1:golden-rice",
    "NCERT-10-ex-9": "1:gh-cloning",
  },
  "human-health-and-diseases": {
    "PYQ-2023-57-5-1-29": "3:antibody",
    "PYQ-2024-57-2-1-25": "2:antibody",
    "PYQ-2024-57-4-1-25B": "1:antibody",
    "PYQ-2026-57-5-1-33": "1:antibody",
    "SQP-2023-24-33B": "1:retrovirus-replication",
    "NCERT-07-ex-9": "1:antibody",
    "EXEMP-07-la-1": "1:plasmodium-life-cycle",
  },
  "microbes-in-human-welfare": {
    "EXEMP-08-la-3": "1:biogas-plant",
    "EXEMP-08-sa-12": "2:bacteriophage",
  },
};

/** Rows without a "Diagram:" step -> the drawing or drawings shown as help with the model solution. */
const HELP: Record<string, Record<string, string>> = {
  "sexual-reproduction-in-flowering-plants": {
    "PYQ-2023-57-1-1-18": "double-fertilisation",
    "PYQ-2023-57-1-1-33": "pollination-types",
    "PYQ-2023-57-3-1-17": "pollen-development",
    "PYQ-2023-57-3-1-33B": "double-fertilisation",
    "PYQ-2024-57-2-1-31": "double-fertilisation",
    "PYQ-2024-57-5-1-25": "double-fertilisation",
    "PYQ-2025-57-1-1-32": "pollen-2-celled pollination-types",
    "PYQ-2025-57-4-1-31": "double-fertilisation",
    "PYQ-2025-57-5-1-33": "grass-embryo",
    "PYQ-2025-57-6-1-32": "embryo-sac double-fertilisation",
    "PYQ-2025-57-7-1-30": "pollination-types",
    "PYQ-2025-57-7-1-32B": "megaspore-to-embryo-sac embryo-sac",
    "PYQ-2026-57-2-1-31": "pistil-pollen-tube double-fertilisation",
    "PYQ-2026-COMPTT-57-7-1-17B": "megaspore-to-embryo-sac",
    "SQP-2026-27-17": "pollination-types",
    "SQP-2026-27-23": "embryo-sac-fertilised",
    "CFPQ1-025": "pollen-development",
    "CFPQ1-027": "pollination-types",
    "CFPQ1-029": "embryo-sac",
    "CFPQ1-033": "pollen-development",
    "NCERT-01-ex-2": "pollen-development megaspore-to-embryo-sac",
    "NCERT-01-ex-5": "megaspore-to-embryo-sac",
    "NCERT-01-ex-11": "double-fertilisation",
    "NCERT-01-ex-13": "grass-embryo",
    "NCERT-01-ex-17": "microsporangium",
    "EXEMP-01-la-2": "pollination-types",
    "EXEMP-01-sa-5": "grass-embryo",
    "EXEMP-01-sa-9": "pollen-development",
    "EXEMP-01-sa-10": "double-fertilisation",
    "EXEMP-01-vsa-6": "pistil-pollen-tube",
    "EXEMP-01-vsa-14": "double-fertilisation",
    "EXEMP-01-vsa-18": "double-fertilisation",
  },
  "reproductive-health": {
    "PYQ-2023-57-1-1-28": "art-map",
    "PYQ-2023-57-3-1-23": "art-map",
    "PYQ-2023-57-5-1-22": "vasectomy",
    "PYQ-2024-57-1-1-19": "ivf-et",
    "PYQ-2024-57-2-1-17": "copper-t",
    "PYQ-2024-57-2-1-22": "art-map",
    "PYQ-2024-57-3-1-23": "art-map",
    "PYQ-2024-57-5-1-17B": "amniocentesis",
    "PYQ-2025-57-1-1-26": "amniocentesis",
    "PYQ-2025-57-2-1-23": "copper-t",
    "PYQ-2025-57-5-1-19": "amniocentesis",
    "PYQ-2026-57-1-1-31B": "art-map copper-t",
    "PYQ-2026-57-2-1-25": "amniocentesis",
    "PYQ-2026-57-3-1-25": "ivf-et",
    "PYQ-2026-57-5-1-18": "amniocentesis",
    "PYQ-2026-COMPTT-57-7-1-18": "art-map",
    "SQP-2023-24-31": "art-map",
    "SQP-2023-24-31B": "copper-t vasectomy",
    "SQP-2024-25-31": "art-map",
    "SQP-2025-26-22": "vasectomy",
    "SQP-2026-27-22": "art-map",
    "APQ-2023-24-S1-24": "ivf-et",
    "APQ-2023-24-S1-31B": "amniocentesis",
    "APQ-2023-24-S2-31": "copper-t",
    "APQ-2023-24-S2-31B": "art-map",
    "CFPQ1-072": "art-map",
    "CFPQ2-107": "vasectomy",
    "NCERT-03-ex-8": "amniocentesis",
    "NCERT-03-ex-9": "art-map",
    "NCERT-03-ex-12": "ivf-et",
    "EXEMP-03-la-1": "art-map",
    "EXEMP-03-la-4": "amniocentesis",
    "EXEMP-03-sa-2": "art-map",
    "EXEMP-03-sa-3": "copper-t",
    "EXEMP-03-sa-5": "ivf-et",
  },
};

/** What every help caption starts with: the student loses nothing by not drawing it. */
export const HELP_CAPTION = "Extra help, not needed for marks: ";
const HELP_VERIFIED = "kit:biology - regenerated byte for byte; every label read against the row's whole answer, eye-checked at 340 px against the NCERT text or figure, 2026-12-26";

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

export const BIOLOGY_HELP_FIGURES: readonly BiologyFigureBinding[] = Object.entries(HELP).flatMap(([chapter, rows]) =>
  Object.entries(rows).flatMap(([row, spec]) =>
    spec.split(" ").map(
      (drawing, i, all): BiologyFigureBinding => ({
        kind: "asset",
        questionId: `C12B-${row}`,
        slot: "solution",
        filePath: `/figures/solutions/c12-biology/${chapter}/C12B-${row}${i ? `-${i + 1}` : ""}.svg`,
        alt: D[drawing]?.[1] ?? "",
        caption: `${HELP_CAPTION}${D[drawing]?.[0] ?? ""}`,
        source: { kind: "authored", kit: "biology" },
        ...(all.length > 1 ? { part: `Diagram ${i + 1}` } : {}),
        verifiedBy: HELP_VERIFIED,
        drawing,
      }),
    ),
  ),
);

/** Row id -> every "Diagram:" step a bound drawing covers (for the guard: no step of a bound row is left without its drawing). */
export const BIOLOGY_COVERED_STEPS: ReadonlyMap<string, readonly number[]> = new Map(
  Object.values(ROWS).flatMap((rows) => Object.entries(rows).map(([row, spec]) => [`C12B-${row}`, spec.split(" ").map((s) => parseInt(s, 10))] as const)),
);
