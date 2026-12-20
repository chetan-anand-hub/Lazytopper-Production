# Final-pass fixes for group electro (LT1, LT1b, LT1c, LT1d). Re-runnable: merged0.json -> merged.json
import json,re,sys
sys.path.insert(0,'/home/claude/fp-electro/tools')
rows=json.load(open('/home/claude/fp-electro/merged0.json'))
R={r['id'][8:]:r for r in rows}
log=[]
def S(i,**kw):
    R[i].update(kw); log.append((i,sorted(kw)))
# ---------- 1. guard hits vs #2209 board rows (LT1d reviewer, candtest) ----------
S('EPC-036',questionText="A 3 μF capacitor and a 6 μF capacitor, each rated for a maximum of 200 V, are connected in series. Find the greatest potential difference that can safely be applied across the combination and the voltage on each capacitor then.",
  finalAnswer="300 V (200 V on the 3 μF, 100 V on the 6 μF)",
  solutionSteps=["[1 mark] In series both hold the same charge Q, so V ∝ 1/C: the smaller capacitor (3 μF) takes twice the voltage of the 6 μF capacitor and reaches its rating first.",
   "[½ mark] Charge on a capacitor: Q = CV (the same Q on both in series)",
   "[1 mark] The 3 μF capacitor at 200 V holds Q = 3 × 200 = 600 μC, so the 6 μF capacitor has V = 600/6 = 100 V",
   "[½ mark] Maximum safe supply = 200 + 100 = 300 V"])
S('CUR-067',questionText="In part of a circuit a cell of emf 6.0 V is connected between points A and B with its negative terminal at A. A resistor of 2.5 Ω lies between B and a third point C, and a current of 1.5 A flows in the order A → B → C through the cell and the resistor. The potential difference V_A − V_C is",
  options=["(A) +9.75 V","(B) +2.25 V","(C) −9.75 V","(D) −2.25 V"],answer="D",finalAnswer="(D) −2.25 V",
  solutionSteps=["[1 mark] Going from A to B through the cell from − to +, the potential rises by 6.0 V (ideal cell). From B to C along the current, the potential falls by IR = 1.5 × 2.5 = 3.75 V. So V_C − V_A = +6.0 − 3.75 = +2.25 V and V_A − V_C = −2.25 V. Correct option: (D)"])
S('EPC-103',questionText="In a region the potential is V = 6xy volts, with x and y in metres. The magnitude of the electric field at the point (2.0 m, 0.50 m) is",
  options=["(A) 12.4 V m⁻¹","(B) 12 V m⁻¹","(C) 15 V m⁻¹","(D) 3.0 V m⁻¹"],answer="A",finalAnswer="(A) 12.4 V m⁻¹",
  solutionSteps=["[1 mark] E = −∇V, so E_x = −∂V/∂x = −6y = −3.0 V m⁻¹ and E_y = −∂V/∂y = −6x = −12 V m⁻¹ at the point. The magnitude is √(3.0² + 12²) = √153 = 12.4 V m⁻¹. Correct option: (A)"])
# ---------- 2. Section C <= 2 tasks (restructured) + formula as its own ½-mark step ----------
S('ECF-036',questionText="Two thin concentric spherical shells of radii 4.0 cm and 8.0 cm carry uniformly distributed charges +6.0 nC and −2.0 nC respectively. Find the electric field (a) at 6.0 cm and (b) at 10 cm from the common centre.",
  finalAnswer="(a) 1.5 × 10⁴ N C⁻¹, radially outward (b) 3.6 × 10³ N C⁻¹, radially outward",
  solutionSteps=["[½ mark] Gauss's law for a concentric sphere of radius r: E = kq_enc/r², radial (outward for positive q_enc)",
   "[1 mark] (a) At 6.0 cm only the inner shell is enclosed: E = 9 × 10⁹ × 6.0 × 10⁻⁹/(0.060)² = 1.5 × 10⁴ N C⁻¹, radially outward",
   "[½ mark] (b) At 10 cm both shells are enclosed: q_enc = +6.0 − 2.0 = +4.0 nC",
   "[1 mark] (b) E = 9 × 10⁹ × 4.0 × 10⁻⁹/(0.10)² = 3.6 × 10³ N C⁻¹, radially outward"])
S('EPC-029',questionText="Charges +4.0 nC and −4.0 nC are fixed 0.60 m apart. Point P lies on the perpendicular bisector of the line joining them, 0.40 m from its mid-point. (a) Show that the electric potential at P is zero. (b) Find the magnitude and direction of the electric field at P, and explain why the field is not zero although the potential is.",
  finalAnswer="(a) V = 0 (b) 1.7 × 10² N C⁻¹, parallel to the line joining the charges, towards the −4.0 nC side; E depends on how V changes in space, not on the value of V",
  solutionSteps=["[½ mark] (a) Potential of point charges: V = Σ kq/r",
   "[½ mark] (a) Each charge is √(0.30² + 0.40²) = 0.50 m from P, so V = k(4.0 − 4.0) × 10⁻⁹/0.50 = 0",
   "[1 mark] (b) Each charge gives kq/r² = 9 × 10⁹ × 4.0 × 10⁻⁹/(0.50)² = 144 N C⁻¹; the components along the bisector cancel and those parallel to the line add: E = 2 × 144 × (0.30/0.50) = 1.7 × 10² N C⁻¹, parallel to the line joining the charges, pointing from the +4.0 nC side towards the −4.0 nC side",
   "[1 mark] (b) Potential is a scalar and the two contributions cancel, but the fields are vectors that add; E = −dV/dl depends on how V changes in space, not on the value of V itself, so a point of zero V need not have zero field."])
