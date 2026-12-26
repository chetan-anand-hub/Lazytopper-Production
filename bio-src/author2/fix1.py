import re
def ed(f,R):
    s=open(f).read()
    for a,b in R:
        assert s.count(a)==1,(f,s.count(a),a); s=s.replace(a,b)
    open(f,'w').write(s)
def row(f,no,new):
    s=open(f).read(); m=re.search(r'^q\(%d,.*?(?=^(?:q|case)\(|^C\.save|^$)'%no,s,re.S|re.M); assert m,no
    open(f,'w').write(s[:m.start()]+new.strip('\n')+'\n'+s[m.end():])
ed('hrp.py',[
 ("Which step does not take place in his testes?","Which is the first step that fails in his testes?"),
 ("about how much antibody can be expected in its blood, and what may happen","about how much antibody can be expected in its blood if it is fed now, and what may happen"),
 ("as the secretion of the seminal vesicles could not pass either.","as the secretion of the seminal vesicles could not pass either (also correct: no sperms and a much smaller volume of semen)."),
 ('"hCG without a pregnancy",','"hCG without a pregnancy",fam=\'progesterone-source\','),
])
row('hrp.py',28,'''q(28,1,MC,f"The highest LH and the progesterone were measured in two cycles of one woman.\\nCycle | Highest LH (units) | Progesterone on day 21 (units)\\n1 | 62 | 14\\n2 | 9 | 0.5\\n{I}\\nAssertion (A): No corpus luteum was formed in cycle 2.\\nReason (R): LH is secreted by the growing follicles of the ovary.",
 "A is true: in cycle 2 there was no LH surge, so the Graafian follicle did not rupture, and the very low progesterone on day 21 shows that there is no corpus luteum. R is false: LH is secreted by the anterior pituitary; the follicles secrete estrogens.",None,"Draws a conclusion from hormone data and checks the source of a hormone.","no surge, no corpus luteum",ar='C',bloom='Evaluating')''')
row('hrp.py',29,'''q(29,1,SP,f"A section of a seminiferous tubule of a healthy boy and of a healthy man was studied.\\nPerson | Spermatogonia | Sperms | LH and FSH in blood\\nBoy of 8 | 35 | 0 | very low\\nMan of 30 | 38 | many | normal\\n{I}\\nAssertion (A): The boy has no sperms because his tubules have no cells from which sperms can be formed.\\nReason (R): The secretion of GnRH increases greatly at the age of puberty.",
 "A is false: the boy has as many spermatogonia (35) as the man (38); what he lacks is LH and FSH. R is true: at puberty the increase of GnRH raises LH and FSH, and spermatogenesis begins.",None,"Tests a statement against data on a boy and a man.","spermatogonia without sperms",ar='D',bloom='Evaluating')''')
L="This follows the NCERT text; the law was changed in 2021."
row('rhl.py',2,'''q(2,1,NS,f"The wives of 100 men who were being treated for gonorrhoea were tested, whether they had a complaint or not.\\nWives tested | Found infected | Infected and with a complaint\\n100 | 58 | 14\\n{I} If only the wives with a complaint had been called for a test, about what part of the infected women would have been missed?",
 "Infected but without a complaint: 58 – 14 = 44. 44 ÷ 58 = 0.76, i.e. about 76%. Infected females are often without symptoms, so every partner should be tested.",None,
 "Calculates how many infections remain hidden without a test.","infections missed without a test",fam='sti-logic',
 opts=["*About 76 per cent","About 44 per cent","About 24 per cent","About 14 per cent"])''')
row('rhl.py',20,'''q(20,1,BC,f"Three groups of women, whose husbands have HIV, were followed for a year.\\nMethod used | Pregnancies per 100 women | New HIV infections per 100 women\\nnone | 82 | 9\\nCuT | 1 | 9\\ncondom | 12 | 1\\n{I}\\nAssertion (A): CuT prevents pregnancy very well but gives no protection from HIV.\\nReason (R): The copper ions released by CuT lower the fertilising capacity of sperms.",
 "Both are true. The table shows only 1 pregnancy, but as many HIV infections (9) as without any method. R explains the few pregnancies; it does not explain the lack of protection, which is due to CuT being no barrier to body fluids.",None,"Reads a table and separates protection from pregnancy and from infection.","CuT and HIV",ar='B',bloom='Evaluating')''')
