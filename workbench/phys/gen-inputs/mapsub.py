"""Lane sub-topic label -> curriculum IN sub-topic, by ordered keyword rules per chapter (first match wins).
Writes /home/claude/pi3/aliases_new.json ({topicKey: {raw: target}}) and prints the mapping table for review."""
import re, sys, json, collections

R = {
 "c12-phys-electric-charges-and-fields": [
  (r"gauss|spherical shell|infinite (plane|sheet)|charged (sheet|plane|wire|shell|sphere)|line charge|plane sheet|thin (infinite|long|spherical)|cylinder", "Gauss's theorem and its applications"),
  (r"flux", "Electric flux"),
  (r"torque|dipole in (a )?(uniform|non-uniform)|dipole.*(equilibrium|potential energy|uniform field)", "Torque on a dipole in a uniform electric field"),
  (r"dipole", "Electric dipole and the field due to a dipole"),
  (r"field lines|lines of force", "Electric field lines"),
  (r"continuous|superposition|charge density|ring", "Superposition principle and continuous charge distribution"),
  (r"coulomb|force between|forces? on|multiple charges|equilibrium of charges|three charges|net force", "Coulomb's law and forces between multiple charges"),
  (r"quanti|conservation|charging|properties of charge|charge on|induction|electroscope|basic", "Electric charges and conservation of charge"),
  (r"field|motion of a charge|charged particle|deflection|oil drop|acceleration", "Electric field and force on a charge in a field"),
 ],
 "c12-phys-electrostatic-potential-and-capacitance": [
  (r"energy (stored|density)|energy of a (charged )?capacitor|stored energy|energy in", "Energy stored in a capacitor"),
  (r"combination|series|in parallel|network|equivalent capacitance|grouping|three-plate|bridge|redistribution", "Combination of capacitors in series and in parallel"),
  (r"parallel.?plate|slab|with (a )?dielectric|dielectric (slab|constant|inserted)|capacitors? with dielectric", "Parallel plate capacitor with and without a dielectric"),
  (r"dielectric|polari[sz]", "Dielectrics and electric polarisation"),
  (r"capacit", "Capacitors and capacitance"),
  (r"conductor|shielding|cavity|free charge|bound charge", "Conductors, free charges and bound charges"),
  (r"equipotential", "Equipotential surfaces"),
  (r"potential energy|work done|energy of a system|dipole in (a |an )?(external |uniform )?field|electrostatic energy", "Potential energy of a system of charges and of a dipole in a field"),
  (r"point charge|dipole|system of charges|due to|charges", "Potential due to a point charge, a dipole and a system of charges"),
  (r"potential|gradient|field and potential", "Electric potential and potential difference"),
 ],
 "c12-phys-current-electricity": [
  (r"wheatstone|balanced bridge", "Wheatstone bridge"),
  (r"kirchhoff|loop rule|junction rule|network", "Kirchhoff's rules"),
  (r"(cells?|batter).*(series|parallel|combination|mixed|grouping)|(series|parallel|combination).*cells?|equivalent emf", "Combination of cells in series and in parallel"),
  (r"internal resistance|emf|terminal (potential|voltage)", "Internal resistance, potential difference and emf of a cell"),
  (r"temperature|thermistor|coefficient", "Temperature dependence of resistance"),
  (r"drift|mobility|relaxation", "Drift velocity, mobility and their relation with current"),
  (r"power|energy|heat|joule|bulb|electrical energy", "Electrical energy and power"),
  (r"combination of resistors|series|parallel|equivalent resistance|resistors? (in|combination|network)|combination", "Combination of resistors"),
  (r"resistivity|conductivity|stretch|resistance of a wire|dependence of resistance|wire", "Resistivity and conductivity"),
  (r"ohm|v-?i|i-?v|characteristic|non-?ohmic|resistance", "Ohm's law and V-I characteristics"),
  (r"current|charge", "Electric current and flow of charges in a conductor"),
 ],
 "c12-phys-moving-charges-and-magnetism": [
  (r"galvanometer|ammeter|voltmeter|shunt|sensitivity", "Moving coil galvanometer and its conversion to ammeter and voltmeter"),
  (r"torque|couple", "Torque on a current loop in a magnetic field"),
  (r"magnetic (dipole|moment)|dipole|orbiting electron|bohr magneton|magnetic moment", "Current loop as a magnetic dipole"),
  (r"parallel (wires|conductors|currents|current-carrying|beams)|between (two )?(parallel|long) (wires|current|conductors|beams)|beams of moving|definition of (the )?ampere|ampere \(unit|force per unit length", "Force between parallel currents and the ampere"),
  (r"force on a (current|conductor|wire|straight|rod)|conductor in a magnetic|current.?carrying (conductor|wire|rod).*force|force.*current.?carrying|wire in a magnetic|rod", "Force on a current-carrying conductor in a magnetic field"),
  (r"lorentz|moving charge|\bcharge\b|charged particle|velocity selector|helical|circular (path|motion)|motion of (a )?charge|cyclotron|crossed|proton|electron|alpha|deflection|trajectory|radius of", "Force on a moving charge in magnetic and electric fields"),
  (r"solenoid", "Straight solenoid (qualitative)"),
  (r"ampere|amp\u00e8re|straight|long (straight )?(wire|conductor)|infinitely long|parallel opposite|inside and outside|antiparallel", "Ampere's law and the infinitely long straight wire"),
  (r"biot|circular (loop|coil)|loop|coil|arc|axis|centre", "Biot-Savart law and the circular current loop"),
  (r"oersted|magnetic field", "Magnetic field and Oersted's experiment"),
 ],
 "c12-phys-magnetism-and-matter": [
  (r"curie|temperature", "Magnetisation and the effect of temperature"),
  (r"para|dia|ferro|suscept|permeab|magnetic (properties|material)|domain|materials", "Para-, dia- and ferromagnetic substances"),
  (r"magneti[sz]ation|intensity", "Magnetisation and the effect of temperature"),
  (r"torque|force and torque", "Torque on a bar magnet in a uniform field (qualitative)"),
  (r"field lines|gauss", "Magnetic field lines"),
  (r"field (on|of|due)|axis|equatorial|dipole", "Magnetic field of a magnetic dipole (qualitative)"),
  (r"bar magnet|solenoid|cut|moment", "Bar magnet and its equivalent solenoid (qualitative)"),
  (r"flux", "Magnetic field lines"),
 ],
 "c12-phys-electromagnetic-induction": [
  (r"mutual", "Mutual induction"),
  (r"self|inductance|inductor|energy stored|back emf", "Self-induction"),
  (r"motional|rod|rotat|moving (conductor|rod|loop)|sliding|wheel|spoke|aeroplane|wing|blv|bl\u00b2", "Motional emf"),
  (r"lenz|direction of (the )?induced|polarity", "Lenz's law"),
  (r"faraday|induced (emf|current|charge)|emf induced|induction|changing|rate of change", "Faraday's laws and induced emf"),
  (r"flux", "Magnetic flux"),
 ],
 "c12-phys-alternating-current": [
  (r"transformer", "Transformer"),
  (r"generator|dynamo", "AC generator"),
  (r"resonan|sharpness|quality factor|q.?factor|bandwidth", "Resonance"),
  (r"power factor|wattless|average power|power (in|dissipat|consumed)|power", "Power in ac circuits, power factor and wattless current"),
  (r"lcr|phasor|series l-?c-?r|impedance.*lcr|rlc|series circuit", "Series LCR circuit (phasors)"),
  (r"rms|peak|r\.m\.s|mean value|average value|instantaneous", "Peak and rms values"),
  (r"reactance|impedance|capacitor|inductor|resistor|lr|rc|ac circuit|ac voltage|ac source|choke|frequency", "Reactance and impedance"),
 ],
 "c12-phys-electromagnetic-waves": [
  (r"displacement current|ampere.?maxwell|maxwell.?amp|continuity of current|conduction current", "Displacement current"),
  (r"spectrum|uses|x-?ray|ultraviolet|infrared|microwave|radio|gamma|heat waves|ozone|greenhouse|identification|applications|wavelength ranges|frequency (order|ranges)|uv|visible", "Electromagnetic spectrum and uses"),
  (r".", "Electromagnetic waves and their characteristics"),
 ],
 "c12-phys-ray-optics": [
  (r"telescope", "Astronomical telescopes (refracting and reflecting)"),
  (r"microscope|magnifying glass|simple magnifier|optical instrument", "Microscopes"),
  (r"prism|dispersion|deviation", "Refraction through a prism"),
  (r"total internal|tir|critical angle|optical fib|mirage|diamond|sparkl", "Total internal reflection and optical fibres"),
  (r"combination|in contact|two lenses|lens.*mirror|system of|silvered|coaxial", "Combination of thin lenses in contact"),
  (r"power", "Magnification and power of a lens"),
  (r"lens", "Lenses, thin lens formula and lens maker's formula"),
  (r"mirror", "Reflection by spherical mirrors and the mirror formula"),
  (r"magnification", "Magnification and power of a lens"),
  (r"spherical (refracting )?surface|refraction at (a )?(curved|spherical)|curved surface|glass sphere|single spherical", "Refraction at spherical surfaces"),
  (r"mirror|reflection", "Reflection by spherical mirrors and the mirror formula"),
  (r"refract|snell|apparent depth|real and apparent|refractive index|speed of light", "Refraction of light"),
 ],
 "c12-phys-wave-optics": [
  (r"diffraction|single slit|central maximum|fresnel", "Diffraction at a single slit (qualitative)"),
  (r"young|ydse|double.?slit|fringe|bright|dark", "Young's double slit experiment and fringe width"),
  (r"interference|coherent|sustained|intensity|superposition|path difference|phase difference", "Interference, coherent sources and sustained interference"),
  (r"wavelength in|speed.*medium|change of wavelength|frequency and energy|refraction of light|(reflection|refraction).*wavefront|wavefront.*(reflection|refraction)|snell|laws of (reflection|refraction)|huygens.*(refraction|reflection)|refraction of a plane|reflection of a plane|prism|lens.*wavefront|wavefront.*lens|mirror", "Reflection and refraction of a plane wave using wavefronts"),
  (r"huygens|wavefront|secondary", "Wavefront and Huygens' principle"),
  (r".", "Interference, coherent sources and sustained interference"),
 ],
 "c12-phys-dual-nature": [
  (r"de ?broglie|matter wave|wave nature|davisson|electron microscope|wavelength of (an )?(electron|proton|particle)|wave.?particle", "Matter waves and the de Broglie relation"),
  (r"hertz|lenard|hallwachs|discovery|observation", "Photoelectric effect: Hertz's and Lenard's observations"),
  (r"experimental|intensity|stopping potential.*(graph|vs|versus|varia)|graph|saturation|collector|anode potential|variation|effect of", "Experimental study of the photoelectric effect"),
  (r"einstein|photon|work function|threshold|stopping|kinetic energy|equation|momentum|photocell|photoelectric|emission|photosensitive", "Einstein's photoelectric equation and the photon"),
  (r".", "Einstein's photoelectric equation and the photon"),
 ],
 "c12-phys-atoms": [
  (r"rutherford|alpha.?particle scattering|scattering|geiger|marsden|closest approach|impact parameter|nuclear model|thomson", "Alpha-particle scattering and Rutherford's model"),
  (r"spectr|series|balmer|lyman|paschen|line|wavelength", "Hydrogen line spectra (qualitative)"),
  (r".", "Bohr model of the hydrogen atom"),
 ],
 "c12-phys-nuclei": [
  (r"nuclear force|potential energy curve|force between nucleons|short.?range", "Nuclear force"),
  (r"fusion|thermonuclear|sun|stars", "Nuclear fusion"),
  (r"fission|chain|reactor", "Nuclear fission"),
  (r"binding energy per nucleon|be/a|curve|per nucleon|stability", "Binding energy per nucleon"),
  (r"nuclear force|potential energy.*nucleon|force between nucleons|short.?range", "Nuclear force"),
  (r"mass defect|binding energy|mass.?energy|e ?= ?mc|q.?value|energy released|einstein", "Mass-energy relation and mass defect"),
  (r"size|radius|density|composition|isotope|isobar|isotone|nuclear (radius|density)|atomic mass|neutron|proton|nucleon|mass number", "Composition and size of the nucleus"),
  (r".", "Composition and size of the nucleus"),
 ],
 "c12-phys-semiconductor-electronics": [
  (r"rectifier|rectification", "Diode as a rectifier"),
  (r"characteristic|forward|reverse|bias|\bi-?v\b|\bv-?i\b|dynamic resistance|breakdown|knee|threshold", "Diode I-V characteristics in forward and reverse bias"),
  (r"p-?n junction|junction|depletion|barrier|diffusion|drift current", "p-n junction formation"),
  (r"band|conductor|insulator|valence|conduction band|energy gap|forbidden", "Energy bands (qualitative)"),
  (r"intrinsic|extrinsic|dop|n-type|p-type|hole|carrier|semiconductor", "Intrinsic and extrinsic semiconductors"),
  (r"diode", "Diode I-V characteristics in forward and reverse bias"),
 ],
}