S('EPC-032',questionText="A large thin uncharged metal sheet is placed with its faces perpendicular to a uniform external field of 5.0 × 10⁴ V m⁻¹ in air. After the charges settle, find (a) the surface charge density induced on each face, with its sign, and (b) the electric field inside the metal and in the air on each side of the sheet (ε₀ = 8.85 × 10⁻¹² C² N⁻¹ m⁻²).",
  finalAnswer="(a) 4.4 × 10⁻⁷ C m⁻² (positive on the face the field points towards, negative on the other) (b) 0 inside; 5.0 × 10⁴ V m⁻¹ on each side",
  solutionSteps=["[½ mark] (a) The induced charges must cancel the external field inside the metal: σ/ε₀ = E, so σ = ε₀E",
   "[½ mark] (a) σ = 8.85 × 10⁻¹² × 5.0 × 10⁴ = 4.4 × 10⁻⁷ C m⁻²; the face towards which the field points is positive and the other face is negative",
   "[1 mark] (b) Inside the metal the field is zero in equilibrium",
   "[1 mark] (b) The two faces carry equal and opposite charges, whose fields cancel outside the sheet, so the air on both sides still has 5.0 × 10⁴ V m⁻¹ (normal to the sheet)"])
S('EPC-033',questionText="A dielectric slab of constant 6 and face area 0.020 m² fills the gap of a capacitor in which the field was 2.0 × 10⁵ V m⁻¹ before the slab was inserted (free charge unchanged). Find (a) the field inside the slab and (b) the induced (bound) charge on one face of the slab (ε₀ = 8.85 × 10⁻¹² C² N⁻¹ m⁻²).",
  finalAnswer="(a) 3.3 × 10⁴ V m⁻¹ (b) 3.0 × 10⁻⁸ C",
  solutionSteps=["[½ mark] (a) With the free charge fixed, E = E₀/K",
   "[½ mark] (a) E = 2.0 × 10⁵/6 = 3.3 × 10⁴ V m⁻¹",
   "[1 mark] (b) Free charge density σ = ε₀E₀ = 8.85 × 10⁻¹² × 2.0 × 10⁵ = 1.77 × 10⁻⁶ C m⁻²; bound charge density σ_b = σ(1 − 1/K) = 1.77 × 10⁻⁶ × 5/6 = 1.48 × 10⁻⁶ C m⁻²",
   "[1 mark] (b) q_b = σ_b A = 1.48 × 10⁻⁶ × 0.020 = 3.0 × 10⁻⁸ C"])
S('EPC-034',questionText="A student charges an uncharged capacitor with a constant current of 20 μA for 4.0 s and finds that the potential difference across it has risen to 8.0 V. Find (a) the capacitance and (b) the energy stored.",
  finalAnswer="(a) 10 μF (b) 3.2 × 10⁻⁴ J (320 μJ)",
  solutionSteps=["[½ mark] (a) Q = It and C = Q/V",
   "[1 mark] (a) Q = 20 × 10⁻⁶ × 4.0 = 8.0 × 10⁻⁵ C, so C = 8.0 × 10⁻⁵/8.0 = 1.0 × 10⁻⁵ F = 10 μF",
   "[½ mark] (b) U = ½CV²",
   "[1 mark] (b) U = ½ × 10 × 10⁻⁶ × (8.0)² = 3.2 × 10⁻⁴ J = 320 μJ"])
S('EPC-035',questionText="In the circuit shown in the figure, an 18 V battery of negligible internal resistance is connected to a 6 μF capacitor C₁ in series with a parallel pair formed by C₂ = 4 μF and C₃ = 2 μF. Find (a) the potential difference across C₁ and (b) the charge on C₂.",
  finalAnswer="(a) 9 V (b) 36 μC",
  solutionSteps=["[½ mark] (a) Parallel: C_p = C₂ + C₃; series: 1/C_eq = 1/C₁ + 1/C_p",
   "[½ mark] (a) C_p = 6 μF, so C_eq = 6 × 6/(6 + 6) = 3 μF",
   "[1 mark] (a) Q = C_eq V = 3 × 18 = 54 μC, so V₁ = Q/C₁ = 54/6 = 9 V",
   "[1 mark] (b) V₂ = V₃ = 18 − 9 = 9 V, so Q₂ = C₂V₂ = 4 × 9 = 36 μC"])
