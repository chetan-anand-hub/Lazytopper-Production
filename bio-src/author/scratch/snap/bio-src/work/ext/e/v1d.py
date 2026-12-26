# food production chapter is removed; only tissue culture (kept in ch10) is taken
v.out('154','Single cell protein: Strategies for Enhancement in Food Production is removed')
v.out('157 158 160 161 163 164 166','animal husbandry / plant breeding: Strategies for Enhancement in Food Production is removed')
v.out('159 167','apiculture: Strategies for Enhancement in Food Production is removed')
v.out('162 165 169','plant or mutation breeding: Strategies for Enhancement in Food Production is removed')
v.out('168','somatic hybridisation: taught only in the removed Food Production chapter (doubtful; owner may restore)')
v.out('216-221 226','organism and abiotic environment / adaptations: removed')
v.out('246 249 257','ecological succession: removed')
v.out('247 248','carbon / phosphorus cycle: removed')
v.out('277-283','environmental issues: not in summative assessment')
v.out('245','refers to "this food web" but no food web is printed, so it cannot be answered as set (printed key A 383 kcal unsupported)')
a(155,'10.5','E','U','c',just='cells of many plant parts are totipotent, so whole plants can be micropropagated from them without any reproductive structure')
a(156,'10.5','M','A','f',just="the cells Sneha took are from the virus-infected part of the plant, not from a virus-free meristem, so her plantlets carry the virus",
  fig=[(88,[217.0,63.2,376.4,324.8])],figt="tomato plant with the parts taken by four students marked: David (shoot tip), Firoz (leaf), Sneha (stem), Tejas (root)",
  doubt="2:The booklet gives only the letter. Leaf cells (Firoz) would carry the virus as much as stem cells (Sneha); only the meristem is reliably virus-free.")
a(193,'9.6','M','U','c',ans='C',just='bacteria are routinely used as hosts to produce antibiotics, since the host cell or the introduced DNA confers resistance to the antibiotic made',
  kn='D. Yes, host bacteria lack the machinery (bacteria are in fact used as hosts to clone genes for antibiotic production).')
a(194,'9.3','H','N','f',steps='2:(a) (i) SacI: self-ligated vectors without the foreign gene / vectors with the foreign gene ligated at either of the two positions / self-ligated vectors without the foreign gene and without the neoR gene / self-ligated vectors with the foreign gene but without the neoR gene*§1:(ii) EcoRI: self-ligated vectors without the foreign gene / vectors with the foreign gene inserted inside the CmR gene*§0.5:(b) @11§0.5:@12§0.5:(c) @14§0.5:@15',
  fa='SacI gives several mixed products, EcoRI gives self-ligated or CmR-inserted vectors; EcoRI is better; the intact vector runs nearer the well.',krep=[('- ','')],
  fig=[(108,[149.6,420.6,443.8,674.0])],figt='circular map of vector X (6205 bp) with R6k ori, CmR containing an EcoRI site, two SacI sites, NeoR/KanR, gfp and RP4 oriT')
a(195,'9.7','M','A','g',steps='1:(a) Exponential (log) growth phase§1:It is the phase where biomass is highest, and each cell produces the recombinant molecule, so its concentration is highest§1:(b) Any one: addition of more microbes in the growth phase / adding fresh medium while removing the used-up medium§1:(c) A sterile condition means the absence of contaminating organisms in a system§1:(d) Any one: the bacterial culture of interest is added after sterilisation / the bacteria of interest are thermophilic and die only at a higher temperature than that used for sterilisation*',
  fa='Exponential phase; add fresh medium; no contaminants; culture added after sterilisation.',
  fig=[(109,[157.8,275.5,435.6,467.9])],figt='bacterial growth curve showing lag, exponential, stationary and death phases against time',
  note="The printed (d) second point reads 'thermophilic/die at higher temperature'; reworded for sense. NCERT links maximum biomass in the log phase to continuous culture.")