def target(tk, raw):
    s = raw.lower()
    for pat, t in R[tk]:
        if re.search(pat, s):
            return t
    return None

MISS = {
 ("c12-phys-alternating-current", "AC versus DC; advantages of alternating current"): "Peak and rms values",
 ("c12-phys-alternating-current", "Phase difference between voltage and current in ac"): "Reactance and impedance",
 ("c12-phys-alternating-current", "R, L and C each carrying the same current - series combination"): "Series LCR circuit (phasors)",
 ("c12-phys-alternating-current", "Self-inductance from DC and AC readings"): "Reactance and impedance",
 ("c12-phys-current-electricity", "Ammeter and voltmeter in a circuit"): "Ohm's law and V-I characteristics",
 ("c12-phys-current-electricity", "Charging of a battery"): "Internal resistance, potential difference and emf of a cell",
 ("c12-phys-current-electricity", "Ideal ammeter and voltmeter in a circuit"): "Ohm's law and V-I characteristics",
 ("c12-phys-electric-charges-and-fields", "Conductors with a cavity; induced charges"): "Gauss's theorem and its applications",
 ("c12-phys-electric-charges-and-fields", "Equilibrium of a charge between two like charges"): "Coulomb's law and forces between multiple charges",
 ("c12-phys-electromagnetic-induction", "Jumping ring experiment (case study)"): "Lenz's law",
 ("c12-phys-electrostatic-potential-and-capacitance", "Conservative nature of the electrostatic field"): "Electric potential and potential difference",
 ("c12-phys-electrostatic-potential-and-capacitance", "Conservative nature of the electrostatic force"): "Electric potential and potential difference",
 ("c12-phys-electrostatic-potential-and-capacitance", "Sharing of charge between conducting spheres"): "Capacitors and capacitance",
 ("c12-phys-magnetism-and-matter", "Potential energy and work done on a magnet in a magnetic field"): "Torque on a bar magnet in a uniform field (qualitative)",
 ("c12-phys-moving-charges-and-magnetism", "Work done by the magnetic force (assertion-reason)"): "Force on a moving charge in magnetic and electric fields",
 ("c12-phys-ray-optics", "Apparent shift due to a glass slab"): "Refraction of light",
 ("c12-phys-ray-optics", "Lateral shift in a parallel-sided glass slab"): "Refraction of light",
 ("c12-phys-ray-optics", "Radius of the light patch from a source in a liquid tank"): "Total internal reflection and optical fibres",
 ("c12-phys-ray-optics", "Wavelength of light in a medium"): "Refraction of light",
 ("c12-phys-semiconductor-electronics", "Silicon versus germanium (assertion-reason)"): "Energy bands (qualitative)",
}
# Rows the lane filed under a chapter whose IN list cannot hold them: (topicKey, raw) -> (new chapter label, target)
RECHAPTER = {
 ("c12-phys-alternating-current", "Self inductance of a solenoid"): ("Chapter-6: Electromagnetic Induction", "Self-induction"),
 ("c12-phys-electric-charges-and-fields", "Electric potential and potential energy of charges; potential vs 1/r"): ("Chapter-2: Electrostatic Potential and Capacitance", "Potential energy of a system of charges and of a dipole in a field"),
 ("c12-phys-electromagnetic-induction", "Transformer"): ("Chapter-7: Alternating Current", "Transformer"),
 ("c12-phys-electromagnetic-induction", "AC generator: maximum emf"): ("Chapter-7: Alternating Current", "AC generator"),
 ("c12-phys-electromagnetic-induction", "AC generator; force on a square loop near a wire"): ("Chapter-7: Alternating Current", "AC generator"),
 ("c12-phys-nuclei", "Distance of closest approach"): ("Chapter-12: Atoms", "Alpha-particle scattering and Rutherford's model"),
 ("c12-phys-nuclei", "Distance of closest approach and ratio for proton and alpha particle"): ("Chapter-12: Atoms", "Alpha-particle scattering and Rutherford's model"),
 ("c12-phys-nuclei", "Rutherford's model – distance of closest approach"): ("Chapter-12: Atoms", "Alpha-particle scattering and Rutherford's model"),
 ("c12-phys-dual-nature", "Bohr model of the hydrogen atom"): ("Chapter-12: Atoms", "Bohr model of the hydrogen atom"),
 ("c12-phys-magnetism-and-matter", "Magnetic moment and angular momentum of an orbiting electron"): ("Chapter-4: Moving Charges and Magnetism", "Current loop as a magnetic dipole"),
 ("c12-phys-magnetism-and-matter", "Orbital magnetic moment and gyromagnetic ratio"): ("Chapter-4: Moving Charges and Magnetism", "Current loop as a magnetic dipole"),
 ("c12-phys-magnetism-and-matter", "Magnetic dipole moment of a current loop; equilibrium of a coil in a magnetic field"): ("Chapter-4: Moving Charges and Magnetism", "Current loop as a magnetic dipole"),
}

if __name__ == "__main__":
    pairs = []
    for line in open("/home/claude/pi3/unmapped.tsv"):
        cnt_tk, raw = line.rstrip("\n").split("\t")
        tk = cnt_tk.split()[1]
        pairs.append((tk, raw))
    out = collections.defaultdict(dict)
    miss = []
    for tk, raw in pairs:
        if (tk, raw) in RECHAPTER:
            continue
        t = MISS.get((tk, raw)) or target(tk, raw)
        if t is None:
            miss.append((tk, raw))
        else:
            out[tk][raw] = t
    json.dump(out, open("/home/claude/pi3/aliases_new.json", "w"), ensure_ascii=False, indent=1)
    for tk, raw in miss:
        print("MISS", tk, "|", raw)
    if "-v" in sys.argv:
        for tk in out:
            for raw, t in out[tk].items():
                print(f"{tk[9:]} | {raw} => {t}")
