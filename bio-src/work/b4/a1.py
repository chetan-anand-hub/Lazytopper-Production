from lib import *
from mcq import mcq
from m import split
P='../../pdf/C12_Biology_APQ_2021-22_Term1.pdf'
# n|ch|sub|code|ans|explanation|why
TAB='''
1|1|Development of male|ERn|D|The pollen grain is the male gametophyte.
2|1|Outbreeding|MPy|D|Cleistogamous flowers are self-pollinated and need no external pollinator.|Applies cleistogamy to a named plant
3|1|Apomixis|MUn|C|Parthenocarpic fruits form without fertilisation and are seedless.
4|1|Development of seed|MUn|C|Albuminous seeds keep food in the endosperm and ex-albuminous seeds in the cotyledons.
5|2|Male and female repro|MPy|B|Sperm pass from the testis (S) through the vas deferens (Q) and the urethra (R) to the exterior (P).|Traces a route on a labelled figure
6|4|Sex determination|ERn|C|A Y-bearing sperm fertilising the X-bearing egg gives a male.
7|2|Menstrual|MPy|A|LH and FSH peak in the middle of the cycle, around ovulation.|Chooses the graph matching a cycle
8|4|Chromosomal dis|ERn|B|Down's syndrome is due to trisomy of chromosome 21.
9|4|Mendelian disorders|EPy|A|An autosomal recessive disorder appears only in ff offspring.|Applies a cross to a named disorder
10|4|Chromosome theory|MUn|B|Sutton and Boveri placed genes on homologous chromosomes that separate at anaphase of meiosis.
11|1|Pollen-pistil|MUn|B|Without compatible pollen there is no fertilisation, so no embryo forms; egg and embryo sac form before pollination.
12|1|Flower structure|ERn|C|A dithecous anther with two sporangia in each lobe is tetrasporangiate.
13|4|Sex linked|MUn|B|X-linked genes lie on the X chromosome and an affected mother passes the allele to all her sons.
14|4|Pleiotropy|MUn|C|Phenylketonuria shows several effects of one gene.
15|4|Mendelian disorders|MPy|A|Only males descended from affected males are affected: Y-linked.|Reads a given pedigree
16|2|Pregnancy|MUn|C|The placenta makes hormones, exchanges gases and removes wastes; it does not produce antibodies.
17|4|Mendelian inh|MPy|B|A 1 : 1 test cross ratio means the unknown plant is heterozygous.|Infers a genotype from a test cross
18|4|Chromosomal dis|MUn|D|They arise from failure of chromatid segregation or cytokinesis, can involve autosomes, and can be inherited.
19|5|DNA packaging|MPy|B|P is a nucleosome and Q the DNA.|Labels a drawn level of packaging
20|1|Development of seed|MUn|B|A dormant seed loses water and has a low metabolic rate.
21|5|Genetic code and|MPy|B|Inserting a single base shifts the reading frame.|Judges changes to a given sequence
22|5|Genetic code and|EUn|B|Several codons for one amino acid show the code is degenerate.
23|5|Structure of DNA|MPy|C|G = C = 18%, so A = T = 32%.|Applies Chargaff's rule to base data
24|4|Polygenic|MPy|B|A dark-skinned offspring carries at least one dominant allele.|Reasons about a given polygenic case
25|4|Mendelian disorders|MNn|D|Not all genetic disorders are inherited, but genes are on chromosomes.
26|5|Transcription|MNn|C|The official key: A true, R false.
27|3|Infertility|MNy|A|Culturing in the vagina replaces the incubator, which lowers the cost.|Judges statements about a new technology
28|1|Apomixis|MNn|D|Apomixis forms seeds without fertilisation; the fruits are not seedless.
29|2|Fertilisation|MPy|A|Without an acrosome the sperm cannot penetrate the egg.|Predicts the effect of a described condition
30|2|Fertilisation|EUn|B|Ovulation, fertilisation, implantation, foetal development, birth.
31|4|Chromosomal dis|MPy|D|XXY is Klinefelter's syndrome: a sterile male.|Reads a karyotype
32|4|Linkage|MUn|C|Linked genes are on one chromosome and need not assort independently; genes in a dihybrid cross need not be linked.
33|4|Co-dominance|MPy|C|One parent's character: complete dominance; blend: incomplete dominance; both: codominance.|Classifies three described results
34|4|Mendelian inh|EPy|D|All F₁ plants are FfGg.|Works out a given cross
35|1|Development of seed|MPn|C|In apple the thalamus forms the fleshy part: it does not wither and the fleshy part is not the ovary.|Judges events for a named fruit
36|1|Double fert|ERn|D|One male gamete fuses with two polar nuclei.
37|5|Search for genetic|MUn|B|Proteases and RNases did not affect transformation.
38|5|Genetic code and|MUn|B|The code is nearly universal, and codons are triplets of bases that code for amino acids.
39|5|Structure of DNA|EUn|C|The two strands are antiparallel, not parallel.
40|5|DNA replication|MUn|D|Density gradient centrifugation separates DNA containing the nitrogen isotopes by density.
41|2|Fertilisation|MPy|B|Sperm travel through cervix and uterus to the ampulla of the fallopian tube.|Chooses the correct drawn path
42|2|Spermatogenesis|MPy|B|Mitochondria supply energy for movement, so motility falls.|Applies cell function to a new finding
43|5|Translation|EUn|C|tRNA reads the genetic code.
44|5|Gene expression|HPy|B|An unknown sugar is not the inducer, so the repressor stays bound.|Predicts operon behaviour with a new sugar
45|5|DNA fingerprinting|EPy|B|Suspect 2 matches every band from the crime scene.|Matches DNA fingerprints
46|5|Translation|EUn|C|The anticodon pairs with the codon, so the code is read accurately.
47|5|DNA replication|MPy|C|One strand is made continuously towards the fork and the other in fragments, both 5′ → 3′.|Judges drawn replication forks
48|5|Central Dogma|EUn|D|DNA is transcribed to mRNA, which is translated.
49|3|Birth control|MPy|B|Q marks the vas deferens.|Applies a new method to a figure
50|3|Birth control|MPy|B|A coating that disables sperm damages their membrane or tail.|Infers the action of a new method
51|3|Birth control|MPy|D|The polymer can be dissolved to restore fertility.|Compares a new method with vasectomy
52|3|Birth control|MNy|C|Proven fertility shows that any failure to conceive is due to the method.|Explains a trial condition
53|1|Pollen-pistil|EPy|D|Bagging prevents unwanted pollen from reaching the stigma.|Applies bagging to a field study
54|1|Pollen-pistil|EPy|C|Pistillate flowers have no anthers to remove.|Applies emasculation to cases
55|1|Pollen-pistil|MUn|D|Crop improvement aims at disease resistance, yield and desired characters, not more female flowers.
56|5|Transcription|ERn|C|Exons are the coding sequences.
58|5|Transcription|MUn|C|hnRNA is fully processed to mRNA once introns are removed by splicing.
59|4|Mendelian inh|MPy|C|A ppqqrr offspring needs p, q and r from each parent: PpQqRr.|Infers parental genotypes
60|2|Male and female repro|MPy|C|The prostate gland is missing from the drawing.|Spots a missing organ in a figure
'''
KEY={16:"Official CBSE key differs: D (all, including antibodies); the placenta does not produce antibodies.",35:"Official CBSE key differs: B (only 2); statement 4 is also not true of apple.",55:"Official CBSE key differs: C (to conserve desired characters).",58:"Official CBSE key differs: D (tailing)."}
DOUBT={26:"The assertion says 'translation' where 'transcription' seems meant.",57:""}
FIG={5:"Diagram of the male reproductive system labelled P, Q, R, S @2",7:"Graph of oestrogen and progesterone over the cycle, then four option graphs A to D with LH and FSH @3",15:"Pedigree over three generations, affected shaded @5",19:"Beads-on-string DNA packaging with P and Q labelled @7",21:"An RNA of seven codons with their amino acids @7",31:"Human karyotype showing XXY @10",40:"Meselson and Stahl experiment with ultracentrifuge bands @12",41:"Four drawings A to D of sperm paths in the female reproductive system @13",45:"DNA fingerprints of the crime scene and three suspects @14",47:"Four drawings A to D of a replication fork with strands P and Q @15",48:"Central dogma flow with P, Q, R @15",49:"Male reproductive system labelled P, Q, R, S @16",60:"Side view of the male reproductive system with a part missing @18"}
N="No explanation is printed; the answer key prints letters only."
ctx49="A new birth control method for men known as RISUG (Reversible Inhibition of Sperm Under Guidance) is under testing. The procedure involves injection of a nontoxic polymer inside of the vas deferens. The polymer forms a coating on the inner lining of vas deferens. As sperms pass through, they are chemically disabled by the polymer. Hence, there is ejaculation but the sperms are incapable of fertilising the egg. At any stage if needed, the polymer film can be dissolved and removed using specific injections.\n"
ctx53="A student researching on an artificial crop improvement project in wheat growing in a certain field saw that wheat plants were covered with bags made up of butter paper.\n"
S=split(P)
def auto(n):
    s,o=mcq(P,n); o=[re.split(r"\s+(?:Case:|\*\*\*|\d\d\.\s)",x)[0] for x in o[:4]]; return s,o