a(196,'9.3','M','U','x',steps='1:@1§1:@2§1:@3',krep=[('- ','')],fa='Fast replication, natural plasmids, no nuclear membrane.')
a(197,'9.1','M','U','x',steps='1:@1§1:@2',krep=[('- ','')],fa='Naked foreign DNA is degraded and, without an ori, is not replicated or inherited.')
a(198,'9.3','M','U','s',steps='1:@1§1:@2',krep=[('- ','')],fa='Restriction digestion, then ligation with DNA ligase.')
a(199,'9.2','M','A','s',steps='1:@1§1:@2',krep=[('- ','')],fa='Exonuclease, as it removes nucleotides from the ends of a strand.')
a(200,'9.1','M','A','x',steps='0.5:(a) True§1:@2§1.5:(b) Self-ligated vectors / two or more genes of interest ligated to each other / gene of interest ligated to the vector*§1:(c) @8§1:@9',krep=[('- ','')],
  fa='True (compatible sticky ends); self-ligated vector, self-ligated genes, recombinant vector; host grows if it takes up either recombinant or self-ligated vector.')
a(201,'9.3','M','E','c',steps='0.5:(a) True§1:@2§0.5:(b) False§1:@6',krep=[('- ','')],fa='(a) True; (b) False, the pathogenic (tumour) genes must be removed first.')
a(202,'9.6','H','U','p',steps='1:(a) The lipid bilayer of the cell membrane is amphipathic, with a hydrophobic (non-polar) interior*§1:Oxygen is non-polar and crosses easily, but DNA is highly polar (hydrophilic) and is repelled by the membrane*§1:(b) @5§1:Divalent calcium ions bind to DNA and neutralise its negative charge, so it can cross the cell membrane more easily*§1:(c) @8',krep=[('- ','')],
  fa='DNA is hydrophilic; Ca²⁺ offsets its charge; heat makes the membrane more fluid and porous.',kn="(a) says the membrane's outer ends are hydrophobic; in a lipid bilayer the outer ends are hydrophilic and the interior is hydrophobic.")
a(203,'9.5','M','U','d',steps='1:(a) @1§1:@2§0.5:(b) Step 1 (94 °C)§0.5:@6§1:(c) @7§1:(d) @8',krep=[('- ','')],
  fa='PCR is faster and needs no ori; step 1, by heat; no amplification; before ligation.')
a(204,'9.7','M','U','s',steps='1:@1§1:@2§1:@3',krep=[('- ','')],fa='Extraction, purification, storage at low temperature.')
a(205,'10.7','E','U','s',just='mice are physiologically similar to humans and they reproduce faster than monkeys')
a(206,'10.4','H','E','c',cut=7,ans='D',just='as a general statement a radioactive probe does appear on the film wherever it hybridises (only clones with a mutated gene fail to appear), while probing does rest on complementarity',
  kn='B. Both A and R true with R explaining A. A is true only for a clone carrying the mutated gene, which the assertion does not say.')
P='Meera wanted to study a cytoskeletal protein called MAP2. To do so, she needed to clone the gene to obtain a recombinant MAP2 protein. She had identified the gene for this specific protein and had the cloned DNA sequence ready for further processing.'
a(207,'9.3','E','A','p',pre=[P],just='a plasmid expression vector lets the gene be replicated and expressed in E. coli')
a(208,'9.4','M','A','p',pre=[P],just='gel electrophoresis separates DNA fragments by size, so the amplified MAP2 DNA can be separated from other fragments')
a(209,'9.3','M','A','f',just='plasmids 1 and 2 each have an origin of replication, a restriction site and a selectable marker, while plasmid 3 has no selectable marker',
  fig=[(118,[113.7,306.0,479.4,512.9])],figt='three circular plasmid maps: 1 with promoter, lacZ, restriction site and ori; 2 with cos gene, tetracycline resistance gene, restriction site and ori; 3 with rop gene, restriction site and ori')