S('EPC-037',questionText="A parallel plate capacitor has plate area 0.020 m² and gap 4.0 mm in air. Find its capacitance (a) after a 1.0 mm thick uncharged metal plate is slid in parallel to the plates without touching them, and (b) when instead a 2.0 mm thick dielectric slab of constant 3 is inserted (ε₀ = 8.85 × 10⁻¹² C² N⁻¹ m⁻²).",
  finalAnswer="(a) 5.90 × 10⁻¹¹ F (b) 6.64 × 10⁻¹¹ F",
  solutionSteps=["[½ mark] (a) The field inside the metal is zero, so C = ε₀A/(d − t)",
   "[1 mark] (a) C = 8.85 × 10⁻¹² × 0.020/(3.0 × 10⁻³) = 5.90 × 10⁻¹¹ F",
   "[½ mark] (b) With a dielectric slab of thickness t: C = ε₀A/(d − t + t/K)",
   "[1 mark] (b) d − t + t/K = 2.0 + 0.667 = 2.667 mm, so C = 1.77 × 10⁻¹³/(2.667 × 10⁻³) = 6.64 × 10⁻¹¹ F"])
S('EPC-038',questionText="A defibrillator uses a 32 μF capacitor charged to 5.0 kV. Find (a) the energy delivered to the patient if 80% of the stored energy is delivered, and (b) the average power delivered to the patient during a 10 ms discharge.",
  finalAnswer="(a) 320 J (b) 3.2 × 10⁴ W (32 kW)",
  solutionSteps=["[½ mark] (a) U = ½CV²",
   "[½ mark] (a) U = ½ × 32 × 10⁻⁶ × (5.0 × 10³)² = 400 J",
   "[1 mark] (a) Delivered = 0.80 × 400 = 320 J",
   "[½ mark] (b) P = E/t",
   "[½ mark] (b) P = 320/(10 × 10⁻³) = 3.2 × 10⁴ W = 32 kW"])
S('CUR-033',questionText="An n-type semiconductor bar of cross-section 1.0 mm² contains 1.0 × 10²² free electrons per m³ and carries a current of 2.0 mA. (a) Find the drift speed of the electrons. (b) A copper wire of the same cross-section (8.5 × 10²⁸ free electrons per m³) carries 5.0 A. By what factor is the drift speed in the bar larger than that in the wire, although its current is far smaller?",
  finalAnswer="(a) 1.25 m s⁻¹ (b) about 3.4 × 10³ times (copper: 3.7 × 10⁻⁴ m s⁻¹); the bar has far fewer free electrons per unit volume",
  solutionSteps=["[½ mark] (a) v_d = I/(nAe)",
   "[1 mark] (a) v_d = 2.0 × 10⁻³/(1.0 × 10²² × 1.0 × 10⁻⁶ × 1.6 × 10⁻¹⁹) = 1.25 m s⁻¹",
   "[1 mark] (b) Copper: v_d = 5.0/(8.5 × 10²⁸ × 1.0 × 10⁻⁶ × 1.6 × 10⁻¹⁹) = 3.7 × 10⁻⁴ m s⁻¹, so the ratio is 1.25/(3.7 × 10⁻⁴) ≈ 3.4 × 10³",
   "[½ mark] (b) v_d ∝ I/n: the bar has 8.5 × 10⁶ times fewer free electrons per m³, which outweighs its 2500 times smaller current."])
S('CUR-037',questionText="A 230 V, 100 W tungsten lamp has a filament resistance of 40 Ω at 20 °C. (a) Estimate the working temperature of the filament, taking α = 4.5 × 10⁻³ °C⁻¹ (assumed constant). (b) By what factor does the current at the instant of switching on exceed the steady current?",
  finalAnswer="(a) ≈ 2740 °C (b) about 13 times (5.75 A at switch-on against 0.435 A in operation)",
  solutionSteps=["[½ mark] (a) R_hot = V²/P and R = R₂₀[1 + α(T − 20)]",
   "[1 mark] (a) R_hot = (230)²/100 = 529 Ω, so T − 20 = (529/40 − 1)/(4.5 × 10⁻³) = 2717 and T ≈ 2740 °C",
   "[1 mark] (b) At switch-on I = 230/40 = 5.75 A; in operation I = P/V = 100/230 = 0.435 A",
   "[½ mark] (b) The ratio is 5.75/0.435 ≈ 13 (equal to 529/40)"])
S('CUR-038',questionText="In the circuit shown in the figure, a 24 V battery of negligible internal resistance is connected to R₁ = 4 Ω in series with the parallel pair R₂ = 12 Ω and R₃ = 6 Ω. Find (a) the current through R₃ and (b) the power dissipated in R₁.",
  finalAnswer="(a) 2 A (b) 36 W",
  solutionSteps=["[½ mark] (a) Parallel pair: R_p = R₂R₃/(R₂ + R₃); total current I = V/(R₁ + R_p)",
   "[1 mark] (a) R_p = (12 × 6)/(12 + 6) = 4 Ω, so I = 24/(4 + 4) = 3 A",
   "[½ mark] (a) Voltage across the pair = I R_p = 3 × 4 = 12 V, so I₃ = 12/6 = 2 A",
   "[1 mark] (b) P₁ = I²R₁ = (3)² × 4 = 36 W"])
