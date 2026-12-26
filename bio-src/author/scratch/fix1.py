import re
D='/home/claude/bio-src/author/'
class F:
    def __init__(s,f): s.f=f; s.t=open(D+f).read()
    def block(s,no,new):
        m=re.search(rf'^q\({no},.*?(?=^q\(|^P=|^C\.save|^\s*$)',s.t,re.S|re.M); assert m,no
        s.t=s.t[:m.start()]+new.strip('\n')+'\n'+s.t[m.end():]
    def sub(s,no,prs):
        m=re.search(rf'^q\({no},.*?(?=^q\(|^P=|^C\.save|^\s*$)',s.t,re.S|re.M); b=m.group(0)
        for x,y in prs:
            assert b.count(x)>=1,(no,x); b=b.replace(x,y)
        s.t=s.t[:m.start()]+b+s.t[m.end():]
    def save(s): open(D+s.f,'w').write(s.t)
M=F('mbi.py'); H=F('hhd.py')
M.sub(24,[("Assertion (A): In a cell that has no working DNA ligase, the new strand","Assertion (A): In a cell that has no working DNA ligase, at one replication fork the new strand")])
M.sub(14,[("diff='Hard',","")])
M.sub(48,[("The table shows whether the enzymes are present in the cells.","All were grown in a medium with no glucose. The table shows whether the enzymes are present in the cells. Take lactose itself as the inducer, as in NCERT."),
 ("Only the z gene, which codes for β-galactosidase, is faulty; the operon is induced and the y gene is normal, so permease is made.","Lactose enters and inactivates the repressor, so the operon is transcribed; the y gene is normal and gives permease, but the faulty z gene gives no working β-galactosidase.")])