a(210,'10.3','H','E','c',just='transposons are mobile elements that move through an RNA intermediate, and gene silencing by double-stranded RNA can act against that RNA',
  doubt='Printed key A. The reason calls all transposons self-replicating through RNA and the assertion that their mutations can be treated by silencing; both are loose.')
a(211,'10.7','E','R','r',steps='1:(a) @0§1:(b) @1',fa='Genes making it more sensitive are introduced, so effects show sooner.')
a(212,'9.6','H','N','f',steps='1:(a) Sample 1: EcoRI§1:Sample 2: BamHI§1:Sample 3: HindIII§1:(b) Grow the cells on a tetracycline medium (transformants survive, non-transformants die), then replica-plate on ampicillin*§1:HindIII cuts inside the ampicillin resistance gene, so recombinants grow on tetracycline but not on ampicillin*',
  fa='1 EcoRI, 2 BamHI, 3 HindIII; recombinants are tetracycline resistant and ampicillin sensitive.',
  kn='(b) says to grow on a plate with both ampicillin and tetracycline. HindIII disrupts ampR, so recombinants would die there; they grow on tetracycline only.',
  fig=[(119,[138.4,321.1,454.7,596.1]),(120,[163.2,61.2,430.0,430.3])],figt='plasmid map (7866 bp) with EcoRI at 0 and 4210, BamHI at 1236, 3569 and 4968, HindIII at 6024 and 7095; and an agarose gel of three digested samples against a size scale')
a(213,'10.1','M','A','f',steps='0.5:(a) Hormone: insulin§0.5:Disease: diabetes§0.5:(b) False§0.5:@4§1:(c) @5§1:(d) Challenge: getting insulin assembled into a mature form without the C-peptide sequence§1:Overcome: chains A and B were produced separately by rDNA technology in E. coli, extracted and joined by disulphide bonds to form human insulin',
  fa='Insulin, diabetes; false, it is mature insulin without C-peptide; A and B chains made separately and linked.',
  fig=[(120,[141.9,588.0,451.5,732.0])],figt='hormone drawn as two chains of beads joined by disulphide bonds')
a(214,'10.7','E','U','x',steps='1:(a) @0§1:(b) The statement is true§1:@3',krep=[('- ','')],fa='Organisms with altered genes; true, mice have a short life span so disease progress is studied faster.')
a(215,'9.1','M','C','s',steps='0.5:(a) @1§0.5:@2§0.5:@3§0.5:@4§0.5:@5§1.5:(b) Diagram: circular vector showing the origin of replication, the restriction/cloning site and a selectable marker*§1:Labels: origin of replication, restriction site, selectable marker, three genes for luciferase, luciferin and co-enzyme A*',krep=[('- ','')],
  fa='Isolate firefly genes, cut and ligate into a vector, select, deliver by micro-particles; vector with ori, cloning site, marker and the three genes.',
  sol='Circular plasmid with labelled ori, cloning (restriction) site, antibiotic resistance marker and three inserted genes for luciferase, luciferin synthesis and co-enzyme A.',
  note='Luciferin and co-enzyme A are not proteins; strictly the inserted genes are those of the enzymes that make them.')
a(222,'11.6','E','A','s',just='with births equal to deaths, a falling population means more individuals leave than arrive')
a(223,'11.2','E','U','s',just='the walnut harms other plants by a chemical and gains or loses nothing directly, which is amensalism',note='Amensalism has no subtopic of its own; filed under competition.')
a(224,'11.5','M','A','d',steps='0.5:Formula: dN/dt = rN(K − N)/K*§0.5:Substitution: 0.05 × 100 × (500 − 100)/500*§0.5:Calculation: = 0.05 × 100 × 0.8*§0.5:Answer: 4 deer per year',fa='4 deer per year.')
a(225,'11.6','M','A','f',steps='1:(a) Diagram: urn-shaped age pyramid with a narrow pre-reproductive base and a larger post-reproductive share*§1.5:Labels: post-reproductive, reproductive and pre-reproductive*§0.5:(b) Declining',
  fa='Urn-shaped, declining age pyramid.',sol='Declining (urn-shaped) age pyramid: narrow pre-reproductive base, wider reproductive and post-reproductive tiers, labelled.',
  fig=[(127,[109.8,119.6,483.6,230.8])],figt="news clipping: 'China plans to increase retirement age as population of elderly people rises'")