S('CUR-040',questionText="A torch uses three cells in series, each of emf 1.5 V and internal resistance 0.30 Ω, to light a bulb of resistance 3.0 Ω. One cell is accidentally put in the wrong way round. Find the current in the bulb (a) when all the cells are correctly inserted and (b) when one is reversed, as a fraction of the current in (a).",
  finalAnswer="(a) 1.15 A (b) 0.385 A, one-third of the current in (a)",
  solutionSteps=["[½ mark] (a) I = ε_total/(R + r_total)",
   "[1 mark] (a) ε = 3 × 1.5 = 4.5 V, r = 0.90 Ω: I = 4.5/(3.0 + 0.90) = 1.15 A",
   "[1 mark] (b) The reversed cell subtracts: ε = 1.5 + 1.5 − 1.5 = 1.5 V, with the same total internal resistance 0.90 Ω: I = 1.5/3.9 = 0.385 A",
   "[½ mark] (b) 0.385/1.15 = 1/3: the current falls to one-third, and the reversed cell is being charged by the other two"])
# ---------- 3. formula as its own ½-mark step (hand splits; the rest by tools/split.py) ----------
S('ECF-028',solutionSteps=["[½ mark] Coulomb's law: F = k|q₁q₂|/r²",
   "[½ mark] Force of A on B is attractive (towards A, −x): F_AB = 9 × 10⁹ × 4 × 10⁻⁶ × 2 × 10⁻⁶/(0.10)² = 7.2 N",
   "[1 mark] Force of C on B is also attractive (towards C, +x): F_CB = 9 × 10⁹ × 1 × 10⁻⁶ × 2 × 10⁻⁶/(0.15)² = 0.8 N",
   "[1 mark] Net force = 7.2 − 0.8 = 6.4 N, directed towards A (the −x direction)"])
S('ECF-035',solutionSteps=["[1 mark] The funnel together with its circular opening forms a closed surface enclosing no charge, so the net flux through it is zero; the flux through the curved surface equals in magnitude the flux through the opening.",
   "[½ mark] Flux of a uniform field through a flat area: Φ = EA cos θ",
   "[½ mark] Φ = 800 × π(0.060)² × 0.5 = 4.52 N m² C⁻¹ through the opening",
   "[1 mark] The curved surface carries the same magnitude, 4.52 N m² C⁻¹, but with the opposite sign (flux enters at one place and leaves at the other)"])
S('EPC-025',solutionSteps=["[½ mark] Energy conservation: ½mv² = qV_mid, with V_mid = 2kQ/r",
   "[½ mark] V_mid = 2 × 9 × 10⁹ × 5.0 × 10⁻⁹/0.10 = 900 V, so the bead's potential energy there is qV = 2.0 × 10⁻⁹ × 900 = 1.8 × 10⁻⁶ J; far away it is zero",
   "[1 mark] ½mv² = 1.8 × 10⁻⁶ J, so v = √(2 × 1.8 × 10⁻⁶/1.0 × 10⁻⁴) = 0.19 m s⁻¹"])
S('EPC-030',solutionSteps=["[1 mark] A → B lies on one equipotential: W = q(V_B − V_A) = 0",
   "[½ mark] Work by the agent: W = q(V_C − V_B)",
   "[½ mark] B → C: W = 3.0 × 10⁻⁶ × (60 − 40) = 6.0 × 10⁻⁵ J; total work by the agent = 6.0 × 10⁻⁵ J",
   "[1 mark] Released at C the charge accelerates to lower potential and gains the same energy: KE = q(60 − 40) = 6.0 × 10⁻⁵ J on reaching the 40 V surface"])
S('EPC-031',solutionSteps=["[½ mark] U = Σ kqᵢqⱼ/rᵢⱼ over all pairs",
   "[½ mark] There are 4 adjacent pairs of opposite charges, each with U = −kq²/a, and 2 diagonal pairs of like charges, each with U = +kq²/(√2 a)",
   "[1 mark] U = (kq²/a)(−4 + 2/√2) = (9 × 10⁹ × 9 × 10⁻¹⁸/0.30)(−4 + 1.414) = 2.7 × 10⁻⁷ × (−2.586)",
   "[1 mark] U = −7.0 × 10⁻⁷ J. It is negative: work must be done against the field to separate the ions to infinity, so the arrangement is bound"])
S('EPC-039',solutionSteps=["[½ mark] U = ½CV²; with the charge fixed, V′ = Q/C′",
   "[½ mark] Before: U₁ = ½ × 5.0 × 10⁻⁶ × (200)² = 0.10 J",
   "[1 mark] After (Q constant): C′ = 4C = 20 μF and V′ = Q/C′ = 50 V, so U₂ = ½ × 20 × 10⁻⁶ × (50)² = 0.025 J",
   "[1 mark] The energy falls by 0.075 J; the slab is drawn into the gap by the field, so this energy appears as work done on the slab (kinetic energy) and, finally, as heat"],
  finalAnswer="0.10 J before, 0.025 J after; the difference 0.075 J goes to work on the slab")
S('CUR-024',solutionSteps=["[1 mark] (a) In steady state charge cannot accumulate anywhere in the wire, so the same charge crosses every section per second: the current is 3.0 A in both sections.",
   "[½ mark] (b) I = nAev_d with n and I the same, so v_d ∝ 1/A",
   "[½ mark] (b) The drift speed in the 0.50 mm² section is 2.0/0.50 = 4 times that in the 2.0 mm² section."])