M.sub(49,[("Name the type of vector that can carry the pieces into bacteria.","Name one type of vector that can carry the pieces into bacteria."),("(c) BAC (bacterial artificial chromosome).","(c) BAC (bacterial artificial chromosome); a plasmid or a bacteriophage is also correct."),("OR BAC;","OR BAC (or plasmid / bacteriophage);")])
M.block(23,r'''
q(23,1,FP,"The table shows DNA tests on blood of two persons, M and N, and on a hair found at a place.\nSample | VNTR bands (kb) | Length of a gene for an enzyme (kb)\nBlood of M | 7 and 3 | 1.5\nBlood of N | 6 and 2 | 1.5\nHair | 7 and 3 | 1.5\nAssertion (A): The hair can be that of M but not that of N.\nReason (R): The gene for the enzyme has the same length in all three samples.",
 "The hair has the bands of M (7 and 3 kb) and not those of N, so A is true. R is also true by the table, but a length that is the same in everyone cannot tell M from N, so it does not explain A.",None,"Uses a table of DNA tests to judge both statements.","which test in a table tells two persons apart",ar=True,key='B')
''')
M.block(34,r'''
q(34,2,CD,"Two viruses, V1 and V2, have RNA as their genetic material. The table shows what is found in cells infected with each virus, without and with a certain drug.\nInfected with | Drug | Viral DNA | New viral RNA | Viral protein\nV1 | no | absent | present | present\nV1 | yes | absent | present | present\nV2 | no | present | present | present\nV2 | yes | absent | absent | absent\n(a) Which enzyme is stopped by the drug? Why does it have no effect on V1? (1)\n(b) What does the last row show about the way V2 makes its new RNA? Write the flow of information in V2 up to protein. (1)",
 ["[½ mark] (a) Reverse transcriptase, which makes DNA on an RNA template.","[½ mark] V1 forms no DNA at any stage: its new RNA is copied from RNA.","[½ mark] (b) When viral DNA is not made, no new RNA or protein is formed, so V2 makes its new RNA from this DNA.","[½ mark] RNA → DNA → RNA → protein."],
 "(a) Reverse transcriptase; V1 makes no DNA. (b) New RNA is made from the viral DNA; RNA → DNA → RNA → protein","Works out the flow of information in two viruses from a table of results.","drug against reverse transcriptase, read from products")
''')
# HHD
H.sub(4,[("diff='Hard',",""),('"Release of haemozoin into the blood"','"Release of haemozoin into the blood from ruptured cells"')])
H.sub(9,[("diff='Hard',",""),("his antibodies are used up in killing the virus.","his antibodies are all used up in killing the virus in his blood.")])
H.sub(45,[(",diff='Hard'","")])
H.sub(2,[("Fixing fine wire mesh on doors and windows","Fixing fine wire mesh on the doors and windows of houses")])
H.sub(3,[("Fever will appear, but the RBCs will not rupture.","Fever will appear as usual, but the RBCs will not rupture.")])
H.sub(6,[("Weakened virus that acts as a vaccine","Weakened virus that acts as a vaccine in the dish")])
H.sub(16,[("the receptors now respond to much lower doses.","the receptors now respond even to much lower doses.")])
H.sub(19,[("has live virus, but in a very small dose.","has the live virus, but only in a very small dose.")])
H.block(14,r'''
q(14,1,CA,"The table shows the findings in four patients.\nPatient | CT scan | Cells of the tissue or blood under the microscope\nP | lump of 5 cm in the arm | like normal cells, all inside a covering\nQ | lump of 1 cm in the lung | abnormal, rapidly dividing cells among normal tissue\nR | lump of 3 cm in the neck | like normal cells, none in the tissue around\nS | no lump | very high count of abnormal white cells in blood and bone marrow\nWhich patients have cancer?",
 "The size of a lump, or its absence, does not decide; the cells do. Q has invading, rapidly dividing cells (malignant) and S has the increased cell counts of leukaemia. P and R have benign tumours that stay at their place.",None,
 "Weighs scan and microscope findings of four patients.","cells, not the size of a lump, show cancer",opts=["P and R only","Q only","Q and S only","P, Q and R only"],key='C')
''')
H.block(15,r'''
q(15,1,CA,"A student compares four cultures of the same human cells. G is a gene of these cells.\nCulture | Treatment | Activity of gene G | Growth of cells\n1 | none | 1 | normal\n2 | viral DNA joined far from G | 1 | normal\n3 | viral DNA joined next to G | 40 | uncontrolled\n4 | X-rays that damaged the DNA near G; no virus | 35 | uncontrolled\nThe best description of gene G is",
 "Growth is uncontrolled whenever G is very active, with or without a virus (3 and 4), and G is present in the normal cells (1). It is a cellular or proto-oncogene, a normal gene that can cause cancer when activated.",None,
 "Compares four cultures to find the nature of a gene.","proto-oncogene found from activity and growth",opts=["a viral oncogene brought by the virus.","a gene that only infected cells have.","a gene that stops cells from dividing.","a proto-oncogene of the normal cell."],key='D')
''')
H.block(17,r'''
q(17,1,DR,"Two runners have equal amounts of haemoglobin. If no carbon monoxide were present, 100 mL of the blood of each could carry 20 mL of oxygen. In runner P, who does not smoke, 1% of the haemoglobin is bound to carbon monoxide; in runner Q, a smoker, 9% is. How much less oxygen can 100 mL of Q's blood carry than that of P?",
 "Haemoglobin bound to carbon monoxide cannot carry oxygen. P: 20 × 0.99 = 19.8 mL; Q: 20 × 0.91 = 18.2 mL. The difference is 1.6 mL, one reason why Q becomes breathless sooner.",None,
 "Calculates the loss of haembound oxygen from smoking.","oxygen lost to carbon monoxide",bloom='Applying',opts=["0.8 mL","1.6 mL","1.8 mL","8.0 mL"],key='B')
''')
H.block(18,r'''
q(18,1,DR,"A sports body tests four male athletes twice, six months apart. The changes are given below.\nAthlete | Muscle mass | Sperm count | Urine passed in the last two days\nP | + 1 kg | no change | normal\nQ | + 9 kg | falls to one-fifth | normal\nR | no change | no change | three times the normal\nS | + 2 kg | no change | normal\nWhich athlete has most likely misused anabolic steroids, and which one diuretics?",
 "Anabolic steroids increase muscle bulk and, in males, decrease sperm production: only Q shows both. Diuretics increase the output of urine: R.",None,
 "Reads test results of four athletes to find two kinds of misuse.","test results show steroid and diuretic misuse",opts=["P and Q, in this order","R and Q, in this order","Q and R, in this order","S and R, in this order"],key='C')
''')
H.block(22,r'''
q(22,1,PT,"Two patients, M and N, both have fever and cough.\nPatient | Nose | Alveoli of the lungs (X-ray) | Pathogen found\nM | blocked, running | clear | Rhino virus\nN | normal | filled with fluid | Haemophilus influenzae\nAssertion (A): If the illness becomes severe, the lips and finger nails of N, and not of M, may turn greyish-blue.\nReason (R): The pathogens of both M and N can pass to a healthy person in droplets from a cough.",
 "N has pneumonia: with fluid in the alveoli less oxygen enters the blood, so A is true. M has a common cold, which does not infect the lungs. R is true, but the way both spread does not explain a difference between them.",None,"Uses findings of two patients to judge a prediction and a reason.","fluid in the alveoli and colour of the nails",ar=True,key='B')
''')
H.block(23,r'''
q(23,1,CA,"Two patients had a tumour removed by surgery.\nPatient | Size of the tumour | One year after surgery\nP | 6 cm | no tumour anywhere\nQ | 2 cm | tumours of the same kind of cells in liver and lungs\nAssertion (A): The tumour of Q was malignant, though it was smaller than that of P.\nReason (R): The larger a tumour is when it is found, the more likely it is that its cells have already spread, as the table shows.",
 "Tumours of the same cells in other organs show metastasis, so the tumour of Q was malignant: A is true. R is false: in the table the larger tumour had not spread and the smaller one had.",None,"Judges a tumour and a claim from data on two patients.","size does not show that a tumour is malignant",ar=True,key='C')
''')
H.block(24,r'''
q(24,1,HV,"A health team followed people who were in close contact with persons having HIV for five years.\nKind of contact | People followed | People who became infected\nshared meals and a room | 120 | 0\nshared needles for drugs | 40 | 11\nAssertion (A): These data support the demand that a student with HIV should be kept out of the school hostel.\nReason (R): HIV passes from one person to another in body fluids such as blood.",
 "None of the 120 people who shared meals and a room became infected, so the data go against the demand: A is false. R is true and agrees with the infections among those who shared needles.",None,"Uses contact data to judge a demand and the way HIV spreads.","contact data against isolation",ar=True,key='D',bloom='Evaluating')
''')
H.block(30,r'''
q(30,2,IM,"A baby has antibodies against tetanus at birth, though it has never been given any injection. Its mother was vaccinated during the pregnancy. The table shows the level in the baby's blood; the protective level is 10 units.\nAge (months) | 0 | 1 | 2 | 3 | 4\nAntibody level (units) | 60 | 30 | 15 | 7 | 3\n(a) Name the type of immunity the baby has. How do the data show that the baby is not making these antibodies itself? (1)\n(b) By what age should the first dose of the vaccine be given? Why will the vaccine protect for longer than the mother's antibodies? (1)",
 ["[½ mark] (a) Passive immunity (antibodies received through the placenta).","[½ mark] The level is highest at birth and only falls, to about half every month; it never rises.","[½ mark] (b) By about two months, as the level goes below 10 units between the second and the third month.","[½ mark] The vaccine gives active immunity: the baby makes its own antibodies and memory cells."],
 "(a) Passive immunity; the level only falls. (b) By about two months; active immunity has memory.","Reads the fall of antibodies in a baby and plans a vaccination.","when a mother's antibodies run out")
''')
H.sub(36,[("In which months should the town work hardest to prevent dengue?","In which months, before the peak, should the town work hardest to prevent dengue?")])
H.sub(48,[("it can be produced on a large scale; so it is available to more people.","it has only the pure antigen, so there is no need to handle the pathogen while making it; it can be produced on a large scale, so it is available to more people.")])
H.sub(51,[("[1 mark] (c) Surgery: the tumour is removed from the body. OR","[1 mark] (c) Any two approaches with their action, 1 mark each. Surgery: the tumour is removed from the body. Radiotherapy: tumour cells are irradiated lethally, with care of the normal tissue around. Immunotherapy: α-interferon activates the immune system to destroy the tumour. OR"),
 ("[1 mark] Radiotherapy: tumour cells are irradiated lethally, with care of the normal tissue around / immunotherapy: α-interferon activates the immune system to destroy the tumour (any one). OR","[1 mark] The second approach from this list, with its action. OR")])