a(227,'11.6','E','A','d',steps='0.5:(a) Birth rate = (number of births / total population) × 1000*§0.5:(250/10000) × 1000 = 25 births per 1000 people§0.5:(b) Death rate = (number of deaths / total population) × 1000*§0.5:(970/10000) × 1000 = 97 deaths per 1000 people§0.5:(c) declining§0.5:lesser than§1:(d) Immigration: entry of individuals of the same species into the habitat§1:Emigration: exit of individuals of the species from the habitat',
  fa='25 per 1000; 97 per 1000; declining, lesser than; immigration and emigration.')
a(228,'11.6','M','A','d',steps='0.5:(a) Nₜ₊₁ = Nₜ + [(B + I) − (D + E)]§0.5:= 100 + [(10 + 5) − (8 + 3)] = 104§0.5:(b) Net increase§0.5:(c) 4',fa='104; net increase of 4.')
a(229,'11.6','M','N','f',steps='0.5:(a) Pyramid 1: 2020§0.5:Pyramid 2: 1980§1:(b) Pyramid 1, any one: more of the population is in the post-reproductive stage / it is in the declining phase§1:Pyramid 2, any one: more of the population is in the pre-reproductive and reproductive stages / it is in the expanding phase',
  fa='Pyramid 1 is 2020 (declining); pyramid 2 is 1980 (expanding).',fig=[(128,[133.9,196.2,459.5,312.8])],figt='two age pyramids of one country, labelled pyramid 1 and pyramid 2')
a(230,'11.5','M','A','d',steps='0.5:(a) X axis marked as time*§0.5:Y axis marked as population*§0.5:Diagram: all values plotted correctly*§0.5:Points joined by a line (an S-shaped curve)*§0.5:(b) Carrying capacity marked at about 5.3 × 10⁶ cells/mL*§0.5:(c) @7',
  fa='S-shaped curve levelling at about 5.3 × 10⁶ cells/mL, as growth stops after day 9.',sol='Sigmoid growth curve of bacteria (×10⁶ cells/mL against days: 0.5, 0.6, 1.0, 3.2, 5.2, 5.3, 5.3) with the carrying capacity marked by a horizontal line.')
a(231,'11.3','M','N','g',steps='1:(a) @0§0.5:(b) The number of wolves will increase§0.5:@3§0.5:(c) Any one: camouflage / poisonous (distasteful)§0.5:Camouflaged organisms blend with their surroundings because of their colour; distasteful organisms carry special chemicals in their bodies§0.5:(d) (i) The vegetation will decline§0.5:@12§1:(ii) Competition with another species',krep=[('- ','')],
  fa='Numbers cycle; wolves increase; camouflage; vegetation declines; competition limits rabbits.',
  doubt="(b) says 'migration of rabbits' without saying in or out; the printed answer assumes immigration.",
  fig=[(129,[136.1,98.5,457.2,307.8])],figt='graph of numbers of rabbits and wolves against generation, both cycling')
a(232,'11.4','E','A','s',steps='0.5:(a) Host: oak tree§0.5:Parasite: mistletoe§1:(b) Similarity, any one: the parasite and predator benefit / the host and prey are harmed / one species benefits and the other is harmed§1:Difference, any one: the parasite lives in or on the host, the predator does not / the parasite may or may not kill the host, the predator always kills its prey',
  fa='Oak is host, mistletoe parasite; one benefits, one is harmed; a parasite need not kill.')