S('CUR-025',solutionSteps=["[½ mark] t = distance/v_d",
   "[½ mark] t = 5.0/(3.7 × 10⁻⁴) = 1.4 × 10⁴ s ≈ 3.8 hours",
   "[1 mark] Closing the switch sets up the electric field along the wire at nearly the speed of light, so free electrons everywhere in the wire, including those in the filament, begin to drift at once; no single electron has to travel from the switch to the lamp."])
S('CUR-026',solutionSteps=["[½ mark] R = V/I at each reading",
   "[½ mark] X: R = 10, 10, 10 Ω; Y: R = 10, 12.5, 15 Ω",
   "[1 mark] The resistance of X is constant, so X obeys Ohm's law; the resistance of Y increases with V, so Y is non-ohmic."])
S('CUR-035',solutionSteps=["[½ mark] Line current I = P/V; power lost in the cable P_loss = I²R",
   "[½ mark] I = 50 000/220 = 227.3 A at 220 V and 50 000/2200 = 22.7 A at 2200 V",
   "[1 mark] Loss: (a) 227.3² × 0.050 = 2583 W ≈ 5.2% of 50 kW; (b) 22.7² × 0.050 = 25.8 W ≈ 0.05%",
   "[1 mark] Raising the voltage tenfold cuts the current tenfold and the loss a hundredfold, which is why power is transmitted at high voltage"])
S('CUR-041',solutionSteps=["[½ mark] Junction rule: I₃ = I₁ + I₂ (I₁, I₂ taken as the currents leaving the positive terminals of ε₁, ε₂ through R₁, R₂)",
   "[1 mark] Loop rule: 9 − I₁ − 2I₃ = 0 and 3 − I₂ − 2I₃ = 0; with I₃ = I₁ + I₂ this gives 12 − 4I₃ = I₃, so I₃ = 2.4 A",
   "[1 mark] I₁ = 9 − 2(2.4) = 4.2 A and I₂ = 3 − 4.8 = −1.8 A",
   "[½ mark] The negative sign means the current in R₂ flows opposite to the assumed direction, so ε₂ is being charged by ε₁"])
S('CUR-052',solutionSteps=["[½ mark] (a) V = ε − Ir: the intercept at I = 0 gives ε and the fall per ampere gives r",
   "[½ mark] (a) At I = 0, ε = 1.60 V; the fall is 0.08 V per 0.4 A, so r = 0.20 Ω"]+R['CUR-052']['solutionSteps'][1:])
S('CUR-081',solutionSteps=["[½ mark] Between any two terminals the two star resistors are in series: R_AB = R_A + R_B, and so on",
   "[½ mark] R_A + R_B = 7, R_B + R_C = 11 and R_A + R_C = 8",
   "[1 mark] Adding the three, 2(R_A + R_B + R_C) = 26, so R_A + R_B + R_C = 13 Ω.",
   "[1 mark] Subtracting each pair: R_A = 13 − 11 = 2 Ω, R_B = 13 − 8 = 5 Ω, R_C = 13 − 7 = 6 Ω"])
S('ECF-044',solutionSteps=["[½ mark] (a) Gauss's theorem: q_enc = ε₀Φ",
   "[½ mark] (a) q_A = 8.85 × 10⁻¹² × 4.52 × 10⁴ = 4.0 × 10⁻⁷ C = +0.40 μC"]+R['ECF-044']['solutionSteps'][1:])
S('ECF-045',solutionSteps=["[½ mark] (a) p = q × 2a",
   "[½ mark] (a) p = 6.0 × 10⁻⁹ × 1.5 × 10⁻³ = 9.0 × 10⁻¹² C m"]+R['ECF-045']['solutionSteps'][1:])
S('CUR-028',solutionSteps=["[½ mark] R = ρL/A, so equal R and L give A ∝ ρ",
   "[½ mark] A_Al/A_Cu = ρ_Al/ρ_Cu = 2.8/1.7 = 1.65",
   "[1 mark] Mass = density × A × L, so m_Al/m_Cu = 1.65 × 2700/8960 = 0.496: the aluminium cable has about half the mass"])
S('CUR-031',solutionSteps=["[½ mark] At balance P/Q = R/S",
   "[½ mark] With P = Q, S = R = 121.2 Ω; the change is 1.2 Ω out of 120 Ω, i.e. 1.0%",
   "[1 mark] strain = (ΔR/R)/gauge factor = 1.0%/2.0 = 0.5% = 5.0 × 10⁻³"])
S('CUR-034',solutionSteps=["[½ mark] (a) R = V/I, the slope of each V–I line",
   "[½ mark] (a) R_A = 6.0/0.30 = 20 Ω; R_B = 4.8/0.60 = 8 Ω",
   "[1 mark] (b) Series: R = 20 + 8 = 28 Ω, so I = V/R = 14/28 = 0.5 A",
   "[1 mark] (b) V_A = I R_A = 0.5 × 20 = 10 V"])
