exec(open('/home/claude/bio-src/work/b4/y19f.py').read().split('go("57-3-1"')[0])
P="C12B-PYQ-2019-57-5-1-"
def rep(pairs): return "".join(f"=X {q} {P}{i}\n" for q,i in (p.split(':') for p in pairs.split()))
def x(q,i): return f"=X {q} {i}\n"
FORK="C12B-PYQ-2024-57-5-1-26"; TIL="C12B-PYQ-2022-57-1-1-06B"; SPM="C12B-NCERT-02-ex-8"; TUB="C12B-PYQ-2019-57-2-1-15B"
MOR="C12B-PYQ-2020-57-5-1-26"; GRIF="C12B-PYQ-2026-57-3-1-31"; LAC="C12B-PYQ-2026-57-1-3-32"
def aside(q,what,why=FOOD): return f"=A {q} {what}: {why}\n"
EVO="Ecological succession is removed from the 2026-27 syllabus."
go("57-5-2",rep("1:04")+'''##SEC A 1
#2|8|Microbes in food|ERn
How do lactic acid bacteria (LAB) initiate setting of milk into curd ?
½| LAB produce acids that coagulate the milk proteins.
½| The acids also partially digest the milk proteins.
'''+rep("3:05 3-OR:05B 4:03 5:01 5-OR:01B")+aside(6,"Sugarcane crossing (plant breeding)")+rep("7:09 7-OR:09B")+'''##SEC B 2
#8|2|Embryo development|ERn
State the fate of trophoblast of a human blastocyst at the time of implantation and that of the inner cell mass immediately after implantation.
1| The trophoblast layer gets attached to the endometrium.
1| The inner cell mass gets differentiated as the embryo.
'''+rep("9:07 10:11")+aside(11,"Multiple ovulation embryo transfer (animal breeding)")+rep("11-OR:10B")+'''##SEC B 2
#12|13|Patterns of biodiversity|ERn
Compare the ecological biodiversity existing in India and Norway.
1| India has a greater ecosystem diversity than Norway.
1| India has deserts, rain forests, mangroves, coral reefs, wetlands, estuaries and alpine meadows.
'''+rep("13:17 14:18")+x("14-OR",FORK)+'''##SEC C 3
#15|6|Biological evolution|MUn
How does the study of fossils support organic evolution ? Explain.
1| Fossils in different sedimentary layers indicate the geological period in which the organisms existed.
1| They show that life forms varied over time and that some are restricted to certain geological time spans.
1| Hence new forms of life have arisen at different times in the history of the earth.
'''+rep("16:20 17:13 18:14 18-OR:14B 19:16 20:22 20-OR:22B")+'''##SEC C 3
#21|10|Genetically modified|MUn
How have biotechnologists effectively used Agrobacterium tumefaciens in plants and retroviruses in animals ? Explain.
½| Agrobacterium tumefaciens has a tumour inducing (Ti) plasmid.
½| The Ti plasmid has been modified into a cloning vector that is no longer pathogenic to plants.
½| It still delivers genes of interest into a variety of plants.
½| Retroviruses of animals have been disarmed.
½| They are used to deliver desirable genes into animal cells.
½| The vector carrying the ligated gene is transferred into the host, where it multiplies.
'''+x(22,TUB)+aside(23,"Biofortification of crops")+rep("23-OR:19B")+f"=A 24 Acclimatisation to high altitude (Ladakh trip): {ADA}\n"+rep("25:25 25-OR:25B")+'''##SEC D 5
#26|5|Transcription|MUn
(a) Explain the process of transcription in a prokaryote.
(b) List only, the two additional complexities observed in the process of transcription in eukaryotes.
½| (a) A single DNA-dependent RNA polymerase transcribes all types of RNA in bacteria.
½| It binds to the promoter and initiates transcription.
½| It uses nucleoside triphosphates and polymerises in a template-dependent, complementary manner.
½| It opens the helix and continues elongation.
½| Only a short stretch of RNA stays bound to the enzyme.
½| At the terminator the nascent RNA and the enzyme fall off.
1| (b) First: there are at least three RNA polymerases in the nucleus with a division of labour (I: rRNA; II: hnRNA; III: tRNA, 5S rRNA, snRNA).
1| Second: the primary transcript has introns and exons and needs processing (splicing, capping and tailing).
'''+x("26-OR",MOR)+f"=A 27 Ecological succession, with a part on co-evolution, set as one question: {EVO}\n"+rep("27-OR:27B"))
go("57-5-3",rep("1:03")+'''##SEC A 1
#2|8|Microbes as bio-fertilisers|ERn
How are the members of genus Glomus useful to organic farmers ?
½| Glomus forms mycorrhiza (a fungal symbiont of roots).
½| It absorbs phosphorus from the soil and passes it to the plant.
'''+rep("3:05 3-OR:05B 4:01 4-OR:01B 5:04")+f"=A 6 Body temperature regulation by regulators: {ADA}\n"+rep("7:07")+aside(8,"Single cell protein against malnutrition")+aside(9,"Multiple ovulation embryo transfer (animal breeding)")+rep("9-OR:10B 10:09 10-OR:09B 11:11")+'''##SEC B 2
#12|3|Infertility|MUn
How can childless couples be helped by the following assisted reproductive technologies :
(a) GIFT
(b) Cytoplasmic Sperm Injection
½| (a) Gamete intra fallopian transfer: an ovum collected from a donor is transferred into the fallopian tube of a woman.
½| She cannot produce an ovum but can provide a suitable environment for fertilisation and development.
½| (b) Intra cytoplasmic sperm injection (ICSI): an embryo is formed in the laboratory.
½| A sperm is injected directly into the ovum.
'''+rep("13:16 14:22 14-OR:22B")+'''##SEC C 3
#15|6|Darwin|EUn
Compare the mechanism of evolution as put forth by Charles Darwin and de Vries.
1| Darwin: minor variations accumulate through natural selection; de Vries: mutation causes evolution.
1| Darwinian variations are small and directional; mutations are random and directionless.
1| Darwinian evolution is gradual; de Vries held that sudden mutations (saltation) cause it.
'''+rep("16:13 17:14 17-OR:14B")+x(18,TUB)+rep("19:17")+aside(20,"Biofortification of crops")+rep("20-OR:19B")+'''##SEC C 3
#21|9|Restriction enzymes|MUn
Write by taking a suitable example, the convention followed for naming the restriction enzymes.
½| The first letter comes from the genus of the prokaryote.
½| The next two letters come from the species.
½| Example: in EcoRI, ‘Eco’ comes from Escherichia coli.
½| The letter ‘R’ is derived from the name of the strain.
½| Roman numerals follow the name.
½| They indicate the order in which the enzymes were isolated from that strain.
'''+rep("22:18")+x("22-OR",FORK)+rep("23:20")+"=A 24 The phosphorus cycle: nutrient cycling is removed from the 2026-27 syllabus.\n##SEC D 5\n"+x(25,GRIF)+'''#25B|6|Adaptive radiation|MUn
(a) Differentiate between convergent and divergent evolution by taking one suitable example of each.
(b) Explain adaptive radiation with the help of suitable examples.
1| (a) In convergent evolution structures that are not anatomically similar develop to perform a similar function; in divergent evolution the same structure develops along different directions for different needs.
1| Convergent example: eyes of octopus and mammals, or flippers of penguins and dolphins.
1| Divergent example: thorns of Bougainvillea and tendrils of Cucurbita, or vertebrate forelimbs.
½| (b) On the Galapagos islands the original stock of finches was seed eating.
½| From it forms with altered beaks arose, becoming insectivorous and vegetarian finches.
½| Different species evolve in a geographical area starting from one point.
½| They radiate to other areas or habitats; this is adaptive radiation.
'''+f"=A 26 Ecological succession, with a part on co-evolution, set as one question: {EVO}\n"+rep("26-OR:27B 27:25 27-OR:25B"))