a(233,'11.6','M','A','s',steps='0.5:(a) @1§0.5:@2§1:(b) A closed system has no individuals entering it from outside or leaving it',krep=[('- ','')],fa='I and E.')
a(234,'11.5','M','A','d',steps='0.5:(a) X axis marked as time*§0.5:Y axis marked as number of seals*§0.5:Diagram: all values plotted correctly*§0.5:Points joined by a line*§0.5:(b) Logistic growth§0.5:@7',krep=[('- ','')],
  fa='Logistic growth: fast at first, levelling near the carrying capacity.',sol='Sigmoid curve of seal numbers 1975 to 2010 (1500, 3000, 5500, 7400, 7200, 7100, 7050, 7100) levelling near the carrying capacity.')
a(235,'11.2','M','U','s',steps='0.5:(a) @1§0.5:@2§0.5:(b) @4§0.5:@5',krep=[('- ','')],fa='Limited resources, closely related species; feed at different times or on different parts.')
a(236,'11.2','M','A','s',steps='0.5:(a) False§0.5:@2§0.5:(b) Gray squirrel§0.5:@5',krep=[('Reason - ',''),('Reason The','The')],fa='False; the gray squirrel, as red squirrels restrict its access.')
a(237,'11.2','M','E','c',steps='0.5:(a) False§0.5:@2§0.5:(b) False§0.5:@5§0.5:(c) False§0.5:@9',krep=[('- ','')],fa='All three false.')
a(238,'11.1','M','N','s',steps='1:(iii), the senita cactus and senita moth§1:Only in (iii) are both species benefited (in (i) and (ii) one species is killed)*',fa='(iii).')
a(239,'12.1','E','U','s',just='surface water of the ocean is warmed by the sun and is rich in oxygen')
a(240,'12.4','M','E','c',just='energy used for growth stays as biomass and can pass to the next level, so the assertion is false, while growth does raise biomass')
a(241,'12.3','M','E','c',just='humus is organic, and fragmentation, leaching and catabolism before humification remove soluble inorganic nutrients',
  doubt='Printed key A. That the earlier steps remove most inorganic substances, and so explain why humus is organic, is doubtful.')
a(242,'12.3','M','A','g',just='decomposition is slow when moisture or temperature is too low or too high and fastest in between')
a(243,'12.4','M','A','s',just='humans feed at different trophic levels, so they may receive 10%, 1% or 0.1% of the energy fixed by producers')
a(244,'12.4','M','E','c',just='detritus food chains begin with dead organic matter, so plants are not the first level in every food chain')
a(250,'12.1','M','U','s',steps='3:Any three: @1 / @2 / @3 / @4',krep=[('- ','')],fa='Self-sustaining, closed nutrient cycling, spontaneous interactions.')
a(251,'12.2','E','A','d',steps='0.5:(a) NPP = GPP − R§0.5:NPP = 800 − 200 = 600 kilocalories/m²§1:(b) Low water availability and other conditions are not favourable for rapid photosynthesis*',fa='600 kilocalories/m²; scarce water limits photosynthesis.',
  note="The printed (b) reads 'are not unfavourable', an evident slip for 'not favourable'. The stem calls tundra a desert.")
a(252,'12.1','E','A','s',steps='1:Yes, a fish farm is an ecosystem§1:@2',krep=[('- ','')],fa='Yes: fish interact with one another and with their physical environment.')
a(253,'12.4','M','U','x',steps='1:(a) @1§1:(b) @2§1:(c) @3',fa='Faeces feed decomposers; not all producer biomass is eaten; light limits the deep ocean.')
a(254,'12.3','M','A','d',steps='0.5:(a) Coconut husks§0.5:@2§1:(b) It would be slower§1:@5',krep=[('- ','')],fa='Coconut husk (more lignin); slower in marshy soil, which lacks oxygen.')
a(255,'12.4','E','U','c',steps='1:Yes, it does§1:@1',krep=[('- ','')],fa='Yes: energy only changes form as it passes through trophic levels.')
a(256,'12.5','H','E','c',steps='0.5:(a) False§0.5:@3§0.5:(b) False§0.5:Zooplankton biomass can exceed that of phytoplankton because phytoplankton reproduce fast and are short-lived, not the zooplankton*§0.5:(c) True§0.5:@9',krep=[('- ','')],
  fa='(a) False; (b) False; (c) True.',kn="(b) marked True. The stem's reason is wrong: it is the phytoplankton that reproduce fast and live briefly.",
  doubt='(c): long-run instability of an inverted pyramid is debatable (aquatic inverted biomass pyramids persist).')
