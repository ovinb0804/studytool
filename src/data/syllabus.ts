import type { SyllabusUnit } from "@/lib/types";

/**
 * Official Sri Lankan G.C.E. (A/L) Physical Science (English Medium) syllabus units
 * aligned with the National Institute of Education (NIE) 2017/2019 revised syllabus.
 *
 * Pre-seeded with unit metadata, teaching periods, competency levels, key formulas,
 * and concise Resource Book context summaries. Full NIE Resource Book PDFs can also
 * be ingested per unit from the Library page (/library) or Unit drawer (/syllabus).
 */
export const SYLLABUS_UNITS: SyllabusUnit[] = [
  // =========================================================================
  // PHYSICS (11 Units · 600 Periods)
  // =========================================================================
  {
    id: "phy-u01",
    subject: "physics",
    unitNumber: 1,
    title: "Measurement",
    grade: 12,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 30,
    competencyCode: "1.1 – 1.4",
    learningOutcomes: [
      "Identify SI base and derived units and perform dimensional analysis to verify equations and derive scaling laws.",
      "Use Vernier calliper, micrometer screw gauge, spherometer, and travelling microscope with zero-error corrections.",
      "Evaluate fractional and percentage uncertainties in combined physical measurements and state significant figures.",
      "Represent vector quantities, resolve components, and determine resultants graphically and analytically.",
    ],
    keyFormulas: [
      "\\text{Reading} = \\text{Main scale} + (n \\times \\text{Least count}) - \\text{Zero error}",
      "\\frac{\\Delta Z}{Z} = \\left|a\\frac{\\Delta A}{A}\\right| + \\left|b\\frac{\\Delta B}{B}\\right| \\quad (Z = k A^a B^b)",
      "R = \\sqrt{P^2 + Q^2 + 2PQ\\cos\\theta}",
    ],
    resourceBookSummary:
      "Covers the scope of physics, SI fundamental quantities, dimensional homogeneity ($[MLT^{-2}]$), laboratory measuring instruments (Vernier calliper LC 0.1 mm, micrometer LC 0.01 mm, spherometer, travelling microscope), error propagation, and scalar vs. vector operations.",
    questionStyles: [
      "5-option MCQ (dimensions & percentage error)",
      "Structured Essay (Vernier/micrometer reading & graph gradient)",
    ],
    sortOrder: 1,
  },
  {
    id: "phy-u02",
    subject: "physics",
    unitNumber: 2,
    title: "Mechanics",
    grade: 12,
    termLabel: "Terms 1–2",
    primaryTerm: 1,
    periods: 110,
    competencyCode: "2.1 – 2.11",
    learningOutcomes: [
      "Analyze rectilinear motion using s–t, v–t, and a–t graphs and constant-acceleration equations.",
      "Solve projectile motion and relative velocity problems in two dimensions.",
      "Apply Newton's laws of motion, impulse, linear momentum conservation, and static/kinetic friction.",
      "Compute work, kinetic/potential energy, power, and mechanical efficiency.",
      "Apply conditions for equilibrium of coplanar forces, torque, centre of gravity, and stability.",
      "Analyze uniform circular motion, rotational inertia, angular momentum, fluid statics (Archimedes), and Bernoulli's principle.",
    ],
    keyFormulas: [
      "v = u + at, \\quad s = ut + \\tfrac{1}{2}at^2, \\quad v^2 = u^2 + 2as",
      "R = \\frac{u^2 \\sin 2\\theta}{g}, \\quad H = \\frac{u^2 \\sin^2\\theta}{2g}",
      "\\sum \\vec{F} = m\\vec{a}, \\quad f_s \\le \\mu_s R, \\quad F_c = \\frac{mv^2}{r} = mr\\omega^2",
      "P + \\tfrac{1}{2}\\rho v^2 + \\rho gh = \\text{constant}",
    ],
    resourceBookSummary:
      "Largest A/L Physics unit (110 periods). Spans kinematics, projectiles, Newton's laws, momentum, work-energy-power, friction, equilibrium of rigid bodies, circular & rotational dynamics, hydrostatics (pressure, Archimedes' principle, flotation), and fluid dynamics (equation of continuity, Bernoulli's equation).",
    questionStyles: [
      "5-option MCQ (graphs, proportional ratios, free-body forces)",
      "Structured Essay (conservation of momentum / Archimedes practical)",
      "Essay (coupled pulleys, circular banking, fluid flow)",
    ],
    sortOrder: 2,
  },
  {
    id: "phy-u03",
    subject: "physics",
    unitNumber: 3,
    title: "Oscillations and Waves",
    grade: 12,
    termLabel: "Terms 2–3",
    primaryTerm: 2,
    periods: 100,
    competencyCode: "3.1 – 3.12",
    learningOutcomes: [
      "Derive and apply SHM displacement, velocity, acceleration, and energy equations for pendulums and springs.",
      "Distinguish progressive vs. stationary waves, resonance in air columns and stretched strings.",
      "Analyze sound intensity, decibel levels, beats, and the Doppler effect.",
      "Explain reflection, refraction, total internal reflection, prisms, lenses, and optical instruments (microscope/telescope).",
      "Describe interference, diffraction, polarization, and electromagnetic spectrum properties.",
    ],
    keyFormulas: [
      "a = -\\omega^2 x, \\quad T = 2\\pi\\sqrt{\\frac{l}{g}}, \\quad T = 2\\pi\\sqrt{\\frac{m}{k}}",
      "v = f\\lambda = \\sqrt{\\frac{T}{\\mu}}, \\quad f_{\\text{beat}} = |f_1 - f_2|",
      "\\beta = 10\\log_{10}\\left(\\frac{I}{I_0}\\right), \\quad \\frac{1}{v} - \\frac{1}{u} = \\frac{1}{f}",
    ],
    resourceBookSummary:
      "Covers simple harmonic motion (SHM), damped/forced oscillations and resonance, mechanical wave equations, stretched strings (sonometer), air columns (resonance tube), sound intensity & Doppler effect, geometrical optics (refraction, prisms, lenses, human eye, optical instruments), and wave optics.",
    questionStyles: [
      "5-option MCQ (SHM phase, Doppler ratio, ray paths)",
      "Structured Essay (resonance tube, sonometer, prism critical angle)",
      "Essay (optical instruments & wave superposition)",
    ],
    sortOrder: 3,
  },
  {
    id: "phy-u04",
    subject: "physics",
    unitNumber: 4,
    title: "Thermal Physics",
    grade: 12,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 60,
    competencyCode: "4.1 – 4.9",
    learningOutcomes: [
      "Explain thermometric properties, fixed points, and Celsius/Kelvin scales.",
      "Calculate linear, area, and volume thermal expansion of solids and real/apparent expansion of liquids.",
      "Apply ideal gas laws, kinetic theory ($PV = \\tfrac{1}{3}Nm\\overline{c^2}$), and Dalton's law of partial pressures.",
      "Solve calorimetry, latent heat, hygrometry (relative humidity & dew point), and first-law thermodynamics problems.",
      "Analyze thermal conduction, convection, and black-body radiation (Stefan–Boltzmann law).",
    ],
    keyFormulas: [
      "PV = nRT = \\tfrac{1}{3}Nm\\overline{c^2}, \\quad \\Delta U = Q - W",
      "Q = mc\\Delta\\theta, \\quad Q = mL, \\quad \\frac{dQ}{dt} = -kA\\frac{d\\theta}{dx}",
      "\\text{RH} = \\frac{\\text{SVP at dew point}}{\\text{SVP at room temp}} \\times 100\\%",
    ],
    resourceBookSummary:
      "Covers thermometry, thermal expansion, ideal gas equation and kinetic molecular theory, saturated vapour pressure and hygrometry, specific & latent heat calorimetry, Newton's law of cooling, first law of thermodynamics, P–V diagrams, conduction, and radiation.",
    questionStyles: [
      "5-option MCQ (P–V processes, expansion ratios, RH)",
      "Structured Essay (method of mixtures, Searle's bar, cooling curve)",
      "Essay (gas cycles & heat transfer)",
    ],
    sortOrder: 4,
  },
  {
    id: "phy-u05",
    subject: "physics",
    unitNumber: 5,
    title: "Gravitational Field",
    grade: 13,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 20,
    competencyCode: "5.1 – 5.3",
    learningOutcomes: [
      "Apply Newton's law of universal gravitation and compute gravitational field intensity inside/outside a spherical mass.",
      "Use gravitational potential, potential energy, and escape velocity formulas.",
      "Analyze satellite orbital velocity, period, geostationary orbits, and orbital energy.",
    ],
    keyFormulas: [
      "F = \\frac{GMm}{r^2}, \\quad g = \\frac{GM}{r^2}, \\quad V = -\\frac{GM}{r}",
      "v_o = \\sqrt{\\frac{GM}{r}}, \\quad v_e = \\sqrt{\\frac{2GM}{R}} = \\sqrt{2gR}",
    ],
    resourceBookSummary:
      "Focuses on inverse-square gravitational forces, field strength variation with height and depth, gravitational potential ($V = -GM/r$), escape velocity, and Keplerian/circular satellite motion including geostationary satellites.",
    questionStyles: [
      "5-option MCQ (g vs r graph, escape/orbital speed ratio)",
      "Essay (binary orbits / satellite energy transitions)",
    ],
    sortOrder: 5,
  },
  {
    id: "phy-u06",
    subject: "physics",
    unitNumber: 6,
    title: "Electric Field (Electrostatics)",
    grade: 13,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 60,
    competencyCode: "6.1 – 6.6",
    learningOutcomes: [
      "Apply Coulomb's law, electric field intensity, and Gauss's law to symmetrical charge distributions.",
      "Determine electric potential, equipotential surfaces, and work done moving charges.",
      "Analyze capacitance, series/parallel networks, dielectrics, and stored energy in capacitors.",
    ],
    keyFormulas: [
      "F = \\frac{q_1 q_2}{4\\pi\\varepsilon_0 r^2}, \\quad \\Phi_E = \\frac{\\sum q}{\\varepsilon_0}",
      "C = \\frac{Q}{V} = \\frac{\\varepsilon_0 \\varepsilon_r A}{d}, \\quad U = \\tfrac{1}{2}CV^2",
    ],
    resourceBookSummary:
      "Covers electrostatic charges, field lines, Coulomb's law, Gauss's theorem (spheres, planes, wires), potential and equipotentials, motion of charged particles in uniform fields, and capacitors with dielectrics and charge sharing.",
    questionStyles: [
      "5-option MCQ (E/V graphs, capacitor charge sharing)",
      "Structured Essay (charged plates / capacitor discharge)",
      "Essay (Gauss's law & Millikan-style equilibrium)",
    ],
    sortOrder: 6,
  },
  {
    id: "phy-u07",
    subject: "physics",
    unitNumber: 7,
    title: "Magnetic Fields",
    grade: 13,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 40,
    competencyCode: "7.1 – 7.5",
    learningOutcomes: [
      "Compute magnetic flux density due to straight wires, circular coils, and solenoids (Biot–Savart / Ampère basics).",
      "Apply $F = BIl\\sin\\theta$ and $F = Bqv\\sin\\theta$ including helical/circular charged-particle trajectories.",
      "Apply Faraday's and Lenz's laws of electromagnetic induction, eddy currents, and ideal transformer equations.",
    ],
    keyFormulas: [
      "F = BIl\\sin\\theta, \\quad F = Bqv\\sin\\theta, \\quad \\tau = BIN A \\cos\\theta",
      "e = -N\\frac{d\\Phi}{dt}, \\quad \\frac{V_s}{V_p} = \\frac{N_s}{N_p}",
    ],
    resourceBookSummary:
      "Covers magnetic flux density, forces on current-carrying conductors and moving charges, moving-coil galvanometer, DC motors, electromagnetic induction (Faraday/Lenz), AC generators, and transformers.",
    questionStyles: [
      "5-option MCQ (Fleming's rules, induced emf graphs)",
      "Essay (charged particle trajectories, electromagnetic induction)",
    ],
    sortOrder: 7,
  },
  {
    id: "phy-u08",
    subject: "physics",
    unitNumber: 8,
    title: "Current Electricity",
    grade: 13,
    termLabel: "Term 2",
    primaryTerm: 2,
    periods: 70,
    competencyCode: "8.1 – 8.8",
    learningOutcomes: [
      "Relate current to drift velocity ($I = nAve$), resistance, resistivity, and temperature coefficient.",
      "Apply Kirchhoff's laws, potential dividers, and internal resistance to multi-loop DC circuits.",
      "Analyze Wheatstone bridge, metre bridge, and potentiometer balancing experiments.",
    ],
    keyFormulas: [
      "I = nAve, \\quad R = \\rho\\frac{l}{A}, \\quad E = V + Ir",
      "\\sum I = 0, \\quad \\sum E = \\sum IR, \\quad P = VI = I^2R = \\frac{V^2}{R}",
    ],
    resourceBookSummary:
      "Covers drift velocity, Ohm's law, non-ohmic conductors, resistivity, cells & internal resistance, Kirchhoff's laws, electrical power & energy, Wheatstone/metre bridge, and potentiometer precision measurements.",
    questionStyles: [
      "5-option MCQ (equivalent resistance, bridge balance, bulb brightness)",
      "Structured Essay (metre bridge / potentiometer practical)",
      "Essay (Kirchhoff multi-loop & maximum power transfer)",
    ],
    sortOrder: 8,
  },
  {
    id: "phy-u09",
    subject: "physics",
    unitNumber: 9,
    title: "Electronics",
    grade: 13,
    termLabel: "Term 2",
    primaryTerm: 2,
    periods: 40,
    competencyCode: "9.1 – 9.6",
    learningOutcomes: [
      "Explain intrinsic/extrinsic semiconductors, p–n junction diodes, rectification, and Zener voltage regulation.",
      "Analyze bipolar junction transistor (BJT) biasing, characteristics, and switching/amplification.",
      "Analyze ideal operational amplifier (op-amp) inverting/non-inverting configurations and comparator circuits.",
      "Construct and simplify Boolean expressions and truth tables for logic gates (AND, OR, NOT, NAND, NOR, XOR).",
    ],
    keyFormulas: [
      "I_E = I_B + I_C, \\quad \\beta = \\frac{I_C}{I_B}",
      "A_v\\text{ (inverting)} = -\\frac{R_f}{R_{\\text{in}}}, \\quad A_v\\text{ (non-inv.)} = 1 + \\frac{R_f}{R_{\\text{in}}}",
    ],
    resourceBookSummary:
      "Covers p–n junction diodes, half/full-wave rectifiers, smoothing capacitors, LEDs/Zener diodes, BJT transistors, ideal op-amps, and combinational digital logic gates with truth tables.",
    questionStyles: [
      "5-option MCQ (diode circuits, logic gate truth tables, op-amp gain)",
      "Essay (transistor switching / op-amp signal design)",
    ],
    sortOrder: 9,
  },
  {
    id: "phy-u10",
    subject: "physics",
    unitNumber: 10,
    title: "Mechanical Properties of Matter",
    grade: 13,
    termLabel: "Terms 2–3",
    primaryTerm: 2,
    periods: 40,
    competencyCode: "10.1 – 10.4",
    learningOutcomes: [
      "Apply Hooke's law, Young's modulus, stress–strain curves, and elastic strain energy per unit volume.",
      "Calculate fluid viscosity using Poiseuille's equation and Stokes' law (terminal velocity).",
      "Analyze surface tension, excess pressure inside bubbles/drops, angle of contact, and capillary rise.",
    ],
    keyFormulas: [
      "E = \\frac{F/A}{e/l}, \\quad u = \\tfrac{1}{2} \\times \\text{stress} \\times \\text{strain}",
      "F_v = 6\\pi\\eta rv, \\quad h = \\frac{2T\\cos\\theta}{r\\rho g}, \\quad \\Delta P_{\\text{bubble}} = \\frac{4T}{r}",
    ],
    resourceBookSummary:
      "Covers elasticity (Young's modulus, wire extension practical), viscosity (Stokes' law, Poiseuille's formula, terminal velocity), and surface tension (capillary rise, meniscus, excess pressure in liquid drops and soap bubbles).",
    questionStyles: [
      "5-option MCQ (composite wires, terminal velocity ratio, bubble radius)",
      "Structured Essay (Young's modulus / capillary rise practical)",
    ],
    sortOrder: 10,
  },
  {
    id: "phy-u11",
    subject: "physics",
    unitNumber: 11,
    title: "Matter and Radiation",
    grade: 13,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 30,
    competencyCode: "11.1 – 11.6",
    learningOutcomes: [
      "Apply quantum energy, photoelectric effect (Einstein's equation), and stopping potential graphs.",
      "Calculate de Broglie wavelength and explain X-ray production and spectra.",
      "Perform nuclear decay calculations ($\\alpha, \\beta, \\gamma$), half-life, mass defect, and binding energy.",
    ],
    keyFormulas: [
      "hf = \\phi + K_{\\max} = \\phi + eV_s, \\quad \\lambda = \\frac{h}{p}",
      "N = N_0 e^{-\\lambda t}, \\quad T_{1/2} = \\frac{\\ln 2}{\\lambda}, \\quad E = \\Delta m c^2",
    ],
    resourceBookSummary:
      "Covers thermal radiation, Planck's quantum hypothesis, photoelectric effect, X-rays, wave–particle duality, radioactivity and half-life, nuclear reactions, binding energy, fission/fusion, and elementary particle basics.",
    questionStyles: [
      "5-option MCQ (Vs vs f graph, decay series, de Broglie ratio)",
      "Essay (photoelectric calculations & nuclear binding energy)",
    ],
    sortOrder: 11,
  },

  // =========================================================================
  // CHEMISTRY (14 Units · 600 Periods)
  // =========================================================================
  {
    id: "che-u01",
    subject: "chemistry",
    unitNumber: 1,
    title: "Atomic Structure",
    grade: 12,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 35,
    competencyCode: "1.1 – 1.4",
    learningOutcomes: [
      "Describe electromagnetic spectra, hydrogen emission lines, and the quantum mechanical atomic model.",
      "Assign quantum numbers (n, l, ml, ms) and write electronic configurations for atoms and ions up to Kr.",
      "Explain periodic trends: atomic/ionic radius, ionization energy, electron affinity, and electronegativity.",
    ],
    keyFormulas: [
      "c = \\nu\\lambda, \\quad E = h\\nu = \\frac{hc}{\\lambda}",
      "\\frac{1}{\\lambda} = R_H\\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right)",
    ],
    resourceBookSummary:
      "Covers atomic models, hydrogen spectral series (Lyman, Balmer, Paschen), orbitals & quantum numbers, Aufbau/Pauli/Hund rules, and ionization energy / periodic trend anomalies (e.g., Be vs B, N vs O).",
    questionStyles: [
      "5-option MCQ (quantum numbers, IE anomalies, spectral series)",
      "Structured Essay (electronic config & periodic trend justification)",
    ],
    sortOrder: 1,
  },
  {
    id: "che-u02",
    subject: "chemistry",
    unitNumber: 2,
    title: "Structure and Bonding",
    grade: 12,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 35,
    competencyCode: "2.1 – 2.5",
    learningOutcomes: [
      "Draw Lewis structures with formal charges and resonance hybrids.",
      "Predict molecular geometry, bond angles, and hybridization ($sp, sp^2, sp^3, sp^3d, sp^3d^2$) via VSEPR theory.",
      "Compare ionic, covalent, metallic, and intermolecular forces (H-bonding, dipole–dipole, London dispersion).",
    ],
    keyFormulas: [
      "\\text{Formal charge} = V - L - \\tfrac{1}{2}B",
      "\\text{Steric number} = \\text{bonding domains} + \\text{lone pairs}",
    ],
    resourceBookSummary:
      "Covers Lewis dot-and-cross structures, resonance, formal charge optimization, VSEPR electron-pair/molecular geometries, hybridization, bond polarity, Fajans' rules (polarizing power), and intermolecular attractions affecting boiling points.",
    questionStyles: [
      "5-option MCQ (hybridization, shape, H-bonding comparison)",
      "Structured Essay (Lewis structure + formal charge + VSEPR table)",
    ],
    sortOrder: 2,
  },
  {
    id: "che-u03",
    subject: "chemistry",
    unitNumber: 3,
    title: "Chemical Calculations",
    grade: 12,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 37,
    competencyCode: "3.1 – 3.5",
    learningOutcomes: [
      "Balance chemical and redox equations (half-equation & oxidation number methods).",
      "Compute empirical/molecular formulas, limiting reagents, percentage yield, and solution concentrations (mol dm⁻³, ppm, mass %).",
      "Solve acid–base, redox, and back-titration volumetric stoichiometry problems.",
    ],
    keyFormulas: [
      "n = \\frac{m}{M} = CV, \\quad C_1V_1 = C_2V_2",
      "\\%\\text{ yield} = \\frac{\\text{actual yield}}{\\text{theoretical yield}} \\times 100\\%",
    ],
    resourceBookSummary:
      "Covers mole concept, oxidation states, balancing redox equations in acidic/basic media, stoichiometric ratios, empirical formulas, concentration units, and volumetric titrations (KMnO₄, I₂/S₂O₃²⁻, carbonate mixtures).",
    questionStyles: [
      "5-option MCQ (limiting reagent, oxidation states, mole ratios)",
      "Structured Essay (titration calculation & redox half-equations)",
    ],
    sortOrder: 3,
  },
  {
    id: "che-u04",
    subject: "chemistry",
    unitNumber: 4,
    title: "Gaseous State of Matter",
    grade: 12,
    termLabel: "Term 2",
    primaryTerm: 2,
    periods: 32,
    competencyCode: "4.1 – 4.3",
    learningOutcomes: [
      "Apply Boyle's, Charles's, Avogadro's, ideal gas, and Dalton's partial pressure laws.",
      "Compare RMS/average molecular speeds and Graham's law of diffusion.",
      "Explain deviations from ideality using the compressibility factor Z and van der Waals equation.",
    ],
    keyFormulas: [
      "PV = nRT, \\quad P_i = x_i P_{\\text{total}}, \\quad \\frac{r_1}{r_2} = \\sqrt{\\frac{M_2}{M_1}}",
      "\\left(P + \\frac{an^2}{V^2}\\right)(V - nb) = nRT",
    ],
    resourceBookSummary:
      "Covers ideal gas calculations, partial pressures, vapour pressure corrections over water, kinetic molecular theory, Graham's diffusion, compressibility factor $Z = PV/nRT$, and real gas liquefaction/van der Waals constants.",
    questionStyles: [
      "5-option MCQ (Z vs P graph, diffusion ratio, mole fraction)",
      "Essay (real gas deviations & gas mixture stoichiometry)",
    ],
    sortOrder: 4,
  },
  {
    id: "che-u05",
    subject: "chemistry",
    unitNumber: 5,
    title: "Energetics",
    grade: 12,
    termLabel: "Term 2",
    primaryTerm: 2,
    periods: 41,
    competencyCode: "5.1 – 5.4",
    learningOutcomes: [
      "Calculate enthalpy changes using calorimetry, Hess's law, standard formation/combustion enthalpies, and bond energies.",
      "Construct and solve Born–Haber cycles for ionic lattices.",
      "Predict reaction spontaneity using entropy ($\\Delta S$) and Gibbs free energy ($\\Delta G = \\Delta H - T\\Delta S$).",
    ],
    keyFormulas: [
      "\\Delta H_{\\text{rxn}}^{\\circ} = \\sum \\Delta H_f^{\\circ}(\\text{prod}) - \\sum \\Delta H_f^{\\circ}(\\text{react})",
      "\\Delta G^{\\circ} = \\Delta H^{\\circ} - T\\Delta S^{\\circ}",
    ],
    resourceBookSummary:
      "Covers thermochemistry, standard enthalpy definitions (formation, combustion, atomization, lattice, hydration, solution), Hess's law energy cycles, Born–Haber cycles, entropy, and Gibbs free energy spontaneity criteria.",
    questionStyles: [
      "5-option MCQ (sign of ΔH/ΔS/ΔG, Hess cycle value)",
      "Essay (Born–Haber cycle & temperature crossover point)",
    ],
    sortOrder: 5,
  },
  {
    id: "che-u06",
    subject: "chemistry",
    unitNumber: 6,
    title: "Chemistry of s, p and d Block Elements",
    grade: 12,
    termLabel: "Term 2",
    primaryTerm: 2,
    periods: 64,
    competencyCode: "6.1 – 6.4",
    learningOutcomes: [
      "Compare group trends, flame colours, oxide/hydroxide/carbonate stability of s-block (Groups 1 & 2).",
      "Analyze p-block chemistry (Groups 13–18): acidic/basic oxides, oxoacids, hydrides, and disproportionation reactions.",
      "Explain d-block transition metal properties: variable oxidation states, coloured complexes, catalysis, and ligand exchange.",
    ],
    keyFormulas: [
      "\\text{Thermal stability: } \\text{BaCO}_3 > \\text{SrCO}_3 > \\text{CaCO}_3 > \\text{MgCO}_3",
      "[\\text{Cu(H}_2\\text{O)}_6]^{2+} + 4\\text{NH}_3 \\rightleftharpoons [\\text{Cu(NH}_3)_4(\\text{H}_2\\text{O)}_2]^{2+} + 4\\text{H}_2\\text{O}",
    ],
    resourceBookSummary:
      "Core inorganic chemistry unit covering s-block (Group 1 & 2 trends, solubility, thermal decomposition), p-block (Al, Si, N, P, O, S, halogens, noble gases), d-block (complex ion colours, shapes, magnetic properties), and qualitative cation/anion identification tests.",
    questionStyles: [
      "5-option MCQ (colour changes, thermal stability, oxoacid strength)",
      "Structured Essay (inorganic identification flowcharts & balanced equations)",
    ],
    sortOrder: 6,
  },
  {
    id: "che-u07",
    subject: "chemistry",
    unitNumber: 7,
    title: "Basic Concepts of Organic Chemistry",
    grade: 12,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 17,
    competencyCode: "7.1 – 7.3",
    learningOutcomes: [
      "Name organic molecules accurately using IUPAC nomenclature across functional groups.",
      "Identify constitutional (chain, position, functional) and stereoisomers (cis/trans, E/Z, optical enantiomers).",
    ],
    keyFormulas: [
      "\\text{Priority: } -\\text{COOH} > -\\text{CHO} > >\\text{C=O} > -\\text{OH} > -\\text{NH}_2 > \\text{C=C} > -\\text{X}",
    ],
    resourceBookSummary:
      "Foundation for organic chemistry: homologous series, functional groups, IUPAC naming rules, skeletal/condensed formulas, structural isomerism, geometrical (E/Z) isomerism, and chirality/optical activity.",
    questionStyles: [
      "5-option MCQ (IUPAC names, isomer counts, chiral centres)",
    ],
    sortOrder: 7,
  },
  {
    id: "che-u08",
    subject: "chemistry",
    unitNumber: 8,
    title: "Hydrocarbons and Halohydrocarbons",
    grade: 12,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 46,
    competencyCode: "8.1 – 8.4",
    learningOutcomes: [
      "Explain free-radical substitution in alkanes, electrophilic addition in alkenes (Markovnikov's rule), and alkyne acidity.",
      "Apply electrophilic aromatic substitution (EAS) directing effects on benzene rings.",
      "Contrast SN1/SN2 nucleophilic substitution and elimination reactions of alkyl halides.",
    ],
    keyFormulas: [
      "\\text{CH}_2\\text{=CH}_2 + \\text{HBr} \\rightarrow \\text{CH}_3\\text{CH}_2\\text{Br}",
      "\\text{C}_6\\text{H}_6 + \\text{HNO}_3 \\xrightarrow{\\text{conc. H}_2\\text{SO}_4} \\text{C}_6\\text{H}_5\\text{NO}_2 + \\text{H}_2\\text{O}",
    ],
    resourceBookSummary:
      "Covers alkanes, alkenes, alkynes (including terminal alkyne tests), benzene & aromaticity, ortho/para vs. meta directing groups, and alkyl/aryl halides (mechanisms, reagents, conditions, synthetic conversions).",
    questionStyles: [
      "5-option MCQ (major product, reagent selection, mechanism)",
      "Essay (multi-step organic conversion pathways & reaction schemes)",
    ],
    sortOrder: 8,
  },
  {
    id: "che-u09",
    subject: "chemistry",
    unitNumber: 9,
    title: "Oxygen Containing Organic Compounds",
    grade: 12,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 46,
    competencyCode: "9.1 – 9.4",
    learningOutcomes: [
      "Compare reactions and acidity of alcohols, phenols, and ethers (Lucas test, FeCl₃ test, oxidation).",
      "Analyze nucleophilic addition and distinguishing tests for aldehydes and ketones (2,4-DNP, Tollens', Fehling's, iodoform).",
      "Describe carboxylic acid derivatives (acyl chlorides, esters, anhydrides, amides) and relative acidity.",
    ],
    keyFormulas: [
      "\\text{R-CHO} \\xrightarrow{\\text{Tollens'}} \\text{R-COO}^- + \\text{Ag}\\downarrow",
    ],
    resourceBookSummary:
      "Covers alcohols (1°/2°/3°), phenols, aldehydes, ketones, carboxylic acids, esters, acyl chlorides, and acid anhydrides—emphasizing diagnostic laboratory tests, mechanisms, and synthesis maps.",
    questionStyles: [
      "5-option MCQ (distinguishing tests, acidity order, carbonyl products)",
      "Essay (unknown organic compound identification & synthesis)",
    ],
    sortOrder: 9,
  },
  {
    id: "che-u10",
    subject: "chemistry",
    unitNumber: 10,
    title: "Nitrogen Containing Organic Compounds",
    grade: 12,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 14,
    competencyCode: "10.1 – 10.3",
    learningOutcomes: [
      "Explain basicity trends comparing aliphatic amines, ammonia, aniline, and amides.",
      "Apply diazotization of arylamines and coupling reactions to synthesize azo dyes and substituted benzenes.",
    ],
    keyFormulas: [
      "\\text{Ph-NH}_2 + \\text{NaNO}_2 + 2\\text{HCl} \\xrightarrow{0\\text{–}5^\\circ\\text{C}} \\text{Ph-N}_2^+\\text{Cl}^- + \\text{NaCl} + 2\\text{H}_2\\text{O}",
    ],
    resourceBookSummary:
      "Covers amines (preparation, basicity, carbylamine/HNO₂ tests), aniline & diazonium salts (Sandmeyer & azo coupling reactions), and amides (hydrolysis, Hofmann degradation).",
    questionStyles: [
      "5-option MCQ (basicity order, diazonium products)",
      "Essay (aromatic synthesis roadmap involving diazonium salts)",
    ],
    sortOrder: 10,
  },
  {
    id: "che-u11",
    subject: "chemistry",
    unitNumber: 11,
    title: "Chemical Kinetics",
    grade: 13,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 41,
    competencyCode: "11.1 – 11.4",
    learningOutcomes: [
      "Determine reaction orders and rate constants from initial-rate data tables and integrated rate plots.",
      "Apply collision theory, Arrhenius equation, and activation energy diagrams.",
      "Relate multi-step reaction mechanisms and rate-determining steps to observed rate laws.",
    ],
    keyFormulas: [
      "r = k[A]^m[B]^n, \\quad k = Ae^{-E_a/RT}",
      "\\ln k = \\ln A - \\frac{E_a}{RT}, \\quad t_{1/2} = \\frac{0.693}{k}\\text{ (1st order)}",
    ],
    resourceBookSummary:
      "Covers average/instantaneous rate, rate laws, order determination, half-life relations (0th, 1st, 2nd order), Arrhenius equation, catalysis, energy profiles, and rate-determining steps.",
    questionStyles: [
      "5-option MCQ (units of k, rate ratio, energy profile)",
      "Essay (experimental kinetics data table & mechanism proof)",
    ],
    sortOrder: 11,
  },
  {
    id: "che-u12",
    subject: "chemistry",
    unitNumber: 12,
    title: "Equilibrium",
    grade: 13,
    termLabel: "Terms 1–2",
    primaryTerm: 1,
    periods: 94,
    competencyCode: "12.1 – 12.6",
    learningOutcomes: [
      "Calculate $K_c$, $K_p$, reaction quotient $Q$, and apply Le Chatelier's principle.",
      "Solve ionic equilibrium problems: weak acids/bases ($K_a, K_b$), pH, buffers (Henderson–Hasselbalch), salt hydrolysis, and titration curves.",
      "Apply solubility product ($K_{sp}$), common-ion effect, selective precipitation, and phase equilibria (Raoult's law / partition coefficient).",
    ],
    keyFormulas: [
      "K_p = K_c(RT)^{\\Delta n}, \\quad \\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{A}^-]}{[\\text{HA}]}",
      "K_{sp} = [\\text{M}^{y+}]^x[\\text{X}^{x-}]^y, \\quad P_A = x_A P_A^\\circ",
    ],
    resourceBookSummary:
      "Largest A/L Chemistry unit (94 periods). Covers gaseous equilibria ($K_c, K_p$), acid–base equilibria, buffers, titration indicators, solubility product ($K_{sp}$), phase diagrams, Raoult's law, fractional distillation, and distribution/partition coefficient.",
    questionStyles: [
      "5-option MCQ (ICE table, Le Chatelier, pH/buffer, Ksp)",
      "Essay (Part C equilibrium numerical multi-part problems)",
    ],
    sortOrder: 12,
  },
  {
    id: "che-u13",
    subject: "chemistry",
    unitNumber: 13,
    title: "Electrochemistry",
    grade: 13,
    termLabel: "Term 2",
    primaryTerm: 2,
    periods: 33,
    competencyCode: "13.1 – 13.4",
    learningOutcomes: [
      "Calculate standard cell potentials ($E^\\circ_{\\text{cell}}$), predict spontaneity, and write cell notation.",
      "Apply the Nernst equation to non-standard electrochemical cells.",
      "Solve Faraday's laws of electrolysis problems for mass deposited, gas volume, and time/current.",
    ],
    keyFormulas: [
      "E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}, \\quad \\Delta G^\\circ = -nFE^\\circ_{\\text{cell}}",
      "E = E^\\circ - \\frac{RT}{nF}\\ln Q, \\quad Q = It = n_e F",
    ],
    resourceBookSummary:
      "Covers conductivity, galvanic cells, standard electrode potentials, electrochemical series, Nernst equation, batteries/fuel cells, and quantitative Faraday electrolysis.",
    questionStyles: [
      "5-option MCQ (cell spontaneity, selective discharge, Faraday calculation)",
      "Essay (electrochemical cell diagram & electrolysis stoichiometry)",
    ],
    sortOrder: 13,
  },
  {
    id: "che-u14",
    subject: "chemistry",
    unitNumber: 14,
    title: "Industrial Chemistry and Environmental Pollution",
    grade: 13,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 65,
    competencyCode: "14.1 – 14.5",
    learningOutcomes: [
      "Describe major industrial processes (Haber, Contact, Ostwald, Solvay, NaOH membrane cell, polymers, natural products/essential oils).",
      "Analyze air/water/soil pollution causes, greenhouse effect, acid rain, eutrophication, BOD/COD, and ozone depletion.",
    ],
    keyFormulas: [
      "\\text{N}_2 + 3\\text{H}_2 \\rightleftharpoons 2\\text{NH}_3 \\quad (\\text{Fe}, 450^\\circ\\text{C}, 200\\text{ atm})",
    ],
    resourceBookSummary:
      "Covers chemical industry principles, ammonia/nitric acid/sulfuric acid/chlor-alkali/Solvay processes, Sri Lankan mineral resources, polymers, and environmental chemistry (greenhouse gases, photochemical smog, acid rain, heavy metals, water quality).",
    questionStyles: [
      "5-option MCQ (catalysts/conditions, pollutant sources, polymer monomers)",
      "Essay (industrial process optimization & environmental impact)",
    ],
    sortOrder: 14,
  },

  // =========================================================================
  // COMBINED MATHEMATICS (Grouped NIE Pure & Applied Units · 600 Periods)
  // =========================================================================
  {
    id: "mat-p01",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 1,
    title: "Real Numbers, Functions & Inequalities",
    grade: 12,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 20,
    competencyCode: "P 1, 2, 7",
    learningOutcomes: [
      "Classify real numbers, modulus equations/inequalities, and function domains/ranges/inverses.",
      "Solve rational, polynomial, and absolute-value inequalities analytically and via sign diagrams.",
    ],
    keyFormulas: [
      "|x| < a \\iff -a < x < a, \\quad (f \\circ g)(x) = f(g(x))",
    ],
    resourceBookSummary:
      "Combined Maths I foundation covering real number properties (2p), functions (4p), and algebraic/modulus inequalities (14p). Emphasizes rigorous domain checks and graphical interpretation.",
    questionStyles: ["Paper I Part A (modulus/inequality solve)", "Diagnostic MCQ"],
    sortOrder: 1,
  },
  {
    id: "mat-p02",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 2,
    title: "Polynomials, Partial Fractions & Logs",
    grade: 12,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 14,
    competencyCode: "P 4, 5, 6",
    learningOutcomes: [
      "Apply the remainder and factor theorems to factorize polynomials and find unknown coefficients.",
      "Decompose proper and improper rational functions into partial fractions.",
      "Solve exponential and logarithmic equations using index/log laws.",
    ],
    keyFormulas: [
      "P(x) = (x - a)Q(x) + R, \\quad \\log_a(xy) = \\log_a x + \\log_a y",
    ],
    resourceBookSummary:
      "Covers polynomial division, remainder/factor theorem (7p), rational function decomposition into linear/repeated/quadratic partial fractions (6p), and index/log rules (1p).",
    questionStyles: [
      "Paper I Part A (remainder theorem / partial fractions)",
      "Paper I Part B (polynomial factor proof)",
    ],
    sortOrder: 2,
  },
  {
    id: "mat-p03",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 3,
    title: "Trigonometry & Circular Functions",
    grade: 12,
    termLabel: "Terms 1–2",
    primaryTerm: 1,
    periods: 39,
    competencyCode: "P 8, 9, 10, 11",
    learningOutcomes: [
      "Convert radian/degree measures and evaluate exact trigonometric ratios.",
      "Prove and apply compound, double, half-angle, and sum-to-product identities.",
      "Solve general trigonometric equations and apply Sine/Cosine rules to triangles.",
    ],
    keyFormulas: [
      "\\sin(A\\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B",
      "\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R, \\quad a^2 = b^2 + c^2 - 2bc\\cos A",
    ],
    resourceBookSummary:
      "Covers angular measurement (2p), circular functions (12p), trigonometric identities (14p), solving trigonometric equations (4p), and sine/cosine rules (7p across Terms 1–2).",
    questionStyles: [
      "Paper I Part A (general trig solution)",
      "Paper I Part B (identity proof + triangle geometry)",
    ],
    sortOrder: 3,
  },
  {
    id: "mat-p04",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 4,
    title: "Quadratic Functions & Inverse Trig",
    grade: 12,
    termLabel: "Term 2",
    primaryTerm: 2,
    periods: 33,
    competencyCode: "P 3, 12",
    learningOutcomes: [
      "Analyze discriminants, nature of roots, Vieta's symmetric functions ($\\alpha+\\beta, \\alpha\\beta$), and turning points.",
      "Find ranges and common-root conditions for quadratic expressions.",
      "Evaluate principal values and solve equations involving $\\sin^{-1}, \\cos^{-1}, \\tan^{-1}$.",
    ],
    keyFormulas: [
      "\\alpha + \\beta = -\\frac{b}{a}, \\quad \\alpha\\beta = \\frac{c}{a}, \\quad \\Delta = b^2 - 4ac",
      "\\tan^{-1}x + \\tan^{-1}y = \\tan^{-1}\\left(\\frac{x+y}{1-xy}\\right) \\quad (xy < 1)",
    ],
    resourceBookSummary:
      "High-weight Grade 12 algebra topic: quadratic functions and equations (25p — one of the largest pure topics) plus inverse trigonometric functions (8p).",
    questionStyles: [
      "Paper I Part A (root relations / inverse trig identity)",
      "Paper I Part B (quadratic graphs & parameter ranges)",
    ],
    sortOrder: 4,
  },
  {
    id: "mat-p05",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 5,
    title: "Limits & Differentiation",
    grade: 12,
    termLabel: "Terms 2–3",
    primaryTerm: 2,
    periods: 63,
    competencyCode: "P 13, 14, 15",
    learningOutcomes: [
      "Evaluate algebraic and standard trigonometric limits including $\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1$.",
      "Differentiate using first principles, product/quotient/chain rules, implicit and parametric forms.",
      "Curve-sketch rational/polynomial functions using stationary points, asymptotes, and concavity; solve related-rates & optimization.",
    ],
    keyFormulas: [
      "\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1, \\quad \\lim_{x\\to a}\\frac{x^n - a^n}{x - a} = na^{n-1}",
      "\\frac{d}{dx}(uv) = u\\frac{dv}{dx} + v\\frac{du}{dx}",
    ],
    resourceBookSummary:
      "Core calculus spine across Grade 12 Terms 2–3: limits (18p), derivatives (30p — single largest topic in Combined Maths), and applications of derivatives including curve sketching and optimization (15p).",
    questionStyles: [
      "Paper I Part A (limit / derivative evaluation)",
      "Paper I Part B (full curve sketch + optimization)",
    ],
    sortOrder: 5,
  },
  {
    id: "mat-a01",
    subject: "combined_maths",
    paperPart: "Applied",
    unitNumber: 6,
    title: "Vectors & Coplanar Force Systems",
    grade: 12,
    termLabel: "Terms 1–2",
    primaryTerm: 1,
    periods: 48,
    competencyCode: "A 1, 2.1–2.7",
    learningOutcomes: [
      "Perform vector addition, scalar/dot product, unit vectors, and ratio theorem proofs.",
      "Resolve coplanar forces acting at a point and apply Lami's theorem/triangle of forces.",
      "Compute moments, couples, and equilibrium conditions for rigid bodies.",
    ],
    keyFormulas: [
      "\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\theta",
      "\\sum F_x = 0, \\quad \\sum F_y = 0, \\quad \\sum M_O = 0",
    ],
    resourceBookSummary:
      "Applied Maths foundation: vectors (14p), coplanar forces acting at a point (11p), and systems of coplanar forces on a rigid body (23p).",
    questionStyles: [
      "Paper II Part A (vector dot product / Lami's theorem)",
      "Paper II Part B (rigid body resultant & equilibrium)",
    ],
    sortOrder: 6,
  },
  {
    id: "mat-a02",
    subject: "combined_maths",
    paperPart: "Applied",
    unitNumber: 7,
    title: "Straight-Line Motion, Relative Motion & Projectiles",
    grade: 12,
    termLabel: "Terms 2–3",
    primaryTerm: 3,
    periods: 55,
    competencyCode: "A 3.1–3.7",
    learningOutcomes: [
      "Solve straight-line motion problems using velocity–time graphs and SUVAT equations.",
      "Apply vector relative velocity triangles to interception and closest-approach problems.",
      "Model projectile trajectories, range, maximum height, and inclined-plane motion.",
    ],
    keyFormulas: [
      "\\vec{v}_{A,B} = \\vec{v}_A - \\vec{v}_B",
      "y = x\\tan\\alpha - \\frac{gx^2}{2u^2\\cos^2\\alpha}",
    ],
    resourceBookSummary:
      "Major kinematics block: motion in a straight line (23p), relative motion (22p), and projectiles (10p).",
    questionStyles: [
      "Paper II Part A (v–t graph / simple projectile)",
      "Paper II Part B (relative velocity / oblique projectile)",
    ],
    sortOrder: 7,
  },
  {
    id: "mat-a03",
    subject: "combined_maths",
    paperPart: "Applied",
    unitNumber: 8,
    title: "Newton's Laws, Equilibrium & Friction",
    grade: 12,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 35,
    competencyCode: "A 2.8–2.9, 3.8",
    learningOutcomes: [
      "Apply equilibrium of three coplanar forces (concurrency/moment proofs) and limiting friction ($F = \\mu R$).",
      "Solve connected-particle systems (pulleys, wedges, lifts) using Newton's second and third laws.",
    ],
    keyFormulas: [
      "F_{\\max} = \\mu R, \\quad \\tan\\lambda = \\mu, \\quad T - mg = ma",
    ],
    resourceBookSummary:
      "Covers equilibrium of three coplanar forces (8p), friction (10p), and Newton's laws of motion (17p).",
    questionStyles: [
      "Paper II Part A (friction angle / pulley tension)",
      "Paper II Part B (connected particles with friction)",
    ],
    sortOrder: 8,
  },
  {
    id: "mat-p06",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 9,
    title: "Coordinate Geometry: Straight Line & Circle",
    grade: 13,
    termLabel: "Terms 1–2",
    primaryTerm: 1,
    periods: 34,
    competencyCode: "P 17, 18, 26, 27",
    learningOutcomes: [
      "Use gradient, perpendicular distance, angle bisectors, and family-of-lines equations.",
      "Find circle equations, tangents, normals, orthogonality, and radical axes.",
    ],
    keyFormulas: [
      "d = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}, \\quad x^2 + y^2 + 2gx + 2fy + c = 0",
    ],
    resourceBookSummary:
      "Covers straight line (3p G12 + 16p G13 T1) and circle geometry including tangents, orthogonal circles, and chords (15p G13 T2).",
    questionStyles: ["Paper I Part B (full coordinate proof on lines & circles)"],
    sortOrder: 9,
  },
  {
    id: "mat-p07",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 10,
    title: "Integration & Applications",
    grade: 13,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 28,
    competencyCode: "P 16",
    learningOutcomes: [
      "Evaluate integrals via substitution, partial fractions, trig identities, and integration by parts.",
      "Compute definite integrals, areas between curves, and volumes of revolution.",
    ],
    keyFormulas: [
      "\\int u\\,dv = uv - \\int v\\,du, \\quad V = \\pi\\int_a^b y^2\\,dx",
    ],
    resourceBookSummary:
      "Second-largest Pure Maths topic (28p). Covers standard forms, substitution, partial fractions, integration by parts, reduction formulas, and area/volume applications.",
    questionStyles: [
      "Paper I Part A (definite integral)",
      "Paper I Part B (partial fractions + by-parts proof)",
    ],
    sortOrder: 10,
  },
  {
    id: "mat-a04",
    subject: "combined_maths",
    paperPart: "Applied",
    unitNumber: 11,
    title: "Frameworks, Impulse, Energy & Circular Motion",
    grade: 13,
    termLabel: "Term 1",
    primaryTerm: 1,
    periods: 66,
    competencyCode: "A 2.10–2.11, 3.9–3.16",
    learningOutcomes: [
      "Find internal forces in jointed rods and pin-jointed light frameworks (Bow's notation / method of joints).",
      "Apply impulse, momentum conservation, coefficient of restitution ($e$), and work–energy theorem.",
      "Analyze horizontal/vertical circular motion including string slackening and smooth tracks.",
    ],
    keyFormulas: [
      "e = \\frac{v_2 - v_1}{u_1 - u_2}, \\quad T - mg\\cos\\theta = \\frac{mv^2}{a}",
    ],
    resourceBookSummary:
      "Grade 13 Term 1 Applied core: jointed rods (10p), frameworks (10p), impulse & collisions (16p), work-power-energy (10p), and circular motion (20p).",
    questionStyles: [
      "Paper II Part B (pin-jointed framework / collision + vertical circle)",
    ],
    sortOrder: 11,
  },
  {
    id: "mat-p08",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 12,
    title: "Induction, Series & Permutations/Combinations",
    grade: 13,
    termLabel: "Term 2",
    primaryTerm: 2,
    periods: 38,
    competencyCode: "P 19, 20, 21, 24",
    learningOutcomes: [
      "Construct formal proofs by mathematical induction for sums, divisibility, and inequalities.",
      "Sum arithmetic, geometric, and telescoping (method of differences) finite/infinite series.",
      "Solve counting problems with permutations and combinations under restrictions.",
    ],
    keyFormulas: [
      "S_n = \\frac{n}{2}[2a + (n-1)d], \\quad S_\\infty = \\frac{a}{1-r}\\;(|r|<1)",
      "^nP_r = \\frac{n!}{(n-r)!}, \\quad ^nC_r = \\frac{n!}{r!(n-r)!}",
    ],
    resourceBookSummary:
      "Covers mathematical induction (5p), AP/GP & method-of-differences series (18p), and permutations/combinations (15p).",
    questionStyles: [
      "Paper I Part B (induction proof + telescoping series sum)",
    ],
    sortOrder: 12,
  },
  {
    id: "mat-a05",
    subject: "combined_maths",
    paperPart: "Applied",
    unitNumber: 13,
    title: "SHM, Centre of Mass, Probability & Statistics",
    grade: 13,
    termLabel: "Terms 2–3",
    primaryTerm: 2,
    periods: 84,
    competencyCode: "A 3.17–3.19, 2.12–2.17, 4, 5",
    learningOutcomes: [
      "Prove SHM differential equation $\\ddot{x} = -\\omega^2 x$ and compute period/amplitude/times.",
      "Locate centre of mass of laminas, solids of revolution, and composite bodies (toppling/sliding).",
      "Apply conditional probability, Bayes' theorem, measures of central tendency, and standard deviation.",
    ],
    keyFormulas: [
      "\\ddot{x} = -\\omega^2 x, \\quad \\bar{x} = \\frac{\\sum m_i x_i}{\\sum m_i}",
      "P(A|B) = \\frac{P(A\\cap B)}{P(B)}",
    ],
    resourceBookSummary:
      "Covers simple harmonic motion (18p), centre of mass (20p), probability (28p across T2–T3), and statistics (18p T3).",
    questionStyles: [
      "Paper II Part A (mean/variance / probability tree)",
      "Paper II Part B (SHM / lamina centre of mass)",
    ],
    sortOrder: 13,
  },
  {
    id: "mat-p09",
    subject: "combined_maths",
    paperPart: "Pure",
    unitNumber: 14,
    title: "Binomial Expansion, Complex Numbers & Matrices",
    grade: 13,
    termLabel: "Term 3",
    primaryTerm: 3,
    periods: 44,
    competencyCode: "P 22, 23, 25",
    learningOutcomes: [
      "Expand $(a+b)^n$ for positive integer and rational exponents; find specific terms/validity intervals.",
      "Perform complex arithmetic, polar/Argand locus representation, and De Moivre's theorem.",
      "Compute determinants, inverses, and solve linear systems using 2×2 and 3×3 matrices.",
    ],
    keyFormulas: [
      "(a+b)^n = \\sum_{r=0}^n \\binom{n}{r} a^{n-r} b^r",
      "(\\cos\\theta + i\\sin\\theta)^n = \\cos n\\theta + i\\sin n\\theta",
    ],
    resourceBookSummary:
      "Final Pure Maths block: binomial expansion (12p), complex numbers & Argand loci (18p), and matrices & linear equations (14p).",
    questionStyles: [
      "Paper I Part A (matrix inverse / complex modulus)",
      "Paper I Part B (binomial / De Moivre / Argand locus)",
    ],
    sortOrder: 14,
  },
];

export function getUnitsBySubject(subject: SyllabusUnit["subject"]): SyllabusUnit[] {
  return SYLLABUS_UNITS.filter((u) => u.subject === subject).sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

export function getUnitById(id?: string): SyllabusUnit | undefined {
  if (!id) return undefined;
  return SYLLABUS_UNITS.find((u) => u.id === id);
}