S('CUR-043',solutionSteps=["[½ mark] I = ε/(R + r), so the power in R is P = I²R = ε²R/(R + r)²",
   "[½ mark] P = (6.0)²R/(R + 2.0)² = 36R/(R + 2.0)²",
   "[1 mark] P = 4 W (1 Ω), 4.5 W (2 Ω), 4 W (4 Ω), 2.88 W (8 Ω)",
   "[1 mark] The power is greatest, 4.5 W, when R = 2 Ω = r, i.e. when the external resistance equals the internal resistance (maximum power transfer)"])
# CBQ relabels on restructured rows (strict rubric: standard numericals are not CBQ)
S('EPC-033',isCompetencyBased=False,competencyReason="Standard numerical: field and bound charge for a dielectric slab at fixed free charge.")
S('EPC-035',isCompetencyBased=False,competencyReason="Standard series-parallel capacitor network numerical; the figure only shows the circuit.")
S('EPC-037',isCompetencyBased=False,competencyReason="Standard numerical: capacitance with a metal plate or a dielectric slab in the gap.")
S('CUR-038',isCompetencyBased=False,competencyReason="Standard series-parallel resistor network numerical; the figure only shows the circuit.")
# ---------- 5. hand-skim vs the #2209 board rows + syllabus (metre bridge is banned in theory) ----------
S('EPC-039',subtopic="Energy stored in a capacitor",difficulty="Hard",bloomSkill="Analysing",variantFamily="EPC-dielectric-drains-connected",
  questionText="An oil-filled capacitor (dielectric constant of the oil 2.5) has a capacitance of 5.0 μF and stays connected to a 200 V supply. The oil slowly drains out until the gap holds only air. (a) Find the charge that flows back into the supply. (b) Show that the energy delivered to the supply is twice the fall in the energy stored in the capacitor, and say where the difference comes from.",
  finalAnswer="(a) 6.0 × 10⁻⁴ C (600 μC) (b) 0.12 J to the supply against a 0.060 J fall in stored energy; the other 0.060 J is the work done against the field's pull on the oil",
  solutionSteps=["[½ mark] (a) Q = CV; with the oil gone C₀ = C/K",
   "[1 mark] (a) C₀ = 5.0/2.5 = 2.0 μF, so Q falls from 5.0 × 200 = 1000 μC to 2.0 × 200 = 400 μC: 600 μC = 6.0 × 10⁻⁴ C flows back into the supply",
   "[1 mark] (b) Energy delivered to the supply W = ΔQ V = 6.0 × 10⁻⁴ × 200 = 0.12 J; the stored energy U = ½CV² falls from ½ × 5.0 × 10⁻⁶ × (200)² = 0.10 J to ½ × 2.0 × 10⁻⁶ × (200)² = 0.040 J, i.e. by 0.060 J, half of 0.12 J",
   "[½ mark] (b) The other 0.060 J is work done against the field, which pulls the dielectric into the gap, as the oil drains out"],
  isCompetencyBased=True,competencyReason="Energy accounting for a capacitor that loses its dielectric while connected to a supply, an unfamiliar situation.")
S('EPC-047',subtopic="Parallel plate capacitor with and without a dielectric",variantFamily="EPC-partial-slab-removed",
  questionText="A parallel plate capacitor has plate area 0.040 m² and plate separation 2.0 mm. A dielectric slab of dielectric constant 5 and thickness 1.0 mm, with the same area as the plates, rests between them, and the capacitor is charged to 100 V by a battery. The battery is then disconnected and the slab is pulled out. Take ε₀ = 8.85 × 10⁻¹² C² N⁻¹ m⁻². Find (a) the capacitance with the slab, (b) the charge stored, (c) the capacitance and the potential difference after the slab is removed, (d) the work done in pulling the slab out, and (e) the electric field in the air between the plates before and after the slab is removed.",
  finalAnswer="(a) 2.95 × 10⁻¹⁰ F (b) 2.95 × 10⁻⁸ C (c) 1.77 × 10⁻¹⁰ F, 167 V (d) 9.8 × 10⁻⁷ J (e) 8.3 × 10⁴ V m⁻¹ both before and after",
  solutionSteps=["[½ mark] (a) With a slab of thickness t in the gap: C = ε₀A/(d − t + t/K)",
   "[1 mark] (a) C = 8.85 × 10⁻¹² × 0.040/[(2.0 − 1.0 + 1.0/5) × 10⁻³] = 3.54 × 10⁻¹³/(1.2 × 10⁻³) = 2.95 × 10⁻¹⁰ F",
   "[½ mark] (b) Q = CV = 2.95 × 10⁻¹⁰ × 100 = 2.95 × 10⁻⁸ C",
   "[1 mark] (c) Without the slab C₀ = ε₀A/d = 3.54 × 10⁻¹³/(2.0 × 10⁻³) = 1.77 × 10⁻¹⁰ F; Q stays 2.95 × 10⁻⁸ C, so V′ = Q/C₀ = 167 V",
   "[1 mark] (d) U₁ = ½CV² = ½ × 2.95 × 10⁻¹⁰ × (100)² = 1.48 × 10⁻⁶ J; U₂ = Q²/2C₀ = (2.95 × 10⁻⁸)²/(2 × 1.77 × 10⁻¹⁰) = 2.46 × 10⁻⁶ J; work done = U₂ − U₁ = 9.8 × 10⁻⁷ J",
   "[1 mark] (e) In the air E = Q/(ε₀A) = 2.95 × 10⁻⁸/(3.54 × 10⁻¹³) = 8.3 × 10⁴ V m⁻¹, the same before and after because the free charge does not change; only the field in the region the slab occupied (8.3 × 10⁴/5 = 1.7 × 10⁴ V m⁻¹ before) rises to the air value"],
  isCompetencyBased=False,competencyReason="Multi-step but standard capacitor numerical (partial slab, isolated capacitor).")