a(258,'13.1','M','U','c',just='biodiversity covers variation among organisms at every level, including all three cases')
a(259,'13.2','M','E','c',just='diversity changes mainly with latitude because climate differs mainly with latitude, not longitude')
a(260,'13.2','H','A','s',just='islands further from the mainland receive fewer species, which the booklet takes to lower the slope',
  doubt='Printed key B. Island biogeography often reports a steeper species-area slope for more isolated islands.')
a(261,'13.1','M','E','c',just='migration is not the only source of genetic diversity (mutation and recombination add to it), though the reason defines it correctly')
a(262,'13.4','M','E','c',just='plants are not always more prone to extinction, and cross-pollination does not make their diversity rise more easily than in animals')
a(263,'13.2','M','N','c',just='latitudinal gradients point to stable and favourable conditions supporting more species, not to better growth of individuals')
a(264,'13.1','M','N','f',just='both have the same number of species, but region Y has a more even spread of individuals among them',
  fig=[(149,[127.7,63.2,465.7,305.1])],figt='drawings of flowers, birds and trees spread over two equal areas, region X and region Y')
a(265,'13.4','E','U','s',just='a non-native species brought into the lakes is an alien species invasion')
a(266,'13.2','H','A','c',just='species-area slopes are much steeper when very large areas are analysed, while new immigrants need not steepen the slope',
  doubt='Printed key A. An increase in area gives steeper slopes only across very large areas, so DEFINITELY is too strong.')
a(267,'13.1','M','U','p',steps='1:@1§1:@2',krep=[('- ','')],fa='Low evenness means a few species dominate, which in time causes loss of biodiversity.')
a(268,'13.4','M','U','p',steps='1:@1§1:@2',krep=[('- ','')],fa='Existing species use the resources, leaving little for invaders.')
a(269,'13.4','M','A','s',steps='0.5:(a) (i) The rate of extinction decreases§0.5:@2§0.5:(ii) The rate of extinction increases§0.5:@6§1:(b) Any one: improve disaster management systems so that less is lost in a disaster / improve infrastructure to ensure sustainability',krep=[('- ',''),('This is because, in','In')],
  fa='Lower near the mainland, higher on a small island; better disaster management.')
a(270,'13.3','M','U','s',steps='1:@1§1:@2',krep=[('- ','')],fa='Losing producers, like losing wing rivets, endangers the whole system.')
a(271,'13.4','M','A','s',steps='1:(a) True§1:@2§1:(b) @4§1:@5§0.5:(c) Mutualism§0.5:(d) Co-extinction',krep=[('- ','')],fa='True; barnacles decline without whales; mutualism; co-extinction.')
a(272,'13.4','M','E','s',steps='1:(a) @1§1:@2§1:(b) @3',krep=[('- ','')],fa='Better-adapted GM varieties displace relatives; low diversity means poor ability to adapt and risk of extinction.')
a(273,'13.6','M','U','x',steps='1:@1§1:@2§1:@3',krep=[('- ','')],fa='Protects the whole habitat, better recovery, more humane.')
a(274,'13.6','M','A','s',steps='1:(a) @1§1:@2§0.5:(b) In-vitro fertilisation§0.5:@5',krep=[('- ','')],fa='Gametes are preserved and later used; like IVF for couples unable to reproduce naturally.')
a(275,'13.6','M','U','r',steps='2:Any two (1 mark each): @1 / @2 / @3',krep=[('- ','')],fa='High predation, harsh climate, habitat loss.')
a(276,'13.1','M','U','x',steps='1:@1§1:@2',krep=[('- ','')],fa='Well adapted to aquatic habitats and have had a long time to diversify.')