H.sub(50,[("The graph shows the number of helper T-lymphocytes in their blood.","The graph shows the number of helper T-lymphocytes in their blood. Other infections become common when this number falls below 200 per mm³."),("; a line at 200 marks the level below which other infections are common","")])
H.block(57,r'''
q(57,5,IM,"A student studies an antibody that is specific to a bacterium S. The mass of one antibody molecule is 150 units.\nTest | Result\n1. All S–S bonds are broken | only two kinds of chains are found, of 25 and 50 units, in equal numbers\n2. Whole antibody is mixed with bacteria S | the bacteria join in clumps\n3. Single arms, cut from the antibody, are mixed with bacteria S | they bind to the bacteria, but no clumps form\n4. Whole antibody is mixed with another bacterium, T | no binding\n(a) How many chains of each kind does one molecule have? Show your working. (1)\n(b) Draw a labelled diagram of the molecule to show these chains and its antigen-binding sites. Mark with an arrow a place where a single cut across the molecule would leave both binding sites on one piece. (2)\n(c) Explain the difference between the results of tests 2 and 3. (1)\n(d) What does test 4 show? A person with this antibody is infected by T. Will the antibody help him? (1)",
 ["[1 mark] (a) Equal numbers of 25 and 50 make 150 only as (2 × 25) + (2 × 50): two light chains and two heavy chains (H₂L₂).","[1 mark] (b) Diagram: Y-shaped molecule of two long heavy chains and two short light chains along the arms, joined by S–S bonds; an arrow at the stem, below the S–S bonds between the heavy chains.","[1 mark] Labels: heavy chain, light chain, antigen-binding sites (at the tips of both arms), S–S bonds, place of the cut.","[1 mark] (c) A whole antibody has two binding sites, so it can hold two bacteria and link them into clumps; a single arm has only one site and cannot link two bacteria.","[1 mark] (d) The antibody is specific to the antigen of S; it does not bind to T, so it will not help him against T."],
 "(a) Two light and two heavy chains (b) Y-shaped molecule, cut in the stem below the S–S bonds of the heavy chains (c) Two sites link bacteria, one site cannot. (d) Specific to S; no help against T","Builds the structure of an antibody from data and uses it to explain results.","antibody structure worked out from masses and clumping",
 solfig="Y-shaped antibody molecule: two long heavy chains forming the stem and the inner sides of both arms; one short light chain along the outer side of each arm; S–S bonds between each light and heavy chain and two S–S bonds between the heavy chains at the hinge; antigen-binding sites at the tips of both arms; an arrow marks the cut across the stem below the S–S bonds between the heavy chains; labels: antigen-binding site, light chain, heavy chain, disulfide bond (S–S), place of the cut.",fam="HHD-antibody-pieces")
''')
H.sub(7,[("diff='Hard',","diff='Hard',fam=\"HHD-antibody-pieces\",")])
M.save(); H.save()
s=open(D+'lib.py').read()
a=s.index('IMAGINARY='); b=s.index('class Ch:')
s=s[:a]+r'''IMAGINARY={'MBI':{1,2,4,10,15,18,19,23,25,26,27,30,31,34,40,42,43,44,47,51,52,54,57,58,59,60},'HHD':{1,2,6,8,10,13,14,15,16,17,18,22,23,24,25,26,27,28,30,35,36,38,43,46,47,50,54,55,57,58,59}}
MARK='(The data are imaginary.)'
def tag(text):
    """Puts MARK after the lead-in: at the end of the first line, or in a one-line stem after the sentence that names the data."""
    assert 'imaginary' not in text,text[:80]
    L=text.split('\n'); i=1 if L[0].startswith('Read the following passage') else 0
    if len(L)>1: L[i]+=' '+MARK; return '\n'.join(L)
    m=re.search(r'\b(graph|figure|table)\b.*?[.?!](?= [A-Z]|$)',text)
    if m: return text[:m.end()]+' '+MARK+text[m.end():]
    k=re.search(r'.*[.](?= )',text); return text[:k.end()]+' '+MARK+text[k.end():]
'''+s[b:]
open(D+'lib.py','w').write(s)