S('CUR-039',variantFamily="CUR-short-circuit-test",difficulty="Medium",bloomSkill="Applying",
  questionText="A high-resistance voltmeter connected across a cell reads 1.50 V. An ammeter of negligible resistance, connected directly across the cell for a moment, reads 5.0 A. (a) Find the internal resistance of the cell. (b) The cell then lights a bulb of resistance 0.90 Ω. Find the current, and the fraction of the energy drawn from the cell that is wasted inside it.",
  finalAnswer="(a) 0.30 Ω (b) 1.25 A; 25% is wasted inside the cell",
  solutionSteps=["[½ mark] (a) The open-circuit reading is the emf, and the short-circuit current is I_sc = ε/r",
   "[½ mark] (a) r = ε/I_sc = 1.50/5.0 = 0.30 Ω",
   "[1 mark] (b) I = ε/(R + r) = 1.50/(0.90 + 0.30) = 1.25 A",
   "[1 mark] (b) Fraction wasted = I²r/[I²(R + r)] = r/(R + r) = 0.30/1.20 = 0.25, i.e. 25%"],
  isCompetencyBased=True,competencyReason="Infers internal resistance from an open-circuit and a short-circuit test and judges the efficiency of a load.")
S('CUR-014',variantFamily="CUR-ring-resistance",
  questionText="A uniform wire of resistance 12 Ω is bent into a circle. Two points P and Q on it are chosen so that the resistance between them is 2.25 Ω. The shorter arc PQ is what fraction of the circumference?",
  options=["(A) 1/3","(B) 1/6","(C) 3/16","(D) 1/4"],answer="D",finalAnswer="(D) 1/4",
  solutionSteps=["[1 mark] If the shorter arc is a fraction x of the circle, its resistance is 12x and the rest is 12(1 − x), in parallel: R = 12x(1 − x) = 2.25, so x(1 − x) = 0.1875 and x = 0.25 (the other root, 0.75, is the longer arc; 3/16 would wrongly take R = 12x). Correct option: (D)"],
  competencyReason="Works backwards from a measured resistance to the geometry of two parallel arcs.")
S('EPC-021',variantFamily="EPC-energy-ratio",
  questionText="A capacitor stores 0.50 J of energy when it is charged to 200 V. If it is charged to 300 V instead, the energy stored is",
  options=["(A) 0.75 J","(B) 0.33 J","(C) 1.5 J","(D) 1.125 J"],answer="D",finalAnswer="(D) 1.125 J",
  solutionSteps=["[1 mark] For a given capacitor U = ½CV² ∝ V², so U = 0.50 × (300/200)² = 0.50 × 2.25 = 1.125 J (0.75 J would take U ∝ V). Correct option: (D)"],
  competencyReason="Proportional reasoning with U = ½CV²; routine.")
S('ECF-114',variantFamily="ECF-torque-vector",
  questionText="A dipole of moment p = (3.0î + 4.0ĵ) × 10⁻⁹ C m is placed in a uniform electric field E = 2.0 × 10³ î N C⁻¹. The torque on it, τ = p × E, is",
  options=["(A) +8.0 × 10⁻⁶ k̂ N m","(B) −6.0 × 10⁻⁶ k̂ N m","(C) 1.0 × 10⁻⁵ k̂ N m","(D) −8.0 × 10⁻⁶ k̂ N m"],answer="D",finalAnswer="(D) −8.0 × 10⁻⁶ k̂ N m",
  solutionSteps=["[1 mark] τ = p × E = [(3.0î + 4.0ĵ) × 10⁻⁹] × (2.0 × 10³ î) = 4.0 × 10⁻⁹ × 2.0 × 10³ (ĵ × î) = −8.0 × 10⁻⁶ k̂ N m, since î × î = 0 and ĵ × î = −k̂: only the component of p perpendicular to E gives a torque. Correct option: (D)"],
  competencyReason="Vector form τ = p × E with a two-component dipole moment; only the perpendicular component counts.")