row('rhl.py',21,'''q(21,1,IN,f"A clinic compared the success of IVF in two groups of women of the same age.\\nOviducts of the woman | Births per 100 embryo transfers into the uterus\\nboth open | 38\\nboth blocked | 39\\n{I}\\nAssertion (A): IVF with transfer into the uterus does not depend on open oviducts.\\nReason (R): In IVF the ovum is fertilised by the sperm in the ampulla of the oviduct.",
 "A is true: the success is the same with open and with blocked oviducts (38 and 39). R is false, and the data also speak against it: in IVF the ovum is fertilised outside the body, under simulated conditions in the laboratory.",None,"Uses data to judge a statement and to reject a false reason.","IVF with blocked oviducts",ar='C',bloom='Evaluating')''')
row('rhl.py',22,'''q(22,1,AM,"The register of a clinic in India lists three requests for amniocentesis.\\nRequest | Reason given\\n1 | an earlier child has Down's syndrome\\n2 | both parents carry the allele for sickle-cell anaemia\\n3 | the parents have two daughters and want to know the sex of the foetus\\nAssertion (A): The clinic must refuse all three requests by law.\\nReason (R): In India there is a statutory ban on amniocentesis for determining the sex of the foetus.",
 "A is false: only request 3 must be refused. Requests 1 and 2 are for finding genetic disorders of the foetus, which is allowed. R is true: the ban is on sex-determination, to check female foeticide.",None,"Applies the ban to three real requests.","what the ban covers",ar='D',bloom='Evaluating')''')
ed('rhl.py',[
 ("In each of these cases the pregnancy is a danger to the life of the woman.","In each of these cases the pregnancy brings a risk of grave injury to the health of the woman."),
 ("R is illegal, and S is beyond 24 weeks.","R is illegal, and S is beyond 24 weeks. "+L),
 ("so the decision needs more care.\"]","so the decision needs more care. "+L+"\"]"),
 ("A woman is 14 weeks pregnant, and the pregnancy endangers her life.","A woman is 14 weeks pregnant, and the pregnancy brings a risk of grave injury to her health."),
 ("Any one: risk of grave injury to her physical or mental health; a substantial risk that the child would be born with serious physical or mental abnormalities.","Any one: risk to her life; a substantial risk that the child would be born with serious physical or mental abnormalities; a pregnancy due to rape. "+L),
 ("grave injury to health or serious abnormality of the child\"","risk to her life, serious abnormality of the child, or rape\""),
 ("the risk is much higher and two practitioners must agree (½).\"","the risk is much higher and two practitioners must agree (½). "+L+"\""),
 ("Suggest two methods that she need not think of every day and that can be stopped when she wants a child.","Suggest two methods in which there is no pill to remember and which can be stopped when she wants a child."),
 ("; injections of progestogen; the once-a-week pill Saheli.","; injections of progestogen (alone or with estrogen)."),
 ("(b) Any two: IUD, implant, injections, Saheli","(b) Any two: IUD, implant, injections"),
 ("(b) Use your chart for this couple: the wife has normal ova, but both her oviducts are blocked; the husband's sperms are very few and weak. (1)","(b) Use your chart for this couple: after an illness the wife's ovaries form no ova, but her oviducts are open and her uterus is healthy; the husband's semen is normal. (1)"),
 ('"[½ mark] (b) ICSI, as very few and weak sperms cannot fertilise the ovum on their own.","[½ mark] The embryo with more than 8 blastomeres is then put into the uterus (IUT), as the oviducts are blocked."','"[½ mark] (b) GIFT: an ovum of a donor is transferred into her fallopian tube.","[½ mark] She cannot produce an ovum but can provide a suitable environment for fertilisation by her husband\'s sperms and for further development."'),
 ("(b) ICSI, then IUT (c) A legal","(b) GIFT with a donor's ovum (c) A legal"),
 ('"no oviduct for an early embryo",','"no oviduct for an early embryo",fam=\'embryo-transfer\','),
 ('"when and where to transfer",','"when and where to transfer",fam=\'embryo-transfer\','),
 ('"from twelve ova to one embryo",','"from twelve ova to one embryo",fam=\'embryo-transfer\','),
])
F='/home/claude/wt/bio-author-2/lazytopper/scripts/c12bio/authoredFiguresRepro.py'
ed(F,[('(252, 74, 292, 24, "4")','(177, 126, 124, 200, "4")')])