dsl=""
def E(n,ch,sub,code,a,e,w,stem,opts):
    global dsl
    if 49<=n<=52: stem=ctx49+stem
    if 53<=n<=55: stem=ctx53+stem
    dsl+=f"#{n}|{ch}|{sub}|{code}\n{stem}\n1| {e} (authored)\nO: {' ~ '.join(opts)} = {a}\n"
    if w: dsl+=f"W: {w}\n"
    if n in FIG: dsl+=f"G: {FIG[n]}\n"
    if n in KEY: dsl+=f"K: {KEY[n]}\n"
    if n==26: dsl+=f"P: key-doubtful\nN: {DOUBT[26]}\n"
for l in TAB.strip().split("\n"):
    p=l.split("|");n=int(p[0]);w=p[6] if len(p)>6 else ""
    if n==7: stem="Shown here is how the levels of hormones Estrogen and Progesterone change during the menstrual cycle. Which of these correctly shows how the levels of Luteinizing hormone (LH) and Follicle-stimulating hormone (FSH) change during the same cycle?";o=["Graph A","Graph B","Graph C","Graph D"]
    elif n==41: stem="Which of the following correctly represents the path taken by the sperm (indicated by the arrows) inside the female reproductive system till the point it may meet an egg cell (indicated by the point)?";o=["Drawing A","Drawing B","Drawing C","Drawing D"]
    elif n==47: stem="Which one of the images of the replicating fork given below represent the process correctly?";o=["Image A","Image B","Image C","Image D"]
    else: stem,o=auto(n)
    E(n,p[1],p[2],p[3],p[4],p[5],w,stem,o)
s,o=auto(57)
E(57,5,"Genome","HPy","B","99.9% of 3 × 10⁹ bases are identical between humans; the key takes 3 × 10⁶ matching pairs to be a different individual's sample.","Reasons from a genome similarity figure",s.replace("3 * 109","3 × 10⁹").replace("’?'","?").replace("individual?'","individual?"),["3 × 10⁹","3 × 10⁶","3 × 10³","3 × 10⁸"])
dsl+="P: key-doubtful\nN: More than one option is far below 99.9% of the genome; the question is loosely worded.\n"
run("APQ_2021-22_T1",dsl,dict(prefix="C12B-APQ-2021-22-T1-",fname="apq_2021-22_t1",source="cbse-practice",session="2021-22",sourceDoc="CBSE Additional Practice Questions 2021-22 Term 1"))