# metre bridge is banned in theory (class12PhysicsBanned.ts): bridge rows rewritten as Wheatstone bridges, CUR-157 dropped
S('CUR-130',variantFamily="CUR-bridge-swap-arms",
  questionText="A Wheatstone bridge has ratio arms P = 10 Ω and Q = 30 Ω and an unknown resistance S in the fourth arm; it balances when the third arm is R = 15 Ω. P and Q are now interchanged. The value of R that restores balance is",
  options=["(A) 5.0 Ω","(B) 45 Ω","(C) 135 Ω","(D) 15 Ω"],answer="C",finalAnswer="(C) 135 Ω",
  solutionSteps=["[1 mark] Balance needs P/Q = R/S, so S = RQ/P = 15 × 30/10 = 45 Ω. After the swap P/Q = 30/10 = 3, so R = 3S = 135 Ω (R must rise ninefold). Correct option: (C)"],
  competencyReason="Direct use of the Wheatstone bridge balance condition, twice.")
S('CUR-142',difficulty="Medium",
  questionText="A coil X forms one arm of a Wheatstone bridge. The ratio arms are P = 100 Ω and Q = 10 Ω, and the bridge is balanced with a resistance box R, so that X = RQ/P at balance. At 20 °C the balance is at R = 50.0 Ω; with the coil heated to 100 °C it is at R = 58.8 Ω. Find the resistance of the coil at 20 °C and its temperature coefficient of resistance (relative to 20 °C).",
  finalAnswer="X = 5.00 Ω at 20 °C (5.88 Ω at 100 °C); α = 2.2 × 10⁻³ °C⁻¹",
  solutionSteps=["[½ mark] At balance X = RQ/P, and R_T = R₂₀[1 + α(T − 20)].",
   "[½ mark] At 20 °C: X = 50.0 × 10/100 = 5.00 Ω; at 100 °C: X = 58.8 × 10/100 = 5.88 Ω.",
   "[1 mark] α = (5.88 − 5.00)/(5.00 × 80) = 2.2 × 10⁻³ °C⁻¹."])
HAND=set(i for i,_ in log)
# auto splits (reviewed by hand, see autosplit.txt); hand versions above win
auto=json.load(open('/home/claude/fp-electro/autosplit.json'))
for i,st in auto.items():
    if i not in HAND: R[i]['solutionSteps']=st; log.append((i,['solutionSteps(auto)']))
R['CUR-049']['solutionSteps']=[s.replace('= 0.2 A = 0.20 A','= 0.20 A') for s in R['CUR-049']['solutionSteps']]
# ---------- 3b. MCQ / A-R step ends "Correct option: (X)" (LT1 A-R rows lacked it) ----------
for r in rows:
    if r['format'] in ('MCQ','AR') and not r['solutionSteps'][-1].rstrip().endswith(f"Correct option: ({r['answer']})"):
        st=r['solutionSteps'][-1].rstrip()
        if 'Correct option' in st: raise SystemExit('mixed key step '+r['id'])
        r['solutionSteps'][-1]=st+('' if st.endswith('.') else '.')+f" Correct option: ({r['answer']})"; log.append((r['id'][8:],['keystep']))
# ---------- 4. physics symbols (owner instruction 20 Dec 2026) ----------
SUBS=[(r'ν','v'),                                   # drift velocity written with Greek nu
 (r'\b[Aa]n alpha particle',lambda m:('A' if m.group(0)[0]=='A' else 'a')+'n α-particle'),
 (r'\balpha particle',"α-particle"),(r'\balpha-nucleus','α-particle–nucleus'),(r'v_alpha','v_α'),
 (r'for the alpha q/m','for the α-particle q/m'),(r'for the alpha a_α','for the α-particle a_α'),
 (r'in ohm\.','in Ω.'),
 (r'\^\{3/2\}','^(3/2)'),(r'r\^1\.5','r^(3/2)'),(r'∫₀\^(0\.\d+)',r'∫₀^(\1)'),(r'∫₀\^a\b','∫₀ᵃ'),
 (r'5\.4/0\.015625','5.4/(1.5625 × 10⁻²)'),
]
FIELDS=['questionText','options','solutionSteps','finalAnswer','figure','solutionFigure','competencyReason']
cnt={}
for r in rows:
    for f in FIELDS:
        v=r.get(f)
        if v is None: continue
        def fx(s):
            for p,q in SUBS:
                s2=re.sub(p,q,s)
                if s2!=s: cnt[p]=cnt.get(p,0)+1; log.append((r['id'][8:],['sym:'+f]))
                s=s2
            return s
        r[f]=[fx(s) for s in v] if isinstance(v,list) else (fx(v) if isinstance(v,str) else v)
print('symbol subs:',cnt,file=sys.stderr)
for r in rows: r.pop('_lane',None) if len(sys.argv)>1 and sys.argv[1]=='--strip' else None
DROP={'C12P-LT-CUR-157':'metre-bridge data set (metre bridge banned in theory, class12PhysicsBanned.ts); its balance-length uncertainty analysis has no Wheatstone form that is not LT1b CUR-096'}
rows=[r for r in rows if r['id'] not in DROP]
json.dump(DROP,open('/home/claude/fp-electro/dropped.json','w'),ensure_ascii=False,indent=1)
json.dump(rows,open('/home/claude/fp-electro/merged.json','w'),ensure_ascii=False,indent=1)
json.dump(sorted(set(i for i,_ in log)),open('/home/claude/fp-electro/changed_ids.json','w'))
print('changed rows:',len(set(i for i,_ in log)),file=sys.stderr)
